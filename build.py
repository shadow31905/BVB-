from pathlib import Path
import hashlib
import json

root = Path(__file__).resolve().parent
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
output = root / manifest["filename"]
temp = output.with_suffix(".tmp")
digest = hashlib.sha256()
size = 0
try:
    with temp.open("wb") as target:
        for part in manifest["parts"]:
            data = (root / part["path"]).read_bytes()
            git_sha = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
            if git_sha != part["git_blob_sha1"]:
                raise ValueError("Invalid part: " + part["path"])
            target.write(data)
            digest.update(data)
            size += len(data)
    if size != manifest["size"] or digest.hexdigest() != manifest["sha256"]:
        raise ValueError("Game checksum mismatch")
    temp.replace(output)
    print(f"Verified: {output} ({size} bytes)")
finally:
    temp.unlink(missing_ok=True)
