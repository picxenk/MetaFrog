from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
files = {
    "metafrog.mjs": root / "src/index.js",
    "LICENSE": root / "LICENSE",
}
for name in ("README.md", "AGENTS.md", "API.md", "index.html", "language.mjs", "engine.mjs", "main.mjs"):
    files[name] = root / "starter" / name

with ZipFile(root / "metafrog-starter.zip", "w") as archive:
    for name, path in files.items():
        entry = ZipInfo("metafrog-starter/" + name)
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
