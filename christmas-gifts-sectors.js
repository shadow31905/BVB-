/* P07.0 — actual arena previews and the native Arcade bundle. */
window.NexusChristmasSectors70=(()=>{
'use strict';
const UI=window.NexusChristmasGiftUI70,R=NexusChristmasGiftRuntime69,V=window.NexusChristmasPuzzleViews70,esc=V.esc;
const $=(s,e=document)=>e.querySelector(s),sector=document.createElement('dialog');sector.id='cx70Sector';sector.setAttribute('aria-label','Świąteczne sektory NEXUS');document.body.append(sector);
let frame=null,poll=0,arcadeId=0,token=null,zone=null,borderRaf=0;
const maps=[2,5,3,8],names=['Lodowa Cytadela','Zapomniana Świątynia','Anomalia Kosmiczna','Fabryka Mechaniczna'];
const hints=[
 ['Gdy lodowa osłona oddaje energię, jeden wzór przestaje być symetryczny.','Trzy kreski zapamiętują rytm zdolności. Zatrzymaj na nich palec lub kursor.'],
 ['Czas wyciera kamień, lecz nie wszystkie ślady jednakowo.','Dwa krótkie dotknięcia budzą ornament po starciu kulek.'],
 ['Nie każdy błysk pierścienia należy do tej samej melodii.','Energia zdolności może ujawnić przerwany obwód. Przytrzymaj jego detal.'],
 ['Po zderzeniu dwie połowy szwu stają się jednym znakiem. Zbadaj go dwukrotnie.']
];
function paintArena(cv,index){const mapId=maps[index],w=new BVB.World(2026+index,{mapId,manual:true});const c=cv.getContext('2d');cv.width=960;cv.height=500;renderMap(c,mapId,w.polygon(),0,w.mapFields(),w.blocks(),w);c.save();c.strokeStyle='#c6ebf0';c.lineWidth=3;c.globalAlpha=.72;const pts=w.polygon();c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();for(let i=0;i<24;i++){let x=30+(i*137)%900,y=20+(i*67)%460;c.fillStyle='#e2f4ff';c.globalAlpha=.32;c.beginPath();c.arc(x,y,1+i%3,0,Math.PI*2);c.fill()}c.restore();return w.polygon()}
function mountArena(host,index){
 const poly=paintArena($('canvas',host),index),H=window.NexusChristmasArenaHiding74,geometry=H.layout(index,poly);
 host.cx74Arena=geometry;const layer=document.createElement('canvas');layer.width=960;layer.height=500;layer.dataset.cx74Border='';layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';host.append(layer);
 const c=layer.getContext('2d');let last=-Infinity;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!state.settings.animations;
 function paint(now){if(!sector.open||!layer.isConnected)return;if(now-last>=66){c.clearRect(0,0,960,500);H.paint(c,{...geometry,slots:geometry.slots.map(slot=>({...slot,id:null}))},now/1000,reduced);last=now}if(!reduced)borderRaf=requestAnimationFrame(paint)}
 paint(performance.now());
}
function stop(){if(sector.dataset.rainActive==='true'){delete sector.dataset.rainActive;window.NexusChristmasOrbit?.setRenderSuspended(false)}if(borderRaf)cancelAnimationFrame(borderRaf);borderRaf=0;if(poll)clearInterval(poll);poll=0;if(frame){try{frame.contentWindow.NexusRain20?.setHostActive(false);frame.contentWindow.arcade?.setHostActive(false,'training')}catch{}frame.remove()}frame=null;arcadeId=0;token=null}
function snapshot(){try{return frame?.contentWindow?.arcade?.snapshot()??null}catch{return null}}
const arcStore=window.NexusChristmasArcadeCore77.createStore(localStorage);
function foundIds(){return [19,20].filter(id=>arcStore.has(id))}
function canAccess(id){
 if(id!==19&&id!==20)return false;
 // Prior valid progress remains valid after migration; no previously earned reward is lost.
 const p=R.progress(id);return arcStore.has(id)||R.returned().seen.includes(id)||R.hasReturned(id)||(id===19?p.symbol:p.completed);
}
function proof(id,p){if(!frame||arcadeId!==id||p!==token||!sector.open||!canAccess(id))return false;const s=snapshot();return id===19?s?.running===true&&s.score>=5:s?.flow?.open===true&&s.flow.finished===true&&s.flow.score>=1}
function report(source,event){
 if(!frame||source!==frame.contentWindow||!sector.open||event?.id!==arcadeId||source.NexusChristmasArcade77?.consume(event)!==true)return false;
 const s=snapshot(),child=source.NexusChristmasArcade77.inspect();
 const allowed=arcadeId===19?s?.running===true&&s.active===true&&!s.paused&&!s.ended&&s.score>=5&&child.stack.attempt===event.attempt&&child.stack.target?.block*2+child.stack.target?.face===event.slot:s?.flow?.open===true&&s.flow.active===true&&!s.flow.paused&&child.flow.available&&child.flow.attempt===event.attempt&&child.flow.cell===event.slot&&child.flow.level===event.level;
 if(!allowed)return false;
 try{
  const fresh=!canAccess(arcadeId);
  if(!arcStore.discover(arcadeId,event))return false;
  R.discover(arcadeId);if(fresh)UI.tone('inspect',arcadeId);tick();UI.sync();return true;
 }catch(e){UI.showError('Nie zapisano wskazówki: '+e.message);return false}
}
function update(){
 const e=$('[data-cx70-sector-status]',sector);if(!e||!arcadeId)return;
 const p=R.progress(arcadeId),s=snapshot(),known=canAccess(arcadeId),claimed=R.inspect().claimed.includes(arcadeId);
 const msg=claimed?'Nagroda została już odebrana. Możesz nadal grać.':p.completed?(arcadeId===19?'Wyzwanie ukończone. Otwórz prezent.':'Sieć połączona. Rozwiąż odsłoniętą zagadkę.'):arcadeId===19?(known?'Zapisano wskazówkę. Ustaw pięć bloków.':'Ustaw pięć bloków i porównaj detale ich powierzchni.')+' · '+Math.min(5,s?.score||0)+'/5':known?'Zapisano wskazówkę. Ukończ poziom Flow Free.':'Połącz sieć. Niektóre detale połączonych pól zmieniają wzór.';
 if(e.textContent!==msg)e.textContent=msg;
 const btn=$('[data-cx70-arcade-reward]',sector);if(btn)btn.disabled=!p.completed||claimed;
}
function tick(){
 if(!sector.open||!arcadeId)return;
 try{
  const id=arcadeId;
  if(canAccess(id)){
   R.discover(id);let p=R.progress(id);
   if(id===19&&!p.symbol&&!R.inspect().claimed.includes(id)){R.act(id,{type:'discover-symbol'});p=R.progress(id)}
   if(!p.completed&&proof(id,token)){
    const r=R.act(id,{type:id===19?'complete-task':'complete-challenge',proof:token});
    if(r.ok){if(id===19)R.reveal(id);UI.tone('win',id);UI.sync()}
   }
  }
  update()
 }catch(e){UI.showError(e.message)}
}
function openArcade(id){stop();arcadeId=id;token=Object.freeze({id,session:performance.now()});const host=$('.cx70-scene',sector),im=document.createElement('iframe');frame=im;im.title=id===19?'Świąteczny Stack Tower':'Świąteczny Flow Free';
 let html=new TextDecoder().decode(Uint8Array.from(atob(NEXUS_ARCADE585_SOURCE),c=>c.charCodeAt(0)));
 const festive='<style>body{background:radial-gradient(ellipse at top,#2d536a,#101b30)!important;color:#eff8ff!important}header, .f-head{border-color:#d6bb81!important}button{border-color:#b3cfe0!important}#host{color:#f3d89e!important}</style>';
 html=html.replace('<html lang="pl">','<html lang="pl" data-cx77="season">').replace('</head>',festive+'</head>');im.srcdoc=html;
 im.onload=()=>{if(frame!==im)return;try{const api=im.contentWindow.arcade;api.setHostActive(true,'training');api.start(id===19?'stack':'flow');update()}catch(e){UI.showError(e.message)}};
 host.prepend(im);poll=setInterval(tick,250);
}
function openRain(){stop();sector.dataset.rainActive='true';window.NexusChristmasOrbit?.setRenderSuspended(true);const host=$('.cx70-scene',sector),im=document.createElement('iframe');frame=im;im.title='Deszcz prezentów';im.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(NEXUS_RAIN20_SOURCE),c=>c.charCodeAt(0)));host.prepend(im);}
function open(kind,index=0){if(!['arena','arcade'].includes(kind))return;stop();zone=kind+'-'+(index+1);let arc=kind==='arcade';
 sector.innerHTML='<div class="cx70-shell">'+UI.head(arc?'Świąteczne Arcade':'Świąteczne areny','NEXUS · EKSPLORACJA PRZED RUNDĄ')+'<div class="cx70-sector-tabs">'+Array.from({length:arc?3:4},(_,j)=>'<button data-sector-index="'+j+'" aria-current="'+(j===index)+'">'+esc(arc?['I · Stack Tower','II · Flow Free','III · Deszcz prezentów'][j]:['I · Lód','II · Świątynia','III · Kosmos','IV · Fabryka'][j])+'</button>').join('')+'</div><div class="cx70-scene '+(arc?'cx70-arcade-scene':'')+'" data-cx70-zone="'+zone+'">'+(arc?'':'<canvas></canvas>')+'</div><div class="cx70-note" data-cx70-sector-status>'+esc(arc?(index===2?'Nowa minigra sezonowa · złap prezenty, wykonaj wyzwania.':'Zadanie sezonowe'):names[index]+' · podgląd konstrukcji. Odkrywanie sekretów odbywa się wyłącznie w rzeczywistych rundach.')+'</div>'+(arc?(index===2?'':'<button data-cx70-arcade-reward disabled>Zbadaj nagrodę</button>'):'<section class="cx70-note" data-cx76-preview-hints><b>Wskazówki z areny</b><ul>'+hints[index].map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul></section>')+'<div class="cx70-counter" data-cx70-sector-counter></div></div>';
 sector.dataset.kind=kind;if(!sector.open)sector.showModal();const host=$('.cx70-scene',sector);if(arc){if(index===2)openRain();else openArcade(index===0?19:20);}else{try{mountArena(host,index)}catch(e){UI.showError('Nie udało się wyrenderować areny: '+e.message)}}
 UI.mount(host,zone);UI.counter($('[data-cx70-sector-counter]',sector));UI.sync();
}
sector.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))sector.close();else if(b.dataset.sectorIndex!==undefined)open(sector.dataset.kind,Number(b.dataset.sectorIndex));else if(b.hasAttribute('data-cx70-arcade-reward')&&arcadeId)UI.openPuzzle(arcadeId)});
sector.addEventListener('close',()=>{stop();zone=null});sector.addEventListener('cancel',e=>{e.preventDefault();sector.close()});
return Object.freeze({open,update,proof,report,canAccess,foundIds,inspect:()=>({zone,arcadeId,arcade:snapshot(),secrets:arcStore.inspect()})});
})();
