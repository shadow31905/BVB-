from pathlib import Path
import json
root = Path(__file__).resolve().parent
config = json.loads((root / "current.json").read_text(encoding="utf-8"))
target = root / config["entry"]
source = target.read_text(encoding="utf-8")
anchor = "window.NexusOrbit61=Orbit61;"
assert source.count(anchor) == 1, "Unexpected orbital integration anchor"
module = (root / "sector-loading-battle.js").read_text(encoding="utf-8")
source = source.replace(anchor, module + "\n" + anchor, 1)
target.write_text(source, encoding="utf-8")
print("Sector Loading: isolated native round adapter installed; routing not yet enabled.")
