/* Christmas 2.0: actual resource readiness and ordered parcel choreography. */
window.NexusChristmasTransit=(()=>{
'use strict';
let active=null,last=null,entered=false;
const style=document.createElement('style');style.textContent='html.cxTransitActive,html.cxTransitActive body{overflow:hidden!important}#cxTransit{box-sizing:border-box;position:fixed;inset:0;border:0;padding:0;margin:0;max-width:none;max-height:none;width:100%;height:100dvh;background:#071e2b;color:#e9f4f3;overflow:hidden!important}#cxTransit::backdrop{background:#071e2b} #cxTransit .cxT{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;height:100%;min-height:0;max-height:100%;overflow:hidden;box-sizing:border-box;padding:clamp(8px,2.4vw,25px)}#cxTransit header{display:flex;justify-content:space-between;align-items:center}#cxTransit h2{margin:0;font:800 clamp(20px,4vw,39px) system-ui;letter-spacing:.05em}#cxTransit small{color:#c8e4de;letter-spacing:.12em}#cxTransit canvas{width:100%;height:100%;object-fit:contain;min-height:0}#cxTransit progress{width:100%;accent-color:#e0c591;height:8px}#cxTransit button{padding:7px 12px;color:#e6f4f3;background:#153647;border:1px solid #92b9b9;border-radius:6px}#cxTransit footer{font:13px system-ui;display:grid;gap:6px}#cxTransit [data-p]{font-weight:650}#cxTransit [data-visual]{color:#a7c7cf;font-size:12px}#cxTransit canvas{opacity:1}#cxTransit [data-skip][hidden]{display:none}';document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='cxTransit';dialog.setAttribute('aria-label','Christmas Event — przejście');document.body.append(dialog);
const W=960,H=500;
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function text(c,s,x,y,n,col='#e9f5ef'){c.fillStyle=col;c.font='700 '+n+'px system-ui';c.textAlign='center';c.fillText(s,x,y)}
// One tracked parcel moves through four stations. Its appearance changes only
// after the corresponding operation; the animation is paced separately from loading.
function landscape(c,t){
 const u=Math.min(1,t/1.24),ease=u*u*(3-2*u),R=1-ease;
 let sky=c.createRadialGradient(480,240,20,480,240,540);sky.addColorStop(0,'#234360');sky.addColorStop(1,'#040b19');rect(c,0,0,W,H,sky);
 for(let i=0;i<220;i++){const a=i*2.39996323,r=25+(i*53.47)%520,stretch=1+ease*.8,x=480+Math.cos(a)*r*stretch,y=245+Math.sin(a)*r*stretch;dot(c,x,y,i%11===0?1.6:.65,'#d7eaffaa');if(u>.35){c.strokeStyle='#b9def44b';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*u*24,y+Math.sin(a)*u*24);c.stroke()}}
 const pr=420*R+22,px=480-ease*330,py=300+ease*82;
 c.save();c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.clip();const k=c.createRadialGradient(px-pr*.4,py-pr*.45,0,px,py,pr);k.addColorStop(0,'#e6f7f3');k.addColorStop(.55,'#76b8bb');k.addColorStop(1,'#25465f');rect(c,px-pr,py-pr,pr*2,pr*2,k);
 for(let j=0;j<11;j++){c.beginPath();for(let i=0;i<=60;i++){let x=px-pr+pr*2*i/60,y=py+(j-5)*pr*.16+Math.sin(i*.22+j*1.4)*pr*.06+Math.sin(i*.53+j)*pr*.022;i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=j%3===0?'#e6f4edcc':'#427d8c99';c.lineWidth=Math.max(.7,pr*.025);c.stroke()}c.restore();
 c.beginPath();c.ellipse(px,py,pr*1.15,pr*.28,-.35,0,Math.PI*2);c.lineWidth=1.5;c.strokeStyle='#d5eaf29b';c.stroke();c.beginPath();c.arc(px,py,pr+2,0,Math.PI*2);c.strokeStyle='#9de3eb9c';c.lineWidth=2;c.stroke();
 // Flight path toward the real menu; no extra destinations are simulated.
 const x=480+ease*140,y=245-ease*85,tail=42+ease*90,beam=c.createLinearGradient(x,y,x-tail,y+tail*.4);beam.addColorStop(0,'#efffff');beam.addColorStop(.28,'#9bdefeb0');beam.addColorStop(1,'#76baf500');poly(c,[[x-9,y+8],[x-tail,y+tail*.4],[x-3,y+15]],beam);poly(c,[[x+15,y-11],[x-11,y-3],[x-3,y+9],[x+10,y+3]],'#d9f3f5');poly(c,[[x+15,y-11],[x-3,y+9],[x+12,y+5]],'#688fa7');dot(c,x+3,y-2,3,'#f8d993');
 text(c,'ODLOT Z PLANETY ŚWIĄTECZNEJ',480,455,22,'#f7e5b6');
}
const next=()=>new Promise(r=>requestAnimationFrame(r));
const Workshop=window.NexusChristmasWorkshop,Secrets=window.NexusChristmasSecrets;
function enabled(){return window.NexusSectorLoading?.settings.enabled!==false&&state.settings.animations&&!Visual60.prefs.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
const styl=document.createElement('style');styl.textContent='#cxTransit .cw-body{min-height:0;position:relative;display:grid;place-items:center;overflow:hidden}#cxTransit .cw-body canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#cxTransit .cw-clue{position:absolute;inset:0}#cxTransit [hidden]{display:none!important}#cxTransit .cw-stages{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px}#cxTransit .cw-stages span{display:grid;place-items:center;height:18px;border:1px solid #768b8b55;border-radius:3px;background:#17323f;color:#a6c1c6;font-size:10px}#cxTransit .cw-stages span.done{background:#527d68;color:#eaf1d1}#cxTransit .cw-stages span.current{background:#d6b77c;color:#152733}#cxTransit footer{gap:4px}#cxTransit [data-p]{font-size:clamp(10px,1.2vw,13px)}#cxTransit [data-visual]{font-size:clamp(10px,1.2vw,12px)}#cxTransit [data-actions]{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}@media(max-width:500px){#cxTransit h2{font-size:18px}#cxTransit button{font-size:11px;padding:5px 7px}#cxTransit small{font-size:9px}}@media(max-height:400px){#cxTransit .cxT{padding:7px;gap:4px}#cxTransit h2{font-size:18px}#cxTransit small{font-size:8px}#cxTransit .cw-stages span{height:13px;font-size:8px}#cxTransit progress{height:5px}}';document.head.append(styl);
function sound(a,f,t,d,amp,type='sine'){const ac=a.ac;if(!ac||ac.state==='closed'||t<ac.currentTime-.05)return;const o=ac.createOscillator(),g=ac.createGain(),v=Math.max(.0001,amp*(state.settings.volume||0)/100);o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.03)}
function startMusic(a){
 const music=window.NexusSectorLoading?.settings.music!==false,fx=window.NexusSectorLoading?.settings.fx!==false;
 if(!a.animate||!state.settings.volume||(!music&&!fx))return;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;a.ac=new AC();a.ac.resume().catch(()=>{});a.fx=fx;const ac=a.ac,t=ac.currentTime+.06;
  // Jingle Bells (1857, James Lord Pierpont), public-domain melody.
  // Original synthetic arrangement; no external music or sound recording.
  if(music&&a.kind==='entry'){const notes=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[74,1],[74,1],[76,1],[74,2],[79,2]];let n=0;
   for(const [m,d] of notes){const start=t+n*.36,f=440*Math.pow(2,(m-69)/12);sound(a,f,start,.34*Math.min(2,d),.092);sound(a,f*2,start,.18,.027);sound(a,f*.5,start,.24,.018,'triangle');n+=d}
   for(let j=0;j<8;j++){const chord=[[48,55,64],[48,55,64],[53,57,65],[48,55,64],[53,57,65],[48,55,64],[55,59,65],[48,55,64]][j];for(const m of chord)sound(a,440*Math.pow(2,(m-69)/12),t+j*1.44,.95,.012,'triangle')}
  }else if(music){[392,329.63,440].forEach((f,i)=>sound(a,f,t+i*.4,.38,.055))}
 }catch{}
}
function fx(a,i){if(!a.fx||!a.ac)return;const t=a.ac.currentTime+.01,f=[155,330,218,140,365,520,660,880,240,185][i];sound(a,f,t,.13,.035,i===7?'sine':'triangle');sound(a,f*1.45,t+.045,.10,.018)}
function snapshot(a){return {kind:a.kind,completed:a.completed,units:a.units,percent:a.percent,visual:a.visual,frames:a.frames,animated:a.animate,history:a.history.map(x=>({...x})),elapsedMs:Math.round(performance.now()-a.start),error:a.error||null,clueId:a.plan?.id||null,clueMs:a.clueStart==null?0:Math.round(performance.now()-a.clueStart),skipped:!!a.skipped,ready:!!a.ready,stages:[...a.visited],frame:a.frame?JSON.parse(JSON.stringify(a.frame)):null}}
function update(a,units,completed,label){
 if(active!==a||a.failed)return;if(units<a.units||completed<a.completed||units>9||completed>4)throw Error('Nieprawidłowa kolejność ładowania');
 a.units=units;a.completed=completed;a.percent=Math.floor(units*100/9);a.history.push({units,completed,percent:a.percent,label,ms:Math.round(performance.now()-a.start)});
 dialog.querySelector('progress').value=units;dialog.querySelector('[data-p]').textContent='Zasoby '+a.percent+'% · '+label
}
function cleanup(a,status){if(active!==a)return;active=null;clearTimeout(a.timer);clearTimeout(a.cueTimer);cancelAnimationFrame(a.raf);if(a.ac)a.ac.close().catch(()=>{});if(dialog.open)dialog.close();document.documentElement.classList.remove('cxTransitActive');last={...snapshot(a),status};if(a.kind==='return'&&(status==='ready'||status==='cancelled'))completeReturn()}
function showClue(a,now){if(active!==a||a.failed||a.clueStart!=null)return;a.clueStart=now;dialog.querySelector('canvas').hidden=true;const c=dialog.querySelector('.cw-clue');c.hidden=false;if(a.preview)c.replaceChildren(...a.preview.childNodes);else Secrets.clue(a.plan,c);dialog.querySelector('[data-visual]').textContent=a.plan?'Sekretna lokalizacja · sprawdź to miejsce po wejściu':'Komplet sekretów warsztatu';dialog.querySelector('[data-skip]').hidden=true}
function draw(a,now,schedule){
 if(active!==a||a.failed)return;
 if(a.kind==='entry'){
  const t=Math.min(12,Math.max(a.visual,0,a.skipped?11+(now-a.skipAt)/1000:(now-a.start)/1000));a.visual=t;
  if(t>=11||a.clueStart!=null){showClue(a,now)}
  else if(a.animate){Workshop.paint(a.c,t,a.frame);const stage=Math.min(9,Math.floor(t));if(t<10&&!a.visited.includes(stage))a.visited.push(stage);if(t<10&&t%1>=.70&&!a.sounded.has(stage)){a.sounded.add(stage);fx(a,stage)}dialog.querySelector('[data-visual]').textContent=t<10?('Stanowisko '+(stage+1)+'/10 · '+Workshop.stages[stage]):'Wysyłka · przejście na Orbitę'}
  else{dialog.querySelector('[data-visual]').textContent='Przygotowanie zasobów · ograniczone animacje'}
  const step=Math.floor(t);if(step!==a.lastStep){a.lastStep=step;dialog.querySelectorAll('.cw-stages span').forEach((el,i)=>{el.className=t>=i+1?'done':t>=i?'current':''})}
 }else landscape(a.c,(now-a.start)/1000);
 a.frames++;if(schedule)a.raf=requestAnimationFrame(t=>draw(a,t,true))
}
function begin(kind){
 if(active)return null;
 dialog.innerHTML='<div class="cxT"><header><div><small>NEXUS / CHRISTMAS 2026</small><h2>'+(kind==='entry'?'MAGICZNY WARSZTAT':'ODLOT NA ORBITĘ')+'</h2></div><div data-actions><button data-skip hidden>Pomiń</button><button data-cancel>'+(kind==='entry'?'Anuluj':'Pomiń')+'</button></div></header><div class="cw-body"><canvas width="960" height="500"></canvas><div class="cw-clue" hidden></div></div><footer><div data-visual></div>'+(kind==='entry'?'<div class="cw-stages">'+Workshop.stages.map((s,i)=>'<span title="'+s+'">'+(i+1)+'</span>').join('')+'</div>':'')+'<div data-p>0% · Rozpoczynanie</div><progress max="9" value="0" aria-label="Gotowość zasobów"></progress></footer></div>';
 document.documentElement.classList.add('cxTransitActive');dialog.showModal();
 const now=performance.now(),a=active={kind,completed:0,units:0,percent:0,visual:0,frames:0,history:[],start:now,animate:enabled(),c:dialog.querySelector('canvas').getContext('2d',{alpha:false}),raf:0,frame:{},visited:[],sounded:new Set(),clueStart:null,plan:kind==='entry'?Secrets.plan():null,ready:false,failed:false};
 startMusic(a);draw(a,now,true);
 dialog.querySelector('[data-cancel]').onclick=()=>cleanup(a,'cancelled');return a
}
dialog.addEventListener('cancel',e=>{e.preventDefault();if(active)cleanup(active,'cancelled')});
async function enter(prepare,show){
 if(active)return;const a=begin('entry');if(!a)return;
 const alive=()=>active===a&&!a.failed;
 function fail(error){if(!alive())return;a.failed=true;a.error=String(error);clearTimeout(a.timer);clearTimeout(a.cueTimer);cancelAnimationFrame(a.raf);if(a.ac){a.ac.close().catch(()=>{});a.ac=null}
  dialog.querySelector('[data-skip]').hidden=true;dialog.querySelector('[data-p]').textContent='Błąd ładowania: '+a.error;dialog.querySelector('[data-visual]').textContent='Menu nie zostało otwarte. Prezent nie został utworzony.';
  const retry=document.createElement('button');retry.textContent='Ponów';retry.dataset.retry='true';retry.onclick=()=>{cleanup(a,'retry');enter(prepare,show)};dialog.querySelector('[data-actions]').append(retry)
 }
 function finish(){if(!alive())return;if(!a.ready){fail('Limit 12 sekund · nie wszystkie zasoby są gotowe');return}
  if(a.clueStart==null||performance.now()-a.clueStart<850){fail('Nie wyświetlono pełnej wskazówki');return}
  try{a.visual=12;show();if(!document.querySelector('#cxOrbit[open]'))throw Error('Menu nie zostało otwarte');Secrets.activate(a.plan);entered=true;cleanup(a,'ready')}
  catch(e){const menu=document.querySelector('#cxOrbit[open]');if(menu)menu.close();fail(e)}
 }
 const deadline=a.start+12000;
 a.cueTimer=setTimeout(()=>showClue(a,performance.now()),Math.max(0,a.start+11000-performance.now()));
 a.timer=setTimeout(finish,Math.max(0,deadline-performance.now()));
 function skip(){if(!alive()||!a.ready||a.clueStart!=null)return;const now=performance.now();if(deadline-now<1000)return;
  a.skipped=true;a.skipAt=now;clearTimeout(a.cueTimer);showClue(a,now);clearTimeout(a.timer);a.timer=setTimeout(finish,1000)}
 dialog.querySelector('[data-skip]').onclick=skip;
 try{await next();await next();if(!alive())return;const target=await prepare({alive,report:(u,p,l)=>update(a,u,p,l)});if(!alive())return;
  if(!target||target.querySelectorAll('.xo-planet img[src]').length!==6||a.units!==8)throw Error('Niekompletny zestaw zasobów');
  a.preview=document.createElement('div');Secrets.clue(a.plan,a.preview);if(!alive())return;update(a,9,4,'Gotowe');a.ready=true;
  if(a.clueStart==null)dialog.querySelector('[data-skip]').hidden=false;if(!a.animate)skip()
 }catch(e){fail(e)}
}
function completeReturn(){if(!entered)return;entered=false;window.NexusChristmasGiftUI70?.onReturn()}
async function leave(){
 if(active||!entered)return;if(!enabled()){completeReturn();return}const a=begin('return');if(!a)return;
 for(let i=1;i<=4;i++){if(active!==a)return;update(a,Math.round(i*9/4),i,['','Start z planety','Opuszczanie atmosfery','Lot na Orbitę','Menu gotowe'][i]);if(i<4)await new Promise(r=>setTimeout(r,400));else await next()}
 cleanup(a,'ready')
}
return Object.freeze({enter,leave,inspect:()=>active?snapshot(active):null,get last(){return last?{...last,history:last.history.map(x=>({...x}))}:null}});
})();