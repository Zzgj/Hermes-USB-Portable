"""Development-only external Windows migration host. NOT native-verified.

No target code is imported. Every target component is opened relative to held
NTFS directories; directory handles deny delete sharing for this session.
Mutation uses the exact exclusively opened file handle, never check-then-unlink.
The external coordinator owns journal durability and reboot admission. This
private protocol is not an independently authorized general filesystem API.
"""
import base64
import ctypes as C
import hashlib
import json
from pathlib import Path
import re
import runpy
import sys

# -I intentionally excludes the script directory from normal import discovery.
reader_module = runpy.run_path(str(Path(__file__).with_name('shell-migration-windows-reader.py')))
WindowsAPI = reader_module['WindowsAPI']
WindowsReader = reader_module['WindowsReader']
MigrationError = reader_module['MigrationError']
fail = reader_module['fail']
component = reader_module['component']
relative_parts = reader_module['relative_parts']
UNICODE_STRING = reader_module['UNICODE_STRING']
OBJECT_ATTRIBUTES = reader_module['OBJECT_ATTRIBUTES']
IO_STATUS = reader_module['IO_STATUS']
MAX_FILE = 8 * 1024 * 1024
MAX_FRAME = 12 * 1024 * 1024
CONTROLS = {'data/.p2-manager-lock', '.cache/shell-control-lock', 'logs/diagnostics/p2-install-active.json'}
BOOTSTRAP = {'launch.bat', 'P2-Workbench.bat', 'Update-Shell.bat', 'scripts/start-p2-workbench.ps1', 'scripts/open-hermes.ps1', 'scripts/start-web-workbench.ps1'}
BOOTSTRAP.update('scripts/shell-update-' + name + '.mjs' for name in ('policy', 'core', 'network', 'service', 'cli', 'start', 'host'))
METADATA = {'updates/shell-installed.json', 'updates/shell-bootstrap.json'}


def writable(path):
    relative_parts(path)
    if path in CONTROLS | BOOTSTRAP | METADATA:
        return True
    if re.search(r'(^|/)(\.env(\..*)?|\.npmrc|\.gitconfig|auth\.json|credentials?)(/|$)', path, re.I):
        return False
    return (path in {'manifests/portable-release.json', 'workbench/hermes-compatibility.json'}
            or re.fullmatch(r'workbench/scripts/[a-z0-9-]+\.(mjs|py|json)', path) is not None
            or re.fullmatch(r'workbench/dist/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+\.(html|js|css|svg|png|woff2)', path) is not None
            or re.fullmatch(r'docs/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+\.md', path) is not None)


