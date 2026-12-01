"""Experimental read-only Windows handle reader; no target imports or writes.
Run only via a trusted external Python with -I -B. Local NTFS only; native
Windows acceptance remains separate from fake-API tests on other platforms.
"""
import base64
import ctypes as C
import json
import re
import sys
from typing import NoReturn

MAX_FILE = 8 * 1024 * 1024
MAX_TOTAL = 64 * 1024 * 1024
REPARSE = 0x400
DIRECTORY = 0x10

class MigrationError(Exception):
    pass

def fail(reason) -> NoReturn:
    raise MigrationError(reason)

def component(name, ascii_only=False):
    if (not isinstance(name, str) or not name or len(name) > 255 or name in ('.', '..')
            or name.endswith(('.', ' ')) or re.search(r'[\x00-\x1f<>:"/\\|?*]', name)
            or re.match(r'^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)', name, re.I)
            or (ascii_only and not re.fullmatch(r'[A-Za-z0-9_.-]+', name))):
        fail('MIGRATION_PATH_REJECTED')
    return name

def root_parts(root):
    if not isinstance(root, str) or len(root) > 240 or not re.match(r'^[A-Za-z]:\\[^\\]', root):
        fail('MIGRATION_ROOT_INVALID')
    parts = root[3:].split('\\')
    for part in parts:
        component(part)
    return root[:3], parts

def relative_parts(path):
    if not isinstance(path, str) or len(path) > 240:
        fail('MIGRATION_PATH_REJECTED')
    return [component(part, True) for part in path.split('/')]

class UNICODE_STRING(C.Structure):
    _fields_ = [('Length', C.c_uint16), ('MaximumLength', C.c_uint16), ('Buffer', C.c_void_p)]
class OBJECT_ATTRIBUTES(C.Structure):
    _fields_ = [('Length', C.c_uint32), ('RootDirectory', C.c_void_p), ('ObjectName', C.POINTER(UNICODE_STRING)), ('Attributes', C.c_uint32), ('SecurityDescriptor', C.c_void_p), ('SecurityQualityOfService', C.c_void_p)]
class IO_STATUS(C.Structure):
    _fields_ = [('StatusOrPointer', C.c_void_p), ('Information', C.c_size_t)]
class FILETIME(C.Structure):
    _fields_ = [('Low', C.c_uint32), ('High', C.c_uint32)]
class FILE_INFO(C.Structure):
    _fields_ = [('Attributes', C.c_uint32), ('Creation', FILETIME), ('Access', FILETIME), ('Write', FILETIME), ('Volume', C.c_uint32), ('SizeHigh', C.c_uint32), ('SizeLow', C.c_uint32), ('Links', C.c_uint32), ('IndexHigh', C.c_uint32), ('IndexLow', C.c_uint32)]
class BASIC_INFO(C.Structure):
    _fields_ = [('Creation', C.c_int64), ('Access', C.c_int64), ('Write', C.c_int64), ('Change', C.c_int64), ('Attributes', C.c_uint32)]

