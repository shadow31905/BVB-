/* P07.0 — gift interaction, atomic claim and archive controller. */
window.NexusChristmasGiftUI70=(()=>{
'use strict';
const R=NexusChristmasGiftRuntime69,P=NexusChristmasModules69.require('./christmas-puzzles.cjs'),G=R.catalog,Art=window.NexusChristmasGiftArt70,V=window.NexusChristmasPuzzleViews70,locations=Art.locations;
const $=(s,e=document)=>e.querySelector(s),all=(s,e=document)=>[...e.querySelectorAll(s)],esc=V.esc,g=id=>G[id-1],num=id=>String(id).padStart(2,'0'),st=()=>R.inspect();
const reduced=()=>!state.settings.animations||matchMedia('(prefers-reduced-motion: reduce)').matches;
const clues=[
 ['Świąteczna Orbita','Błękitny płatek ma trzy szczeliny.','Lewy górny obszar.'],
 ['Ekspedycja','Światło wydobywa to, czego nie widać.','Jedna z latarni ma asymetryczną przesłonę.'],
 ['Świąteczna Orbita','Barwy kryształu muszą tworzyć jedną smugę.','Prawy górny obszar.'],
 ['Ekspedycja','Lód ma kilka warstw.','Wśród zamarzniętych kamieni na brzegu szukaj warstw szronu.'],
 ['Świąteczna Orbita','Pięć promieni wskazuje wzór.','Lewy dolny obszar.'],
 ['Pięć fragmentów w różnych sektorach','Połącz znalezione symbole. Lokalizacja pozostaje tajemnicą.'],
 ['Ekspedycja','Jedna deska nie pasuje do reszty.','Mocowanie w przęśle mostu jest przesunięte.'],
 ['Ekspedycja','Osiem dźwięków. Przypomnij sobie tablicę.','Zbadaj dzwon w otworze wieży.'],
 ['Ekspedycja','Trzy tropy prowadzą pod najwyższe drzewo.','Śnieg przy jego korzeniach układa się inaczej.'],
 ['Ekspedycja','Etykiety skrzyń wskazują kolejność.','Jedna skrzynia przed pracownią ma odmienną etykietę.'],
 ['Ekspedycja','Trzy wskazówki i pięć punktów nieba.','Zbadaj mocowanie teleskopu przy obserwatorium.'],
 ['Arena I','Jeden fragment osłony pulsuje inaczej.','Porównaj nacięcia na łączeniach lodowej krawędzi.'],
 ['Arena I','Trzy znaki tworzą komplet.','Jedna z płytek ma dodatkowe nacięcie.'],
 ['Arena II','Ornament różni się od pozostałych.','Porównaj wzory na kamiennym gzymsie.'],
 ['Arena II','Ozdoby powinny odpowiadać wzorowi.','Szukaj gzymsu z odmiennymi żłobieniami.'],
 ['Arena III','Zapamiętaj kolejność błysków.','Jeden z łączników pierścienia ma poprzeczną kreskę.'],
 ['Arena III','Obie strefy skrywają części szyfru.','Porównaj dwa rozdzielone odcinki obwodu.'],
 ['Arena IV','Dwie połowy tego samego symbolu.','Sprawdź połączenie płyt mechanizmu.'],
 ['Świąteczne Arcade I','Znak przy torze, potem pięć bloków.','Górna krawędź.'],
 ['Świąteczne Arcade II','Połącz sieć, a następnie dopasuj trzy znaki.','Górna krawędź.']
];
const puzzle=document.createElement('dialog'),archive=document.createElement('dialog');
puzzle.id='cx70Puzzle';archive.id='cx70Archive';puzzle.setAttribute('aria-label','Sekretny prezent');archive.setAttribute('aria-label','Archiwum odkryć');document.body.append(puzzle,archive);
let current=null,opening=null,selection={},frostPointer=null,frostLast=-1,timers=[],audio=null;
function later(fn,ms){let t=setTimeout(fn,ms);timers.push(t);return t}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function tone(type,id=0){if(!state.settings.volume||window.NexusSectorLoading?.settings.fx===false)return;try{
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio??=new AC();audio.resume().catch(()=>{});
 const seq=type==='win'?[392,523,659,784]:type==='error'?[196,164]:type==='coins'?[740,988,1175]:type==='crystals'?[660,990,1320]:type==='stars'?[523,784,1047]:type==='ball'?[262,392,523,659]:type==='skin'?[440,554,880]:type==='gold'?[392,494,587,784,659,523,784,1047]:[210+(id%7)*43,330+(id%5)*55];
 seq.forEach((f,i)=>{const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*(type==='gold'?.22:.07),v=Math.max(.001,state.settings.volume/100*.055);o.type=type==='coins'?'triangle':type==='gold'&&i%3===0?'triangle':'sine';o.frequency.value=f;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(v,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+(type==='gold'?.62:.18));o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+(type==='gold'?.65:.21))});
 }catch{}}
const head=(title,kicker)=>'<header class="cx70-head"><div><div class="cx70-kicker">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2></div><button data-close>Zamknij</button></header>';
function showError(message){const e=$('.cx70-status',puzzle);if(e&&puzzle.open){e.textContent=message;e.dataset.error='true'}else{const e=$('[data-cx70-sector-status]');if(e)e.textContent=message;else toast(message)}}
function spawned(id){const site=locations[id][3];return !site||window.NexusChristmasSecrets.inspect().spawned.includes(site)}
function finalAligned(){const p=R.progress(6);return p.slots.every((v,i)=>v===P.specs[6].target[i])}
function mount(host,zone){if(!host)return;host.dataset.cx70Host=zone;refreshHost(host,zone)}
function refreshHost(host,zone){
 if(zone.startsWith('arena-')){host.querySelectorAll('[data-cx70-object]').forEach(e=>e.remove());return}
 const s=st();for(const id of Object.keys(locations).map(Number)){
  const [x,y,z]=locations[id];if(z!==zone)continue;
  const arena=zone.startsWith('arena-')?host.cx74Arena?.targets[id]:null;
  const natural=zone==='expedition'?window.NexusChristmasHiding74?.sites[id]:arena;
  let el=host.querySelector('[data-cx70-object="'+id+'"]');
  const claimed=s.claimed.includes(id),visible=id!==6||spawned(6)&&!R.missing(6).length&&finalAligned();
  if(!visible){el?.remove();continue}
  if(!el){el=document.createElement('button');el.type='button';el.className='cx70-object';el.dataset.cx70Object=id;el.dataset.id=id;el.style.left=(arena?arena.x/9.6:x)+'%';el.style.top=(arena?arena.y/5:y)+'%';if(natural){const a=arena?{w:arena.w/9.6,h:arena.h/5}:window.NexusChristmasHiding74.position(id);el.classList.add('cx74-natural');el.style.width=a.w+'%';el.style.height=a.h+'%';el.setAttribute('data-cx74-natural','');el.innerHTML=''}else el.innerHTML=Art.ornament(id);el.onclick=()=>{
    if(id>6)try{R.discover(id)}catch(e){showError('Nie zapisano odkrycia: '+e.message)}
    if(id===6&&!st().revealed.includes(6)){try{const r=R.act(6,{type:'inspect-cache'});if(r.ok)R.reveal(6)}catch(e){return showError(e.message)}}
    if(id===19&&!R.progress(19).symbol){try{const r=R.act(19,{type:'discover-symbol'});if(r.ok)tone('win',19);window.NexusChristmasSectors70?.update()}catch(e){showError(e.message)}return}
    if(id===20&&!R.progress(20).completed){window.NexusChristmasSectors70?.update();return}
    openPuzzle(id);
   };host.append(el)}
  el.disabled=claimed||!spawned(id);if(natural){el.removeAttribute('title');el.setAttribute('aria-label','Zbadaj: '+natural.label)}else{el.title=claimed?'Odkryto':id===6?'Zbadaj lampion':g(id).name;el.setAttribute('aria-label',claimed?'Odkryto '+g(id).name:'Zbadaj '+g(id).name)}el.dataset.revealed=String(s.revealed.includes(id)&&!claimed);
 }
}
function counter(host){if(!host||host.querySelector('[data-cx70-counter]'))return;const el=document.createElement('span');el.className='cx70-counter';el.dataset.cx70Counter='';el.innerHTML='<span data-cx70-count></span><button class="cx70-btn" data-cx70-history>Archiwum odkryć</button>';el.querySelector('button').onclick=showArchive;host.prepend(el)}
function uniqueArt(id,prefix){
 return Art.gift(id).replace(/id="([^"]+)"/g,(_,name)=>'id="'+prefix+name+'"').replace(/url\(#([^)]+)\)/g,(_,name)=>'url(#'+prefix+name+')');
}
function syncReturnShelf(s=st()){
 const bar=$('#orbit61 .o61-bar');if(!bar)return;
 try{R.recoverRoundReturns()}catch(e){console.warn('NEXUS: odzyskanie odkryć rundy',e)}
 let host=$('#cx71ReturnGifts',bar);
 const returned=R.returned().returned,pending=returned.filter(id=>!s.claimed.includes(id));
 if(!returned.length){host?.remove();return}
 if(!host){host=document.createElement('section');host.id='cx71ReturnGifts';host.setAttribute('aria-label','Prezenty po powrocie z wydarzenia');bar.append(host)}
 const lastFocus=document.activeElement?.dataset?.returnedGift;
 host.innerHTML='<div class="cx71-return-title"><b>PREZENTY</b><small>'+pending.length+' do otwarcia</small></div><div class="cx71-return-list">'+pending.map(id=>{
  const p=P.taskSummary(id,R.progress(id),s.claimed),ratio=p.completed/p.total,ready=s.revealed.includes(id)&&p.complete;
  return '<button type="button" class="cx71-return-parcel" data-returned-gift="'+id+'" aria-label="Prezent '+num(id)+', zagadki '+p.completed+' z '+p.total+'" data-ready="'+ready+'" style="--cx71-opacity:'+(ready?1:.32+.68*ratio)+';--cx71-blur:'+(ready?0:4*(1-ratio))+'px"><span class="cx71-return-art">'+uniqueArt(id,'ret'+id+'-')+'</span><span class="cx71-return-count">'+p.completed+'/'+p.total+'</span></button>';
 }).join('')+(pending.length?'':'<span class="cx71-return-empty">Wszystkie odkryte paczki odebrane</span>')+'</div><button type="button" data-return-archive>Archiwum</button>';
 host.querySelectorAll('[data-returned-gift]').forEach(b=>b.onclick=()=>openReturned(Number(b.dataset.returnedGift)));
 host.querySelector('[data-return-archive]').onclick=showArchive;
 if(lastFocus)host.querySelector('[data-returned-gift="'+lastFocus+'"]')?.focus({preventScroll:true});
}
function onReturn(){
 try{R.finishReturn();sync()}catch(e){showError('Nie udało się zapisać dostawy prezentów. Kolejny powrót ponowi zapis. '+e.message)}
}
function openReturned(id){if(!R.atHome()||!R.hasReturned(id))return;const s=st();if(R.canRoundPuzzle(id)&&!s.revealed.includes(id)&&!s.claimed.includes(id)&&window.NexusChristmasRoundPanel76){window.NexusChristmasRoundPanel76.open(id);return}openPuzzle(id,true,true)}
function sync(){let s=st();all('[data-cx70-host]').forEach(e=>refreshHost(e,e.dataset.cx70Host));all('[data-cx70-count]').forEach(e=>e.textContent='Prezenty '+s.claimed.length+'/20 · ★ '+R.stars());all('[data-cw-count]').forEach(e=>e.hidden=true);syncReturnShelf(s)}