class MutationAPI(WindowsAPI):
    def __init__(self):
        super().__init__()
        signatures = [
            ('SetFilePointerEx', [C.c_void_p, C.c_int64, C.c_void_p, C.c_uint32], C.c_int),
            ('WriteFile', [C.c_void_p, C.c_void_p, C.c_uint32, C.POINTER(C.c_uint32), C.c_void_p], C.c_int),
            ('SetEndOfFile', [C.c_void_p], C.c_int),
            ('FlushFileBuffers', [C.c_void_p], C.c_int),
            ('SetFileInformationByHandle', [C.c_void_p, C.c_int, C.c_void_p, C.c_uint32], C.c_int),
        ]
        for name, args, result in signatures:
            fn = getattr(self.k, name); fn.argtypes = args; fn.restype = result

    def open_drive(self, drive):
        if self.k.GetDriveTypeW(drive) not in (2, 3):
            fail('MIGRATION_LOCAL_VOLUME_REQUIRED')
        h = self.k.CreateFileW('\\\\?\\' + drive, 0x80 | 0x20, 3, None, 3, 0x02000000 | 0x00200000, None)
        if h in (None, C.c_void_p(-1).value):
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        return h

    def open_child(self, parent, name, kind, create=False, mutation=False, open_if=False):
        component(name)
        buffer = C.create_unicode_buffer(name)
        length = len(name.encode('utf-16-le'))
        text = UNICODE_STRING(length, length + 2, C.cast(buffer, C.c_void_p))
        attrs = OBJECT_ATTRIBUTES(C.sizeof(OBJECT_ATTRIBUTES), parent, C.pointer(text), 0x40, None, None)
        handle, status = C.c_void_p(), IO_STATUS()
        options = 0x00200000 | 0x20 | (0x40 if kind == 'file' else 1 if create else 0)
        access = 0x80 | 0x100000 | (1 if kind == 'file' else 0x20 if kind == 'directory' else 0)
        if mutation:
            access |= 2 | 0x10000  # FILE_WRITE_DATA and DELETE, not directory DELETE_CHILD.
        code = self.n.NtCreateFile(C.byref(handle), access, C.byref(attrs), C.byref(status), None, 0,
                                   0 if mutation else 3, 3 if open_if else 2 if create else 1, options, None, 0)
        if code < 0:
            if code & 0xffffffff in (0xc0000034, 0xc000003a):
                raise FileNotFoundError()
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        if not handle.value:
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        return handle.value

    def rewind(self, handle):
        if not self.k.SetFilePointerEx(handle, 0, None, 0):
            fail('MIGRATION_NATIVE_WRITE_FAILED')

    def replace(self, handle, data):
        self.rewind(handle)
        offset = 0
        while offset < len(data):
            part = data[offset:offset + 65536]; buffer = C.create_string_buffer(part); count = C.c_uint32()
            if not self.k.WriteFile(handle, buffer, len(part), C.byref(count), None) or not 0 < count.value <= len(part):
                fail('MIGRATION_NATIVE_WRITE_FAILED')
            offset += count.value
        if not self.k.SetEndOfFile(handle) or not self.k.FlushFileBuffers(handle):
            fail('MIGRATION_NATIVE_WRITE_FAILED')

    def dispose(self, handle):
        # FILE_DISPOSITION_INFO uses BOOLEAN (one byte), and requires DELETE.
        value = C.c_ubyte(1)
        if not self.k.SetFileInformationByHandle(handle, 4, C.byref(value), C.sizeof(value)):
            fail('MIGRATION_NATIVE_DELETE_FAILED')


class PinnedReader(WindowsReader):
    def __init__(self, root, api):
        self.cleanup_failed = False
        super().__init__(root, api)

    def close_handles(self, handles):
        try:
            super().close_handles(handles)
        except Exception:
            self.cleanup_failed = True
            raise


