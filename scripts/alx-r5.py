#!/usr/bin/python3 -I
"""Account-aware pilot launcher. Never submit arguments, environment or inventory."""
import getpass
import http.client
import json
import os
from pathlib import Path
import re
import sys
import tempfile

CLIENT = '/usr/libexec/alx-cli-r5/alx'
ACCOUNT = 'https://alilabsx.com/client/#/cli'
TOKEN = re.compile(r'[A-Za-z0-9_-]{32}')

def approve(token):
    server = http.client.HTTPSConnection('novaops.alilabsx.com',timeout=10)
    try:
        server.request('POST','/api/public/client/cli/launch',
                       json.dumps({'token':token,'release':'r5'}),
                       {'Content-Type':'application/json','Origin':'https://alilabsx.com'})
        response = server.getresponse()
        if response.status == 401:
            return None
        if response.status == 429:
            raise SystemExit('Too many attempts. Wait a minute and try again.')
        if response.status != 200:
            raise SystemExit('ALX pilot unavailable (HTTP %d). Check service availability or contact support.' % response.status)
        data = json.loads(response.read(4096))
        if not isinstance(data,dict) or data.get('authorized') is not True:
            raise SystemExit('Unexpected ALX service response. Launch cancelled.')
        return data
    except (OSError,http.client.HTTPException,ValueError):
        raise SystemExit('Could not verify ALX access. Check your network, system clock and service status, then retry.')
    finally:
        server.close()

def main(args):
    if os.geteuid() == 0:
        raise SystemExit('Run alx-r5 as your regular user, without sudo.')
    if args in (['--version'],['--help'],['-h'],['-V']):
        os.execv(CLIENT,[CLIENT,*args])
    folder = Path.home()/'.local/state/alx-cli-r5'
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if folder.is_symlink() or folder.stat().st_uid != os.getuid() or folder.stat().st_mode & 0o077:
        raise SystemExit('The ALX state directory must be private to your user.')
    session = folder/'session'
    if args == ['pilot-logout']:
        session.unlink(missing_ok=True)
        print('Local pilot session removed. Revoke access at '+ACCOUNT)
        return
    if session.is_symlink():
        raise SystemExit('Unexpected session file. Run alx-r5 pilot-logout.')
    token = session.read_text() if session.exists() else ''
    if token and TOKEN.fullmatch(token) and approve(token):
        os.execv(CLIENT,[CLIENT,*args])
    session.unlink(missing_ok=True)
    print('ALX CLI R5 pilot. Sign in at '+ACCOUNT, file=sys.stderr)
    print('ALX records your account, release and authorization time for each launch. No command arguments or inventory sent.',file=sys.stderr)
    if not sys.stdin.isatty():
        raise SystemExit('Open an interactive terminal to sign in first.')
    code = getpass.getpass('One-time CLI code (never enter your password): ').strip()
    data = approve(code) if TOKEN.fullmatch(code) else None
    if not data or not isinstance(data.get('token'),str) or not TOKEN.fullmatch(data['token']):
        raise SystemExit('Invalid or expired code. Request a new code in your ALX account.')
    with tempfile.NamedTemporaryFile(mode='w',dir=folder,delete=False) as out:
        out.write(data['token'])
    os.replace(out.name,session)
    os.execv(CLIENT,[CLIENT,*args])

if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except (KeyboardInterrupt,EOFError):
        raise SystemExit('Sign-in cancelled.')
    except OSError:
        raise SystemExit('Could not start ALX. Check package installation and local state directory permissions.')