function progressMarkup(id,{preview=true}={}){
 const s=st(),gift=g(id),p=P.taskSummary(id,R.progress(id),s.claimed),ratio=p.completed/p.total;
 const hintLevel=Math.max(s.hints[id]||0,Math.min(gift.hintLimit,1+p.completed));
 const available=spawned(id);
 const picture=preview&&available&&!s.revealed.includes(id)&&!s.claimed.includes(id)?'<div class="cx70-progress-preview" style="--cx70-mask:'+(.22+.78*ratio)+';--cx70-blur:'+(6*(1-ratio))+'px" aria-hidden="true">'+uniqueArt(id,'preview'+id+'-')+'</div>':'';
 return '<section class="cx70-task-panel" data-cx70-progress data-completed="'+p.completed+'" data-total="'+p.total+'"><div class="cx70-progress-head">'+picture+'<div><b>Rozwiązane zagadki <span class="cx70-task-count">'+p.completed+'/'+p.total+'</span></b><progress aria-label="Rozwiązane zagadki" value="'+p.completed+'" max="'+p.total+'"></progress></div></div><ol class="cx70-task-list">'+p.tasks.map(t=>'<li data-done="'+t.done+'"><span aria-hidden="true">'+(t.done?'✓':'○')+'</span><span>'+esc(t.text)+'</span><small>'+ (t.done?'Rozwiązana':'Do rozwiązania')+'</small></li>').join('')+'</ol><div class="cx70-task-hints"><b>Wskazówki ('+Math.min(hintLevel,clues[id-1].length)+'/'+clues[id-1].length+')</b><p>'+esc(clues[id-1].slice(0,hintLevel).join(' · '))+'</p></div></section>';
}
function refreshProgress(id){
 const el=$('[data-cx70-progress]',puzzle);if(!el)return;
 const t=document.createElement('template');t.innerHTML=progressMarkup(id);el.replaceWith(t.content.firstElementChild);
}