class WindowsAPI:
    def __init__(self):
        if sys.platform != 'win32':
            fail('MIGRATION_CONFINED_READER_UNAVAILABLE')
        loader = getattr(C, 'WinDLL', None)
        if loader is None:
            fail('MIGRATION_CONFINED_READER_UNAVAILABLE')
        self.k = loader('kernel32', use_last_error=True)
        self.n = loader('ntdll')
        signatures = [
            ('CreateFileW', [C.c_wchar_p,C.c_uint32,C.c_uint32,C.c_void_p,C.c_uint32,C.c_uint32,C.c_void_p], C.c_void_p),
            ('GetDriveTypeW', [C.c_wchar_p], C.c_uint32),
            ('GetFileType', [C.c_void_p], C.c_uint32),
            ('GetVolumeInformationByHandleW', [C.c_void_p,C.c_wchar_p,C.c_uint32,C.c_void_p,C.c_void_p,C.c_void_p,C.c_wchar_p,C.c_uint32], C.c_int),
            ('GetFileInformationByHandle', [C.c_void_p,C.POINTER(FILE_INFO)], C.c_int),
            ('GetFileInformationByHandleEx', [C.c_void_p,C.c_int,C.c_void_p,C.c_uint32], C.c_int),
            ('ReadFile', [C.c_void_p,C.c_void_p,C.c_uint32,C.POINTER(C.c_uint32),C.c_void_p], C.c_int),
            ('CloseHandle', [C.c_void_p], C.c_int),
        ]
        for name, args, result in signatures:
            fn = getattr(self.k, name); fn.argtypes = args; fn.restype = result
        self.n.NtCreateFile.argtypes = [C.POINTER(C.c_void_p),C.c_uint32,C.POINTER(OBJECT_ATTRIBUTES),C.POINTER(IO_STATUS),C.c_void_p,C.c_uint32,C.c_uint32,C.c_uint32,C.c_uint32,C.c_void_p,C.c_uint32]
        self.n.NtCreateFile.restype = C.c_int32

    def open_drive(self, drive):
        if self.k.GetDriveTypeW(drive) not in (2, 3):
            fail('MIGRATION_LOCAL_VOLUME_REQUIRED')
        handle = self.k.CreateFileW('\\\\?\\' + drive, 0x80 | 0x20, 7, None, 3, 0x02000000 | 0x00200000, None)
        if handle in (None, C.c_void_p(-1).value):
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        return handle

    def filesystem(self, handle):
        name = C.create_unicode_buffer(32)
        if not self.k.GetVolumeInformationByHandleW(handle, None, 0, None, None, None, name, 32):
            fail('MIGRATION_FILESYSTEM_UNCONFIRMED')
        return name.value

    def open_child(self, parent, name, kind):
        # Single component only, rooted at a held directory. FILE_OPEN means
        # existing only; OPEN_REPARSE_POINT prevents traversal of the final link.
        component(name)
        buffer = C.create_unicode_buffer(name)
        length = len(name.encode('utf-16-le'))
        text = UNICODE_STRING(length, length + 2, C.cast(buffer, C.c_void_p))
        attrs = OBJECT_ATTRIBUTES(C.sizeof(OBJECT_ATTRIBUTES), parent, C.pointer(text), 0x40, None, None)
        handle, status = C.c_void_p(), IO_STATUS()
        # Directory opens are metadata-only and type-checked through the returned
        # handle before descent. Avoid relying on undocumented combinations of
        # FILE_DIRECTORY_FILE with other options in the user-mode API contract.
        options = 0x00200000 | 0x20 | (0x40 if kind == 'file' else 0)
        access = 0x80 | 0x100000 | (1 if kind == 'file' else 0x20 if kind == 'directory' else 0)
        code = self.n.NtCreateFile(C.byref(handle), access, C.byref(attrs), C.byref(status), None, 0, 7, 1, options, None, 0)
        if code < 0:
            if code & 0xffffffff in (0xc0000034, 0xc000003a):
                raise FileNotFoundError()
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        if not handle.value:
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        return handle.value

    def info(self, handle):
        if self.k.GetFileType(handle) != 1:
            fail('MIGRATION_FILE_INVALID')
        data, basic = FILE_INFO(), BASIC_INFO()
        if not self.k.GetFileInformationByHandle(handle, C.byref(data)) or not self.k.GetFileInformationByHandleEx(handle, 0, C.byref(basic), C.sizeof(basic)):
            fail('MIGRATION_NATIVE_STAT_FAILED')
        return {'dev':str(data.Volume), 'ino':str((data.IndexHigh << 32) | data.IndexLow), 'size':(data.SizeHigh << 32) | data.SizeLow, 'mtimeMs':str(basic.Write), 'ctimeMs':str(basic.Change), 'nlink':data.Links, 'directory':bool(data.Attributes & DIRECTORY), 'reparse':bool((data.Attributes | basic.Attributes) & REPARSE)}

    def read(self, handle, count):
        buffer, read = C.create_string_buffer(count), C.c_uint32()
        if not self.k.ReadFile(handle, buffer, count, C.byref(read), None):
            fail('MIGRATION_NATIVE_READ_FAILED')
        return buffer.raw[:read.value]

    def close(self, handle):
        if not self.k.CloseHandle(handle):
            fail('MIGRATION_CLOSE_FAILED')

