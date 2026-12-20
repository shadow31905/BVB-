from pathlib import Path
import hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P06_ARCHIVE.html'
out=root/'BVB_NEXUS_V61_WEB_P06_1_PROFILE.html'
s=src.read_bytes().decode('utf-8')
anchor="window.NexusCollection06=Collection06;"
assert s.count(anchor)==1
js=(root/'profile061.js').read_text(encoding='utf-8')
assert '</script>' not in js
s=s.replace(anchor,anchor+'\n'+js,1)
a=s.index('const Orbit61=(()=>{');b=s.index('window.NexusOrbit61=Orbit61;',a)
s=s[:a]+s[a:b].replace('P06','P06.1').replace('Archiwum NEXUS: Kolekcja i Ekwipunek, rzeczywiste statystyki, formy i skiny.','Profil: centrum dowodzenia, misje, poziomy, historia i osiągnięcia.')+s[b:]
s=s.replace('</head>','<style id="p061-profile">'+(root/'profile061.css').read_text(encoding='utf-8')+'</style></head>',1)
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