function readOnlyContent(id,p,s){
 if(!spawned(id))return V.note('Zagadka nie została jeszcze dostarczona.');
 const missing=R.missing(id);
 if(missing.length)return '<section class="cx71-readonly"><h3>Treść zagadki</h3><p class="cx70-note">Brakuje '+missing.length+' fragmentów. Po ich zdobyciu pojawi się pełna wskazówka; lokalizacja finału pozostanie tajemnicą.</p></section>';
 const template=document.createElement('template');template.innerHTML=V.content(id,p,{});
 for(const b of template.content.querySelectorAll('button')){
  if(b.hasAttribute('data-close')){b.remove();continue}
  b.disabled=true;b.setAttribute('aria-disabled','true');
  // Keep the original label and visual state, but no second interactive puzzle.
  for(const name of ['data-action','data-index','data-wipe','data-claim','data-replay'])b.removeAttribute(name);
 }
 return '<details class="cx71-readonly" '+(s.revealed.includes(id)||s.claimed.includes(id)?'':'open')+'><summary>Pełna treść zagadki i odkryte wskazówki</summary><div class="cx71-readonly-body">'+template.innerHTML+'</div></details>';
}

function draw(message='',error=false){
 if(!current||opening)return;const id=current.id,s=st(),gift=g(id),p=R.progress(id);
 let html=head(gift.name,'NEXUS · sekretny prezent '+num(id))+'<div class="cx70-shell-body">'+progressMarkup(id,{preview:!current.readOnly||current.onOrbit})+(current.readOnly?readOnlyContent(id,p,s):'');
 if(s.claimed.includes(id))html+=V.note('Nagroda już odebrana.')+'<button data-replay="'+id+'">Obejrzyj ponownie</button>';
 else if(s.revealed.includes(id)&&(!current.readOnly||current.onOrbit))html+='<div class="cx70-reveal"><div class="cx70-emerge">'+Art.gift(id)+'</div></div><p class="cx70-note">Skrytka otwarta. Nagrody zostaną zapisane przed rozpoczęciem animacji.</p><div class="cx70-controls"><button data-claim="'+id+'">Otwórz prezent</button></div>';
 else if(current.readOnly){const q=P.taskSummary(id,p,s.claimed);html+=V.note('Treść i postęp są dostępne tutaj. Zadania wykonujesz w ich właściwych sektorach.')+'<div class="cx70-controls"><button data-claim-locked disabled>Otwórz prezent ('+q.completed+'/'+q.total+')</button></div>'}
 else if(!spawned(id))html+=V.note('Ta paczka nie została jeszcze dostarczona. Wróć po następnym wejściu do wydarzenia.');
 else if(R.missing(id).length)html+=V.note('Brakuje '+R.missing(id).length+' fragmentów wskazówki. Znajdź pozostałe fragmenty w wydarzeniu.');
 else html+=V.content(id,p,selection);
 puzzle.innerHTML='<div class="cx70-shell">'+html+'</div><div class="cx70-status" role="status" data-error="'+error+'">'+esc(message)+'</div></div>';
}
function openPuzzle(id,readOnly=false,onOrbit=false){if(opening||!g(id)||onOrbit&&(!R.atHome()||!R.hasReturned(id)))return;if(id>=12&&id<=18&&!readOnly){if(R.canRoundPuzzle(id))window.NexusChristmasRoundPanel76?.open(id);return}current={id,readOnly:!!readOnly,onOrbit:!!onOrbit};selection={};if(!readOnly&&id>6)try{R.discover(id)}catch(e){showError('Nie zapisano odkrycia: '+e.message)}try{if(!current.readOnly&&!st().revealed.includes(id)&&P.solved(id,R.progress(id)))R.reveal(id)}catch(e){if(!puzzle.open)puzzle.showModal();draw(e.message,true);return}draw();if(!puzzle.open)puzzle.showModal();tone('inspect',id)}
function perform(action,{redraw=true}={}){
 if(!current||current.readOnly||opening)return false;const id=current.id;
 try{const r=R.act(id,action);if(!r.ok){if(redraw)draw(r.reason==='incorrect'?'To nie jest właściwy element. Spróbuj ponownie.':'Sprawdź kolejność i dostęp do zagadki.',true);tone('error',id);return false}
  tone('inspect',id);if(r.reason==='solved'){const reveal=R.reveal(id);if(!reveal.ok)throw Error('Nie udało się odsłonić prezentu');tone('win',id);sync();draw('Zagadka rozwiązana. Skrytka otwarta.');return true}
  if(id===6&&finalAligned())sync();if(redraw){const p=R.progress(id),spec=P.specs[id],wrong=(spec.kind==='sequence'&&p.values.length===spec.target.length)||(spec.kind==='two-zone'&&p.code.length===spec.target.length);draw(wrong?'Niepoprawne dopasowanie. Możesz spróbować ponownie.':'',wrong);if(wrong)tone('error',id)}else refreshProgress(id);return true;
 }catch(e){showError(e.message);return false}
}
function wipe(i){if(!current||current.id!==4||opening)return;const el=$('[data-wipe="'+i+'"]',puzzle);if(!el||el.disabled)return;if(perform({type:'wipe',index:i},{redraw:false})&&puzzle.querySelector('.cx70-frost')){const p=R.progress(4);el.dataset.layer=p.remaining[i];el.disabled=p.remaining[i]===0;el.setAttribute('aria-label','Pole '+(i+1)+', warstwy '+p.remaining[i]);const status=$('[data-frost-status]',puzzle);if(status)status.textContent='Pozostało '+p.remaining.reduce((a,b)=>a+b,0)+' warstw'}}
puzzle.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-wipe]');if(!b)return;frostPointer=e.pointerId;frostLast=Number(b.dataset.wipe);wipe(frostLast);e.preventDefault()});
puzzle.addEventListener('pointermove',e=>{if(frostPointer!==e.pointerId)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wipe]');if(b&&Number(b.dataset.wipe)!==frostLast){frostLast=Number(b.dataset.wipe);wipe(frostLast)}});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{if(e.pointerId===frostPointer){frostPointer=null;frostLast=-1}});
puzzle.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-close')){closePuzzle();return}
 if(b.hasAttribute('data-claim')){claim(Number(b.dataset.claim));return}
 if(b.hasAttribute('data-replay')){replay(Number(b.dataset.replay));return}
 if(b.hasAttribute('data-skip-open')){finishOpening();return}
 if(b.hasAttribute('data-wipe')){if(e.detail===0)wipe(Number(b.dataset.wipe));return}
 const a=b.dataset.action;if(!a||!current)return;const index=Number(b.dataset.index);
 if(a==='fragment'){selection.fragment=index;draw();return}
 if(a==='slot'){if(selection.fragment!=null){const fragment=selection.fragment;selection.fragment=null;perform({type:'place',index,fragment})}return}
 if(a==='link-node'){if(selection.star==null){selection.star=index;draw()}else{const from=selection.star;selection.star=null;if(from!==index)perform({type:'link',from,to:index});else draw()}return}
 perform({type:a,...(b.dataset.index!==undefined?{index}:{})});
});
function closePuzzle(){clearTimers();opening=null;current=null;frostPointer=null;frostLast=-1;if(puzzle.open)puzzle.close();sync()}
puzzle.addEventListener('cancel',e=>{e.preventDefault();closePuzzle()});
function rewards(r){const arr=[];if(r.coins)arr.push({kind:'coins',name:r.coins+' monet',icon:'◉',value:r.coins});if(r.crystals)arr.push({kind:'crystals',name:r.crystals+' kryształów',icon:'◆',value:r.crystals});if(r.stars)arr.push({kind:'stars',name:r.stars+' świątecznych gwiazd',icon:'★',value:r.stars});r.balls.forEach(name=>arr.push({kind:'ball',name}));r.skins.forEach(name=>arr.push({kind:'skin',name}));return arr}
function rewardCard(item){const card=document.createElement('article');card.className='cx70-reward';const A=window.NexusChristmasAssets70;
 if(item.kind==='ball'){const p=BVB.roster.find(p=>p.name===item.name&&p.rarity==='Eventowa');const im=document.createElement('img');im.alt=item.name;im.src=BALL_SPRITES[p.id+'1'];card.append(im);const label=document.createElement('small');label.textContent='EVENTOWA · '+p.skill;card.append(label)}
 else if(item.kind==='skin'){const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d'),im=new Image();im.onload=()=>{ctx.clearRect(0,0,128,128);ctx.drawImage(im,0,0,128,128);A.skinOverlay(ctx,64,64,44,0,item.name)};im.src=BALL_SPRITES.fire1;card.append(cv);const label=document.createElement('small');label.textContent='UNIWERSALNY · KOSMETYCZNY';card.append(label)}
 else{let icon=document.createElement('div');icon.className='currency';icon.textContent=item.icon;icon.style.color=item.kind==='coins'?'#f1cb80':item.kind==='crystals'?'#a1e2ff':'#f5df99';card.append(icon)}
 const b=document.createElement('b');b.textContent=item.name;card.append(b);return card;
}
function currencyFlight(item,from){if(!['coins','crystals','stars'].includes(item.kind)||reduced())return;const to=$('[data-opening-wallet="'+item.kind+'"]',puzzle);if(!to||!to.getClientRects().length)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),el=document.createElement('span');el.className='cx70-count-flight';el.textContent=item.icon;el.style.left=a.x+a.width/2+'px';el.style.top=a.y+a.height/2+'px';el.style.setProperty('--tx',(b.x+b.width/2-a.x-a.width/2)+'px');el.style.setProperty('--ty',(b.y+b.height/2-a.y-a.height/2)+'px');puzzle.append(el);later(()=>el.remove(),1100)}
const wallet=()=>'<div class="cx70-controls"><span data-opening-wallet="coins">◉ '+state.coins+'</span><span data-opening-wallet="crystals">◆ '+state.gems+'</span><span data-opening-wallet="stars">★ '+R.stars()+'</span></div>';
function startOpening(id,r,isReplay){clearTimers();const items=rewards(r),duration=reduced()?0:id===6?12000:items.length>2?4000:3000;opening={id,items,isReplay,shown:0};current={id};if(!puzzle.open)puzzle.showModal();puzzle.innerHTML='<div class="cx70-shell">'+head(isReplay?'Powtórka odkrycia':g(id).name,'NEXUS · '+(isReplay?'ARCHIWUM':'NAGRODY ZAPISANE'))+wallet()+'<div class="cx70-reveal cx70-opening" style="--cx70dur:'+Math.max(1,duration)+'ms">'+Art.gift(id)+'</div><div class="cx70-reward-grid" data-reward-grid></div><div class="cx70-controls"><button data-skip-open>Pomiń animację</button></div><div class="cx70-status" role="status">Otwieranie prezentu…</div></div>';
 if(id===6&&!isReplay)tone('gold',id);
 const showNext=()=>{if(!opening)return;const x=opening.items[opening.shown++];if(!x)return;const card=rewardCard(x);$('[data-reward-grid]',puzzle).append(card);tone(x.kind,id);if(!isReplay)currencyFlight(x,card)};
 if(!duration){finishOpening();return}items.forEach((x,i)=>later(showNext,Math.round(duration*.48+(duration*.49)*i/Math.max(1,items.length))));later(()=>finishOpening(),duration);
}
function finishOpening(){if(!opening)return;clearTimers();const o=opening;opening=null;const grid=$('[data-reward-grid]',puzzle);if(grid){grid.replaceChildren(...o.items.map(rewardCard));const status=$('.cx70-status',puzzle);status.textContent=o.isReplay?'Powtórka · bez ponownego przyznawania nagród':'Wszystkie nagrody zapisane w profilu NEXUS.';const b=$('[data-skip-open]',puzzle);if(b){b.removeAttribute('data-skip-open');b.dataset.close='';b.textContent='Zakończ'}}all('.cx70-count-flight',puzzle).forEach(e=>e.remove());sync()}
function claim(id){try{const r=current?.onOrbit?R.claimReturned(id):R.claim(id);if(!r.ok||r.reason!=='claimed'){draw('Nie udało się odebrać nagrody.',true);return}sync();startOpening(id,r.reward,false)}catch(e){showError(e.message)}}
function replay(id){try{const r=R.replay(id);if(r.ok)startOpening(id,r.reward,true)}catch(e){showError(e.message)}}
function showArchive(){const s=st(),home=R.atHome();archive.innerHTML='<div class="cx70-shell">'+head('Archiwum odkryć','NEXUS · '+s.claimed.length+'/20 · ★ '+R.stars())+'<div class="cx70-archive">'+G.map(gift=>{const id=gift.id,claimed=s.claimed.includes(id),eligible=home?R.hasReturned(id):spawned(id),hint=eligible?s.hints[id]||0:0,missing=R.missing(id),p=P.taskSummary(id,R.progress(id),s.claimed);return '<article class="cx70-record"><b>'+num(id)+' · '+esc(claimed?gift.name:'Nieodkryty prezent')+'</b><small>'+esc(claimed?rewards(gift.reward).map(x=>x.name).join(' + '):hint?clues[id-1].slice(0,hint).join(' · '):'Sekret pozostaje ukryty')+'</small>'+(claimed?'<button data-archive-replay="'+id+'">Obejrzyj ponownie</button>':eligible?'<button data-hint="'+id+'" '+(hint>=gift.hintLimit?'disabled':'')+'>Wskazówka '+hint+'/'+gift.hintLimit+'</button>':'')+((eligible||claimed)?'<button data-details="'+id+'">Zagadki '+p.completed+'/'+p.total+'</button>':'')+(claimed&&home&&R.canRoundPuzzle(id)?'<button data-cx76-practice="'+id+'">Powtórz zagadkę</button>':'')+(id===6&&!claimed&&missing.length===0&&eligible&&!home?'<button data-final>Połącz fragmenty</button>':'')+'</article>'}).join('')+'</div></div>';if(!archive.open)archive.showModal()}
archive.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))archive.close();else if(b.dataset.hint){try{R.hint(Number(b.dataset.hint));showArchive()}catch(err){showError(err.message)}}else if(b.dataset.cx76Practice){const id=Number(b.dataset.cx76Practice);if(R.canRoundPuzzle(id)&&st().claimed.includes(id)){archive.close();window.NexusChristmasRoundPanel76?.open(id,true)}}else if(b.dataset.archiveReplay){archive.close();replay(Number(b.dataset.archiveReplay))}else if(b.dataset.details){archive.close();const id=Number(b.dataset.details);if(R.atHome()&&R.hasReturned(id))openReturned(id);else openPuzzle(id,true)}else if(b.hasAttribute('data-final')){const map=$('#christmas59[open] #cxExpedition .cx-map');if(!map){b.textContent='Przejdź do Ekspedycji';return}archive.close();openPuzzle(6)}});
return Object.freeze({mount,sync,onReturn,counter,showArchive,openPuzzle,openReturned,head,showError,tone,finalAligned,arcadeProof:(id,proof)=>window.NexusChristmasSectors70?.proof(id,proof)===true,inspect:()=>({opening:opening?.id??null,current:current?.id??null})});
})();
