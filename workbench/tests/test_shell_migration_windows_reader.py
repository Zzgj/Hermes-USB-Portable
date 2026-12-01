"""Portable fake-API/protocol checks, not native Windows acceptance."""
import base64
import ctypes as C
import importlib.util
import io
import json
from pathlib import Path
import sys
import types
import unittest
from typing import Callable

path = Path(__file__).resolve().parents[2] / 'scripts/shell-migration-windows-reader.py'
spec = importlib.util.spec_from_file_location('migration_windows_reader', path)
assert spec and spec.loader
reader_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reader_module)

class Node:
    serial = 0
    def __init__(self, directory=False, data=b'', reparse=False, links=1):
        Node.serial += 1
        self.number, self.directory, self.data, self.reparse, self.links = Node.serial, directory, data, reparse, links
        self.children, self.change = {}, 1

class FakeAPI:
    def __init__(self):
        self.drive = Node(True); self.root = Node(True); self.assets = Node(True); self.file = Node(data=b'OLD')
        self.drive.children['Portable'] = self.root
        workbench, dist = Node(True), Node(True)
        self.root.children['workbench'] = workbench; workbench.children['dist'] = dist
        dist.children['assets'] = self.assets; self.assets.children['app.js'] = self.file
        self.dist = dist; self.next = 0; self.handles = {}; self.offsets = {}; self.closed = []
        self.before_open: Callable[[str], None] | None = None
        self.after_open: Callable[[str], None] | None = None
        self.after_read: Callable[[], None] | None = None
        self.close_failure: int | None = None
        self.reads = []; self.fs = 'NTFS'
    def hold(self, node):
        self.next += 1; self.handles[self.next] = node; self.offsets[self.next] = 0; return self.next
    def open_drive(self, drive):
        if drive != 'C:\\':
            raise AssertionError('unexpected drive')
        return self.hold(self.drive)
    def filesystem(self, handle):
        return self.fs
    def open_child(self, parent, name, kind):
        if self.before_open:
            self.before_open(name)
        node = self.handles[parent].children.get(name)
        if node is None:
            raise FileNotFoundError()
        handle = self.hold(node)
        if self.after_open:
            self.after_open(name)
        return handle
    def info(self, handle):
        n = self.handles[handle]
        return {'dev':'1','ino':str(n.number),'size':len(n.data),'mtimeMs':str(n.change),'ctimeMs':str(n.change),'nlink':n.links,'directory':n.directory,'reparse':n.reparse}
    def read(self, handle, count):
        node = self.handles[handle]; self.reads.append(node.number); offset = self.offsets[handle]
        data = node.data[offset:offset+count]; self.offsets[handle] += len(data)
        if self.after_read:
            self.after_read()
        return data
    def close(self, handle):
        self.closed.append(handle); del self.handles[handle]
        if self.close_failure == handle:
            raise RuntimeError('synthetic private close error')

