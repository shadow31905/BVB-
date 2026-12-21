from pathlib import Path
import json
root=Path(__file__).resolve().parent
cfg=json.loads((root/'current.json').read_text(encoding='utf-8'))
target=root/cfg['entry']
s=target.read_text(encoding='utf-8')
def swap(a,b):
 global s
 assert s.count(a)==1, 'Christmas anchor: '+a[:120]
 s=s.replace(a,b,1)
modules='\n'.join((root/p).read_text(encoding='utf-8') for p in ('christmas-workshop.js','christmas-secrets.js','christmas-expedition-core.js','christmas-expedition-ui.js','christmas-transit.js'))
assert '</script>' not in modules
swap('const ChristmasCore59=(()=>{',modules+'\nconst ChristmasCore59=(()=>{')
swap("if(!d.levels.includes(d.title*10))d.title=0;return d;}","if(!d.levels.includes(d.title*10))d.title=0;d.expedition=window.NexusChristmasExpeditionCore.clean(raw.expedition);return d;}")
swap("const status=()=>{let x=new Date(),start=new Date(2026,11,1)",'''const expeditionSession={};
 function expeditionAct(kind,...args){
  const E=window.NexusChristmasExpeditionCore,next=C.clean(d),data=next.expedition,count=next.claimed.length;
  let r;
  if(kind==='clue')r={ok:E.discover(data,args[0])||data.clues.includes(args[0]),reward:0};
  else if(kind==='solve')r=E.solve(data,args[0],args[1],count);
  else if(kind==='hint')r={ok:E.hint(data,args[0],count),reward:0};
  else if(kind==='giftHint')r={ok:E.giftHint(data,args[0])>0,reward:0};
  else if(kind==='inspect')r=E.inspect(data,args[0]);
  else if(kind==='collect'&&args[1]==='planet')r=E.collect(data,args[0],'planet');
  else return {ok:false,reason:'invalid',reward:0};
  if(!r.ok||r.reason==='replay')return r;
  next.coins=Math.min(1e9,next.coins+(r.reward||0));
  try{localStorage.setItem(key,JSON.stringify(next));storage=true}catch{storage=false;return {ok:false,reason:'storage',reward:0}}
  d=next;updateBadge();const counter=dialog.querySelector('[data-cx-currency]');if(counter)counter.textContent=d.coins;return r;
 }
 const status=()=>{let x=new Date(),start=new Date(2026,11,1)''')
swap("}else if(tab==='missions'){content=", "}else if(tab==='expedition'){content='<div id=\"cxExpedition\"></div>';}else if(tab==='missions'){content=")
swap("[['path','Nagrody'],['missions','Misje'],['shop','Jarmark'],['profile','Kolekcja'],['archive','Archiwum']]", "[['path','Nagrody'],['expedition','Ekspedycja'],['missions','Misje'],['shop','Jarmark'],['profile','Kolekcja'],['archive','Archiwum']]")
swap("<small>WALUTA</small>${image(20)} <b>${d.coins}</b>","<small>PIERNIKI</small>${image(20)} <b data-cx-currency>${d.coins}</b>")
swap('<section class="c59body">${content}</section>`;}', '''<section class="c59body">${content}</section>`;if(tab==='expedition')window.NexusChristmasExpeditionUI.mount(dialog.querySelector('#cxExpedition'),{snapshot:()=>d,act:expeditionAct,sound:()=>state.settings.volume>0&&window.NexusSectorLoading?.settings.fx!==false},expeditionSession);}''')
swap("function open(){if(document.body.classList.contains('match-active'))return;try{const cv=command.querySelector('canvas.nxgl');", "function prepareEvent(){try{const cv=command.querySelector('canvas.nxgl');")
swap("catch{}render();if(!dialog.open)dialog.showModal()}\n function makeEntry", """catch{}render();return dialog;}
 function open(){if(document.body.classList.contains('match-active')||dialog.open)return;window.NexusChristmasTransit.enter(prepareEvent,()=>{if(!dialog.open)dialog.showModal()});}
 dialog.addEventListener('close',()=>{if(!hub.hidden)window.NexusChristmasTransit.leave()});
 function makeEntry""")
swap('return {open,snapshot:()=>JSON.parse(JSON.stringify(d)),status};', 'window.NexusChristmas59=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(d)),status});return {open,snapshot:()=>JSON.parse(JSON.stringify(d)),status};')
# Rename only the seasonal currency references, keeping the old emblem named Płatek.
a=s.index('const Christmas59=(()=>{')
b=s.index('// City view. Continues in architecture',a)
part=s[a:b].replace('płatków','pierników').replace('płatki','pierniki')
part=part.replace('image(20)', 'currencyIcon()')
part=part.replace('const style=document.createElement(\'style\');', '''const currencyIcon=()=>'<svg viewBox="0 0 40 40" width="24" height="24" style="vertical-align:middle" aria-hidden="true"><path d="M20 3a7 7 0 0 1 4 13l9-3q5 0 4 5l-10 5 5 10q0 5-6 4l-6-9-6 9q-6 1-6-4l5-10-10-5q-1-5 4-5l9 3A7 7 0 0 1 20 3Z" fill="#be8050" stroke="#f2d2a4" stroke-width="2"/><circle cx="18" cy="9" r="1" fill="#fff"/><circle cx="22" cy="9" r="1" fill="#fff"/><path d="M17 12q3 3 6 0" stroke="#fff" fill="none"/><circle cx="20" cy="20" r="1.7" fill="#c7585c"/><circle cx="20" cy="25" r="1.7" fill="#7bcdb1"/></svg>';const style=document.createElement('style');''',1)
s=s[:a]+part+s[b:]
target.write_text(s,encoding='utf-8')
print('Christmas expedition and factory/landscape transitions installed into Christmas59.')
