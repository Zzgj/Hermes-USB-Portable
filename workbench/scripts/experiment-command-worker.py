"""Private bounded-output worker, run only inside native-entry-host's Job.

The outside supervisor, NOT this worker or a receipt, proves tree teardown.
No shell, credential logging, inherited stdin, or descendant cleanup by PID.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import re
import time


def parse_git_progress(text):
    """Only known Git numeric progress; never forward arbitrary stderr."""
    match = re.fullmatch(r'(?:remote: )?(Receiving objects|Resolving deltas|Counting objects|Compressing objects|Updating files|Checking out files):\s+(\d{1,3})% \((\d{1,12})/(\d{1,12})\)(?:, (\d{1,12}(?:\.\d{1,2})?) (bytes|KiB|MiB|GiB) \| (\d{1,12}(?:\.\d{1,2})?) (bytes|KiB|MiB|GiB)/s)?(?:, done\.)?\s*', text)
    if not match:
        return None
    phase, percent, current, total, size, unit, speed, speed_unit = match.groups()
    percent, current, total = int(percent), int(current), int(total)
    if not 0 <= percent <= 100 or not 0 <= current <= total or total == 0:
        return None
    phases = {'Receiving objects': 'receiving', 'Resolving deltas': 'resolving', 'Counting objects': 'counting', 'Compressing objects': 'compressing', 'Updating files': 'checkout', 'Checking out files': 'checkout'}
    units = {'bytes': 1, 'KiB': 1024, 'MiB': 1024**2, 'GiB': 1024**3}
    result = {'schema': 1, 'phase': phases[phase], 'percent': percent, 'current': current, 'total': total}
    if size is not None:
        result.update(receivedBytes=int(float(size) * units[unit]), bytesPerSecond=int(float(speed) * units[speed_unit]))
        if max(result['receivedBytes'], result['bytesPerSecond']) > 2**53 - 1:
            return None
    return result


DIAGNOSTIC_RULES = (
        ('INSTALL_DISK_FULL', ('no space left on device', 'not enough space on the disk')),
        ('NETWORK_TLS', ('ssl certificate problem', 'certificate verify failed', 'certificate verification failed', 'invalid peer certificate', 'self signed certificate', 'unable_to_verify_leaf_signature', 'cert_has_expired', 'unable to get local issuer certificate', 'unknownissuer', 'invalid certificate')),
        ('NETWORK_AUTH', ('authentication failed', 'could not read username', 'proxy authentication required', 'error: 407', 'error: 401')),
        ('GIT_REVISION_MISSING', ('not our ref', "couldn't find remote ref", 'unadvertised object')),
        ('NETWORK_DNS', ('could not resolve host', 'could not resolve proxy', 'name or service not known', 'enotfound', 'eai_again')),
        ('NETWORK_TIMEOUT', ('connection timed out', 'operation timed out', 'operation too slow', 'timeout was reached', 'etimedout', 'esockettimedout', 'request timed out', 'operation has timed out')),
        ('NETWORK_CONNECT', ('failed to connect', 'connection refused', 'connection reset', 'could not connect', 'recv failure', 'empty reply from server', 'econnreset', 'econnrefused', 'socket hang up', 'http/2 stream', 'transfer closed with outstanding read data')),
        ('NETWORK_HTTP', ('the requested url returned error',)),
        ('INSTALL_PERMISSION', ('permission denied', 'access is denied')),
        ('DEPENDENCY_CONFIG', ('installer_python_config_invalid', 'failed to parse configuration', 'failed to parse pyproject.toml')),
        ('DEPENDENCY_LOCK_MISMATCH', ('lockfile needs to be updated', 'lockfile needs to be created', 'cannot find lockfile', 'npm ci can only install packages when', 'npm ci can only install with an existing')),
        ('DEPENDENCY_EXTRA_MISSING', ('does not define extra', 'does not provide the extra')),
        ('DEPENDENCY_RESOLUTION', ('no solution found when resolving dependencies', 'no matching distribution found', 'could not find a version that satisfies')),
        ('DEPENDENCY_PLATFORM', ('no wheels with a matching platform tag', 'no wheels with a matching python abi tag', 'not supported on this platform')),
        ('DEPENDENCY_BUILD', ('build backend returned an error', 'failed to build wheel', 'microsoft visual c++ 14.0 or greater is required')),
        ('DEPENDENCY_DOWNLOAD', ('failed to download', 'failed to fetch')),
        ('DEPENDENCY_INSTALL', ('failed to install', 'failed to copy file', 'failed to hardlink', 'failed to create virtualenv', 'failed to create virtual environment')),
)


def diagnostic_match(reason, patterns, text):
    # uv inserts a quoted path between "lockfile" and "needs". Do not retain it.
    return any(pattern in text for pattern in patterns) or (
        reason == 'DEPENDENCY_LOCK_MISMATCH' and
        re.search(r'lockfile(?: at [^\r\n]{1,300})? needs to be (?:updated|created)', text) is not None)


def classify_stderr(text):
    """Matched category, not a claim that the incident cause is established."""
    text = text.lower()
    for reason, patterns in DIAGNOSTIC_RULES:
        if diagnostic_match(reason, patterns, text):
            return reason
    return 'COMMAND_FAILED'


class SafeDiagnostics:
    """Scan the whole stream with bounded overlap; retain only category codes.

    A later verbose build log must not erase an earlier TLS/authentication
    refusal. Fixed rule priority also prevents a generic download wrapper from
    hiding a more specific nested cause. No excerpts or package URLs are saved.
    """
    def __init__(self):
        self.tail = b''
        self.reasons = set()

    def feed(self, chunk):
        text = (self.tail + chunk).decode('utf-8', errors='replace').lower()
        for reason, patterns in DIAGNOSTIC_RULES:
            if diagnostic_match(reason, patterns, text):
                self.reasons.add(reason)
        self.tail = (self.tail + chunk)[-1024:]

    def reason(self):
        return next((code for code, _ in DIAGNOSTIC_RULES if code in self.reasons), 'COMMAND_FAILED')


def capture(command, destination, limit, popen=subprocess.Popen):
    """Write bounded stdout; a receipt is not valid without supervisor proof."""
    if not command or not os.path.isabs(command[0]) or not 1 <= limit <= 16 * 1024 * 1024:
        raise ValueError('EXPERIMENT_WORKER_ARGUMENTS')
    process = popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE, shell=False, close_fds=True)
    # No Popen context manager: its implicit wait can hang on overflow. Exiting
    # this worker causes the outside supervisor to terminate its entire Job.
    assert process.stdout is not None
    assert process.stderr is not None
    diagnostics = {'safe': SafeDiagnostics(), 'failed': False}
    def drain_stderr():
        pending = b''
        last_write = 0.0
        latest = None
        def publish(value):
            # Disposable owned directory; atomic replacement keeps readers from
            # observing a partial JSON document. This is not teardown evidence.
            try:
                temporary = destination / 'progress.next'
                with temporary.open('x', encoding='utf-8') as stream:
                    json.dump(value, stream)
                os.replace(temporary, destination / 'progress.json')
            except OSError:
                pass  # A display failure must not stop draining child stderr.
        try:
            assert process.stderr is not None
            read = getattr(process.stderr, 'read1', process.stderr.read)
            while chunk := read(4096):
                diagnostics['safe'].feed(chunk)
                if '--progress' not in command:
                    continue
                pending += chunk
                lines = re.split(b'[\r\n]', pending)
                pending = lines.pop()[-4096:]
                for line in lines:
                    value = parse_git_progress(line.decode('ascii', errors='replace'))
                    if value is not None:
                        latest = value
                if latest is not None and time.monotonic() - last_write >= 0.5:
                    publish(latest)
                    last_write = time.monotonic()
            if latest is not None:
                publish(latest)
        except Exception:
            diagnostics['failed'] = True
    reader = threading.Thread(target=drain_stderr, daemon=True)
    reader.start()
    total = 0
    try:
        with (destination / 'stdout.bin').open('xb') as output:
            while True:
                chunk = process.stdout.read(65536)
                if not chunk:
                    break
                total += len(chunk)
                if total > limit:
                    return 105
                output.write(chunk)
        code = process.wait()
        reader.join(timeout=5)
        if reader.is_alive() or diagnostics['failed']:
            return 107
        if not isinstance(code, int) or not 0 <= code <= 0xffffffff:
            return 106
        with (destination / 'result.json').open('x', encoding='utf-8') as receipt:
            reason = None if code == 0 else diagnostics['safe'].reason()
            json.dump({'schema': 2, 'exitCode': code, 'bytes': total, 'reason': reason}, receipt)
        return 0
    finally:
        process.stdout.close()
        if not reader.is_alive():
            process.stderr.close()


def main():
    if os.name != 'nt' or len(sys.argv) < 5 or sys.argv[3] != '--':
        return 2
    try:
        return capture(sys.argv[4:], Path(sys.argv[1]), int(sys.argv[2]))
    except Exception:
        # Raw exception/command output may contain credentials. No stderr dump.
        return 106


if __name__ == '__main__':
    raise SystemExit(main())
