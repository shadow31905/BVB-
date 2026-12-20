from pathlib import Path
import base64,hashlib,re
root=Path(__file__).resolve().parent
p=root/'BVB_NEXUS_V61_WEB_P06_1_PROFILE.html'
s=p.read_bytes().decode('utf-8')
shell=(root/'arcade-empty.html').read_text(encoding='utf-8')
pat=r"(const NEXUS_ARCADE585_SOURCE=')[A-Za-z0-9+/=]+(')"
s,n=re.subn(pat,lambda m:m[1]+base64.b64encode(shell.encode()).decode('ascii')+m[2],s)
assert n==1,('embedded Arcade',n)
# Remove the old reward route, not the existing saved balance or exchange.
s,n=re.subn(r"b\.bridge=\{score\(src,n,game,diff\)\{.*?\}\};window\.BVBArcadeBridge=b\.bridge;", "b.bridge={score(){return false}};window.BVBArcadeBridge=b.bridge;",s,flags=re.S)
assert n==1,('old reward bridge',n)
labels={
 '19 minigier':'0 minigier',
 'Wybierz minigrę z istniejącego katalogu.':'Katalog pusty. Punkty i rekordy zachowane.',
 'Strefa minigier · trening bez nagród. Punkty w progresji zdobywasz podczas meczu.':'Katalog minigier jest pusty. Dotychczasowy postęp jest zachowany.',
 'Istniejące minigry BVB':'Pusty katalog Arcade',
 "Graj równolegle z walką":"Katalog pusty",
 "Wybierz dowolną z 19 gier. Zamknięcie zachowuje stan do końca rundy.":"Obecnie nie ma minigier. Saldo pozostaje dostępne.",
 "Punkty zapisują się podczas gry. Limit 500 pkt na rundę.":"Nowe punkty z minigier są obecnie niedostępne.",
}
for a,b in labels.items():
 s=s.replace(a,b)
assert 'b.bridge={score(){return false}}' in s
m=re.search(pat,s)
assert m and base64.b64decode(re.search(r"const NEXUS_ARCADE585_SOURCE='([^']+)'",s)[1]).decode()==shell
assert 'roster:Object.freeze([])' in shell and 'localStorage' not in shell
# Keep the release notes and visible version synchronized with current.json.
a=s.index('const Orbit61=(()=>{')
b=s.index('window.NexusOrbit61=Orbit61;',a)
orbit=s[a:b]
assert 'P06.1' in orbit
orbit=orbit.replace('P06.1','P06.1.1').replace('Profil: centrum dowodzenia, misje, poziomy, historia i osiągnięcia.','Arcade: wycofano dotychczasowe minigry; zapis gracza pozostał zachowany.')
s=s[:a]+orbit+s[b:]
# The underlying BVB combat roster is unrelated and remains untouched.
p.write_bytes(s.encode('utf-8'))
print('Arcade: 0 executable minigames in the active build. Historical saves untouched.',p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
