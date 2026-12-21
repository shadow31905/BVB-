/* Christmas 2.0: actual resource readiness and ordered parcel choreography. */
window.NexusChristmasTransit=(()=>{
'use strict';
let active=null,last=null;
const style=document.createElement('style');style.textContent='html.cxTransitActive,html.cxTransitActive body{overflow:hidden!important}#cxTransit{box-sizing:border-box;position:fixed;inset:0;border:0;padding:0;margin:0;max-width:none;max-height:none;width:100%;height:100dvh;background:#071e2b;color:#e9f4f3;overflow:hidden!important}#cxTransit::backdrop{background:#071e2b} #cxTransit .cxT{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;height:100%;min-height:0;max-height:100%;overflow:hidden;box-sizing:border-box;padding:clamp(8px,2.4vw,25px)}#cxTransit header{display:flex;justify-content:space-between;align-items:center}#cxTransit h2{margin:0;font:800 clamp(20px,4vw,39px) system-ui;letter-spacing:.05em}#cxTransit small{color:#c8e4de;letter-spacing:.12em}#cxTransit canvas{width:100%;height:100%;object-fit:contain;min-height:0}#cxTransit progress{width:100%;accent-color:#e0c591;height:8px}#cxTransit button{padding:7px 12px;color:#e6f4f3;background:#153647;border:1px solid #92b9b9;border-radius:6px}#cxTransit footer{font:13px system-ui;display:grid;gap:6px}#cxTransit [data-p]{font-weight:650}#cxTransit [data-visual]{color:#a7c7cf;font-size:12px}#cxTransit canvas{opacity:1}#cxTransit [data-skip][hidden]{display:none}';document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='cxTransit';dialog.setAttribute('aria-label','Christmas Event — przejście');document.body.append(dialog);
const W=960,H=500;
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function text(c,s,x,y,n,col='#e9f5ef'){c.fillStyle=col;c.font='700 '+n+'px system-ui';c.textAlign='center';c.fillText(s,x,y)}
// One tracked parcel moves through four stations. Its appearance changes only
// after the corresponding operation; the animation is paced separately from loading.
function factory(c,t,a){
 const V=a.visual,stage=Math.min(3,Math.floor(V)),q=V-stage,at=[64,170,380,590,856],ease=x=>x*x*(3-2*x);
 const x=at[stage]+(at[stage+1]-at[stage])*ease(Math.min(1,q/.72));
 const packed=V>=.86,ribbon=V>=1.86,checked=V>=2.86,shipped=V>=3.86;
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#102439');bg.addColorStop(.7,'#294c58');bg.addColorStop(1,'#0b1828');rect(c,0,0,W,H,bg);
 for(let i=0;i<6;i++){let p=i*190;rect(c,p,0,10,395,'#102c3c');rect(c,p+2,0,2,395,'#668b96')}
 // Retain the winter factory windows and conveyor identity.
 for(let i=0;i<3;i++){let p=102+i*320;rect(c,p,18,116,124,'#122739');let k=c.createLinearGradient(p,20,p,140);k.addColorStop(0,'#477b98');k.addColorStop(1,'#b1d5d9');rect(c,p+5,23,106,114,k);dot(c,p+83,47,12,'#f3edc8');poly(c,[[p+5,118],[p+34,66],[p+58,111],[p+82,76],[p+111,120],[p+111,137],[p+5,137]],'#c5e0e5');rect(c,p+56,23,4,114,'#294756');rect(c,p+5,81,106,4,'#294756')}
 rect(c,0,376,W,124,'#142d39');for(let i=0;i<20;i++)rect(c,i*50,392,45,2,'#41606a');
 rect(c,30,297,900,59,'#0a1a25');rect(c,30,297,900,8,'#b3c8c9');rect(c,30,349,900,7,'#69838b');
 // Rollers stop when the tracked parcel stops, not when unrelated time advances.
 const offset=x%32;for(let i=0;i<28;i++){const p=39+(i*32+offset)%880;dot(c,p,328,11,'#627e89');dot(c,p,328,4,'#1c3745')}
 const names=['PAKOWANIE','WSTĄŻKA','KONTROLA','WYSYŁKA'],centers=[170,380,590,800];
 for(let i=0;i<4;i++){const p=centers[i],done=V>=i+1,doing=stage===i&&V<a.goal-.005,lit=done?'#a1e4ba':doing?'#ffda88':'#65828d';
  rect(c,p-76,158,152,125,'#132f40');rect(c,p-72,162,144,36,'#0b2031');text(c,'0'+(i+1)+' · '+names[i],p,185,13,lit);
  rect(c,p-70,198,7,86,'#72929c');rect(c,p+63,198,7,86,'#72929c');rect(c,p-62,199,124,5,'#42606d');
  // Tool head descends only when the parcel is at its station.
  let action=doing&&q>.72?Math.sin(Math.PI*Math.min(1,(q-.72)/.28)):0;
  if(i<2){rect(c,p-8,204,16,30+action*24,'#a5bac4');rect(c,p-24,231+action*24,48,9,'#7494a0');if(i===1){rect(c,p-18,234+action*24,36,3,'#e7c179')}}
  if(i===2){rect(c,p-22,206,44,12,'#526e7f');if(doing&&q>.72){let beam=c.createLinearGradient(p,220,p,286);beam.addColorStop(0,'#8de7cfaa');beam.addColorStop(1,'#8de7cf00');poly(c,[[p-16,218],[p+16,218],[p+34,287],[p-34,287]],beam)}}
  if(i===3){rect(c,p-36,202,72,80,'#122536');rect(c,p-32,205,64,76,'#304b59');for(let j=0;j<7;j++)rect(c,p-30,208+j*10,60,2,'#4e6975');if(doing||done)rect(c,p-30,205,60,Math.max(0,76*(1-(doing?q:1))),'#173342')}
  dot(c,p+58,169,4,lit);rect(c,p-68,288,136,3,lit);
 }
 // The same gift, never pre-wrapped before station 1 and never ribboned before station 2.
 const bx=x-28,by=252,bw=56,bh=45;
 if(!shipped){let g=c.createLinearGradient(bx,by,bx+bw,by+bh);g.addColorStop(0,packed?'#bc5266':'#b88d62');g.addColorStop(1,packed?'#762b49':'#765639');rect(c,bx,by,bw,bh,g);poly(c,[[bx,by],[bx+8,by-8],[bx+bw+7,by-8],[bx+bw,by]],packed?'#dd8291':'#d0aa81');poly(c,[[bx+bw,by],[bx+bw+7,by-8],[bx+bw+7,by+bh-8],[bx+bw,by+bh]],packed?'#65233f':'#755334');
  if(!packed){poly(c,[[bx,by-1],[bx-7,by-19],[bx+22,by-17],[bx+28,by]],'#c5a27f');poly(c,[[bx+28,by],[bx+34,by-17],[bx+bw+10,by-19],[bx+bw,by]],'#d2af8d')}
  if(ribbon){rect(c,bx+24,by-8,9,bh+8,'#f0cf82');rect(c,bx,by+17,bw,7,'#e9b86c');c.strokeStyle='#ffdd98';c.lineWidth=3;for(const dx of [-8,8]){c.beginPath();c.ellipse(x+dx,by-12,9,5,dx<0?.3:-.3,0,Math.PI*2);c.stroke()}}
  if(checked){dot(c,bx+47,by+34,8,'#9bdec2');c.strokeStyle='#173c40';c.lineWidth=2;c.beginPath();c.moveTo(bx+43,by+34);c.lineTo(bx+46,by+37);c.lineTo(bx+51,by+30);c.stroke()}
 }
 if(shipped){dot(c,862,270,18,'#8bd6b8');c.strokeStyle='#133c43';c.lineWidth=4;c.beginPath();c.moveTo(853,270);c.lineTo(859,276);c.lineTo(872,263);c.stroke()}
 for(let i=0;i<4;i++){const p=centers[i],done=V>=i+1;dot(c,p,400,12,done?'#8fdbb2':'#344e5b');text(c,done?'✓':String(i+1),p,405,13,done?'#153c37':'#c3dbe0');text(c,names[i],p,429,11,done?'#aee6c7':'#9dbbc4');if(i<3){rect(c,p+17,399,176,2,'#45636f');if(done)rect(c,p+17,399,176*clamp01(V-i-1),2,'#95dabb')}}
 text(c,shipped?'PRZESYŁKA GOTOWA DO ODBIORU':'NEXUS / CENTRALNA FABRYKA PREZENTÓW',480,477,18,'#e6d3aa');
}
function clamp01(x){return Math.max(0,Math.min(1,x))}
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
function enabled(){return window.NexusSectorLoading?.settings.enabled!==false&&state.settings.animations&&!Visual60.prefs.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function melody(a){if(!a.ac||a.ac.state!=='running'||a.ac.currentTime<a.nextTone)return;const ac=a.ac,t=ac.currentTime+.01;a.nextTone=t+.48;const seq=[392,329.63,440,392,523.25,440,329.63,293.66];for(const [freq,level,kind] of [[seq[a.notes++%seq.length],.055,'sine'],[130.81,.018,'triangle']]){const o=ac.createOscillator(),g=ac.createGain();o.type=kind;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,level*(state.settings.volume||0)/100),t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.44);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.46)}}
const productionGoals=Object.freeze([0,.85,1.25,1.6,2,2.35,2.7,3,3.5,4]);
function snapshot(a){return {kind:a.kind,completed:a.completed,units:a.units,percent:a.percent,goal:a.goal,visual:a.visual,frames:a.frames,animated:a.animate,history:a.history.map(x=>({...x})),elapsedMs:Math.round(performance.now()-a.start),error:a.error||null}}
function update(a,units,completed,label){
 if(active!==a)return;
 if(units<a.units||completed<a.completed||units>9||completed>4)throw Error('Nieprawidłowa kolejność ładowania');
 a.units=units;a.completed=completed;a.percent=Math.floor(units*100/9);
 a.goal=a.kind==='entry'?productionGoals[units]:completed;
 a.history.push({units,completed,percent:a.percent,goal:a.goal,label,ms:Math.round(performance.now()-a.start)});
 dialog.querySelector('progress').value=units;
 dialog.querySelector('[data-p]').textContent=a.percent+'% · '+label;
 if(!a.animate){a.visual=a.goal;draw(a,performance.now(),false)}
}
function cleanup(a,status){if(active!==a)return;active=null;cancelAnimationFrame(a.raf);if(a.ac)a.ac.close().catch(()=>{});if(dialog.open)dialog.close();document.documentElement.classList.remove('cxTransitActive');last={...snapshot(a),status}}
function draw(a,now,schedule){
 if(active!==a)return;let dt=Math.max(0,Math.min(.10,(now-a.prev)/1000));a.prev=now;
 if(a.kind==='entry'){
  if(a.animate)a.visual=Math.min(a.goal,a.visual+dt*(a.completed===4?1.55:.78));
  else a.visual=a.goal;
  factory(a.c,(now-a.start)/1000,a);
  const names=['Pakowanie','Zakładanie wstążki','Kontrola','Wysyłka'];
  dialog.querySelector('[data-visual]').textContent=a.visual>=4?'Animacja zakończona':a.visual>=a.goal-.005?'Linia produkcyjna · oczekiwanie na zasoby':'Linia produkcyjna · '+names[Math.min(3,Math.floor(a.visual))];
 }else landscape(a.c,(now-a.start)/1000);
 a.frames++;melody(a);if(schedule)a.raf=requestAnimationFrame(t=>draw(a,t,true))
}
function begin(kind){
 if(active)return null;
 dialog.innerHTML='<div class="cxT"><header><div><small>NEXUS / CHRISTMAS 2026</small><h2>'+(kind==='entry'?'FABRYKA PREZENTÓW':'ODLOT NA ORBITĘ')+'</h2></div><div><button data-skip hidden>Przejdź do menu</button> <button data-cancel>'+(kind==='entry'?'Anuluj':'Pomiń')+'</button></div></header><canvas width="960" height="500"></canvas><footer><div data-p>0% · Rozpoczynanie</div><progress max="9" value="0" aria-label="Gotowość zasobów"></progress><div data-visual></div></footer></div>';
 document.documentElement.classList.add('cxTransitActive');dialog.showModal();
 const now=performance.now(),a=active={kind,completed:0,units:0,percent:0,goal:0,visual:0,frames:0,history:[],notes:0,nextTone:0,start:now,prev:now,animate:enabled(),c:dialog.querySelector('canvas').getContext('2d',{alpha:false}),raf:0,skip:false};
 try{if(a.animate&&window.NexusSectorLoading?.settings.music!==false&&state.settings.volume>0){const AC=window.AudioContext||window.webkitAudioContext;if(AC){a.ac=new AC();a.ac.resume().catch(()=>{});if(window.NexusSectorLoading?.settings.fx!==false){const ac=a.ac,buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);let seed=93217;for(let i=0;i<data.length;i++){seed=Math.imul(seed,1664525)+1013904223>>>0;data[i]=seed/2147483648-1}const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=kind==='entry'?170:280;gain.gain.value=(kind==='entry'?.018:.034)*(state.settings.volume||0)/100;src.connect(filter).connect(gain).connect(ac.destination);src.start()}}}}catch{}
 draw(a,now,a.animate);
 dialog.querySelector('[data-cancel]').onclick=()=>cleanup(a,'cancelled');
 dialog.querySelector('[data-skip]').onclick=()=>{if(active===a&&a.completed===4){a.skip=true;a.visual=4}};
 return a
}
dialog.addEventListener('cancel',e=>{e.preventDefault();if(active)cleanup(active,'cancelled')});
async function enter(prepare,show){
 if(active)return;
 const a=begin('entry');if(!a)return;
 try{
  // Yield before CPU-bound work, so even the first cold entry has a painted loader.
  await next();await next();if(active!==a)return;
  const alive=()=>active===a;
  const report=(units,phase,label)=>update(a,units,phase,label);
  const target=await prepare({alive,report});if(!alive())return;
  if(!target||target.querySelectorAll('.xo-planet img[src]').length!==6||a.units!==8)throw Error('Niekompletny zestaw zasobów');
  update(a,9,4,a.animate?'Zasoby gotowe · zakończenie animacji':'Zasoby gotowe');
  // Only presentation remains; 100% is shown immediately on real readiness.
  const skip=dialog.querySelector('[data-skip]');if(a.animate)skip.hidden=false;
  while(alive()&&a.animate&&a.visual<4&&!a.skip)await next();
  if(!alive())return;
  a.visual=4;draw(a,performance.now(),false);
  if(a.animate&&!a.skip)await next();
  if(!alive())return;cleanup(a,'ready');show();
 }catch(e){if(active!==a)return;a.error=String(e);cancelAnimationFrame(a.raf);if(a.ac){a.ac.close().catch(()=>{});a.ac=null}
  dialog.querySelector('[data-p]').textContent='Błąd ładowania: '+a.error;
  dialog.querySelector('[data-visual]').textContent='Nie otwarto niekompletnego menu';
  const retry=document.createElement('button');retry.textContent='Ponów';retry.dataset.retry='true';retry.onclick=()=>{cleanup(a,'retry');enter(prepare,show)};dialog.querySelector('header').append(retry)
 }
}
async function leave(){
 if(active||!enabled())return;const a=begin('return');if(!a)return;
 for(let i=1;i<=4;i++){if(active!==a)return;update(a,Math.round(i*9/4),i,['','Start z planety','Opuszczanie atmosfery','Lot na Orbitę','Menu gotowe'][i]);if(i<4)await new Promise(r=>setTimeout(r,400));else await next()}
 cleanup(a,'ready')
}
return Object.freeze({enter,leave,inspect:()=>active?snapshot(active):null,get last(){return last?{...last,history:last.history.map(x=>({...x}))}:null}});
})();