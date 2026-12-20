from pathlib import Path
import base64,hashlib,re,json
root=Path(__file__).resolve().parent
p=root/'BVB_NEXUS_V61_WEB_P06_1_PROFILE.html'
s=p.read_bytes().decode('utf-8')
shell=(root/'arcade-stage1.html').read_text(encoding='utf-8').replace('/*CORE*/',(root/'stack-tower.js').read_text(encoding='utf-8')).replace('/*COOKIEUI*/',(root/'cookie-ui.html').read_text(encoding='utf-8')).replace('/*COOKIECORE*/',(root/'cookie-works.js').read_text(encoding='utf-8'))
levels=[]
for pack in ('classic','obstacles','bridges','portals'):
    group=json.loads((root/f'flow-levels-{pack}.json').read_text(encoding='utf-8'))
    assert len(group)==125
    levels.extend(group)
assert len(levels)==500 and len({p['id'] for p in levels})==500
flow=(root/'flow-ui.html').read_text(encoding='utf-8').replace('/*FLOWCORE*/',(root/'flow-core.js').read_text(encoding='utf-8')).replace('/*FLOWGAME*/',(root/'flow-game.js').read_text(encoding='utf-8')).replace('/*FLOWLEVELS*/','window.NexusFlowLevels='+json.dumps(levels,separators=(',',':'))+';')
assert shell.count('/*FLOWUI*/')==1
shell=shell.replace('/*FLOWUI*/',flow)
mi=(root/'mines-ui.html').read_text(encoding='utf-8').replace('/*MICORE*/',(root/'mines-core.js').read_text(encoding='utf-8'))
assert shell.count('/*MIUI*/')==1
shell=shell.replace('/*MIUI*/',mi)
extra=(root/'solar-ui.html').read_text(encoding='utf-8').replace('/*SSCORE*/',(root/'solar-core.js').read_text(encoding='utf-8'))
rx=(root/'solar-reaction-ui.html').read_text(encoding='utf-8').replace('/*RXCORE*/',(root/'solar-reactions.js').read_text(encoding='utf-8'))
rx=rx.replace('/*RFUI*/',(root/'solar-field-ui.html').read_text(encoding='utf-8')).replace('/*RFCORE*/',(root/'solar-field.js').read_text(encoding='utf-8')).replace('/*RFCONTROLLER*/',(root/'solar-field-controller.js').read_text(encoding='utf-8')).replace('/*RPCORE*/',(root/'solar-play.js').read_text(encoding='utf-8')).replace('/*RSCORE*/',(root/'solar-surface.js').read_text(encoding='utf-8')).replace('/*RSCONTROLLER*/',(root/'solar-surface-controller.js').read_text(encoding='utf-8'))
assert extra.count('/*RXUI*/')==1
extra=extra.replace('/*RXUI*/',rx)
assert shell.count('/*SSUI*/')==1
shell=shell.replace('/*SSUI*/',extra)
pat=r"(const NEXUS_ARCADE585_SOURCE=')[A-Za-z0-9+/=]+(')"
s,n=re.subn(pat,lambda m:m[1]+base64.b64encode(shell.encode()).decode('ascii')+m[2],s)
assert n==1,('embedded Arcade',n)
# Preserve native match-only rewards, allow only the newly implemented game.
s,n=re.subn(r"const weights=\{snake:1,pacman:.*?\};if\(!Object.hasOwn\(weights,game\)\)", "const weights={stack:1,cookie:1,flow:1,mines:1,solar:1};if(!Object.hasOwn(weights,game))",s,count=1)
assert n==1,('reward whitelist',n)
labels={
 '19 minigier':'5 minigier',
 'Wybierz minigrę z istniejącego katalogu.':'Stack Tower, Cookie Clicker, Flow Free, Minesweeper i Solar Sandbox — etap II.',
 'Strefa minigier · trening bez nagród. Punkty w progresji zdobywasz podczas meczu.':'Trening bez nagród. Punkty Arcade zdobywasz podczas meczu.',
 'Istniejące minigry BVB':'Katalog Arcade',
 "Graj równolegle z walką":"Graj równolegle z walką",
 "Wybierz dowolną z 19 gier. Zamknięcie zachowuje stan do końca rundy.":"Stack Tower, Cookie Clicker, Flow Free, Minesweeper i Solar Sandbox. Zamknięcie zachowuje stan do końca rundy.",
 "Punkty zapisują się podczas gry. Limit 500 pkt na rundę.":"Punkty zapisują się podczas gry. Limit 500 pkt na rundę.",
}
for a,b in labels.items():
 s=s.replace(a,b)
