/* P07.7: native seasonal Arcade discoveries. No changes to normal game rules. */
(function(root){
'use strict';
const KEY='nexus.christmas.arcade-secrets.v1',IDS=[19,20];
const known=id=>IDS.includes(id),integer=n=>Number.isSafeInteger(n)&&n>=0;
function clean(raw){
 const s={version:1,attempts:{19:0,20:0},found:{}};
 if(raw?.version!==1)return s;
 for(const id of IDS){
  const n=raw.attempts?.[id];if(integer(n))s.attempts[id]=n;
  const a=raw.found?.[id];
  if(a&&integer(a.attempt)&&a.attempt>0&&a.attempt<=s.attempts[id]&&integer(a.slot)&&typeof a.level==='string'&&a.level.length<=80&&((id===19&&a.level==='stack')||(id===20&&a.level.length>0)))s.found[id]={attempt:a.attempt,slot:a.slot,level:a.level};
 }
 return s;
}
function createStore(storage){
 if(typeof storage?.getItem!=='function'||typeof storage?.setItem!=='function')throw TypeError('Arcade storage required');
 const read=()=>{try{return clean(JSON.parse(storage.getItem(KEY)||'null'))}catch{return clean(null)}};
 const save=s=>{storage.setItem(KEY,JSON.stringify(s));return s};
 return Object.freeze({inspect:read,has:id=>known(id)&&Object.hasOwn(read().found,id),next(id){
  if(!known(id))throw RangeError('Unknown arcade secret');
  const s=read();if(s.attempts[id]>=Number.MAX_SAFE_INTEGER)throw RangeError('Too many attempts');
  s.attempts[id]++;save(s);return s.attempts[id];
 },discover(id,proof){
  if(!known(id)||!proof)return false;
  const s=read();if(Object.hasOwn(s.found,id))return true;
  if(proof.attempt!==s.attempts[id]||proof.attempt<1||!integer(proof.slot)||typeof proof.level!=='string'||!proof.level||proof.level.length>80||id===19&&proof.level!=='stack')return false;
  s.found[id]={attempt:proof.attempt,slot:proof.slot,level:proof.level};save(s);return true;
 }});
}
function stackSite(score,attempt){
 if(!integer(score)||score<5||!integer(attempt)||attempt<1)return null;
 return {block:score-1-(attempt-1)%3,face:Math.floor((attempt-1)/3)%2};
}
function flowSite(n,level,excluded,attempt){
 if(!integer(n)||n<2||n>32||typeof level!=='string'||!level||!integer(attempt)||attempt<1)return null;
 const omit=new Set(Array.isArray(excluded)?excluded:[]),cells=Array.from({length:n*n},(_,i)=>i).filter(i=>!omit.has(i));
 if(!cells.length)return null;
 let hash=0;for(let i=0;i<level.length;i++)hash=(Math.imul(hash,31)+level.charCodeAt(i))>>>0;
 return cells[(hash%cells.length+(attempt-1)%cells.length)%cells.length];
}
const api=Object.freeze({KEY,clean,createStore,stackSite,flowSite});
if(typeof module==='object'&&module.exports){module.exports=api;return}
root.NexusChristmasArcadeCore77=api;
if(typeof document==='undefined'||document.documentElement.dataset.cx77!=='season')return;
const scope=Number(document.documentElement.dataset.cx77Id);
if(!known(scope))return;
const store=createStore(localStorage),S={attempt:0,score:0,site:null,target:null,frameTimes:[],last:null},F={attempt:0,level:null,cell:null,available:false,x:0,y:0};
let pending=null;
const found=id=>{try{return parent.NexusChristmasSectors70?.canAccess(id)===true}catch{return store.has(id)}};
function report(id,proof){
 const event=Object.freeze({id,...proof});pending=event;
 try{return parent.NexusChristmasSectors70?.report(root,event)===true}finally{pending=null}
}
function startStack(){if(scope!==19)return;S.attempt=store.next(19);S.score=0;S.site=null;S.target=null;S.last=null;S.frameTimes=[]}
function stackFrame(score,cv,active){
 if(scope!==19)return;
 S.score=score;S.site=stackSite(score,S.attempt);S.target=null;
 const now=performance.now();if(!active||document.hidden){S.last=null;return}if(S.last!==null){S.frameTimes.push(now-S.last);if(S.frameTimes.length>600)S.frameTimes.shift()}S.last=now;
}
function stackBlock(ctx,b,faces,placed){
 if(scope!==19||!placed||!integer(b.tone))return;
 for(let face=0;face<2;face++){
  const p=faces[face],point=(u,v)=>[p[0][0]+(p[1][0]-p[0][0])*u+(p[3][0]-p[0][0])*v,p[0][1]+(p[1][1]-p[0][1])*u+(p[3][1]-p[0][1])*v];
  const mark=S.site?.block===b.tone&&S.site.face===face,center=point(.5,.52);
  // Engraved seam shared by all blocks; the secret has a second diagonal.
  const a=point(.38,.64),z=point(.50,.40),d=point(.62,.64),m=point(.50,.69);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=mark?'rgba(234,250,255,.82)':'rgba(220,241,247,.35)';ctx.lineWidth=mark?1.45:.85;
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...z);ctx.lineTo(...d);if(mark){ctx.moveTo(...m);ctx.lineTo(...z)}ctx.stroke();ctx.restore();
  if(mark)S.target={block:b.tone,face,x:center[0],y:center[1],radius:Math.max(7,Math.min(16,Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])*.19))};
 }
}
function stackHit(e,cv,allowed){
 if(scope!==19||!allowed||!e.isTrusted||!S.target||S.score<5)return false;
 const r=cv.getBoundingClientRect(),t=S.target;
 if(Math.hypot(e.clientX-r.left-t.x,e.clientY-r.top-t.y)>t.radius)return false;
 return report(19,{attempt:S.attempt,slot:t.block*2+t.face,level:'stack'});
}
function flowStart(game){
 if(scope!==20)return;
 F.attempt=store.next(20);F.level=game.level.id;F.available=false;
 const g=game.g,exclude=[...g.blocked,...g.bridges,...g.ports.flat(),...game.level.pairs.flat().map(v=>g.nodes[v]?.cell)];
 F.cell=flowSite(g.n,F.level,exclude,F.attempt);
}
function flowMarkup(game){
 if(scope!==20)return '';
 const g=game.g,n=g.n,cell=F.cell;
 F.available=Number.isInteger(cell)&&game.linked>=Math.min(2,game.paths.length)&&game.coverage>=.25&&(g.cells[cell]||[]).some(v=>{const c=game.owner(v);return c>=0&&game.connected(c)});
 let markup='';
 for(let i=0;i<n*n;i++){
  if(g.blocked.has(i))continue;
  const x=7+(i%n)*20,y=7+Math.floor(i/n)*20,mark=i===cell&&F.available;
  if(i===cell){F.x=x;F.y=y}
  const d='M'+(x-1.6)+' '+(y+1.6)+'l1.6 -3.2 1.6 3.2'+(mark?'m-1.6 0v-3.2':'');
  markup+='<path d="'+d+'" stroke="#b4d7e5" stroke-width="'+(mark?.9:.55)+'" opacity="'+(mark?.88:.35)+'" fill="none" stroke-linecap="round" pointer-events="none"/>';
 }
 return markup;
}
function inspectFlow(game){if(scope!==20||!F.available||game.active)return false;return report(20,{attempt:F.attempt,slot:F.cell,level:F.level})}
function flowHit(e,board,game,allowed){
 if(scope!==20||!allowed||!e.isTrusted||!F.available||!game||game.active)return false;
 const m=board.getScreenCTM();if(!m)return false;
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
 return Math.hypot(p.x-F.x,p.y-F.y)<=3.4&&inspectFlow(game);
}
function flowKey(e,game,cell,allowed){return allowed&&e.isTrusted&&e.key==='Enter'&&cell===F.cell&&inspectFlow(game)}
function inspect(){
 const a=S.frameTimes,sum=a.reduce((n,x)=>n+x,0),ordered=[...a].sort((a,b)=>a-b);
 return {stack:{attempt:S.attempt,score:S.score,site:S.site?{...S.site}:null,target:S.target?{...S.target}:null,frames:a.length,fps:sum>0?1000*a.length/sum:null,p95ms:a.length?ordered[Math.ceil(a.length*.95)-1]:null,maxMs:a.length?ordered.at(-1):null},flow:{...F},saved:store.inspect()};
}
root.NexusChristmasArcade77=Object.freeze({startStack,stackFrame,stackBlock,stackHit,flowStart,flowMarkup,flowHit,flowKey,found,inspect,consume:event=>pending===event&&!!pending});
})(typeof globalThis==='object'?globalThis:this);