class WindowsReader:
    def __init__(self, root, api):
        drive, parts = root_parts(root)
        self.api, self.handles, self.closed = api, [], False
        try:
            self.handles.append(api.open_drive(drive))
            self.guard(api.info(self.handles[-1]), True)
            if api.filesystem(self.handles[-1]) != 'NTFS':
                fail('MIGRATION_FILESYSTEM_UNSUPPORTED')
            for part in parts:
                self.handles.append(api.open_child(self.handles[-1], part, 'directory'))
                self.guard(api.info(self.handles[-1]), True)
        except Exception:
            self.close()
            raise

    @staticmethod
    def guard(info, directory=None):
        if info['reparse']:
            fail('MIGRATION_LINK_REJECTED')
        if directory is not None and info['directory'] != directory:
            fail('MIGRATION_FILE_INVALID')

    def close_handles(self, handles):
        failed = False
        for handle in reversed(handles):
            try:
                self.api.close(handle)
            except Exception:
                failed = True
        if failed:
            fail('MIGRATION_CLOSE_FAILED')

    def access(self, path, limit=None):
        if self.closed:
            fail('MIGRATION_READER_CLOSED')
        parts, handles = relative_parts(path), []
        if limit is not None and (type(limit) is not int or not 0 <= limit <= MAX_FILE):
            fail('MIGRATION_LIMIT_INVALID')
        parent = self.handles[-1]
        try:
            for part in parts[:-1]:
                parent = self.api.open_child(parent, part, 'directory'); handles.append(parent)
                self.guard(self.api.info(parent), True)
            handle = self.api.open_child(parent, parts[-1], 'any' if limit is None else 'file'); handles.append(handle)
            before = self.api.info(handle); self.guard(before, None if limit is None else False)
            if limit is None:
                return before
            if before['nlink'] != 1 or not 0 <= before['size'] <= limit:
                fail('MIGRATION_FILE_INVALID')
            chunks, remaining = [], before['size'] + 1
            while remaining:
                part = self.api.read(handle, min(remaining, 65536))
                if not part:
                    break
                chunks.append(part); remaining -= len(part)
            data = b''.join(chunks)
            after = self.api.info(handle)
            if before != after or len(data) != before['size']:
                fail('MIGRATION_CHANGED')
            return {'content':base64.b64encode(data).decode('ascii'), 'identity':after}
        except FileNotFoundError:
            if limit is None:
                return None
            fail('MIGRATION_NATIVE_OPEN_FAILED')
        finally:
            self.close_handles(handles)

    def close(self):
        if not self.closed:
            self.closed = True
            self.close_handles(self.handles)

REASONS = set('MIGRATION_CONFINED_READER_UNAVAILABLE MIGRATION_PATH_REJECTED MIGRATION_ROOT_INVALID MIGRATION_LOCAL_VOLUME_REQUIRED MIGRATION_NATIVE_OPEN_FAILED MIGRATION_FILESYSTEM_UNCONFIRMED MIGRATION_FILESYSTEM_UNSUPPORTED MIGRATION_FILE_INVALID MIGRATION_NATIVE_STAT_FAILED MIGRATION_NATIVE_READ_FAILED MIGRATION_CLOSE_FAILED MIGRATION_LINK_REJECTED MIGRATION_READER_CLOSED MIGRATION_LIMIT_INVALID MIGRATION_CHANGED MIGRATION_PROTOCOL_INVALID MIGRATION_LIMIT_EXCEEDED'.split())

def serve(input_stream, output_stream, api_factory=WindowsAPI):
    reader, request_id, total = None, 0, 0
    def reply(value):
        output_stream.write((json.dumps(value,separators=(',',':'))+'\n').encode('utf-8')); output_stream.flush()
    try:
        for expected in range(1, 4097):
            line = input_stream.readline(4097)
            if not line or len(line) > 4096 or not line.endswith(b'\n'):
                fail('MIGRATION_PROTOCOL_INVALID')
            message = json.loads(line.decode('utf-8'))
            if not isinstance(message, dict) or type(message.get('id')) is not int or message['id'] != expected or type(message.get('schema')) is not int or message['schema'] != 1:
                fail('MIGRATION_PROTOCOL_INVALID')
            request_id = expected; op = message.get('op')
            keys = {'open':{'schema','id','op','root'},'stat':{'schema','id','op','path'},'read':{'schema','id','op','path','limit'},'close':{'schema','id','op'}}
            if op not in keys or set(message) != keys[op] or (reader is None) != (op == 'open'):
                fail('MIGRATION_PROTOCOL_INVALID')
            if op == 'open':
                reader = WindowsReader(message['root'], api_factory()); result = {'opened':True,'filesystem':'NTFS'}
            elif op == 'close':
                assert reader is not None
                reader.close(); reader = None; reply({'schema':1,'id':request_id,'ok':True,'result':{'closed':True}}); return 0
            elif op == 'read':
                assert reader is not None
                limit = message['limit']
                if type(limit) is not int or limit < 0 or limit > min(MAX_FILE, MAX_TOTAL-total):
                    fail('MIGRATION_LIMIT_EXCEEDED')
                result = reader.access(message['path'], limit); total += result['identity']['size']
            else:
                assert reader is not None
                result = reader.access(message['path'])
            reply({'schema':1,'id':request_id,'ok':True,'result':result})
        fail('MIGRATION_LIMIT_EXCEEDED')
    except Exception as error:
        reason = str(error) if isinstance(error, MigrationError) and str(error) in REASONS else 'MIGRATION_PROTOCOL_INVALID'
        try:
            reply({'schema':1,'id':request_id,'ok':False,'reason':reason})
        except Exception:
            pass
        return 1
    finally:
        if reader is not None:
            try:
                reader.close()
            except Exception:
                pass

if __name__ == '__main__':
    if sys.argv[1:] != ['--stdio']:
        sys.exit(1)
    sys.exit(serve(sys.stdin.buffer, sys.stdout.buffer))
