"""Worker contract tests; native Job tests are explicitly Windows-only."""
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock

SCRIPTS = Path(__file__).resolve().parents[1] / 'scripts'
_spec = importlib.util.spec_from_file_location('experiment_worker_test', SCRIPTS / 'experiment-command-worker.py')
assert _spec is not None and _spec.loader is not None
worker = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(worker)


class WorkerContractTests(unittest.TestCase):
    def test_dependency_diagnostics_survive_long_output_and_chunk_boundaries(self):
        safe = worker.SafeDiagnostics()
        safe.feed(b'failed to download PRIVATE_URL\ncertificate ver')
        safe.feed(b'ify failed\n')
        for _ in range(20):
            safe.feed(b'private verbose output ' * 200)
        safe.feed(b'connection reset\n')
        self.assertEqual(safe.reason(), 'NETWORK_TLS')
        self.assertLessEqual(len(safe.tail), 1024)
        self.assertEqual(safe.reasons, {'DEPENDENCY_DOWNLOAD', 'NETWORK_TLS', 'NETWORK_CONNECT'})

    def test_dependency_failure_categories_round_trip_without_raw_output(self):
        cases = [
            ('The lockfile needs to be updated, but --locked was provided', 'DEPENDENCY_LOCK_MISMATCH'),
            ('The lockfile at `uv.lock` needs to be updated, but `--locked` was provided.', 'DEPENDENCY_LOCK_MISMATCH'),
            ('The lockfile at PRIVATE_PATH needs to be created', 'DEPENDENCY_LOCK_MISMATCH'),
            ('INSTALLER_PYTHON_CONFIG_INVALID', 'DEPENDENCY_CONFIG'),
            ('Failed to install: PRIVATE_PATH', 'DEPENDENCY_INSTALL'),
            ('Package does not define extra all', 'DEPENDENCY_EXTRA_MISSING'),
            ('No solution found when resolving dependencies', 'DEPENDENCY_RESOLUTION'),
            ('no wheels with a matching platform tag', 'DEPENDENCY_PLATFORM'),
            ('The build backend returned an error', 'DEPENDENCY_BUILD'),
            ('Failed to download private material', 'DEPENDENCY_DOWNLOAD'),
        ]
        for text, expected in cases:
            with self.subTest(expected=expected), tempfile.TemporaryDirectory(prefix='worker-dependency-') as directory:
                root = Path(directory)
                child = Mock(stdout=io.BytesIO(b''), stderr=io.BytesIO(text.encode() + b'\nPRIVATE' * 4000))
                child.wait.return_value = 1
                self.assertEqual(worker.capture([sys.executable], root, 1024, Mock(return_value=child)), 0)
                data = (root / 'result.json').read_text()
                self.assertEqual(json.loads(data)['reason'], expected)
                self.assertNotIn('PRIVATE', data)
                self.assertEqual({p.name for p in root.iterdir()}, {'stdout.bin', 'result.json'})

    def test_success_does_not_promote_diagnostic_warning_to_failure(self):
        with tempfile.TemporaryDirectory(prefix='worker-warning-') as directory:
            root = Path(directory)
            child = Mock(stdout=io.BytesIO(b''), stderr=io.BytesIO(b'failed to download; recovered internally'))
            child.wait.return_value = 0
            self.assertEqual(worker.capture([sys.executable], root, 1024, Mock(return_value=child)), 0)
            self.assertIsNone(json.loads((root / 'result.json').read_text())['reason'])

    def test_git_progress_is_numeric_and_strictly_sanitized(self):
        data = worker.parse_git_progress('Receiving objects:  42% (42/100), 1.50 MiB | 512.00 KiB/s')
        self.assertEqual(data['percent'], 42)
        self.assertEqual(data['receivedBytes'], 1572864)
        self.assertEqual(data['bytesPerSecond'], 524288)
        for text in ['secret Receiving objects: 42% (42/100)', 'Receiving objects: 101% (101/100)', 'Receiving objects: 42% (42/100) TOKEN', 'fatal: private url']:
            self.assertIsNone(worker.parse_git_progress(text))

    def test_git_progress_file_contains_no_raw_stderr(self):
        with tempfile.TemporaryDirectory(prefix='worker-progress-') as directory:
            root = Path(directory)
            child = Mock(stdout=io.BytesIO(b''), stderr=io.BytesIO(b'PRIVATE\nReceiving objects:  42% (42/100), 1.50 MiB | 512.00 KiB/s\rResolving deltas: 100% (10/10), done.\n'))
            child.wait.return_value = 0
            self.assertEqual(worker.capture([sys.executable, '--progress'], root, 1024, Mock(return_value=child)), 0)
            data = (root / 'progress.json').read_text()
            self.assertNotIn('PRIVATE', data)
            self.assertEqual(json.loads(data)['phase'], 'resolving')

    def test_real_local_child_failure_classification(self):
        with tempfile.TemporaryDirectory(prefix='worker-local-') as directory:
            root = Path(directory)
            code = "import sys; sys.stderr.write('PRIVATE npm ERR! code ECONNRESET\\n'); sys.exit(9)"
            self.assertEqual(worker.capture([sys.executable, '-I', '-B', '-c', code], root, 1024), 0)
            result = (root / 'result.json').read_text()
            self.assertEqual(json.loads(result)['reason'], 'NETWORK_CONNECT')
            self.assertEqual(json.loads(result)['exitCode'], 9)
            self.assertNotIn('PRIVATE', result)

    def test_dependency_categories_and_security_priority(self):
        for message, expected in [('npm ERR! code ETIMEDOUT', 'NETWORK_TIMEOUT'), ('npm ERR! code ENOTFOUND', 'NETWORK_DNS'), ('request timed out', 'NETWORK_TIMEOUT'), ('HTTP/2 stream was not closed cleanly', 'NETWORK_CONNECT'), ('CERT_HAS_EXPIRED and ECONNRESET', 'NETWORK_TLS'), ('authentication failed then connection reset', 'NETWORK_AUTH')]:
            self.assertEqual(worker.classify_stderr(message), expected)

    def test_stdout_bytes_and_nonzero_exit_are_recorded_without_shell_or_stdin(self):
        for code in (0, 9):
            with self.subTest(code=code), tempfile.TemporaryDirectory(prefix='experiment-worker-') as directory:
                root = Path(directory)
                child = Mock(stdout=io.BytesIO(b'output\x00\n'), stderr=io.BytesIO(b'private diagnostics'))
                child.wait.return_value = code
                spawn = Mock(return_value=child)
                self.assertEqual(worker.capture([sys.executable, '-c', 'unused'], root, 1024, spawn), 0)
                self.assertEqual((root / 'stdout.bin').read_bytes(), b'output\x00\n')
                self.assertEqual(json.loads((root / 'result.json').read_text()), {'schema': 2, 'exitCode': code, 'bytes': 8, 'reason': None if code == 0 else 'COMMAND_FAILED'})
                self.assertEqual(spawn.call_args.kwargs, {'stdin': subprocess.DEVNULL, 'stdout': subprocess.PIPE,
                                 'stderr': subprocess.PIPE, 'shell': False, 'close_fds': True})
                self.assertTrue(child.stdout.closed)

    def test_overflow_exits_worker_without_waiting_or_publishing_success(self):
        with tempfile.TemporaryDirectory(prefix='experiment-worker-') as directory:
            root = Path(directory)
            child = Mock(stdout=io.BytesIO(b'x' * 100), stderr=io.BytesIO(b''))
            self.assertEqual(worker.capture([sys.executable], root, 16, Mock(return_value=child)), 105)
            child.wait.assert_not_called()
            self.assertFalse((root / 'result.json').exists())
            self.assertLessEqual((root / 'stdout.bin').stat().st_size, 16)
            self.assertTrue(child.stdout.closed)

    def test_existing_output_is_never_overwritten(self):
        with tempfile.TemporaryDirectory(prefix='experiment-worker-') as directory:
            root = Path(directory)
            (root / 'stdout.bin').write_bytes(b'sentinel')
            child = Mock(stdout=io.BytesIO(b'new'), stderr=io.BytesIO(b''))
            with self.assertRaises(FileExistsError):
                worker.capture([sys.executable], root, 1024, Mock(return_value=child))
            self.assertEqual((root / 'stdout.bin').read_bytes(), b'sentinel')
            self.assertFalse((root / 'result.json').exists())
            self.assertTrue(child.stdout.closed)

    def test_invalid_arguments_do_not_spawn(self):
        spawn = Mock()
        for command, limit in (([], 10), (['relative'], 10), ([sys.executable], 0), ([sys.executable], 16777217)):
            with self.assertRaises(ValueError):
                worker.capture(command, Path('unused'), limit, spawn)
        spawn.assert_not_called()

    def test_error_classification_is_bounded_and_never_persists_raw_stderr(self):
        for message, expected in [('SSL certificate problem', 'NETWORK_TLS'), ('Failed to connect', 'NETWORK_CONNECT'), ('Could not resolve host', 'NETWORK_DNS'), ('Operation too slow', 'NETWORK_TIMEOUT'), ('not our ref', 'GIT_REVISION_MISSING'), ('authentication failed', 'NETWORK_AUTH'), ('No space left on device', 'INSTALL_DISK_FULL')]:
            with self.subTest(expected=expected), tempfile.TemporaryDirectory(prefix='worker-reason-') as directory:
                root = Path(directory)
                private = 'SECRET_PRIVATE_URL_AND_TOKEN'
                child = Mock(stdout=io.BytesIO(b''), stderr=io.BytesIO((private * 2000 + message + private).encode()))
                child.wait.return_value = 128
                self.assertEqual(worker.capture([sys.executable], root, 1024, Mock(return_value=child)), 0)
                data = (root / 'result.json').read_text()
                self.assertEqual(json.loads(data)['reason'], expected)
                self.assertNotIn(private, data)
                self.assertEqual({p.name for p in root.iterdir()}, {'stdout.bin', 'result.json'})


