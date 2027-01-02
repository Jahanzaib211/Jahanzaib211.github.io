"""Build the client-only Debian preview from a verified R5 workspace, without installing it."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

release = Path(sys.argv[1]).resolve()
source = release / 'source'
binary = release / 'bin/alx'
if hashlib.sha256(binary.read_bytes()).hexdigest() != 'c42e50087b393256a1426fe2b08dabb18e77a2c26a60db03a6029541dd380baf':
    raise SystemExit('Unrecognized R5 client')
output = Path('public/downloads/alx-cli-r5_0.1.0~r5_amd64.deb')
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    root.chmod(0o755)
    control = root / 'DEBIAN'
    control.mkdir()
    (control / 'control').write_text("""Package: alx-cli-r5
Version: 0.1.0~r5
Section: utils
Priority: optional
Architecture: amd64
Maintainer: ALI LABS X <Jahanzaib@alilabsx.com>
Depends: python3, ca-certificates, libc6 (>= 2.39), libgcc-s1 (>= 10)
Description: ALX Linux infrastructure CLI R5 preview
 Client only. Launch approval requires an online ALX account.
 Protected commands require a separately provisioned matching local ALX service.
""")
    launcher = root / 'usr/bin/alx-r5'
    launcher.parent.mkdir(parents=True)
    shutil.copyfile('scripts/alx-r5.py', launcher)
    launcher.chmod(0o755)
    dest = root / 'usr/libexec/alx-cli-r5/alx'
    dest.parent.mkdir(parents=True)
    shutil.copyfile(binary, dest)
    dest.chmod(0o755)
    docs = root / 'usr/share/doc/alx-cli-r5'
    docs.mkdir(parents=True)
    (docs / 'README').write_text("""ALX CLI R5 unsigned engineering preview. Run as a normal user.
Use alx-r5 --version and alx-r5 --help. For alx-r5 platform, sign in
at https://alilabsx.com/client/#/cli and enter a code when prompted.
Each approval records user ID, R5 release and time. Revoke via the portal.
Use alx-r5 pilot-logout to clear your cached grant.
Protected commands require a separately provisioned ALX owner service.
No services or credentials are installed. Use alx-r5 in place of alx in help.
""")
    notices = source / 'docs/third-party'
    texts = ['ALI LABS X (PRIVATE) LIMITED. Proprietary ALX client. Third-party notices follow.']
    for name in ['codex-display-safety/LICENSE','codex-display-safety/NOTICE','search-fzf-LICENSE.txt']:
        texts.append((notices / name).read_text())
    tree = subprocess.check_output(['cargo','tree','--locked','--offline','--edges','normal','--prefix','none','--format','{p} {l}'], cwd=source, text=True)
    registry = Path.home()/'.cargo/registry/src'
    for row in sorted(set(tree.replace(' (*)','').splitlines())):
        if row.startswith('alx-platform '):
            continue
        name, version, *_ = row.split()
        folder = next(registry.glob('*/'+name+'-'+version[1:]))
        texts.append(row)
        for path in sorted(folder.iterdir()):
            if path.name.upper().startswith(('LICENSE','LICENCE','COPYING','NOTICE','COPYRIGHT')) and path.is_file():
                texts.append(path.read_text(errors='replace'))
    for path in sorted((notices/'pilot28/crate-candidate-notices/texts').glob('*.txt')):
        texts.append(path.read_text())
    (docs/'copyright').write_text('\n\n'.join(dict.fromkeys(texts)))
    subprocess.run(['dpkg-deb','--root-owner-group','-Zxz','-z6','--build',root,output],
                   env=dict(os.environ,SOURCE_DATE_EPOCH='1798848000'),check=True)
output.with_suffix('.deb.sha256').write_text(hashlib.sha256(output.read_bytes()).hexdigest()+'  '+output.name+'\n')
