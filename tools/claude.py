"""Write the committed Claude Code plugin from the desktop build. Run plugin.py and desktop.py first."""
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins/claude-code"

def build():
    preview = ROOT / "runs/plugin-preview/plugins/namewrecker"
    output = ROOT / "runs/desktop"
    version = json.loads((ROOT / "skill/package.json").read_text())["version"]
    if json.loads((preview / "plugin.json").read_text())["version"] != version:
        raise ValueError("Regenerate the plugin preview first")
    details = json.loads((ROOT / "interactive/plugin.json").read_text())
    manifest = {
        "name": "namewrecker",
        "displayName": "Namewrecker",
        "version": version,
        "description": details["description"],
        "author": {"name": "Lovable Gazelle", "url": "https://lovablegazelle.com/"},
        "homepage": "https://namewrecker.com/",
        "repository": "https://github.com/ImBigWill/namewrecker-plugin",
        "license": "MIT",
        "keywords": ["naming", "branding", "brand-identity"],
    }
    servers = {"mcpServers": {"namewrecker": {
        "command": "node", "args": ["${CLAUDE_PLUGIN_ROOT}/server.mjs"]}}}
    if PLUGIN.exists():
        shutil.rmtree(PLUGIN)
    shutil.copytree(preview / "skills", PLUGIN / "skills")
    (PLUGIN / ".claude-plugin").mkdir()
    for path, data in [(".claude-plugin/plugin.json", manifest), (".mcp.json", servers)]:
        (PLUGIN / path).write_text(json.dumps(data, indent=2) + "\n")
    for file in [preview / "LICENSE", output / "THIRD-PARTY-NOTICES.txt", output / "server.mjs", output / "widget.html"]:
        shutil.copyfile(file, PLUGIN / file.name)
    shutil.copyfile(ROOT / "interactive/claude.md", PLUGIN / "README.md")
    return PLUGIN

if __name__ == "__main__":
    print(build())
