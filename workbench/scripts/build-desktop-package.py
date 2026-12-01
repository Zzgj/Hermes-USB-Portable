"""Build the independent Windows Electron window over the existing installer.

Only verified local archives and a clean history-free source commit are consumed.
No runtime installation, network fetch, EXE execution or signing occurs here.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import zipfile


def verify_pe(data):
    if len(data) < 256 or data[:2] != b'MZ':
        raise ValueError('DESKTOP_PE_INVALID')
    offset = struct.unpack_from('<I', data, 60)[0]
    if offset + 96 > len(data) or data[offset:offset + 4] != b'PE\0\0':
        raise ValueError('DESKTOP_PE_INVALID')
    if (struct.unpack_from('<H', data, offset + 4)[0] != 0x8664 or
            struct.unpack_from('<H', data, offset + 24)[0] != 0x20b or
            struct.unpack_from('<H', data, offset + 24 + 68)[0] != 2):
        raise ValueError('DESKTOP_WINDOWS_X64_GUI_REQUIRED')


def build(repository, archives, electron_archive, output):
    repository, archives, electron_archive, output = map(lambda p: Path(p).resolve(),
                                                         (repository, archives, electron_archive, output))
    if output.exists() or output == repository or repository in output.parents:
        raise ValueError('NEW_EXTERNAL_OUTPUT_REQUIRED')
    def git(*args):
        return subprocess.check_output(['git', '-C', str(repository), *args])
    expected_commit = git('rev-parse', 'HEAD').decode().strip()
    lock_bytes = git('show', expected_commit + ':manifests/installer-desktop-runtime.json')
    lock = json.loads(lock_bytes)
    if lock['schema'] != 1 or lock['product'] != 'electron' or lock['platform'] != 'win32-x64':
        raise ValueError('DESKTOP_LOCK_INVALID')
    payload = electron_archive.read_bytes()
    if len(payload) != lock['size'] or hashlib.sha256(payload).hexdigest() != lock['sha256']:
        raise ValueError('DESKTOP_ARCHIVE_IDENTITY_MISMATCH')
    if lock['projection'] != {'electron.exe': 'Hermes-Installer.exe', 'electron_wer.dll': 'Hermes-Installer_wer.dll'} or lock['omit'] != ['resources/default_app.asar']:
        raise ValueError('DESKTOP_PROJECTION_INVALID')
    spec = importlib.util.spec_from_file_location('desktop_online_builder', repository / 'workbench/scripts/build-online-package.py')
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    scratch = Path(tempfile.mkdtemp(prefix='desktop-package-', dir=os.environ['TMPDIR']))
    base = module.build(repository, archives, scratch / 'base')
    if base['projectCommit'] != expected_commit:
        raise ValueError('SOURCE_CHANGED_DURING_BUILD')
    version = base['version']
    root = scratch / 'base' / version
    vendor = scratch / 'electron'
    module.extract_locked(electron_archive, vendor, 'zip')
    verify_pe((vendor / 'electron.exe').read_bytes())
    if (vendor / 'version').read_text().strip() != lock['version']:
        raise ValueError('DESKTOP_VERSION_MISMATCH')
    projection = {}
    for original in sorted(vendor.rglob('*')):
        if not original.is_file():
            continue
        name = original.relative_to(vendor).as_posix()
        if name in lock['omit']:
            continue
        destination = lock['projection'].get(name, name)
        if not module.material_path(destination):
            raise ValueError('DESKTOP_PATH_INVALID')
        dest = root / destination
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('xb') as stream:
            stream.write(original.read_bytes())
        projection[destination] = name
    app = root / 'resources/app'
    app.mkdir(parents=True)
    commit = base['projectCommit']
    for name in ['package.json', 'main.mjs', 'host.mjs', 'policy.mjs']:
        data = subprocess.check_output(['git', '-C', str(repository), 'show', f'{commit}:workbench/installer-desktop/{name}'])
        (app / name).write_bytes(data)
    (root / 'manifests/installer-desktop-runtime.json').write_bytes(lock_bytes)
    manifest_path = root / 'online-package.json'
    manifest = json.loads(manifest_path.read_text())
    manifest['desktop'] = {'kind': 'electron-window', 'entry': 'Hermes-Installer.exe',
                           'runtimeVersion': lock['version'], 'archiveSha256': lock['sha256'],
                           'runtimeProjection': projection, 'projectSigned': False,
                           'windowsAcceptance': 'not-executed-by-builder'}
    manifest['files'] = []
    namespace = set()
    for path in sorted(root.rglob('*')):
        if not path.is_file() or path == manifest_path:
            continue
        name = path.relative_to(root).as_posix()
        if name.casefold() in namespace:
            raise ValueError('DESKTOP_NAMESPACE_COLLISION')
        namespace.add(name.casefold())
        data = path.read_bytes()
        manifest['files'].append({'path': name, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
    manifest_path.write_text(json.dumps(manifest, indent=2) + '\n')
    if git('rev-parse', 'HEAD').decode().strip() != expected_commit or git('status', '--porcelain=v1', '--untracked-files=all'):
        raise ValueError('SOURCE_CHANGED_DURING_BUILD')
    output.mkdir()
    archive = output / (version + '.zip')
    with zipfile.ZipFile(archive, 'x', zipfile.ZIP_DEFLATED, compresslevel=6) as zipped:
        for path in sorted(root.rglob('*')):
            if path.is_file():
                zipped.write(path, version + '/' + path.relative_to(root).as_posix())
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    (output / (archive.name + '.sha256')).write_text(digest + '  ' + archive.name + '\n')
    return {'archive': str(archive), 'sha256': digest, 'projectCommit': commit,
            'status': 'built-not-verified', 'scratch': str(scratch), 'release_ready': False}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    for name in ['repository', 'archives', 'electron-archive', 'output']:
        parser.add_argument('--' + name, required=True)
    args = parser.parse_args()
    print(json.dumps(build(args.repository, args.archives, args.electron_archive, args.output)))
