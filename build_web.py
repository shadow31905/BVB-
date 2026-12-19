from pathlib import Path
import hashlib, json, shutil, subprocess, sys
root = Path(__file__).resolve().parent
subprocess.run([sys.executable, str(root / "build_current.py")], cwd=root, check=True)
cfg = json.loads((root / "current.json").read_text(encoding="utf-8"))
original = (root / cfg["entry"]).read_bytes()
anchor = b"<script>\nconst NEXUS_ARCADE585_SOURCE="
if original.count(anchor) != 1:
    raise RuntimeError("Unexpected main script structure; review the web packager.")
start = original.index(anchor)
end = original.rfind(b"</script>")
if end <= start or b"</script>" in original[start+8:end]:
    raise RuntimeError("Unexpected closing script tag.")
script = original[start+len(b"<script>"):end]
digest = hashlib.sha256(script).hexdigest()
asset = "assets/nexus-" + digest[:24] + ".js"
tag = ('<script src="./' + asset + '"></script>').encode("ascii")
index = original[:start] + tag + original[end+len(b"</script>"):]
assert index.replace(tag, b"<script>" + script + b"</script>", 1) == original
for data in (index, script):
    if len(data) >= 95_000_000:
        raise RuntimeError("Web asset exceeds conservative hosting size budget.")
out = root / "dist"
if out.exists():
    shutil.rmtree(out)
(out / "assets").mkdir(parents=True)
(out / "index.html").write_bytes(index)
(out / asset).write_bytes(script)
(out / "version.json").write_text(json.dumps({"version": cfg["version"],
    "sha256": hashlib.sha256(original).hexdigest()}, indent=2) + "\n", encoding="utf-8")
print("Game preserved byte-for-byte; index:", len(index), "script:", len(script))