class MigrationWindowsReaderTests(unittest.TestCase):
    def test_handle_bound_read_and_cleanup(self):
        api = FakeAPI(); reader = reader_module.WindowsReader('C:\\Portable', api)
        value = reader.access('workbench/dist/assets/app.js', 8)
        self.assertEqual(base64.b64decode(value['content']), b'OLD')
        self.assertIsNone(reader.access('not-present'))
        reader.close(); self.assertFalse(api.handles)
        with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_READER_CLOSED'):
            reader.access('workbench/dist/assets/app.js')

    def test_links_before_or_after_parent_open_never_read_outside(self):
        for timing in ('before_open', 'after_open'):
            with self.subTest(timing=timing):
                api = FakeAPI(); outside = Node(data=b'SYNTHETIC_OUTSIDE'); link = Node(True, reparse=True); link.children['app.js'] = outside
                reader = reader_module.WindowsReader('C:\\Portable', api); injected = []
                def replace(name):
                    if name == 'assets' and not injected:
                        injected.append(True); api.dist.children['assets'] = link
                setattr(api, timing, replace)
                if timing == 'before_open':
                    with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_LINK_REJECTED'):
                        reader.access('workbench/dist/assets/app.js', 8)
                else:
                    self.assertEqual(base64.b64decode(reader.access('workbench/dist/assets/app.js', 8)['content']), b'OLD')
                    with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_LINK_REJECTED'):
                        reader.access('workbench/dist/assets/app.js')
                self.assertTrue(injected); self.assertNotIn(outside.number, api.reads); reader.close(); self.assertFalse(api.handles)

    def test_private_path_aliases_and_bad_roots_refuse(self):
        for root in ['C:\\', '\\\\server\\share\\root', 'C:\\Portable\\..', 'C:\\Portable\\x:ads', 'C:\\Portable\\NUL']:
            with self.assertRaises(reader_module.MigrationError):
                reader_module.WindowsReader(root, FakeAPI())
        api = FakeAPI(); reader = reader_module.WindowsReader('C:\\Portable', api)
        for path in ['../data/.env','workbench//app.js','workbench/a:ads','workbench/CON','workbench/a.']:
            with self.assertRaises(reader_module.MigrationError):
                reader.access(path, 8)
        self.assertEqual(api.reads, []); reader.close()

    def test_hardlink_and_size_limit_refuse_before_read(self):
        for links, limit in [(2, 8), (1, 2)]:
            api = FakeAPI(); api.file.links = links; reader = reader_module.WindowsReader('C:\\Portable', api)
            with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_FILE_INVALID'):
                reader.access('workbench/dist/assets/app.js', limit)
            self.assertEqual(api.reads, []); reader.close(); self.assertFalse(api.handles)

    def test_changed_identity_rejects_after_read(self):
        api = FakeAPI(); reader = reader_module.WindowsReader('C:\\Portable', api)
        api.after_read = lambda: setattr(api.file, 'change', api.file.change + 1)
        with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_CHANGED'):
            reader.access('workbench/dist/assets/app.js', 8)
        reader.close(); self.assertFalse(api.handles)

    def test_cleanup_continues_after_close_failure(self):
        api = FakeAPI(); reader = reader_module.WindowsReader('C:\\Portable', api)
        api.close_failure = api.next + 4  # final file after workbench/dist/assets
        with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_CLOSE_FAILED'):
            reader.access('workbench/dist/assets/app.js', 8)
        reader.close(); self.assertFalse(api.handles)
        self.assertEqual(len(api.closed), len(set(api.closed)))

    def test_non_ntfs_closes_drive_and_refuses(self):
        api = FakeAPI(); api.fs = 'exFAT'
        with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_FILESYSTEM_UNSUPPORTED'):
            reader_module.WindowsReader('C:\\Portable', api)
        self.assertFalse(api.handles)

    def test_native_open_uses_one_parent_relative_existing_no_follow_readonly_contract(self):
        # Only ctypes argument construction is exercised; no Windows DLL runs.
        api = reader_module.WindowsAPI.__new__(reader_module.WindowsAPI); calls = []
        def nt_open(handle, access, attrs, status, alloc, attributes, sharing, disposition, options, ea, length):
            info = C.cast(attrs, C.POINTER(reader_module.OBJECT_ATTRIBUTES)).contents
            calls.append((info.RootDirectory, access, disposition, options, sharing))
            C.cast(handle, C.POINTER(C.c_void_p))[0] = 456; return 0
        api.n = types.SimpleNamespace(NtCreateFile=nt_open)
        self.assertEqual(api.open_child(123, 'assets', 'directory'), 456)
        self.assertEqual(api.open_child(123, 'app.js', 'file'), 456)
        self.assertEqual(calls, [(123,0x1000a0,1,0x200020,7),(123,0x100081,1,0x200060,7)])

    def test_stdio_protocol_success_and_private_error_projection(self):
        api = FakeAPI(); output = io.BytesIO()
        messages = [{'schema':1,'id':1,'op':'open','root':'C:\\Portable'}, {'schema':1,'id':2,'op':'read','path':'workbench/dist/assets/app.js','limit':8}, {'schema':1,'id':3,'op':'close'}]
        encoded = b''.join((json.dumps(m)+'\n').encode() for m in messages)
        self.assertEqual(reader_module.serve(io.BytesIO(encoded), output, lambda: api), 0)
        replies = [json.loads(line) for line in output.getvalue().splitlines()]
        self.assertEqual(base64.b64decode(replies[1]['result']['content']), b'OLD'); self.assertTrue(replies[-1]['result']['closed']); self.assertFalse(api.handles)
        api = FakeAPI(); output = io.BytesIO(); messages[1]['path'] = '../SYNTHETIC_PRIVATE'
        encoded = b''.join((json.dumps(m)+'\n').encode() for m in messages)
        self.assertEqual(reader_module.serve(io.BytesIO(encoded), output, lambda: api), 1)
        self.assertNotIn(b'SYNTHETIC_PRIVATE', output.getvalue()); self.assertFalse(api.handles)

    def test_bad_frames_and_bool_schema_never_open_target(self):
        for data in [b'x'*4097, b'{}\n', b'{"schema":true,"id":1,"op":"open","root":"C:\\\\Portable"}\n']:
            called = []; output = io.BytesIO()
            self.assertEqual(reader_module.serve(io.BytesIO(data), output, lambda: called.append(True)), 1)
            self.assertEqual(called, [])

    @unittest.skipIf(sys.platform == 'win32', 'non-Windows rejection only; no target opened')
    def test_native_api_unavailable_off_windows(self):
        with self.assertRaisesRegex(reader_module.MigrationError, 'MIGRATION_CONFINED_READER_UNAVAILABLE'):
            reader_module.WindowsAPI()

if __name__ == '__main__':
    unittest.main()
