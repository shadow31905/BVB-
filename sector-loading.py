from pathlib import Path
import json
root = Path(__file__).resolve().parent
config = json.loads((root / "current.json").read_text(encoding="utf-8"))
target = root / config["entry"]
source = target.read_text(encoding="utf-8")
anchor = "window.NexusOrbit61=Orbit61;"
assert source.count(anchor) == 1, "Unexpected orbital integration anchor"
module = "\n".join((root / p).read_text(encoding="utf-8") for p in ("sector-loading-texture.js","sector-loading-battle.js","sector-loading-ui.js"))
source = source.replace(anchor, module + "\n" + anchor, 1)
old = "b.onclick=()=>id==='event'?openEvent():openRoom(id);"
new = "b.onclick=()=>id==='event'?openEvent():id==='arena'?window.NexusSectorLoading.enterArena(()=>openRoom(id),()=>goHome()):openRoom(id);"
assert source.count(old) == 1, "Unexpected planet route"
source = source.replace(old,new,1)
target.write_text(source, encoding="utf-8")
print("Sector Loading: native Graj route and resource gate installed.")
