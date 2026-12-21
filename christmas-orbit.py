from pathlib import Path
import json
root=Path(__file__).resolve().parent
cfg=json.loads((root/'current.json').read_text(encoding='utf-8'))
target=root/cfg['entry']
s=target.read_text(encoding='utf-8')
def swap(a,b):
 global s
 assert s.count(a)==1,'Christmas Orbit anchor: '+a[:120]
 s=s.replace(a,b,1)
module=(root/'christmas-orbit.js').read_text(encoding='utf-8')
assert '</script>' not in module
swap('const ChristmasCore59=(()=>{',module+'\nconst ChristmasCore59=(()=>{')
swap("function open(){if(document.body.classList.contains('match-active')||dialog.open)return;window.NexusChristmasTransit.enter(prepareEvent,()=>{if(!dialog.open)dialog.showModal()});}", """function openLegacy(id){if(!['path','shop','expedition'].includes(id)||dialog.open)return;tab=id;prepareEvent();dialog.showModal();}
 function open(){if(document.body.classList.contains('match-active')||dialog.open||window.NexusChristmasOrbit.inspect().open)return;window.NexusChristmasTransit.enter(context=>window.NexusChristmasOrbit.prepare({openLegacy},context),()=>window.NexusChristmasOrbit.show());}""")
swap("dialog.addEventListener('close',()=>{if(!hub.hidden)window.NexusChristmasTransit.leave()});","dialog.addEventListener('close',()=>{});")
target.write_text(s,encoding='utf-8')
print('Christmas 2.0 orbital menu integrated; existing seasonal content retained.')
