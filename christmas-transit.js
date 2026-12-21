/* Event-specific factory loading and winter landscape return. */
window.NexusChristmasTransit=(()=>{
'use strict';
let active=null,last=null;
const style=document.createElement('style');style.textContent='#cxTransit{border:0;padding:0;margin:0;max-width:none;max-height:none;width:100vw;height:100dvh;background:#071e2b;color:#e9f4f3;overflow:hidden}#cxTransit::backdrop{background:#071e2b}#cxTransit .cxT{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;height:100%;box-sizing:border-box;padding:clamp(8px,2.4vw,25px)}#cxTransit header{display:flex;justify-content:space-between;align-items:center}#cxTransit h2{margin:0;font:800 clamp(20px,4vw,39px) system-ui;letter-spacing:.05em}#cxTransit small{color:#c8e4de;letter-spacing:.12em}#cxTransit canvas{width:100%;height:100%;object-fit:contain;min-height:0}#cxTransit progress{width:100%;accent-color:#e0c591;height:8px}#cxTransit button{padding:7px 12px;color:#e6f4f3;background:#153647;border:1px solid #92b9b9;border-radius:6px}#cxTransit footer{font:13px system-ui}';document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='cxTransit';dialog.setAttribute('aria-label','Christmas Event — przejście');document.body.append(dialog);
const W=960,H=500;
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function text(c,s,x,y,n,col='#e9f5ef'){c.fillStyle=col;c.font='700 '+n+'px system-ui';c.textAlign='center';c.fillText(s,x,y)}
function parcel(c,x,y,w,h,col){rect(c,x,y,w,h,col);rect(c,x-3,y-5,w+6,10,col);rect(c,x+w*.43,y-5,w*.14,h+5,'#f3d28a');rect(c,x,y+h*.45,w,6,'#f3d28a');c.strokeStyle='#ffdc9b';c.lineWidth=3;c.beginPath();c.ellipse(x+w*.38,y-7,10,5,.3,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(x+w*.62,y-7,10,5,-.3,0,Math.PI*2);c.stroke()}
function factory(c,t){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b263c');g.addColorStop(1,'#30555d');rect(c,0,0,W,H,g);
 for(let i=0;i<6;i++){let x=i*168;rect(c,x,0,14,500,'#173344');rect(c,x+3,0,3,500,'#577687')}
 for(let i=0;i<3;i++){let x=96+i*320;rect(c,x,30,130,142,'#152c44');rect(c,x+6,36,118,130,'#477e94');dot(c,x+93,65,17,'#e3f2d8');poly(c,[[x+6,148],[x+42,92],[x+74,143],[x+106,100],[x+124,145],[x+124,166],[x+6,166]],'#b6d6de');rect(c,x+61,36,5,130,'#233c4d');rect(c,x+6,97,118,5,'#233c4d');}
 rect(c,0,376,W,124,'#152d3a');for(let i=0;i<20;i++)rect(c,i*50,391,45,2,'#48606c');
 rect(c,45,298,870,66,'#10232d');rect(c,45,298,870,10,'#b4c7c7');rect(c,45,354,870,10,'#647f86');
 for(let i=0;i<24;i++){let x=50+(i*40-t*92%40);dot(c,x,332,13,'#6d8388');dot(c,x,332,5,'#243c46')}
 for(let i=0;i<4;i++){let x=98+i*250;rect(c,x,183,120,112,'#274754');rect(c,x+6,189,108,31,'#182f3c');text(c,['PAKOWANIE','WSTĄŻKI','KONTROLA','WYSYŁKA'][i],x+60,208,12,'#c7e9dc');rect(c,x+45,220,30,52+Math.sin(t*4+i)*10,'#a6babd');rect(c,x+20,264+Math.sin(t*4+i)*10,80,12,'#657d83');dot(c,x+100,198,5,Math.sin(t*4+i)>.2?'#8de0ad':'#c3ab65');}
 for(let i=0;i<9;i++){let x=((i*123+t*92)%1107)-75;parcel(c,x,258,54,39,['#bd5662','#458f85','#687fbd','#d0a15e'][i%4])}
 for(let i=0;i<5;i++){let x=60+i*186;rect(c,x,12,120,6,'#afc4c6');rect(c,x+20,18,80,4,'#e9d69f')}
 text(c,'NEXUS / CENTRALNA FABRYKA PREZENTÓW',480,455,21,'#e3d3a6');
}
function landscape(c,t){
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#142d52');g.addColorStop(.65,'#6394ad');g.addColorStop(1,'#d7e9e9');rect(c,0,0,W,H,g);dot(c,760,85,40,'#e8ebd1');
 for(let layer=0;layer<3;layer++){let base=220+layer*55,shift=t*(28+layer*45);const p=[[0,H]];for(let x=-80;x<=W+80;x+=24)p.push([x,base+Math.sin((x+shift)*.009+layer)*42+Math.sin((x+shift)*.024)*17]);p.push([W,H]);poly(c,p,['#587b96','#93b3c2','#c0d8dd'][layer]);}
 for(let i=0;i<15;i++){let x=((i*89-t*125)%1335+1335)%1335-100,y=355+Math.sin(i*2.7)*38,s=.65+(i%4)*.18;rect(c,x-4*s,y-15*s,8*s,26*s,'#775f57');poly(c,[[x,y-95*s],[x-28*s,y-37*s],[x-17*s,y-37*s],[x-39*s,y],[x+39*s,y],[x+17*s,y-37*s],[x+28*s,y-37*s]],'#315962');poly(c,[[x,y-95*s],[x-13*s,y-66*s],[x+13*s,y-66*s],[x-22*s,y-35*s],[x+28*s,y-37*s]],'#e2f0ef');}
 for(let i=0;i<60;i++){let x=(i*137.5+t*30)%W,y=(i*83+t*(35+i%7))%H;dot(c,x,y,1+i%3*.45,'#e9f8f3aa')}
 text(c,'POWRÓT NA ORBITĘ',480,460,24,'#1c4056');
}
const next=()=>new Promise(r=>requestAnimationFrame(r));
function enabled(){return window.NexusSectorLoading?.settings.enabled!==false&&state.settings.animations&&!Visual60.prefs.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function melody(a){if(!a.ac||a.ac.state!=='running'||a.ac.currentTime<a.nextTone)return;const ac=a.ac,t=ac.currentTime+.01;a.nextTone=t+.48;const seq=[392,329.63,440,392,523.25,440,329.63,293.66];for(const [freq,level,kind] of [[seq[a.notes++%seq.length],.055,'sine'],[130.81,.018,'triangle']]){const o=ac.createOscillator(),g=ac.createGain();o.type=kind;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,level*(state.settings.volume||0)/100),t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.44);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.46)}}
function phase(a,n,label){if(active!==a)return;a.completed=n;dialog.querySelector('progress').value=n;dialog.querySelector('[data-p]').textContent=n*25+'% · '+label}
function cleanup(a,status){if(active!==a)return;active=null;cancelAnimationFrame(a.raf);if(a.ac)a.ac.close().catch(()=>{});if(dialog.open)dialog.close();last={kind:a.kind,status,completed:a.completed,frames:a.frames,error:a.error||null};}
function begin(kind){if(active)return null;dialog.innerHTML='<div class="cxT"><header><div><small>NEXUS / CHRISTMAS 2026</small><h2>'+ (kind==='entry'?'FABRYKA PREZENTÓW':'ZIMOWY KRAJOBRAZ')+'</h2></div><button data-cancel>'+(kind==='entry'?'Anuluj':'Pomiń')+'</button></header><canvas width="960" height="500"></canvas><footer><div data-p>0% · Inicjalizacja</div><progress max="4" value="0"></progress></footer></div>';dialog.showModal();const a=active={kind,completed:0,frames:0,notes:0,nextTone:0,start:performance.now(),c:dialog.querySelector('canvas').getContext('2d',{alpha:false}),raf:0};try{if(window.NexusSectorLoading?.settings.music!==false&&state.settings.volume>0){const AC=window.AudioContext||window.webkitAudioContext;if(AC){a.ac=new AC();a.ac.resume().catch(()=>{})}}}catch{}const paint=now=>{if(active!==a)return;(kind==='entry'?factory:landscape)(a.c,(now-a.start)/1000);a.frames++;melody(a);a.raf=requestAnimationFrame(paint)};paint(a.start);dialog.querySelector('[data-cancel]').onclick=()=>cleanup(a,'cancelled');return a}
dialog.addEventListener('cancel',e=>{e.preventDefault();if(active)cleanup(active,'cancelled')});
async function enter(prepare,show){if(active)return;if(!enabled()){prepare();show();return}const a=begin('entry');if(!a)return;try{phase(a,1,'Uruchomiono linię produkcyjną');await next();if(active!==a)return;const target=prepare();phase(a,2,'Interfejs sezonu gotowy');const images=[...target.querySelectorAll('img[src]')];await Promise.race([Promise.all(images.map(i=>i.decode())),new Promise((_,reject)=>setTimeout(()=>reject(Error('Nie udało się wczytać grafik')),12000))]);if(active!==a)return;phase(a,3,'Zasoby graficzne gotowe');if(document.fonts)await document.fonts.ready;if(active!==a)return;phase(a,4,'Sezon gotowy');await next();if(active!==a)return;cleanup(a,'ready');show()}catch(e){if(active!==a)return;a.error=String(e);cleanup(a,'error');prepare();show()}}
async function leave(){if(active||!enabled())return;const a=begin('return');if(!a)return;for(let i=1;i<=4;i++){if(active!==a)return;phase(a,i,['','Przelot nad górami','Zimowy las','Nad orbitą','Menu gotowe'][i]);if(i<4)await new Promise(r=>setTimeout(r,270));else await next()}cleanup(a,'ready')}
return Object.freeze({enter,leave,inspect:()=>active?{kind:active.kind,completed:active.completed,frames:active.frames}:null,get last(){return last?{...last}:null}});
})();