/* P07.6 / 2 — live, non-modal, draggable and resizable puzzle panel. */
(function(root){
'use strict';
const R=NexusChristmasGiftRuntime69,P=NexusChristmasModules69.require('./christmas-puzzles.cjs'),V=root.NexusChristmasPuzzleViews70,UI=root.NexusChristmasGiftUI70;
const panel=document.createElement('aside');panel.id='cx76RoundPanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Zagadki z rund');document.body.append(panel);
let current=null,gesture=null,box=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const q=s=>panel.querySelector(s),mini=()=>panel.dataset.minimized==='true';
function defaultBox(){
 const vw=innerWidth,vh=innerHeight,w=Math.min(410,vw-16),h=Math.min(440,Math.round(vh*.7));
 return {x:Math.max(8,vw-w-10),y:Math.min(78,Math.max(8,vh-h-8)),w,h};
}
function fit(){
 box??=defaultBox();const vw=innerWidth,vh=innerHeight,w=clamp(box.w,Math.min(280,vw-16),vw-16),h=clamp(box.h,Math.min(180,vh-16),vh-16);
 box={x:clamp(box.x,8,Math.max(8,vw-w-8)),y:clamp(box.y,8,Math.max(8,vh-(mini()?52:h)-8)),w,h};
 Object.assign(panel.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:(mini()?'auto':box.h+'px')});
}
function close(){panel.hidden=true;current=null;gesture=null;delete panel.dataset.minimized}
function progress(){return current.practice?current.local:R.progress(current.id)}
function draw(message='',err=false){
 if(!current)return;
 const id=current.id,s=R.inspect(),g=R.catalog[id-1],p=progress(),task=P.taskSummary(id,p,s.claimed),complete=task.complete;
 const status=complete?(current.practice?'Powtórka zakończona. Nie przyznano kolejnej nagrody.':R.atHome()?'Zagadka rozwiązana. Prezent można otworzyć.':'Zagadka rozwiązana. Odbierz prezent po powrocie na orbitę.'):message;
 const body='<div class="cx76-progress"><b>Rozwiązano <span data-cx76-count>'+task.completed+'/'+task.total+'</span></b><progress value="'+task.completed+'" max="'+task.total+'" aria-label="Postęp zagadki"></progress><ul>'+task.tasks.map(t=>'<li data-done="'+t.done+'">'+(t.done?'✓ ':'○ ')+V.esc(t.text)+'</li>').join('')+'</ul></div>'+
 (complete?'<p class="cx70-note">'+V.esc(status)+'</p>'+(current.practice?'<button data-cx76-restart>Powtórz od początku</button>':R.atHome()?'<button data-cx76-collect>Przejdź do prezentu</button>':'') : V.content(id,p,{}))+
 '<p class="cx76-status" role="status" data-error="'+err+'">'+V.esc(!complete?status:'')+'</p>';
 panel.innerHTML='<header><div data-cx76-drag tabindex="0" role="group" aria-label="Przesuń okno strzałkami lub przeciągnij"><small>'+(current.practice?'POWTÓRKA · BEZ NAGRODY':'NEXUS · ŚLAD Z RUNDY')+'</small><b>'+V.esc(g.name)+'</b></div><button data-cx76-min aria-label="'+(mini()?'Rozwiń':'Minimalizuj')+'">'+(mini()?'▢':'−')+'</button><button data-cx76-close aria-label="Zamknij">×</button></header><div class="cx76-body">'+body+'</div><button class="cx76-resize" data-cx76-resize aria-label="Zmień rozmiar okna"></button>';
 fit();
}
function open(id,practice=false){
 if(!R.canRoundPuzzle(id))return false;
 const s=R.inspect(),claimed=s.claimed.includes(id);
 if(practice&&!claimed)return false;
 current={id,practice:claimed,local:claimed?P.initial(id):null};panel.hidden=false;delete panel.dataset.minimized;draw();UI.tone('inspect',id);return true;
}
function perform(action){
 if(!current||!R.canRoundPuzzle(current.id)){close();return}
 try{
  const id=current.id,r=current.practice?P.step(id,current.local,action):R.roundAct(id,action);
  if(!r.ok){draw('Sprawdź kolejność i dostęp do zagadki.',true);UI.tone('error',id);return}
  if(current.practice)current.local=r.progress;
  else if(r.reason==='solved'||P.solved(id,R.progress(id))){
   const reveal=R.roundReveal(id);if(!reveal.ok)throw Error('Nie udało się odsłonić prezentu.');UI.sync();
  }
  UI.tone(r.reason==='solved'?'win':'inspect',id);root.NexusChristmasRounds76?.refreshLinks();draw();
 }catch(e){draw(e.message,true)}
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!current)return;
 if(b.hasAttribute('data-cx76-close')){close();return}
 if(b.hasAttribute('data-cx76-min')){panel.dataset.minimized=String(!mini());draw();return}
 if(b.hasAttribute('data-cx76-restart')){current.local=P.initial(current.id);draw();return}
 if(b.hasAttribute('data-cx76-collect')){const id=current.id;if(R.atHome()&&!current.practice&&R.inspect().revealed.includes(id)){close();UI.openReturned(id)}return}
 if(b.dataset.action){const action={type:b.dataset.action};if(b.dataset.index!==undefined)action.index=Number(b.dataset.index);perform(action)}
});
panel.addEventListener('pointerdown',e=>{
 const drag=e.target.closest('[data-cx76-drag]'),resize=e.target.closest('[data-cx76-resize]');if(!drag&&!resize||e.button!==0||!e.isPrimary)return;
 gesture={kind:resize?'resize':'move',pointer:e.pointerId,x:e.clientX,y:e.clientY,start:{...box}};
 panel.setPointerCapture?.(e.pointerId);e.preventDefault();
});
panel.addEventListener('pointermove',e=>{
 if(!gesture||e.pointerId!==gesture.pointer)return;const d=gesture,start=d.start,dx=e.clientX-d.x,dy=e.clientY-d.y;
 box=d.kind==='move'?{...start,x:start.x+dx,y:start.y+dy}:{...start,w:clamp(start.w+dx,Math.min(280,innerWidth-16),innerWidth-start.x-8),h:clamp(start.h+dy,Math.min(180,innerHeight-16),innerHeight-start.y-8)};fit();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(event,e=>{if(gesture?.pointer===e.pointerId)gesture=null});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){close();e.stopPropagation();return}if(!e.target.matches('[data-cx76-drag]'))return;const dirs={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]},d=dirs[e.key];if(d){box.x+=d[0];box.y+=d[1];fit();e.preventDefault()}});
window.addEventListener('resize',()=>{if(current)fit()});
root.NexusChristmasRoundPanel76=Object.freeze({open,close,inspect:()=>current?{id:current.id,practice:current.practice,minimized:mini(),box:{...box}}:null});
})(window);
