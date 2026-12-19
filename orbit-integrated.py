from pathlib import Path
import json, hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P05_4_ORBIT_PREMIUM.html'
out=root/'BVB_NEXUS_V61_WEB_P05_5_ORBIT_INTEGRATED.html'
s=src.read_bytes().decode('utf-8')
def swap(a,b):
    global s
    if s.count(a)!=1:
        raise ValueError(f'Expected unique anchor, got {s.count(a)}: {a[:110]}')
    s=s.replace(a,b,1)
swap('<img src="\u0024{ASSETS[id]}" alt="\u0024{esc(r.name)} — budynek kompleksu">','')
swap("if(hero&&cityRooms[id]){hero.classList.add('nxcityroom');","if(false&&hero&&cityRooms[id]){hero.classList.add('nxcityroom');")
swap("if(ASSETS[id]){hero.style.setProperty('--nxart'","if(false&&ASSETS[id]){hero.style.setProperty('--nxart'")
swap("nx41Focus=false;nx41Hold=false;if(id==='arena'||id==='training')nx41New(performance.now()/1000);roomName=id;","nx41Focus=false;nx41Hold=false;roomName='';")
swap("if(hero){try{roomGL||=makeInteriorGL();","if(false&&hero){try{roomGL||=makeInteriorGL();")
swap("if(id==='settings'){let card=page.querySelector('.nxsettingsgrid>div');","if(false&&id==='settings'){let card=page.querySelector('.nxsettingsgrid>div');")
swap("ng64RoomExtras=function(id){livingExtra(id);if(id==='settings')","ng64RoomExtras=function(id){livingExtra(id);if(false&&id==='settings')")
swap("ng64RoomExtras=function(id){nx42Extras(id);page.classList.add('nx42Page');","ng64RoomExtras=function(id){nx42Extras(id);return;page.classList.add('nx42Page');")
swap("ng64RoomExtras=function(id){nx43PrevExtras(id);nx43Install(id)}","ng64RoomExtras=function(id){nx43PrevExtras(id)}")
swap("(async()=>{let cv=document.createElement('canvas');cv.className='nxgl';","(async()=>{command.dataset.p04Menu='disabled';return;let cv=document.createElement('canvas');cv.className='nxgl';")
swap("skyline();streets();stands();found();reset();mode(true);requestAnimationFrame(loop);","main.hidden=true;main.inert=true;mode(true);")
swap("const originalDraw=draw;draw=function(t){if(selected==='orbit'&&!hub.hidden)return;return originalDraw(t)};","draw=function(t){return;};")
swap("else if(ngRoom!==id){trainingAfterRoute=null;if(routePending){clearTimeout(routePending);routePending=null}roomNavBase(id);}","else if(ngRoom!==id){trainingAfterRoute=null;if(routePending){clearTimeout(routePending);routePending=null}clearTimeout(timer);timer=null;travel=null;cityBack=null;finish(id);}")
swap("\u0024{select('scale','Skala miasta 2.5D',{0.5:'50%',0.75:'75%',1:'100%',1.25:'125%',1.5:'150%'})}","")
swap("Spokojna kamera i mniej animacji","Ograniczone animacje i efekty")
swap("Oprawa kompleksu NEXUS","Oprawa orbitalna NEXUS")
swap("Kolorystyka kompleksu i interfejsu","Kolorystyka interfejsu")
swap("Animacje otwierania pomieszczeń","Animacje przejścia między modułami")
swap("Kliknij ☆ przy wybranym budynku.","Kliknij ☆ przy wybranym module.")
swap("Najpierw odepnij jedno pomieszczenie.","Najpierw odepnij jeden moduł.")
css=r"""
 @keyframes p55enter{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:none}}
 body:not(.match-active) #page.premium55.ng-entry{animation:p55enter .24s ease-out both!important;transform-origin:center!important}
 body:not(.match-active) #page.premium55,body:not(.match-active) #page.premium55>.room-hero,body:not(.match-active) #page.premium55>.room-body{box-sizing:border-box!important;min-width:0!important;max-width:100%!important}
 #page.premium55 .cityGallery>div,#page.premium55 .nxchambercell,#page.premium55 .formrow>*{min-width:0}
 #page.premium55 select,#page.premium55 input:not([type=checkbox]){max-width:100%}
 @media(max-width:600px){#page.premium55 .cityGallery{grid-template-columns:minmax(0,1fr)!important;gap:12px;padding:12px!important}#page.premium55 .up-filter{flex-wrap:wrap}#page.premium55 .up-filter>*{min-width:0;max-width:100%}}
 html[data-anim=off] #page.premium55.ng-entry,html[data-quality=low] #page.premium55.ng-entry{animation:none!important}

 body:not(.match-active) #page.premium55:not([hidden]){display:flex!important;flex-direction:column;gap:12px;max-width:1450px;margin:0 auto;width:100%;background:#090f1c!important;border:1px solid #50607970!important;border-radius:16px!important;padding:12px;box-shadow:0 12px 45px #0005;overflow:visible!important}
 body:not(.match-active) #page.premium55>.room-hero.p55hero{display:flex!important;position:relative!important;flex-direction:row!important;justify-content:space-between!important;align-items:center!important;gap:16px!important;isolation:isolate;min-height:110px!important;height:clamp(110px,21vh,176px)!important;width:100%!important;padding:18px 26px!important;overflow:hidden!important;border:1px solid color-mix(in srgb,var(--p55),#203046 68%)!important;border-radius:12px!important;background:radial-gradient(ellipse at 86% 54%,color-mix(in srgb,var(--p55),transparent 80%),transparent 44%),radial-gradient(ellipse at 35% 110%,#23344b65,transparent 58%),linear-gradient(115deg,#101d2e,#090f1c 66%,#111d2a)!important}
 #page .p55hero:before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background-image:radial-gradient(circle,#d1e4ff99 .65px,transparent 1px),radial-gradient(circle,#e8d5b999 .5px,transparent .9px);background-size:39px 47px,73px 59px;background-position:5px 17px,27px 9px;opacity:.34}
 #page .p55hero:after{content:'';position:absolute;right:-18%;top:-90%;width:75%;height:280%;border:1px solid color-mix(in srgb,var(--p55),transparent 74%);border-radius:50%;transform:rotate(-18deg);pointer-events:none;box-shadow:0 0 0 13px #dceaff06,0 0 0 28px #dceaff05;background:none!important;z-index:-1}
 #page .p55title{display:flex!important;flex-direction:column;gap:6px;max-width:80%;min-width:0;position:relative!important;z-index:2;padding:0!important;background:none!important}
 #page .p55title small{font-size:10px;font-weight:700;letter-spacing:.17em;color:var(--p55)}
 #page .p55title h1{font-size:clamp(25px,3.8vw,42px)!important;color:#f1f5fb!important;line-height:1.04;margin:0!important;letter-spacing:.025em!important}
 #page .p55title p{margin:0!important;color:#b8c5d5!important;font-size:clamp(11px,1.15vw,15px);max-width:580px}
 #page .p55planet{display:block!important;position:relative!important;width:clamp(65px,14vw,138px)!important;height:auto!important;max-height:100%!important;object-fit:contain;filter:drop-shadow(0 0 19px color-mix(in srgb,var(--p55),transparent 65%));flex-shrink:0;z-index:2}
 body:not(.match-active) #page.premium55>.room-body{width:100%!important;max-height:none!important;overflow:visible!important;padding:0!important;background:none!important;border:0!important;min-width:0}
 body:not(.match-active) #page.premium55 #roomContent{min-width:0;background:transparent!important;border:0!important;overflow-wrap:anywhere}
 body:not(.match-active) #page.premium55 .room-body>.actions:first-child{position:sticky;top:0;z-index:12;background:#0d1624ef;padding:7px 8px;border:1px solid #53677d55;border-radius:9px;margin:0 0 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 body:not(.match-active) #page.premium55 .room-body>.actions:first-child .action{background:linear-gradient(180deg,#26394f,#121e2f)!important;color:#edf4fc!important;border:1px solid #657c9480!important;border-radius:7px!important;font-weight:650;padding:8px 14px}
 body:not(.match-active) #page.premium55 .room-body>.actions:first-child .action.primary{border-color:color-mix(in srgb,var(--p55),#657c94 45%)!important}
 body:not(.match-active) #page.premium55 .up-panel,body:not(.match-active) #page.premium55 .feature,body:not(.match-active) #page.premium55 .formrow,body:not(.match-active) #page.premium55 .sheet60{border-color:#51668065!important;border-radius:10px!important}
 body:not(.match-active) #page.premium55 .up-panel{background-color:#101a29!important;box-shadow:0 4px 16px #0002}
 #page.premium55 .cityGalleryStage{background:radial-gradient(ellipse at 50% 65%,color-mix(in srgb,var(--gallery,#b69aff),transparent 82%),transparent 65%),radial-gradient(circle at 50% 10%,#1d2b45,#080d1a 72%)!important;border:1px solid #60748f70;border-radius:12px}
 #page.premium55 .cityGalleryStand{background:radial-gradient(ellipse,#151f33,#070b13)!important;border-color:color-mix(in srgb,var(--gallery,#b69aff),#53667e 58%)!important}
 #page.premium55 .ngarcframe{width:100%!important;min-height:clamp(360px,75vh,780px)!important}
 #page.premium55 .nxchamber{background:radial-gradient(ellipse at 50% 50%,#316b7b28,transparent 60%),#0b1524!important;border:1px solid #46768180;border-radius:12px}
 #page.premium55 .cityProfile{background:linear-gradient(135deg,#102b29,#101b28)!important}
 #page.premium55 .nx42Exterior,#page.premium55 .cityReal3D,#page.premium55 .nx43Model,#page.premium55 .nx42Toggle,#page.premium55 .nx37Hotspots{display:none!important}
 #orbit61 .o61-planet img{filter:saturate(1.12) contrast(1.12) drop-shadow(0 2px 6px #0009) drop-shadow(0 0 8px color-mix(in srgb,var(--pc),transparent 63%))}
 #orbit61 .o61-sun img{filter:contrast(1.05) drop-shadow(0 0 30px #efa64d90)}
 #orbit61 [data-planet=event] img{filter:saturate(1.13) drop-shadow(0 0 15px #82eecf99)}
 #orbit61 [data-planet=event] .o61-name{box-shadow:0 0 0 1px #8ee8ce38,0 0 16px #7fefc633}
 #orbit61 .o61-planet:focus-visible .o61-name{outline:2px solid #e6ce9c;outline-offset:3px}
 #christmas59{border-color:#91cbb1!important;box-shadow:0 22px 65px #000a}
 @media(max-width:600px){body:not(.match-active) #page.premium55:not([hidden]){padding:7px;gap:8px;border-radius:10px}body:not(.match-active) #page.premium55>.room-hero.p55hero{padding:12px!important;min-height:99px!important;height:auto!important}#page .p55title h1{font-size:22px!important}#page .p55title small{font-size:8px}#page .p55title p{font-size:10px}#page .p55planet{width:65px!important}body:not(.match-active) #page.premium55 .room-body>.actions:first-child .action{font-size:11px;padding:7px 9px}}
 @media(max-height:500px) and (orientation:landscape){body:not(.match-active) #page.premium55>.room-hero.p55hero{height:92px!important;min-height:92px!important;padding:8px 15px!important}#page .p55title h1{font-size:25px!important}#page .p55planet{width:72px!important}}
 @media(prefers-reduced-motion:reduce){#page.premium55{animation:none!important}}
"""
js=r"""
 const premiumRoomMeta={
  arena:['GRAJ','Wybierz tryb rozgrywki, arenę i skład.','arena','#ff9b72','RYWALIZACJA'],
  collection:['KOLEKCJA','Katalog kulek, wersje, skiny i ekspozycja.','collection','#bd9ef8','ARCHIWUM FORM'],
  lab:['LABORATORIUM','Fuzje, eksperymenty i rozwój umiejętności.','lab','#65d6e0','BADANIA'],
  arcade:['ARCADE','Wybierz minigrę z istniejącego katalogu.','arcade','#ed92d4','ROZRYWKA'],
  shop:['SKLEP','Skrzynie, skiny i zakupy za walutę gry.','shop','#f1cb83','HANDEL'],
  puzzles:['ZAGADKI','Odkrywaj tajemnice i sekretne kulki.','puzzles','#98a9ff','ANOMALIE'],
  profile:['PROFIL','Twój postęp, statystyki i osiągnięcia.','profile','#86e6bb','POSTĘP'],
  settings:['USTAWIENIA','Grafika, dźwięk, dostępność i zapis.','settings','#c7dce9','KONFIGURACJA'],
  evolution:['EWOLUCJE','Rozwijaj formy i umiejętności kulek.','collection','#d5a5ff','ROZWÓJ'],
  training:['TRENING','Konfiguruj pojedynki i testuj umiejętności.','arena','#8ed8f6','SYMULACJA']
 };
 const roomStyle=document.createElement('style');roomStyle.id='premium55-style';
 roomStyle.textContent=__CSS__;document.head.append(roomStyle);
 const originalExtras55=ng64RoomExtras;
 ng64RoomExtras=function(id){
  originalExtras55(id);
  const meta=premiumRoomMeta[id];if(!meta)return;
  roomName='';page.classList.remove('nx42Page','nx42Wide','bvb-open');page.classList.add('premium55');
  page.dataset.p55module=id;page.style.setProperty('--p55',meta[3]);
  if(nx43Viewer){nx43Viewer.dispose();nx43Viewer=null}
  cityRoomCanvas.remove();
  let hero=page.querySelector('.room-hero');
  if(!hero){hero=document.createElement('div');page.prepend(hero)}
  hero.className='room-hero p55hero';hero.removeAttribute('style');
  const title=document.createElement('div');title.className='p55title';
  const sub=document.createElement('small');sub.textContent='NEXUS / '+meta[4];
  const h=document.createElement('h1');h.textContent=meta[0];const p=document.createElement('p');p.textContent=meta[1];title.append(sub,h,p);
  const img=document.createElement('img');img.className='p55planet';img.alt='';img.src=art[meta[2]];img.draggable=false;
  hero.replaceChildren(title,img);
  page.querySelectorAll('.nx42Exterior,.nx42Toggle,.nx43Model,.nx37Hotspots,.nx41Broadcast,.cityReal3D').forEach(e=>e.remove());
  for(const b of page.querySelectorAll('#back,#ngarcback')){b.textContent='← Orbita';b.onclick=()=>goHome()}
  if(id==='settings'){page.querySelectorAll('#cityTravelSpeed,#livingDiagnostic').forEach(e=>e.closest('label,section')?.remove())}
  wideHome.textContent='← Orbita';page.style.setProperty('--ng-dx','0px');page.style.setProperty('--ng-dy','0px');page.style.setProperty('--ng-ry','0deg');
 };
 window.NexusPremium55={get module(){return page.hidden?null:page.dataset.p55module||null},get architectureActive(){return !!roomName||!!nx43Viewer||cityRoomCanvas.isConnected||command.dataset.p04Menu==='ready'}};
 """
swap(" // Reuse the game's actual room entry function;",js.replace('__CSS__',json.dumps(css))+"\n // Reuse the game's actual room entry function;")
s=s.replace("SYSTEM NAWIGACJI / P05.4","SYSTEM NAWIGACJI / P05.5").replace("V61 P05.4 — NEXUS Premium. Nowa oprawa systemu orbitalnego.","V61 P05.5 — Orbita Premium. Spójna oprawa wszystkich modułów, bez architektury Metropolii.").replace("NEXUS V61 P05.4 · Orbita Premium","NEXUS V61 P05.5 · Orbita Premium")
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
