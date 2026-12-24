"""Build the Codex ZIP and the committed copy that Codex installs from GitHub."""
import json
from pathlib import Path
import shutil
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "Namewrecker/desktop/namewrecker/"

def build():
    source = ROOT / "interactive"
    preview = ROOT / "runs/plugin-preview/plugins/namewrecker"
    version = json.loads((ROOT / "skill/package.json").read_text())["version"]
    if json.loads((preview / "plugin.json").read_text())["version"] != version:
        raise ValueError("Regenerate the plugin preview first")
    output = ROOT / "runs/desktop"
    output.mkdir(exist_ok=True)
    subprocess.run(["node", "build-desktop.mjs"], cwd=source, check=True)
    plugin = json.loads((source / "plugin.json").read_text())
    plugin["version"] = version
    marketplace = json.loads((ROOT / "runs/plugin-preview/.agents/plugins/marketplace.json").read_text())
    marketplace["interface"] = {"displayName": "Namewrecker by Lovable Gazelle"}
    marketplace["plugins"][0]["source"]["path"] = "./desktop/namewrecker"
    def encode(data):
        return (json.dumps(data, indent=2) + "\n").encode()
    files = {
        "Namewrecker/.agents/plugins/marketplace.json": encode(marketplace),
        PREFIX+"plugin.json": encode(plugin),
        PREFIX+"mcp.json": (source / "mcp.json").read_bytes(),
        PREFIX+"LICENSE": (preview / "LICENSE").read_bytes(),
        PREFIX+"THIRD-PARTY-NOTICES.txt": (output / "THIRD-PARTY-NOTICES.txt").read_bytes(),
        PREFIX+"server.mjs": (output / "server.mjs").read_bytes(),
        PREFIX+"widget.html": (output / "widget.html").read_bytes(),
    }
    for f in (preview / "skills/namewrecker").rglob("*.md"):
        files[PREFIX+f.relative_to(preview).as_posix()] = f.read_bytes()
    path = ROOT / "runs" / f"Namewrecker-Desktop-{version}.zip"
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    # The root marketplace points here so Codex can install from the repository.
    committed = ROOT / "plugins/codex"
    if committed.exists():
        shutil.rmtree(committed)
    for name, data in files.items():
        if name.startswith(PREFIX):
            target = committed / name.removeprefix(PREFIX)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    marketplace["plugins"][0]["source"]["path"] = "./plugins/codex"
    root_market = ROOT / ".agents/plugins/marketplace.json"
    root_market.parent.mkdir(parents=True, exist_ok=True)
    root_market.write_bytes(encode(marketplace))
    return path

if __name__ == "__main__":
    print(build())
