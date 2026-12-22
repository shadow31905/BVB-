from pathlib import Path
import json
root=Path(__file__).resolve().parent
cfg=json.loads((root/'current.json').read_text(encoding='utf-8'))
p=root/cfg['entry']
s=p.read_text(encoding='utf-8')
def swap(a,b):
 global s
 if s.count(a)!=1:
  raise ValueError('Unexpected P07.0 anchor: '+repr(a[:140])+' count='+str(s.count(a)))
 s=s.replace(a,b,1)
names=['christmas-expedition-art75.js','christmas-hiding-expedition.js','christmas-hiding-arena.js','christmas-gifts-art.js','christmas-puzzle-views.js','christmas-gifts-ui.js','christmas-gifts-sectors.js','christmas-rounds76.js','christmas-round-panel76.js']
code='\n'.join((root/x).read_text(encoding='utf-8') for x in names)
css=(root/'christmas-gifts-ui.css').read_text(encoding='utf-8')
assert '</script' not in code.lower() and '</style' not in css.lower()
swap('const ChristmasCore59=(()=>{',code+'\nconst ChristmasCore59=(()=>{')
s=s.replace('</head>','<style id="cx70-style">'+css+'</style></head>',1)
# Keep the real six delivery sites, the workshop animation and the old save
# as delivery history, but replace their former click-to-collect interaction.
swap("function mount(host,zone){if(!host)return;for(const s of sites.filter(v=>v.zone===zone))", "function mount(host,zone){if(!host)return;if(root.NexusChristmasGiftUI70){root.NexusChristmasGiftUI70.mount(host,zone);return}for(const s of sites.filter(v=>v.zone===zone))")
swap("function sync(){document.querySelectorAll('[data-cw-hideout]')", "function sync(){if(root.NexusChristmasGiftUI70){root.NexusChristmasGiftUI70.sync();return}document.querySelectorAll('[data-cw-hideout]')")
swap("plan:()=>next(model),activate,mount,sync,clue,inspect:()=>clean(model)", "plan:()=>root.NexusChristmasGiftUI70?(sites.find(v=>!model.spawned.includes(v.id))||null):next(model),activate,mount,sync,clue,inspect:()=>clean(model)")
swap("if(!plan){caption.textContent='Wszystkie sześć sekretów zostało odnalezionych';return}", "if(!plan){caption.textContent='Wszystkie przesyłki warsztatu zostały dostarczone';return}\n if(plan.id==='e3'&&root.NexusChristmasGiftUI70){view.innerHTML='<svg viewBox=\"0 0 220 138\"><circle cx=\"110\" cy=\"69\" r=\"47\" fill=\"#27364b\" stroke=\"#e4c583\" stroke-dasharray=\"5 5\"/><g fill=\"#f2d89f\" font-size=\"24\" text-anchor=\"middle\"><text x=\"110\" y=\"41\">❄</text><text x=\"154\" y=\"70\">♫</text><text x=\"137\" y=\"110\">◆</text><text x=\"83\" y=\"110\">✦</text><text x=\"66\" y=\"70\">☀</text></g></svg>';caption.textContent='Pięć fragmentów wskazówki. Miejsce pozostaje tajemnicą.';return}")
swap("'Komplet sekretów warsztatu'","'Wszystkie przesyłki dostarczone'")
# Legacy puzzle tabs and rewards are preserved. Only the two obsolete
# overlapping secret gift displays are retired; existing saved coins stay intact.
swap("+C.gifts.filter(g=>g.zone==='planet'&&!d.found.includes(g.id)).map(g=>place(g,d)).join('')+", "+''+")
swap("<span>Prezenty '+d.found.length+'/15</span><span>Planeta '+d.found.filter(x=>x.startsWith('p')).length+'/5</span>", "")
a=s.index("<section class=\"cx-panel\" style=\"margin-top:12px\"><h3>Rejestr odkryć</h3>")
b=s.index("</section>';",a)+len("</section>")
s=s[:a]+"<section class=\"cx-panel\" style=\"margin-top:12px\"><h3>Zagadki sezonowe</h3><p>Komplet zagadek: 250 pierników. Sekretne prezenty znajdziesz w Archiwum odkryć.</p></section>"+s[b:]
swap("root.querySelector('.cx-counter').append(counter);window.NexusChristmasSecrets.sync();", "root.querySelector('.cx-counter').append(counter);window.NexusChristmasGiftUI70.counter(root.querySelector('.cx-counter'));window.NexusChristmasSecrets.sync();")
swap("html.querySelector('.xo-bottom').prepend(count)}window.NexusChristmasSecrets.sync();", "html.querySelector('.xo-bottom').prepend(count)}window.NexusChristmasGiftUI70.counter(html.querySelector('.xo-bottom'));window.NexusChristmasSecrets.sync();")
# Two already existing sectors had no open action in P06.8.
swap("inspector.querySelector('[data-xo-open]').hidden=!s.legacy;", "inspector.querySelector('[data-xo-open]').hidden=!s.legacy&&!['modes','arcade'].includes(s.id);inspector.querySelector('[data-xo-open]').textContent=s.id==='modes'?'Otwórz świąteczne areny':s.id==='arcade'?'Otwórz świąteczne Arcade':'Otwórz sektor';if(['modes','arcade'].includes(s.id))inspector.querySelector('p').textContent=s.id==='modes'?'Cztery podglądy aren i ich sekretne dekoracje.':'Świąteczne wyzwania Stack Tower i Flow Free.';")
swap("if(s?.legacy&&api){clearPanels();api.openLegacy(s.legacy)}", "if(s?.legacy&&api){clearPanels();api.openLegacy(s.legacy)}else if(s?.id==='modes'||s?.id==='arcade'){clearPanels();window.NexusChristmasSectors70.open(s.id==='modes'?'arena':'arcade')}")
swap("window.NexusOrbit61=Orbit61;", "window.NexusOrbit61=Orbit61;window.NexusChristmasGiftUI70.sync();")
# P07.6 first increment: observe and paint on the real match canvas, not preview.
swap("floor();Visual60.border(ctx,world);ctx.save();path(world.polygon());", "floor();Visual60.border(ctx,world);window.NexusChristmasRounds76?.paint(ctx,world,world.polygon(),phase,round,countdown,paused,m);ctx.save();path(world.polygon());")
swap("canvas.onpointercancel=()=>{drag=null};", "canvas.onpointercancel=()=>{drag=null};window.NexusChristmasRounds76?.attach(canvas,()=>world,()=>phase,()=>round,()=>countdown,()=>paused,point);")
swap("phase=p;document.body.dataset.phase=p;", "phase=p;document.body.dataset.phase=p;if(p==='result'||p==='complete')window.NexusChristmasRounds76?.finish(world);if(p==='aim'||p==='fight')window.NexusChristmasRounds76?.dock();")
swap("ngIntro.hidden=false;refs.fightStage.hidden=true;ngReplay.hidden=!replays03.length;", "ngIntro.hidden=false;window.NexusChristmasRounds76?.summary(world,ngIntro.querySelector('.ng-end'));refs.fightStage.hidden=true;ngReplay.hidden=!replays03.length;")
swap("function exit(){if(phase!=='complete')return;document.body.classList.remove('match-active');delete document.body.dataset.phase;goHome()}", "function exit(){if(phase!=='complete')return;window.NexusChristmasRounds76?.finish(world);document.body.classList.remove('match-active');delete document.body.dataset.phase;goHome();window.NexusChristmasRounds76?.refresh()}")
swap("after60();if(matchMode==='training')retry60();", "after60();window.NexusChristmasRounds76?.summary(world,document.querySelector('#matchRewards'));if(matchMode==='training')retry60();")
tmp=p.with_suffix('.ui70.tmp')
try:
 tmp.write_text(s,encoding='utf-8')
 tmp.replace(p)
finally: tmp.unlink(missing_ok=True)
print('P07.0: connected the native gift UI, preserved workshop deliveries and legacy seasonal puzzles.')
