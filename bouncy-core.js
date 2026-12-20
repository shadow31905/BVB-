'use strict';
(function(root){
const DT=1/120,R=12,W=720,G=980,BASE=465,MAX=285;
const WORLDS=['Szklane ogrody','Prąd zorzy','Rdzawy kanion','Lodowe tarasy','Las rezonansu','Mechaniczne miasto','Kryształowa komora','Wyspy antygrawitacji','Orbitalny labirynt','Wymiar Omega'];
const TIERS=['Nowicjusz','Rytm','Synchronizacja','Precyzja','Ekspert','Mistrz','Omega'];
const names=['Klasyczna','Sprężyna','Miękka','Lód','Szorstka','Taśma lewa','Taśma prawa','Ruchoma X','Ruchoma Y','Krusząca','Migająca','Wąska','Szeroka','Niska grawitacja','Wysoka grawitacja','Impuls lewy','Impuls prawy','Portal','Przełącznik','Brama','Jednorazowy impuls','Elastyczna krawędź','Hamulec','Pulsująca','Fazowa'];
const props=[{},{bounce:1.28},{bounce:.85},{accel:.33,drag:.18},{accel:1.6,max:.80},{conveyor:-68},{conveyor:68},{moveX:35},{moveY:14},{crumble:true},{blink:true},{width:66},{width:148},{gravity:.70},{gravity:1.26},{kick:-115},{kick:115},{portal:true},{switch:true},{gate:true},{once:true},{edge:true},{brake:true},{pulse:true},{phase:true}];
const TYPES=names.map((name,id)=>({id,name,...props[id]})),order=[0,1,2,11,12,3,4,5,6,7,8,9,10,13,14,15,16,18,19,17,20,21,22,23,24];
const MODES=['campaign','training','endless','time','editor'];
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),copy=x=>JSON.parse(JSON.stringify(x)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,finite=Number.isFinite;
const approach=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);
function platform(id,type,x,y,w,phase=0,extra={}){return{id,type,x,y,w,phase,star:id!==0,...extra}}
function pose(p,t){const a=t*2.1+p.phase,z=TYPES[p.type];return {x:p.x+(z.moveX||0)*Math.sin(a)+(z.phase?22*Math.sin(t*3.1+p.phase):0),y:p.y+(z.moveY||0)*Math.sin(a),w:p.w*(z.phase?.76+.24*(1+Math.sin(a))/2:1)}}
function solid(p,t,used,switches){let z=TYPES[p.type];if(z.crumble&&used.has(p.id))return false;if(z.gate&&!switches.has(p.link))return false;if(z.blink&&Math.sin(t*2.2+p.phase)<-.88)return false;if(z.phase&&Math.sin(t*2.1+p.phase)<-.94)return false;return true}
function validLevel(l){
 if(!l||!Array.isArray(l.platforms)||l.platforms.length<2||l.platforms.length>300||!int(l.world,1,10)||!int(l.tier,1,7)||!int(l.id,0,500)||!finite(l.seed)||!l.platforms.every(p=>p&&int(p.id,0,10000)&&int(p.type,0,24)&&[p.x,p.y,p.w,p.phase].every(finite)&&p.x>=R&&p.x<=W-R&&p.w>=36&&p.w<=260&&p.y>=0&&p.y<=50000&&(!TYPES[p.type].portal||finite(p.dest)&&p.dest>=R&&p.dest<=W-R)))return false;
 const a=l.platforms,ids=new Set(a.map(p=>p.id));if(ids.size!==a.length||a[0].id!==0||a[0].star!==false||a[0].type!==0||a[0].y!==0)return false;
 return a.slice(1).some(p=>p.star===true)&&a.every(p=>!TYPES[p.type].gate||ids.has(p.link)&&a.find(q=>q.id===p.link)?.type===18)
}
class BouncyGame{
 constructor(level,mode='campaign',raw=null){if(!validLevel(level)||!MODES.includes(mode))throw Error('level');this.level=copy(level);this.mode=mode;this.reset();if(raw)this.restore(raw)}
 reset(){const p=this.level.platforms[0];this.x=p.x;this.y=p.y+R;this.vx=0;this.vy=BASE;this.tick=0;this.gravity=1;this.surface=0;this.status='ready';this.stars=[];this.used=[];this.switches=[];this.lastPlatform=0;this.maxY=this.y;this.landings=0;this.deaths=0;this.checkpoint=null;this.inputs=0;this.lastInput=0;this.path=[];this.events=[];this.recording=true}
 get time(){return this.tick*DT}get terminal(){return ['won','lost'].includes(this.status)}get score(){return this.stars.length}
 get required(){return this.level.platforms.filter(p=>p.star).length}
 begin(){if(this.status==='ready')this.status='playing'}
 hitPlatform(p,pos){
  let z=TYPES[p.type],first=!this.used.includes(p.id);this.y=pos.y+R;this.vy=BASE*(z.bounce||1);
  if(z.once&&first)this.vy*=1.24;if(z.pulse)this.vy*=1.05+.18*Math.sin(this.time*2.8+p.phase);
  this.gravity=z.gravity||1;this.surface=p.type;this.landings++;this.lastPlatform=p.id;
  if(z.kick)this.vx=clamp(this.vx+z.kick,-MAX*1.35,MAX*1.35);
  if(z.edge){let side=Math.sign(this.x-pos.x)||Math.sign(this.vx)||1;this.vx=-side*MAX*.55}
  if(z.brake)this.vx*=.20;
  if(z.portal){this.x=p.dest;this.vx*=.25;this.events.push({kind:'portal',id:p.id,x:this.x,y:this.y})}
  if(z.switch&&!this.switches.includes(p.id)){this.switches.push(p.id);this.events.push({kind:'switch',id:p.id})}
  if(first)this.used.push(p.id);
  if(p.star&&!this.stars.includes(p.id)){this.stars.push(p.id);this.events.push({kind:'star',id:p.id})}
  if(this.mode==='training'&&p.star&&this.stars.length%3===0){this.checkpoint={x:this.x,y:this.y,vx:this.vx,vy:this.vy,tick:this.tick,gravity:this.gravity,surface:this.surface,stars:this.stars.slice(),used:this.used.slice(),switches:this.switches.slice(),lastPlatform:this.lastPlatform,maxY:this.maxY,landings:this.landings};this.events.push({kind:'checkpoint'})}
  this.events.push({kind:'bounce',id:p.id,type:p.type});
  if(this.stars.length===this.required)this.status='won'
 }
 lose(){this.deaths++;if(this.mode==='training'){let c=this.checkpoint;if(c){for(const k of Object.keys(c))this[k]=copy(c[k]);this.status='ready';this.lastInput=0;this.path=[]}else{const d=this.deaths;this.reset();this.deaths=d}this.events.push({kind:'retry'});return}this.status='lost';this.events.push({kind:'loss'})}
 step(input=0){
  if(this.terminal)return false;if(![-1,0,1].includes(input))throw Error('input');this.begin();
  let oldX=this.x,oldY=this.y,t=this.time;this.tick++;const T=this.time,z=TYPES[this.surface]||TYPES[0];
  if(input!==this.lastInput){this.inputs++;this.lastInput=input}
  let desired=input*MAX*(z.max||1)+(z.conveyor||0);let a=980*(z.accel||1)*(input?1:(z.drag||1));
  this.vx=approach(this.vx,desired,a*DT);this.vy-=G*this.gravity*DT;
  this.x=clamp(this.x+this.vx*DT,R,W-R);if(this.x===R&&this.vx<0||this.x===W-R&&this.vx>0)this.vx=0;
  let ny=this.y+this.vy*DT,best=null;
  if(this.vy<=0){const used=new Set(this.used),switches=new Set(this.switches);for(const p of this.level.platforms){
   if(p.y<ny-R-18||p.y>oldY-R+18)continue;
   let a=pose(p,t),b=pose(p,T);let d0=oldY-R-a.y,d1=ny-R-b.y;
   if(d0<-.00001||d1>.00001||d0-d1<1e-10)continue;
   const u=clamp(d0/(d0-d1),0,1),x=oldX+(this.x-oldX)*u,px=a.x+(b.x-a.x)*u,py=a.y+(b.y-a.y)*u,pw=a.w+(b.w-a.w)*u;
   if(Math.abs(x-px)>pw/2+R*.55||!solid(p,t+u*DT,used,switches))continue;
   if(!best||u<best.u)best={p,u,pos:{x:px,y:py,w:pw},x}
  }}
  this.y=ny;if(best){this.x=best.x;this.hitPlatform(best.p,best.pos)}
  this.maxY=Math.max(this.maxY,this.y);
  if(this.recording&&this.tick%6===0&&this.path.length<24000)this.path.push([this.tick,Math.round(this.x*10)/10,Math.round(this.y*10)/10]);
  if(!this.terminal&&this.y<Math.max(-80,this.maxY-275))this.lose();
  return true
 }
 drain(){const a=this.events;this.events=[];return a}
 snapshot(){let o={level:this.level,mode:this.mode};for(const k of ['x','y','vx','vy','tick','gravity','surface','status','stars','used','switches','lastPlatform','maxY','landings','deaths','checkpoint','inputs','lastInput','path'])o[k]=this[k];return copy(o)}
 restore(raw){if(!raw||JSON.stringify(raw.level)!==JSON.stringify(this.level)||raw.mode!==this.mode||![raw.x,raw.y,raw.vx,raw.vy,raw.gravity,raw.maxY].every(finite)||!int(raw.tick,0,1e8)||!int(raw.surface,0,24)||!['ready','playing','won','lost'].includes(raw.status)||!Array.isArray(raw.stars)||!Array.isArray(raw.used)||!Array.isArray(raw.switches)||!Array.isArray(raw.path)||raw.path.length>24000||raw.x<R||raw.x>W-R||Math.abs(raw.vx)>1500||Math.abs(raw.vy)>1800)return false;
  const ids=new Set(this.level.platforms.map(p=>p.id));for(const k of ['stars','used','switches'])if(!raw[k].every(i=>ids.has(i))||new Set(raw[k]).size!==raw[k].length)return false;
  for(const k of ['lastPlatform','landings','deaths','inputs'])if(!int(raw[k],0,1e8))return false;
  if(![-1,0,1].includes(raw.lastInput)||!raw.path.every(a=>Array.isArray(a)&&a.length===3&&a.every(finite)))return false;
  for(const k of Object.keys(this.snapshot()))if(k!=='level'&&k!=='mode')this[k]=copy(raw[k]);this.events=[];return true
 }
}
function candidate(id,attempt=0,endlessSeed=null){
 const world=endlessSeed===null?Math.floor((id-1)/50)+1:Math.min(10,Math.floor(id/8)+1),tier=Math.min(7,Math.floor((world-1)*7/10)+1+(id%50>=40?1:0));
 const seed=endlessSeed===null?(Math.imul(id,0x9e3779b1)^0x424f554e)>>>0:endlessSeed>>>0,r=rng((seed+Math.imul(attempt+1,0x85ebca6b))>>>0);
 let count=4+Math.floor(world*.8)+Math.floor(r()*5)+(id%10===0?4:0),x=360,y=0,last=0;
 const a=[platform(0,0,x,y,116,0,{star:false})];
 const available=Math.min(25,4+Math.floor(world*2.3));
 for(let k=1;k<=count;k++){
  let type=order[Math.floor(r()*available)];
  if(world>=8&&k%7===5)type=18;if(world>=8&&k%7===6)type=19;
  if(type===19&&a.at(-1).type!==18)type=18;
  // Distances leave room for control recovery on low-traction surfaces.
  const apex=BASE*BASE/(2*G)*(TYPES[last].bounce||1)**2/(TYPES[last].gravity||1)*(last===20?1.24**2:1);
  let gap=apex*(.61+r()*.08);if(last===23)gap=58+r()*9;
  let move=(24+r()*(43+world*1.8))*(r()<.5?-1:1);
  if(x+move<100||x+move>620)move=-move;x=clamp(x+move,100,620);y+=gap;
  const z=TYPES[type],w=z.width||Math.max(84,128-world*2-r()*12),extra={};
  if(type===19)extra.link=a.at(-1).id;
  if(type===17)extra.dest=clamp(x+(r()<.5?-1:1)*(45+r()*45),100,620);
  a.push(platform(k,type,x,y,w,r()*Math.PI*2,extra));if(type===17)x=extra.dest;last=type
 }
 return{id:endlessSeed===null?id:0,world,tier,seed,attempt,platforms:a}
}
function controller(g){
 const p=g.level.platforms.find(p=>p.star&&!g.stars.includes(p.id));if(!p)return 0;
 let grav=G*g.gravity,dy=p.y+R-g.y,disc=g.vy*g.vy-2*grav*dy;
 let eta=disc>=0?(g.vy+Math.sqrt(disc))/grav:.20;eta=clamp(eta,.04,1.5);
 const target=pose(p,g.time+eta).x,z=TYPES[g.surface],max=MAX*(z.max||1),error=target-g.x;
 const a=980*(z.accel||1);let stop=g.vx*Math.abs(g.vx)/(2*a);
 let wanted=clamp((error-stop*.80)*5-(z.conveyor||0),-max,max);
 if(Math.abs(wanted-g.vx)<13&&Math.abs(error)<12)return 0;
 if(error>5&&g.vx<0||error< -5&&g.vx>0)return Math.sign(error);
 return wanted>24?1:wanted< -24?-1:0
}
function solve(level,limit=12000){
 const g=new BouncyGame(level);g.recording=false;let runs=[],last=null,start=0,lastScore=0,lastChange=0;
 for(let i=0;i<limit&&!g.terminal;i++){let c=controller(g);if(c!==last){if(last!==null)runs.push([start,i-start,last]);last=c;start=i}g.step(c);if(g.score!==lastScore){lastScore=g.score;lastChange=i}if(i-lastChange>600)break}
 if(last!==null)runs.push([start,g.tick-start,last]);return {status:g.status,ticks:g.tick,stars:g.stars.slice(),landings:g.landings,inputs:runs,last:g.snapshot()}
}
const cache=new Map();
function generateLevel(id){if(!int(id,1,500))throw Error('campaign id');if(cache.has(id))return cache.get(id);for(let attempt=0;attempt<120;attempt++){let l=candidate(id,attempt),s=solve(l);if(s.status==='won'&&s.stars.length===l.platforms.length-1){const out={...l,parTicks:s.ticks,witness:s.inputs};cache.set(id,out);return out}}throw Error('unsolved '+id)}
function generateEndless(index,seed){if(!int(index,0,1e6)||!int(seed,0,4294967295))throw Error('endless');for(let attempt=0;attempt<80;attempt++){let l=candidate(index+1,attempt,(seed+Math.imul(index+1,0x9e3779b1))>>>0),s=solve(l);if(s.status==='won')return {...l,parTicks:s.ticks,witness:s.inputs}}throw Error('endless generation')}
function replay(level){let g=new BouncyGame(level);g.recording=false;for(const [start,count,input] of level.witness){if(g.tick!==start)throw Error('witness discontinuity');for(let i=0;i<count&&!g.terminal;i++)g.step(input)}return g}
function medals(game){if(game.status!=='won')return 0;let p=game.level.parTicks||game.tick;return game.tick<=p*1.10?3:game.tick<=p*1.4?2:1}
class LevelEditor{
 constructor(level){if(!validLevel(level))throw Error('editor level');this.level=copy(level);delete this.level.witness;delete this.level.parTicks;this.undoStack=[];this.redoStack=[]}
 apply(mutator){let next=copy(this.level);try{mutator(next)}catch{return false}if(!validLevel(next))return false;this.undoStack.push(copy(this.level));if(this.undoStack.length>100)this.undoStack.shift();this.redoStack=[];this.level=next;return true}
 add(p){return this.apply(l=>{let id=Math.max(...l.platforms.map(p=>p.id))+1;l.platforms.push({...p,id,star:p.star!==false})})}
 update(id,patch){return this.apply(l=>{let p=l.platforms.find(p=>p.id===id);if(!p)throw Error('platform');Object.assign(p,patch);p.id=id})}
 remove(id){if(id===0)return false;return this.apply(l=>{l.platforms=l.platforms.filter(p=>p.id!==id)})}
 undo(){if(!this.undoStack.length)return false;this.redoStack.push(copy(this.level));this.level=this.undoStack.pop();return true}
 redo(){if(!this.redoStack.length)return false;this.undoStack.push(copy(this.level));this.level=this.redoStack.pop();return true}
 export(){return JSON.stringify({format:'nexus-bouncy-v1',level:this.level})}
 static import(s){if(typeof s!=='string'||s.length>1000000)throw Error('import size');let x=JSON.parse(s);if(x.format!=='nexus-bouncy-v1'||!validLevel(x.level))throw Error('import level');return new LevelEditor(x.level)}
 test(){return solve(this.level)}
 play(){return new BouncyGame(this.level,'editor')}
}
class Progress{
 constructor(raw){this.records={};this.ghosts={};this.sessions={};this.editor={};if(raw){for(let i=1;i<=500;i++){let x=raw.records?.[i];if(!x||!int(x.ticks,1,1e8)||!int(x.medal,1,3))break;this.records[i]={ticks:x.ticks,medal:x.medal};let g=raw.ghosts?.[i];if(Array.isArray(g)&&g.length<=24000&&g.every(v=>Array.isArray(v)&&v.length===3&&v.every(finite)))this.ghosts[i]=copy(g)}if(raw.sessions&&typeof raw.sessions==='object')this.sessions=copy(raw.sessions);for(let [k,v] of Object.entries(raw.editor||{}))if(validLevel(v))this.editor[k]=copy(v)}}
 get frontier(){let i=0;while(i<500&&this.records[i+1])i++;return i}
 unlocked(id){return int(id,1,500)&&id<=this.frontier+1}
 complete(g){let id=g.level.id;if(g.status!=='won'||!['campaign','time'].includes(g.mode)||!this.unlocked(id))return false;let old=this.records[id];this.records[id]={ticks:Math.min(old?.ticks||Infinity,g.tick),medal:Math.max(old?.medal||0,medals(g))};if(!old||g.tick<old.ticks)this.ghosts[id]=copy(g.path);delete this.sessions[g.mode+':'+id];return true}
 save(g){if(g.terminal||g.level.id&& !this.unlocked(g.level.id))return false;this.sessions[g.mode+':'+g.level.id]=g.snapshot();return true}
 snapshot(){return copy({records:this.records,ghosts:this.ghosts,sessions:this.sessions,editor:this.editor})}
}
const api={DT,R,W,G,BASE,MAX,WORLDS,TIERS,TYPES,MODES,platform,pose,solid,validLevel,BouncyGame,candidate,controller,solve,generateLevel,generateEndless,replay,medals,LevelEditor,Progress};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusBouncy=api;
})(typeof window!=='undefined'?window:globalThis);
