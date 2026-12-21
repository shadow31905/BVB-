from pathlib import Path
import json
root = Path(__file__).resolve().parent
config = json.loads((root / "current.json").read_text(encoding="utf-8"))
target = root / config["entry"]
source = target.read_text(encoding="utf-8")
anchor = "window.NexusOrbit61=Orbit61;"
assert source.count(anchor) == 1, "Unexpected orbital integration anchor"
matter = (root / "matter-game.html").read_text(encoding="utf-8").split("<script>",1)[1].split("</script>",1)[0]
assert "root.Matter=api" in matter and "class Engine" in matter
levels = json.loads((root / "flow-levels-classic.json").read_text(encoding="utf-8"))[:12]
assert len(levels) == 12 and all(x.get("solution") for x in levels)
modules = ("stack-tower.js","mines-core.js","flow-core.js","flow-game.js","cookie-works.js","sector-loading-texture.js","sector-loading-battle.js","sector-loading-ui.js","sector-loading-expansion.js")
module = matter + "\nwindow.NexusLoadingFlowLevels=" + json.dumps(levels,separators=(",",":")) + ";\n" + "\n".join((root / p).read_text(encoding="utf-8") for p in modules)
assert "</script>" not in module
source = source.replace(anchor, module + "\n" + anchor, 1)
old = "b.onclick=()=>id==='event'?openEvent():openRoom(id);"
new = old
assert source.count(old) == 1, "Unexpected planet route"
source = source.replace(old,new,1)
target.write_text(source, encoding="utf-8")
print("Sector Loading: five additional independent sector previews installed.")
