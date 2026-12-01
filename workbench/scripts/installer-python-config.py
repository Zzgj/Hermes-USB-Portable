"""Project-only uv policy projection for the pinned portable installer.

Read TOML as data, never execute upstream setup code. An explicit uv.toml keeps
its lock-resolution options without discovering machine/user configuration.
"""
import json
from pathlib import Path
import re
import sys
import tomllib


def render_config(document):
    settings = document.get('tool', {}).get('uv')
    allowed = {'override-dependencies', 'exclude-newer', 'exclude-newer-package'}
    if not isinstance(settings, dict) or set(settings) != allowed:
        raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
    overrides = settings['override-dependencies']
    cutoff = settings['exclude-newer']
    exceptions = settings['exclude-newer-package']
    if (not isinstance(overrides, list) or not overrides or
            any(not isinstance(x, str) or not x or len(x) > 512 for x in overrides) or
            not isinstance(cutoff, str) or not cutoff or len(cutoff) > 128 or
            not isinstance(exceptions, dict) or not exceptions or len(exceptions) > 1000):
        raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
    lines = ['override-dependencies = ' + json.dumps(overrides),
             'exclude-newer = ' + json.dumps(cutoff),
             '[exclude-newer-package]']
    for name, value in sorted(exceptions.items()):
        if (not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,127}', name) or
                not (isinstance(value, bool) or isinstance(value, str) and 0 < len(value) <= 128)):
            raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
        lines.append(json.dumps(name) + ' = ' + json.dumps(value))
    result = '\n'.join(lines) + '\n'
    if tomllib.loads(result) != settings:
        raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
    return result


def main():
    try:
        if len(sys.argv) != 2:
            raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
        path = Path(sys.argv[1])
        if not path.is_absolute() or path.stat().st_size > 1024 * 1024:
            raise ValueError('INSTALLER_PYTHON_CONFIG_INVALID')
        print(render_config(tomllib.loads(path.read_text(encoding='utf-8'))), end='')
        return 0
    except Exception:
        print('INSTALLER_PYTHON_CONFIG_INVALID', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
