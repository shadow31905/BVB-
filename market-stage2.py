from pathlib import Path
import hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P06_1_PROFILE.html'
out=root/'BVB_NEXUS_V61_WEB_P06_2_MARKET_CANDIDATE.html'
s=src.read_bytes().decode('utf-8')
def replace(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:120],s.count(a),n)
 s=s.replace(a,b)
# Keep old balances, but do not grant the former test funds to new players.
replace("if(!state.extras.testV8Initialized){state.coins+=5000;state.gems+=1000;state.extras.testV8Initialized=true;save()}","if(!state.extras.testV8Initialized){state.extras.testV8Initialized=true;save()}")
# Extend the existing archive; do not make a parallel inventory.
replace("for(const s of state.extras.skins||[])all['legacy:'+s]=1;","for(const s of state.extras.skins||[])all['legacy:'+s]=1;\n for(const c of state.extras.market062?.chests||[])if(c.status!=='claimed')all['chest:'+c.id]=1;")
replace("['cosmetics','Emblematy i tytuły']","['cosmetics','Emblematy i tytuły'],['chests','Skrzynie']")
replace("['skins','cosmetics'].includes(f.category)","['skins','cosmetics','chests'].includes(f.category)",3)
replace("function inventoryItems(category){\n const items=[];","function inventoryItems(category){\n if(category==='chests')return window.NexusMarket062?.inventory()||[];\n const items=[];")
replace("function skinArt(row){return ","function skinArt(row){if(row.kind==='chest')return window.NexusMarket062.art(row.chest.type);return ")
replace("(row.kind==='preview'?'<p>Posiadany motyw V1.","(row.kind==='chest'?'<div class=\"m62-inv-source\"><b>'+esc6(row.chest.id)+'</b><span>Źródło: '+esc6(row.chest.source)+'</span><span>Zdobyto: '+new Date(row.chest.at).toLocaleString('pl-PL')+'</span></div>'+b(row.chest.status==='pending'?'Odbierz nagrodę':'Otwórz skrzynię','open-chest:'+row.chest.id):row.kind==='preview'?'<p>Posiadany motyw V1.")
replace("else if(action==='equip-ball')","else if(action==='open-chest'){closeMobile();window.NexusMarket062.openChest(arg,()=>{drawList();drawDetails();statsHeader()})}\n else if(action==='equip-ball')")
# Actual save, existing roster, actual Shop entry.
anchor="window.NexusProfile061={get snapshot()"
i=s.index(anchor);end=s.index("})();",i)+len("})();")
js='\n'.join((root/f).read_text(encoding='utf-8') for f in ['market062-core.js','market062-art.js','market062-ui.js'])
assert '</script>' not in js
s=s[:end]+'\n'+js+'\n'+s[end:]
s=s.replace('</head>','<style id="p062-market">'+(root/'market062.css').read_text(encoding='utf-8')+'</style></head>',1)
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