class Writer:
    def __init__(self, root, workspace):
        self.api = MutationAPI()
        self.reader = None
        self.journal_reader = None
        self.journal_lock = None
        # Reader.access uses its last ancestry handle as the installation root.
        # Never append descendant directory pins to that ancestry array.
        self.directory_handles = []
        self.files = {}
        self.failed = False
        self.closed = False
        self.target_closed = False
        try:
            self.journal_reader = PinnedReader(workspace, self.api)
            self.reader = PinnedReader(root, self.api)
            self.directories = {'': self.reader.handles[-1]}
            root_id = self.api.info(self.reader.handles[-1])
            self.root_identity = root_id
            journal_id = self.api.info(self.journal_reader.handles[-1])
            same = lambda a, b: a['dev'] == b['dev'] and a['ino'] == b['ino']
            if (any(same(root_id, self.api.info(h)) for h in self.journal_reader.handles)
                    or any(same(journal_id, self.api.info(h)) for h in self.reader.handles)):
                fail('MIGRATION_PATH_REJECTED')
            self.journal_lock = self.api.open_child(self.journal_reader.handles[-1], 'migration-operation.lock', 'file', mutation=True, open_if=True)
            info = self.api.info(self.journal_lock)
            self.journal_reader.guard(info, False)
            if info['nlink'] != 1 or info['size'] > 128:
                fail('MIGRATION_FILE_INVALID')
        except Exception:
            self.close()
            raise

    def directory(self, path, create=False):
        assert self.reader is not None
        if path in self.directories:
            return self.directories[path]
        parent_path, _, name = path.rpartition('/')
        parent = self.directory(parent_path, create)
        try:
            h = self.api.open_child(parent, name, 'directory')
        except FileNotFoundError:
            if not create:
                raise
            h = self.api.open_child(parent, name, 'directory', create=True)
        # Register before inspecting, so even a rejected/reparse handle closes.
        self.directory_handles.append(h)
        self.reader.guard(self.api.info(h), True)
        self.directories[path] = h
        return h

    def read_handle(self, h, limit):
        assert self.reader is not None
        before = self.api.info(h); self.reader.guard(before, False)
        if before['nlink'] != 1 or not 0 <= before['size'] <= limit:
            fail('MIGRATION_FILE_INVALID')
        self.api.rewind(h)
        data = bytearray()
        while len(data) <= before['size']:
            chunk = self.api.read(h, min(65536, before['size'] + 1 - len(data)))
            if not chunk:
                break
            data.extend(chunk)
        if before != self.api.info(h) or len(data) != before['size']:
            fail('MIGRATION_CHANGED')
        return bytes(data), before

    def access(self, path, limit=None):
        assert self.reader is not None
        relative_parts(path)
        if path not in self.files:
            return self.reader.access(path, limit)
        h = self.files[path]
        if limit is None:
            return self.api.info(h)
        data, info = self.read_handle(h, limit)
        return {'content': base64.b64encode(data).decode('ascii'), 'identity': info}

    def lock(self, path, expected, identity=None):
        if not writable(path) or path in self.files:
            fail('MIGRATION_PATH_REJECTED')
        if expected is not None and (not isinstance(expected, str) or not re.fullmatch(r'[a-f0-9]{64}', expected)):
            fail('MIGRATION_PROTOCOL_INVALID')
        parent_path, _, name = path.rpartition('/')
        parent = self.directory(parent_path, expected is None)
        h = self.api.open_child(parent, name, 'file', create=expected is None, mutation=True)
        self.files[path] = h  # Own it before metadata/read can throw.
        data, info = self.read_handle(h, MAX_FILE)
        if expected is not None and hashlib.sha256(data).hexdigest() != expected:
            fail('MIGRATION_CHANGED')
        if identity is not None and (not isinstance(identity, dict) or any(info[k] != identity.get(k) for k in ('dev', 'ino'))):
            fail('MIGRATION_CHANGED')
        return info

    def write(self, path, content):
        if path not in self.files or not isinstance(content, str) or len(content) > (MAX_FILE + 2) // 3 * 4:
            fail('MIGRATION_PROTOCOL_INVALID')
        data = base64.b64decode(content, validate=True)
        if len(data) > MAX_FILE or base64.b64encode(data).decode('ascii') != content:
            fail('MIGRATION_LIMIT_INVALID')
        h = self.files[path]
        self.api.replace(h, data)
        observed, info = self.read_handle(h, MAX_FILE)
        if observed != data:
            fail('MIGRATION_NATIVE_WRITE_FAILED')
        return {'sha256': hashlib.sha256(data).hexdigest(), 'identity': info}

    def close_paths(self, paths):
        failed = False
        for path in reversed(list(paths)):
            h = self.files.pop(path)
            try:
                self.api.close(h)
            except Exception:
                failed = True
        if failed:
            self.failed = True
            fail('MIGRATION_CLOSE_FAILED')

    def delete(self, path):
        assert self.reader is not None
        if path not in self.files or self.failed or self.reader.cleanup_failed:
            fail('MIGRATION_CLOSE_FAILED')
        self.api.dispose(self.files[path])
        self.close_paths([path])
        return {'deleted': True}

    def release_payload(self):
        assert self.reader is not None
        self.close_paths([p for p in self.files if p not in CONTROLS])
        if self.reader.cleanup_failed or self.failed:
            fail('MIGRATION_CLOSE_FAILED')
        return {'released': True}

    def seal(self):
        if not self.target_closed:
            self.target_closed = True
            try:
                self.close_paths(list(self.files))
            finally:
                if self.reader is not None:
                    try:
                        self.reader.close_handles(self.directory_handles)
                    finally:
                        self.reader.close()
        if self.failed or (self.reader is not None and self.reader.cleanup_failed):
            fail('MIGRATION_CLOSE_FAILED')
        return {'targetClosed': True}

    def close(self):
        if not self.closed:
            self.closed = True
            try:
                self.seal()
            finally:
                try:
                    if self.journal_lock is not None:
                        self.api.close(self.journal_lock)
                except Exception:
                    self.failed = True
                finally:
                    if self.journal_reader is not None:
                        self.journal_reader.close()
        if self.failed or (self.reader is not None and self.reader.cleanup_failed) or (self.journal_reader is not None and self.journal_reader.cleanup_failed):
            fail('MIGRATION_CLOSE_FAILED')


