"""Generate a local marketplace under runs/ from the canonical skill."""
from pathlib import Path
import json
import re
import shutil
from portable import package

root=Path(__file__).resolve().parents[1]
source=root/'skill'
market=root/'runs/plugin-preview'
plugin=market/'plugins/namewrecker'
skill=plugin/'skills/namewrecker'
skill.mkdir(parents=True,exist_ok=True)
def write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,indent=2)+'\n')

version=json.loads((source/'package.json').read_text())['version']
write(plugin/'plugin.json',{'$schema':'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    'name':'namewrecker','version':version,'description':'Decide whether to rename, explore three brand directions and export editable posters to Namewrecker Studio.'})
write(market/'.agents/plugins/marketplace.json',{'name':'namewrecker-community','plugins':[
    {'name':'namewrecker','source':{'source':'local','path':'./plugins/namewrecker'},
     'policy':{'installation':'AVAILABLE','authentication':'ON_INSTALL'},'category':'Productivity'}]})
shutil.copyfile(source/'LICENSE',plugin/'LICENSE')
text=(source/'SKILL.md').read_text().split('- Use Node 20+')[0].rstrip()
text+='\n\nThis conversational edition has no bundled command-line tools. Mark unavailable checks as unverified.\n'
(skill/'SKILL.md').write_text(text)
for guide in (source/'references').glob('*.md'):
    target=skill/'references'/guide.name
    target.parent.mkdir(exist_ok=True)
    shutil.copyfile(guide,target)
for link in re.findall(r'\]\((references/[^)]+)\)',text):
    if not (skill/link).is_file():
        raise ValueError(link)
print(market)
print(package(plugin,root/"runs"))
