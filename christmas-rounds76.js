/* P07.6 / 1 — live-match observation and persistent discoveries.
 * The renderer observes the native world without calling step(), start(), random()
 * or writing HP, velocity, clocks, events or match results. */
(function(root){
'use strict';
const rules=Object.freeze({
 12:{map:2,start:3,period:19,span:12,gesture:'tap',moving:false,signal:'ice',fallback:7,label:'Pęknięcie osłony lodowej'},
 13:{map:2,start:7,period:24,span:14,gesture:'hold',moving:true,signal:'skills',fallback:13,label:'Nacięcia w lodowej płytce'},
 14:{map:5,start:2,period:20,span:15,gesture:'tap',moving:false,signal:'time',fallback:2,label:'Wytarty ornament gzymsu'},
 15:{map:5,start:9,period:27,span:16,gesture:'double',moving:true,signal:'hits',fallback:15,label:'Trzy żłobienia kamienia'},
 16:{map:3,start:4,period:22,span:13,gesture:'tap',moving:false,signal:'events',fallback:10,label:'Rytm łącznika orbitalnego'},
 17:{map:3,start:8,period:28,span:16,gesture:'hold',moving:true,signal:'skills',fallback:14,label:'Przerwany obwód'},
 18:{map:8,start:5,period:25,span:17,gesture:'double',moving:true,signal:'hits',fallback:11,label:'Łączenie płytek mechanizmu'}
});
Object.values(rules).forEach(Object.freeze);
const maps=Object.freeze([2,5,3,8]),KEY='nexus.christmas.round-clues.v1';
const known=id=>Object.hasOwn(rules,id);
const finite=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
const signals=w=>({ice:Array.isArray(w.iceHits)?w.iceHits.reduce((a,b)=>a+finite(b),0):0,skills:finite(w.skills),hits:finite(w.hits),events:Array.isArray(w.events)?w.events.filter(e=>!e.done).length:0});
function active(id,frame){
 const r=rules[id];if(!r||!frame||frame.map!==r.map||frame.phase!=='fight'||frame.status!=='fight'||frame.countdown>0||frame.paused||!Number.isFinite(frame.t)||frame.t<r.start)return false;
 const elapsed=frame.t-r.start;
 return elapsed%r.period<r.span&&(r.signal==='time'||finite(frame.signals?.[r.signal])>0||frame.t>=r.fallback);
}
function pickLayout(H,index,poly,seed=0,round=1){
 const g=H.layout(index,poly);
 for(const id of Object.keys(g.targets).map(Number)){
  if(!rules[id].moving)continue;
  const old=g.targets[id],used=g.slots.find(s=>s.id===id);
  const candidates=g.slots.filter(s=>s.id===null&&Math.hypot(s.x-old.x,s.y-old.y)>58&&Object.entries(g.targets).every(([k,t])=>Number(k)===id||Math.hypot(s.x-t.x,s.y-t.y)>66));
  if(!candidates.length)continue;
  const hash=(Math.imul((Number(seed)||0)>>>0,2654435761)+Math.imul(round,1597334677)+id*7919)>>>0;
  const next=candidates[hash%candidates.length];
  if(used)used.id=null;next.id=id;g.targets[id]={...old,x:next.x,y:next.y,slot:next.index};
 }
 return g;
}
function clean(raw){
 const found={};if(raw?.version===1&&raw.found&&typeof raw.found==='object')for(const [k,v] of Object.entries(raw.found)){
  const id=Number(k),r=rules[id];if(!r||String(id)!==k||v?.map!==r.map||!Number.isFinite(v.t)||v.t<r.start||!Number.isInteger(v.round)||v.round<1)continue;
  found[id]={map:r.map,t:v.t,round:v.round};
 }
 return {version:1,found};
}
function createStore(storage){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw TypeError('Round store required');
 const read=()=>{try{return clean(JSON.parse(storage.getItem(KEY)||'null'))}catch{return clean(null)}};
 return Object.freeze({inspect:read,has:id=>known(id)&&Object.hasOwn(read().found,id),save(id,frame,round){
  if(!Number.isInteger(round)||round<1||!active(id,frame))return false;
  const s=read();if(Object.hasOwn(s.found,id))return true;
  s.found[id]={map:frame.map,t:Math.round(frame.t*1000)/1000,round};
  storage.setItem(KEY,JSON.stringify(s));return true;
 }});
}
function acceptGesture(kind,ms,previousGap=Infinity){
 if(!Number.isFinite(ms)||ms<0||ms>2500)return false;
 if(kind==='hold')return ms>=400&&ms<=1800;
 if(kind==='double')return ms<350&&previousGap>=40&&previousGap<=650;
 return kind==='tap'&&ms<500;
}
function targetAt(targets,ids,p){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;return ids.filter(id=>targets[id]&&Math.abs(p.x-targets[id].x)<=targets[id].w/2&&Math.abs(p.y-targets[id].y)<=targets[id].h/2).sort((a,b)=>Math.hypot(p.x-targets[a].x,p.y-targets[a].y)-Math.hypot(p.x-targets[b].x,p.y-targets[b].y))[0]??null}
const core=Object.freeze({rules,maps,KEY,known,signals,active,pickLayout,clean,createStore,acceptGesture,targetAt});
if(typeof module==='object'&&module.exports){module.exports=core;return}
const R=NexusChristmasGiftRuntime69,H=root.NexusChristmasArenaHiding74,UI=root.NexusChristmasGiftUI70;
const store=createStore(localStorage),sessions=new WeakMap(),eligibility=new WeakMap(),attached=new WeakSet();let latest=null;
const entered=w=>{if(!w)return false;if(!eligibility.has(w))eligibility.set(w,R.returned().returned.length>0);return eligibility.get(w)};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const live=()=>document.body.classList.contains('match-active')&&!document.querySelector('#cxOrbit[open],#cxTransit[open]');
function session(w,round){
 let s=sessions.get(w);
 if(!s){s={world:w,round,found:new Set(),geometry:null,signature:'',layer:null,layerKey:'',down:null,taps:{},published:false,frame:null,active:[],camera:null,paintSamples:[],lastPaint:null,geometryError:null};sessions.set(w,s)}
 return s;
}
function frame(w,phase,countdown,paused){return {map:w.mapId,t:finite(w.t),status:w.status,phase,countdown,paused:!!paused,signals:signals(w)}}
function paint(c,w,poly,phase,round,countdown,paused,camera){
 if(!live()||!entered(w)||!maps.includes(w.mapId))return;
 const s=session(w,round),f=frame(w,phase,countdown,paused),index=maps.indexOf(w.mapId);
 s.frame=f;s.camera={...camera};latest=s;
 const running=f.phase==='fight'&&f.status==='fight'&&!f.paused&&f.countdown<=0;
 const now=performance.now();if(running){if(s.lastPaint!==null){const dt=now-s.lastPaint;if(dt>1){s.paintSamples.push(dt);if(s.paintSamples.length>600)s.paintSamples.shift()}}s.lastPaint=now}else s.lastPaint=null;
 // Cache a transparent hardware layer, so the battle loop does not rebuild every plate each frame.
 const signature=poly.map(p=>p.map(x=>Math.round(x/2)*2).join(',')).join(';');
 if(signature!==s.signature){try{s.geometry=pickLayout(H,index,poly,w.seed,round);s.geometryError=null;s.signature=signature;s.layerKey=''}catch(e){s.geometryError=String(e.message);s.geometry=null;s.active=[];return}}
 if(!s.geometry)return;
 s.active=Object.keys(s.geometry.targets).map(Number).filter(id=>active(id,f));
 const reduced=reducedMotion.matches||!state.settings.animations;
 const key=s.active.join(',')+':'+(reduced?0:Math.floor(f.t*8))+':'+signature;
 if(key!==s.layerKey){
  if(!s.layer){s.layer=document.createElement('canvas');s.layer.width=960;s.layer.height=500}
  const a=s.layer.getContext('2d');a.clearRect(0,0,960,500);
  H.paint(a,{...s.geometry,slots:s.geometry.slots.map(slot=>({...slot,id:s.active.includes(slot.id)?slot.id:null}))},f.t,reduced);
  s.layerKey=key;
 }
 c.save();c.drawImage(s.layer,0,0);c.restore();
}
function renderLinks(box,ids,caption){
 box.replaceChildren();if(!ids.length)return;
 const title=document.createElement('summary');title.textContent=caption+' · '+ids.length;box.append(title);
 const P=NexusChristmasModules69.require('./christmas-puzzles.cjs'),ledger=R.inspect(),body=document.createElement('div');body.className='cx76-links';
 for(const id of ids){const task=P.taskSummary(id,R.progress(id),ledger.claimed),b=document.createElement('button');b.type='button';b.dataset.cx76Open=id;b.textContent=rules[id].label+' · '+task.completed+'/'+task.total;b.onclick=e=>{e.stopPropagation();root.NexusChristmasRoundPanel76?.open(id,ledger.claimed.includes(id))};body.append(b)}
 box.append(body);
}
function dock(){
 const holder=document.querySelector('.bvb-toolbar');if(!holder)return;
 let e=document.getElementById('cx76RoundDock');
 if(!e){e=document.createElement('details');e.id='cx76RoundDock';holder.after(e)}
 const ids=Object.keys(store.inspect().found).map(Number);
 e.hidden=!live()||!ids.length;
 if(!e.hidden){const opened=e.open;renderLinks(e,ids,'Zapisane ślady');e.open=opened}
}
function feedback(id){
 UI.tone(id===12||id===14||id===16?'inspect':'win',id);dock();
 const holder=document.querySelector('.bvb-toolbar');if(!holder)return;
 let e=holder.querySelector('[data-cx76-feedback]');
 if(!e){e=document.createElement('div');e.dataset.cx76Feedback='';e.setAttribute('role','status');holder.append(e)}
 e.textContent='Zapisano ślad: '+rules[id].label;
 const stamp=e.textContent;setTimeout(()=>{if(e.textContent===stamp)e.textContent=''},2600);
}
function attach(canvas,getWorld,getPhase,getRound,getCountdown,getPaused,point){
 if(attached.has(canvas))return;attached.add(canvas);
 const get=()=>{if(!live())return null;const w=getWorld();if(!entered(w))return null;const s=sessions.get(w);if(!s||!s.geometry)return null;s.frame=frame(w,getPhase(),getCountdown(),getPaused());return s};
 const hit=(s,e)=>targetAt(s.geometry.targets,Object.keys(s.geometry.targets).map(Number).filter(id=>s.active.includes(id)&&active(id,s.frame)),point(e));
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;const s=get();if(!s)return;const id=hit(s,e);s.down=id===null?null:{id,pointer:e.pointerId,time:performance.now()}});
 canvas.addEventListener('pointercancel',()=>{const s=get();if(s)s.down=null});
 canvas.addEventListener('pointerup',e=>{
  const s=get();if(!s)return;const d=s.down;s.down=null;if(!d||d.pointer!==e.pointerId||hit(s,e)!==d.id)return;
  const id=d.id,now=performance.now(),duration=now-d.time,previous=s.taps[id]??-Infinity;s.taps[id]=now;
  if(!acceptGesture(rules[id].gesture,duration,now-previous))return;
  try{
   if(!store.save(id,s.frame,getRound()))return;
   R.discover(id);s.found.add(id);s.published=false;feedback(id);
  }catch(err){UI.showError('Nie zapisano odkrycia rundy: '+err.message)}
 });
}
function finish(w){
 const s=sessions.get(w);if(!s||!s.found.size||s.published)return;
 try{R.finishReturn();s.published=true;UI.sync()}catch(err){UI.showError('Nie zapisano powrotu z rundy: '+err.message)}
}
function summary(w,box){
 if(!box)return;box.querySelector('[data-cx76-summary]')?.remove();
 const s=sessions.get(w);if(!s||!s.found.size)return;finish(w);
 const panel=document.createElement('details');panel.dataset.cx76Summary='';renderLinks(panel,[...s.found],'Odkrycia rundy');box.append(panel);
}
function refreshLinks(){
 const P=NexusChristmasModules69.require('./christmas-puzzles.cjs'),ledger=R.inspect();
 document.querySelectorAll('[data-cx76-open]').forEach(b=>{const id=Number(b.dataset.cx76Open);if(!known(id))return;const task=P.taskSummary(id,R.progress(id),ledger.claimed);b.textContent=rules[id].label+' · '+task.completed+'/'+task.total;b.onclick=e=>{e.stopPropagation();root.NexusChristmasRoundPanel76?.open(id,ledger.claimed.includes(id))}});
}
let wasLive=live();
new MutationObserver(()=>{const now=live();if(now===wasLive)return;wasLive=now;if(!now){if(latest)finish(latest.world);root.NexusChristmasRoundPanel76?.close();UI.sync()}dock()}).observe(document.body,{attributes:true,attributeFilter:['class']});
function paintStats(s){if(!s||!s.paintSamples.length)return null;const a=s.paintSamples.slice().sort((x,y)=>x-y),sum=a.reduce((n,x)=>n+x,0);return {samples:a.length,fps:1000*a.length/sum,p95Ms:a[Math.ceil(a.length*.95)-1],maxMs:a.at(-1),elapsedMs:sum}}
function inspect(){const s=latest;return {saved:store.inspect(),current:s?{frame:{...s.frame,signals:{...s.frame?.signals}},round:s.round,active:[...s.active],targets:s.geometry?JSON.parse(JSON.stringify(s.geometry.targets)):{},camera:s.camera?{...s.camera}:null,found:[...s.found],published:s.published,render:paintStats(s),geometryError:s.geometryError}:null}}
root.NexusChristmasRounds76=Object.freeze({paint,attach,finish,summary,dock,refreshLinks,has:store.has,inspect,refresh:()=>requestAnimationFrame(()=>UI.sync())});
})(typeof globalThis==='object'?globalThis:this);
