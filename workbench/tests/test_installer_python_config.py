"""No networking or dependency installs: check the exact TOML projection."""
import importlib.util
from pathlib import Path
import subprocess
import sys
import tempfile
import tomllib
import unittest

script = Path(__file__).resolve().parents[1] / 'scripts' / 'installer-python-config.py'
spec = importlib.util.spec_from_file_location('installer_python_config_test', script)
assert spec is not None and spec.loader is not None
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class PythonConfigTests(unittest.TestCase):
    def policy(self):
        return {'override-dependencies': ['cryptography>=50,<51', 'pynacl>=1.6,<1.7'],
                'exclude-newer': '14 days',
                'exclude-newer-package': {'setuptools': False, 'wheel': False, 'a.b': '2026-01-01'}}

    def test_exact_round_trip_including_overrides_and_age_exceptions(self):
        settings = self.policy()
        self.assertEqual(tomllib.loads(module.render_config({'tool': {'uv': settings}})), settings)

    def test_unknown_or_missing_policy_is_not_silently_discarded(self):
        for settings in [None, {}, {**self.policy(), 'index-url': 'https://PRIVATE.invalid'},
                         {**self.policy(), 'exclude-newer-package': {'setuptools': 1}},
                         {**self.policy(), 'override-dependencies': []}]:
            with self.subTest(settings=settings), self.assertRaises(ValueError):
                module.render_config({'tool': {'uv': settings}})

    def test_real_cli_does_not_import_upstream_or_write_source(self):
        with tempfile.TemporaryDirectory(prefix='python-config-') as directory:
            root = Path(directory)
            project = root / 'pyproject.toml'
            text = ('[tool.uv]\noverride-dependencies=["cryptography>=50,<51"]\n'
                    'exclude-newer="14 days"\n[tool.uv.exclude-newer-package]\nwheel=false\n')
            project.write_text(text, encoding='utf-8')
            (root / 'setup.py').write_text('raise RuntimeError("MUST_NOT_EXECUTE")', encoding='utf-8')
            result = subprocess.run([sys.executable, '-I', '-B', str(script), str(project)],
                                    capture_output=True, text=True, timeout=10)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(tomllib.loads(result.stdout), tomllib.loads(text)['tool']['uv'])
            self.assertEqual(project.read_text(encoding='utf-8'), text)
            self.assertEqual(sorted(p.name for p in root.iterdir()), ['pyproject.toml', 'setup.py'])

    def test_invalid_input_returns_only_fixed_reason(self):
        with tempfile.TemporaryDirectory(prefix='python-config-invalid-') as directory:
            project = Path(directory) / 'pyproject.toml'
            project.write_text('PRIVATE malformed input', encoding='utf-8')
            result = subprocess.run([sys.executable, '-I', '-B', str(script), str(project)],
                                    capture_output=True, text=True, timeout=10)
            self.assertEqual(result.returncode, 1)
            self.assertEqual(result.stdout, '')
            self.assertEqual(result.stderr.strip(), 'INSTALLER_PYTHON_CONFIG_INVALID')


if __name__ == '__main__':
    unittest.main()
