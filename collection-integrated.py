from pathlib import Path
import hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P05_6_ORBIT_WORLDS.html'
out=root/'BVB_NEXUS_V61_WEB_P06_ARCHIVE.html'
s=src.read_bytes().decode('utf-8')
anchor="})();window.NexusOrbit61=Orbit61;City60.mode=()=>Orbit61.show('orbit');"
if s.count(anchor)!=1: raise RuntimeError('Unexpected P05.6 integration anchor')
js=(root/'collection06.js').read_text(encoding='utf-8')
css=(root/'collection06.css').read_text(encoding='utf-8')
if '</script>' in js: raise RuntimeError('Unsafe inline script')
s=s.replace(anchor,anchor+'\n'+js,1)
if '</head>' not in s: raise RuntimeError('Missing HTML head')
s=s.replace('</head>','<style id="p06-archive-style">'+css+'</style></head>',1)
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