assert 'const weights={stack:1,cookie:1,flow:1,mines:1,solar:1}' in s
m=re.search(pat,s)
assert m and base64.b64decode(re.search(r"const NEXUS_ARCADE585_SOURCE='([^']+)'",s)[1]).decode()==shell
assert "id:'stack'" in shell and 'class StackTower' in shell
# Keep the release notes and visible version synchronized with current.json.
a=s.index('const Orbit61=(()=>{')
b=s.index('window.NexusOrbit61=Orbit61;',a)
orbit=s[a:b]
assert 'P06.1' in orbit
orbit=orbit.replace('P06.1','P06.4.4').replace('Profil: centrum dowodzenia, misje, poziomy, historia i osiągnięcia.','Arcade: Solar Sandbox — wersja testowa etapu II.')
s=s[:a]+orbit+s[b:]
# One parent-owned clock and save, shared by every Arcade iframe. No off-site accrual.
core=(root/'cookie-works.js').read_text(encoding='utf-8')
host=";(function(){\n'use strict';\nconst key='bvbArcade:nexus:cookie:v1';\nlet raw;try{raw=JSON.parse(localStorage.getItem(key)||'null')}catch{}\nconst engine=new window.CookieWorks(raw);\nlet last=performance.now(),listener=null,dirty=false,saveAt=last;\nconst api={engine,paused:false,roundPaused(){try{return !!window.NexusCookieRoundPaused?.()}catch{return false}},subscribe(frame,fn){listener={frame,fn}},save(){localStorage.setItem(key,JSON.stringify(engine.snapshot()));dirty=false;saveAt=performance.now()}};\nwindow.NexusCookieHost=api;\nconst style=document.createElement('style');style.id='nexus-cookie-viewport';style.textContent=\"@media (max-width:620px), (max-height:500px) and (orientation:landscape){\\nbody:not(.match-active):has(.ngarcframe.cookie-open){overflow:hidden!important}\\nbody:not(.match-active) #page.premium55:has(.ngarcframe.cookie-open){animation:none!important;transform:none!important;position:relative!important;z-index:2147480000!important}\\nbody:not(.match-active) #page.premium55:has(.ngarcframe.cookie-open) .room-body>.actions:first-child{position:relative!important;top:auto!important}\\nbody:not(.match-active) .ngarcframe.cookie-open{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;min-height:0!important;max-height:none!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;z-index:2147480001!important;background:#241d20!important}\\n}\\n\\nbody:not(.match-active):has(.ngarcframe:is(.flow-open,.mine-open,.solar-open)){overflow:hidden!important}\\nbody:not(.match-active) #page.premium55:has(.ngarcframe:is(.flow-open,.mine-open,.solar-open)){animation:none!important;transform:none!important;position:relative!important;z-index:2147480000!important}\\nbody:not(.match-active) #page.premium55:has(.ngarcframe:is(.flow-open,.mine-open,.solar-open)) .room-body>.actions:first-child{position:relative!important;top:auto!important}\\nbody:not(.match-active) .ngarcframe:is(.flow-open,.mine-open,.solar-open){position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;min-height:0!important;max-height:none!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;z-index:2147480001!important;background:#0d1324!important}\\n\";document.head.append(style);\nfunction save(){try{api.save()}catch{}}\nfunction tick(t){const dt=Math.min(1,Math.max(0,(t-last)/1000));last=t;\n if(!api.paused&&!api.roundPaused()&&!document.hidden&&dt>0&&(engine.clicks>0||engine.buildings>0)){const fresh=engine.tick(dt);dirty=true;if(fresh.length&&listener){try{if(listener.frame.frameElement?.isConnected)listener.fn(fresh);else listener=null}catch{listener=null}}}\n if(dirty&&t-saveAt>=1000)save();requestAnimationFrame(tick)}\ndocument.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&dirty)save()});window.addEventListener('pagehide',()=>{if(dirty)save()});\nrequestAnimationFrame(tick)\n})();"
needle="refs.fightPause.onclick="
assert s.count(needle)==1,('round pause hook',s.count(needle))
s=s.replace(needle,"window.NexusCookieRoundPaused=()=>!disposed&&phase==='fight'&&paused;"+needle,1)
head,sep,tail=s.rpartition('</script>')
assert sep and '</body>' in tail, 'host injection: outer main script missing'
s=head+'\n'+core+'\n'+host+'\n'+sep+tail
# The underlying BVB combat roster is unrelated and remains untouched.
p.write_bytes(s.encode('utf-8'))
print('Arcade test: Solar Sandbox. Historical saves untouched.',p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
