"""Build a reproducible scripts-free ZIP from the generated plugin."""
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


def package(plugin,output):
    skill=plugin.resolve()/'skills/namewrecker'
    source=(skill/'SKILL.md').read_text()
    if not source.startswith('---\nname: namewrecker\ndescription: ') or len(source.splitlines())>500:
        raise ValueError('Check skill metadata and length')
    files=[skill/'SKILL.md',*sorted((skill/'references').glob('*.md'))]
    for file in files:
        if file.is_symlink() or not file.resolve().is_relative_to(skill.resolve()):
            raise ValueError(file)
        for link in re.findall(r'\]\(([^)]+\.md)\)',file.read_text()):
            if (file.parent/link).resolve() not in files:
                raise ValueError(link)
    version=json.loads((plugin/'plugin.json').read_text())['version']
    path=output/f'namewrecker-portable-{version}.zip'
    with ZipFile(path,'w') as bundle:
        for file in files+[plugin/'LICENSE']:
            name='LICENSE' if file.name=='LICENSE' else file.relative_to(skill).as_posix()
            bundle.writestr(ZipInfo('namewrecker/'+name),file.read_bytes(),compress_type=ZIP_DEFLATED)
    return path