def serve():
    writer = None; request_id = 0; total = 0
    def reply(value):
        sys.stdout.buffer.write((json.dumps(value, separators=(',', ':')) + '\n').encode('utf-8'))
        sys.stdout.buffer.flush()
    keys = {
        'open': {'root', 'workspace'}, 'stat': {'path'}, 'read': {'path', 'limit'},
        'lock': {'path', 'expected', 'identity'}, 'write': {'path', 'content'},
        'delete': {'path'}, 'release': set(), 'seal': set(), 'close': set(),
    }
    try:
        for request_id in range(1, 4097):
            line = sys.stdin.buffer.readline(MAX_FRAME + 1)
            if not line or len(line) > MAX_FRAME or not line.endswith(b'\n'):
                fail('MIGRATION_PROTOCOL_INVALID')
            message = json.loads(line.decode('utf-8')); op = message.get('op')
            if (not isinstance(message, dict) or op not in keys or type(message.get('id')) is not int
                    or message['id'] != request_id or type(message.get('schema')) is not int or message['schema'] != 1
                    or set(message) != keys[op] | {'schema', 'id', 'op'} or (writer is None) != (op == 'open')):
                fail('MIGRATION_PROTOCOL_INVALID')
            if writer is not None and writer.target_closed and op != 'close':
                fail('MIGRATION_READER_CLOSED')
            if op == 'open':
                writer = Writer(message['root'], message['workspace'])
                result = {'opened': True, 'filesystem': 'NTFS', 'identity': writer.root_identity}
            elif op == 'read':
                limit = message['limit']
                if type(limit) is not int or not 0 <= limit <= MAX_FILE:
                    fail('MIGRATION_LIMIT_INVALID')
                result = writer.access(message['path'], limit); total += result['identity']['size']
            elif op == 'stat':
                result = writer.access(message['path'])
            elif op == 'lock':
                result = writer.lock(message['path'], message['expected'], message['identity'])
            elif op == 'write':
                result = writer.write(message['path'], message['content']); total += result['identity']['size']
            elif op == 'delete':
                result = writer.delete(message['path'])
            elif op == 'release':
                result = writer.release_payload()
            elif op == 'seal':
                assert writer is not None
                result = writer.seal()
            else:
                writer.close(); writer = None
                reply({'schema': 1, 'id': request_id, 'ok': True, 'result': {'closed': True}})
                return 0
            if total > 512 * 1024 * 1024:
                fail('MIGRATION_LIMIT_EXCEEDED')
            reply({'schema': 1, 'id': request_id, 'ok': True, 'result': result})
        fail('MIGRATION_LIMIT_EXCEEDED')
    except Exception as error:
        reason = str(error) if isinstance(error, MigrationError) and re.fullmatch(r'MIGRATION_[A-Z_]+', str(error)) else 'MIGRATION_PROTOCOL_INVALID'
        if writer is not None:
            try:
                writer.close()
            except Exception:
                reason = 'MIGRATION_CLOSE_FAILED'
            writer = None
        try:
            reply({'schema': 1, 'id': request_id, 'ok': False, 'reason': reason})
        except Exception:
            pass
        return 1
    finally:
        if writer is not None:
            try:
                writer.close()
            except Exception:
                pass


if __name__ == '__main__':
    if sys.argv[1:] != ['--stdio-development-only']:
        sys.exit(1)
    sys.exit(serve())
