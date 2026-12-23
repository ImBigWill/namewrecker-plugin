import json
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from portable import package


class Portable(unittest.TestCase):
    def test_clean_and_repeatable(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            skill=root/'skills/namewrecker'
            refs=skill/'references'
            refs.mkdir(parents=True)
            (root/'LICENSE').write_text('Example')
            (root/'plugin.json').write_text(json.dumps({'version':'1.0.0'}))
            (skill/'SKILL.md').write_text('---\nname: namewrecker\ndescription: Example\n---\n[read](references/help.md)')
            (skill/'secret.txt').write_text('private')
            with self.assertRaises(ValueError):
                package(root,root)
            (refs/'help.md').write_text('Help')
            path=package(root,root)
            first=path.read_bytes()
            self.assertEqual(package(root,root).read_bytes(),first)
            with ZipFile(path) as z:
                self.assertEqual(z.namelist(),['namewrecker/SKILL.md','namewrecker/references/help.md','namewrecker/LICENSE'])
