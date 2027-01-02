"""Exercise the packaged launcher without network calls or real account state."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch, Mock

spec = importlib.util.spec_from_file_location('launcher', Path(__file__).parents[1]/'scripts/alx-r5.py')
cli = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cli)

class Launch(unittest.TestCase):
    def test_sign_in_reuse_and_revoke(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, HOME=tmp), \
                patch.object(cli.sys.stdin, 'isatty', return_value=True), \
                patch.object(cli.os, 'execv', side_effect=SystemExit(0)) as run, \
                patch.object(cli.getpass, 'getpass', return_value='a'*32), \
                patch.object(cli, 'approve', side_effect=[{'authorized':True,'token':'b'*32},{'authorized':True},None,None]) as grant:
            for _ in range(2):
                with self.assertRaises(SystemExit) as stop:
                    cli.main(['platform'])
                self.assertEqual(stop.exception.code,0)
            self.assertEqual([x.args for x in grant.call_args_list],[('a'*32,),('b'*32,)])
            path = Path(tmp)/'.local/state/alx-cli-r5/session'
            self.assertEqual(path.stat().st_mode & 0o777,0o600)
            with self.assertRaisesRegex(SystemExit,'expired'):
                cli.main(['platform'])
            self.assertEqual(run.call_count,2)
            self.assertFalse(path.exists())

    def test_server_failures_and_request_scope(self):
        with patch.object(cli.http.client,'HTTPSConnection') as connect:
            response = connect.return_value.getresponse.return_value
            for status, message in [(429,'Too many'),(503,'unavailable'),(302,'unavailable')]:
                response.status = status
                with self.assertRaisesRegex(SystemExit,message):
                    cli.approve('a'*32)
            response.status=200
            response.read.return_value=b'{"authorized":false}'
            with self.assertRaisesRegex(SystemExit,'Unexpected'):
                cli.approve('a'*32)
            self.assertEqual(json.loads(connect.return_value.request.call_args.args[2]), {'token':'a'*32,'release':'r5'})
            connect.return_value.request.side_effect=TimeoutError
            with self.assertRaisesRegex(SystemExit,'network'):
                cli.approve('a'*32)

if __name__ == '__main__':
    unittest.main()