@unittest.skipUnless(os.name == 'nt', 'requires native Windows Job supervision')
class WorkerWindowsTests(unittest.TestCase):
    def exercise(self, code, limit, expected_worker_exit):
        # Synthetic child only. No installer, runtime acquisition, or Hermes.
        root = Path(tempfile.mkdtemp(prefix='experiment-worker-native-'))
        process = subprocess.Popen([sys.executable, '-I', str(SCRIPTS / 'native-entry-host.py'), 'dashboard', '--',
                                   '-I', str(SCRIPTS / 'experiment-command-worker.py'), str(root), str(limit), '--',
                                   sys.executable, '-I', '-c', code], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        assert process.stdin is not None and process.stdout is not None and process.stderr is not None
        # Keep stdin OPEN until normal completion. communicate() would send EOF
        # and exercise cancellation instead of a completed worker.
        import queue
        import threading
        frames, readers = queue.Queue(), []
        for stream, collect in ((process.stdout, True), (process.stderr, False)):
            def drain(stream=stream, collect=collect):
                for line in iter(stream.readline, b''):
                    if collect:
                        frames.put(line)
            thread = threading.Thread(target=drain, daemon=True)
            thread.start(); readers.append(thread)
        confirmed = False
        try:
            self.assertEqual(json.loads(frames.get(timeout=10)), {'event': 'started'})
            self.assertEqual(json.loads(frames.get(timeout=20)), {'event': 'closed', 'treeExited': True, 'exitCode': expected_worker_exit})
            self.assertEqual(process.wait(timeout=5), 0)
            confirmed = True
            if expected_worker_exit == 0:
                return json.loads((root / 'result.json').read_text()), (root / 'stdout.bin').read_bytes()
            self.assertFalse((root / 'result.json').exists())
        finally:
            process.stdin.close()
            try:
                process.wait(timeout=15)
            except subprocess.TimeoutExpired:
                process.kill(); process.wait(timeout=5)
            for thread in readers:
                thread.join(timeout=5)
            drained = not any(thread.is_alive() for thread in readers)
            if drained:
                process.stdout.close(); process.stderr.close()
            # A killed host is not proof of tree exit. Preserve unknown roots.
            if confirmed and drained:
                import shutil
                shutil.rmtree(root)
            self.assertTrue(drained, 'owned readers did not drain; fixture retained')

    def test_native_worker_success(self):
        result = self.exercise('print("synthetic output")', 1024, 0)
        assert result is not None
        receipt, output = result
        self.assertEqual(receipt['exitCode'], 0)
        self.assertEqual(output.strip(), b'synthetic output')

    def test_native_worker_business_failure(self):
        result = self.exercise('raise SystemExit(7)', 1024, 0)
        assert result is not None
        receipt, _ = result
        self.assertEqual(receipt['exitCode'], 7)

    def test_native_worker_output_overflow(self):
        self.exercise('print("x"*4096)', 16, 105)


if __name__ == '__main__':
    unittest.main()
