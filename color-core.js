'use strict';
(function(root){
const TAU=Math.PI*2,DT=1/240,GRAVITY=1000,JUMP=320,BALL=6,HOP=60,STAGE_STEPS=480,STAGE_TIME=STAGE_STEPS*DT;
const STEP_GAIN=JUMP*HOP*DT-GRAVITY*DT*DT*HOP*(HOP+1)/2;
const SPAN=STEP_GAIN*8,CENTER=SPAN/2;
const COLORS=['#f5cb4e','#51dbf1','#f05eaa','#a68aff'];
const SYMBOLS=['◆','●','▲','■'];
const MODES=['campaign','endless','timed','daily','special','training'];
const TIERS=['Nowicjusz','Rytm','Synchronizacja','Precyzja','Ekspert','Mistrz','Omega'];
const names=['Pierścień','Kwadrat','Romb wahadłowy','Trójkąt','Heksagon','Oktagon','Korona','Kwiat energii','Podwójna orbita','Potrójna orbita','Bliźniacze pierścienie','Podwójne kwadraty','Przesuwna linia','Dwie linie','Potrójna bariera','Wahadło','Oscylująca orbita','Pulsująca orbita','Dryfujący pierścień','Orbity bliźniacze','Wirnik','Krzyż orbitalny','Naszyjnik','Szczeliny','Hybryda'];
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const mod=(x,n)=>(x%n+n)%n,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sq=x=>x*x;
const copy=x=>JSON.parse(JSON.stringify(x));
const mix=(a,b,t)=>a+(b-a)*t;
const R=(r,o={})=>({kind:'ring',r,stroke:5,...o});
const P=(r,n,o={})=>({kind:'poly',r,n,stroke:5,...o});
const B=(r,o={})=>({kind:'bar',r,stroke:6,shift:64,spin:0,...o});
const A=(r,o={})=>({kind:'arms',r,inner:20,stroke:6,...o});
const O=(r,o={})=>({kind:'beads',r,stroke:5,...o});
const TEMPLATES=[
 [R(73)],
 [P(84,4)],
 [P(81,4,{swing:1.75})],
 [P(79,3)],
 [P(80,6)],
 [P(82,8)],
 [P(85,8,{innerRatio:.54})],
 [R(73,{lobes:4,lobe:.17})],
 [R(85),R(47,{reverse:true,stroke:4.5})],
 [R(96),R(69,{reverse:true,stroke:4.5}),R(42,{stroke:4})],
 [R(49,{dy:-52}),R(49,{dy:52,reverse:true})],
 [P(52,4,{dy:-60}),P(49,4,{dy:60,reverse:true})],
 [B(135)],
 [B(135,{dy:-34}),B(135,{dy:34,reverse:true})],
 [B(128,{dy:-52,shift:58}),B(128,{shift:79,reverse:true}),B(128,{dy:52,shift:65})],
 [B(88,{shift:38,swing:1.05,rotate:true})],
 [R(76,{swing:2.1})],
 [R(72,{pulse:.22})],
 [R(68,{shift:27})],
 [R(53,{dx:-32}),R(53,{dx:32,reverse:true})],
 [A(92,{inner:26})],
 [A(87,{inner:34,arms:4}),A(49,{inner:26,reverse:true,stroke:4})],
 [O(79,{beads:28})],
 [B(144,{shift:85,gap:12})],
 [R(60,{dy:-34}),B(120,{dy:65,shift:72})]
];
const template=(type)=>TEMPLATES[type].map((c,i)=>({...c,id:i}));
function rotate(x,y,a){const c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
function componentsAt(c,t,baseY=0,color=0){
 const f=c.spin*t+c.phase, angle=c.kind==='bar'&&!c.rotate?0:c.swing?c.swing*Math.sin(f):f;
 const shift=(c.shift||0)*Math.sin(f),scale=1+(c.pulse||0)*Math.sin(f*1.1),x0=(c.dx||0)+shift,y0=baseY+(c.dy||0);
 const out=[],stroke=c.stroke,offset=mod(color+(c.offset||0),4);
 function seg(x,y,X,Y,k,r=stroke){const a=rotate(x*scale,y*scale,angle),b=rotate(X*scale,Y*scale,angle);out.push({ax:a[0]+x0,ay:a[1]+y0,bx:b[0]+x0,by:b[1]+y0,r,color:mod(k+offset,4)})}
 if(c.kind==='ring'){
  const n=48;function p(j){const a=j/n*TAU,r=c.r*(1+(c.lobe||0)*Math.cos((c.lobes||1)*a));return [Math.cos(a)*r,Math.sin(a)*r]}
  for(let j=0;j<n;j++){let a=p(j),b=p(j+1);seg(...a,...b,Math.floor(j*4/n))}
 }else if(c.kind==='poly'){
  let pts=Array.from({length:c.n},(_,i)=>{const a=i/c.n*TAU,r=c.r*(c.innerRatio&&i%2?c.innerRatio:1);return [Math.cos(a)*r,Math.sin(a)*r]});
  const n=c.n*4;
  for(let j=0;j<n;j++){const i=Math.floor(j/4),u=(j%4)/4,a=pts[i],b=pts[(i+1)%c.n],v=u+.25;seg(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[0],b[0],v),mix(a[1],b[1],v),Math.floor(j*4/n))}
 }else if(c.kind==='bar'){
  const w=c.r*2/4;
  for(let i=0;i<4;i++){const a=-c.r+i*w+(c.gap||0)/2,b=-c.r+(i+1)*w-(c.gap||0)/2;seg(a,0,b,0,i)}
 }else if(c.kind==='arms'){
  const n=c.arms||4;for(let i=0;i<n;i++){const a=i/n*TAU;seg(Math.cos(a)*c.inner,Math.sin(a)*c.inner,Math.cos(a)*c.r,Math.sin(a)*c.r,Math.floor(i*4/n))}
 }else if(c.kind==='beads'){
  for(let i=0;i<c.beads;i++){const a=i/c.beads*TAU,x=Math.cos(a)*c.r,y=Math.sin(a)*c.r;seg(x,y,x,y,Math.floor(i*4/c.beads),stroke+1)}
 }
 return out
}
function distance(px,py,a,b,c,d){let x=c-a,y=d-b,z=x*x+y*y,u=z?clamp(((px-a)*x+(py-b)*y)/z,0,1):0;return Math.hypot(px-a-u*x,py-b-u*y)}
// Conservative advancement on linearly moving segment endpoints. The distance
// function is Lipschitz with bound ball displacement + fastest endpoint.
function sweep(y0,y1,a,b,r=BALL){
 const rad=r+Math.max(a.r,b.r)+.055;
 const lo=Math.min(a.ay,a.by,b.ay,b.by)-rad,hi=Math.max(a.ay,a.by,b.ay,b.by)+rad;
 if(Math.max(y0,y1)<lo||Math.min(y0,y1)>hi||Math.min(a.ax,a.bx,b.ax,b.bx)>rad||Math.max(a.ax,a.bx,b.ax,b.bx)<-rad)return false;
 const L=Math.abs(y1-y0)+Math.max(Math.hypot(b.ax-a.ax,b.ay-a.ay),Math.hypot(b.bx-a.bx,b.by-a.by));
 let u=0;
 for(let k=0;k<64;k++){
  const d=distance(0,mix(y0,y1,u),mix(a.ax,b.ax,u),mix(a.ay,b.ay,u),mix(a.bx,b.bx,u),mix(a.by,b.by,u));
  if(d<=rad+.0001)return true;
  if(u>=1||L<1e-10)return false;
  const step=(d-rad)/L*.9;
  if(step<1e-8)return true;
  if(u+step>=1)u=1;else u+=step;
 }
 return true // unresolved near tangency: conservative, never tunnel.
}
const witnessY=[0];let wy=0,wv=0;
for(let i=0;i<STAGE_STEPS;i++){if(i%HOP===0)wv=JUMP;wv-=GRAVITY*DT;wy+=wv*DT;witnessY.push(wy)}
function witnessMask(c,coarse=false,timeShift=0,margin=0){
 const step=coarse?4:1;let mask=0;
 const bound=c.r*(1+(c.pulse||0))*(1+(c.lobe||0))+Math.abs(c.dy||0)+20;
 for(let i=0;i<STAGE_STEPS;i+=step){const j=Math.min(i+step,STAGE_STEPS),y=witnessY[i],Y=witnessY[j];if(Math.max(y,Y)<CENTER-bound||Math.min(y,Y)>CENTER+bound)continue;
  const a=componentsAt(c,i*DT+timeShift,CENTER),b=componentsAt(c,j*DT+timeShift,CENTER);
  for(let k=0;k<a.length;k++){if(mask&(1<<a[k].color))continue;if(sweep(y,Y,a[k],b[k],BALL+margin)){mask|=1<<a[k].color;if(mask&(mask-1))return mask}}
 }return mask
}
const cache=new Map();
// Each component independently calibrated against the same physical witness
// trajectory. The exact collision routine, not a visual approximation, must
// accept every stage. No runtime change to the chosen geometry during play.
function calibrate(type,tier,variant=0){
 const key=type+':'+tier+':'+variant;if(cache.has(key))return cache.get(key);
 if(!int(type,0,24)||!int(tier,1,7)||!int(variant,0,255))throw Error('template');
 const random=rng((type+1)*73471+tier*8137+variant*200003),arr=[];
 for(const raw of template(type)){
  let found=null;
  for(let j=0;j<1200&&!found;j++){
   // Circles usually require about a half revolution during traversal.
   // Narrow shapes and bars use different ranges; signs alternate.
   let base=raw.kind==='bar'&&!raw.rotate?1.7:raw.kind==='arms'?2.4:raw.swing?2.1:Math.PI*195/(2*raw.r);
   let speed=(base*(.72+(tier-1)*.025+random()*.56))*(raw.reverse?-1:1);
   if(j>=240)speed=(.6+random()*5)*(raw.reverse?-1:1);
   let c={...raw,spin:speed,phase:random()*TAU,offset:0};
   let mask=witnessMask(c,true);
   if(mask&&(mask&(mask-1)))continue;
   mask=witnessMask(c,false);
   if(mask&&(mask&(mask-1)))continue;
   c.offset=mask?mod(-Math.log2(mask),4):Math.floor(random()*4);
   if(witnessMask(c,false)>1||witnessMask(c,false,-DT*4,.65)>1||witnessMask(c,false,DT*4,.65)>1)continue;
   found=c;
  }
  if(!found)throw Error('no witness '+key+' component '+raw.id);
  arr.push(found)
 }
 const v={type,tier,variant,components:arr};cache.set(key,v);return v
}
function buildCatalog(){const list=[];for(let tier=1;tier<=7;tier++)for(let type=0;type<25;type++)for(let variant=0;variant<2;variant++)list.push(calibrate(type,tier,variant));return list}
const LEVELS=Array.from({length:250},(_,i)=>{const tier=Math.min(7,Math.floor(i*7/250)+1);return {id:i+1,tier,count:3+Math.floor(tier*.8)+i%3,seed:(Math.imul(i+1,2654435761)^0x4f524249)>>>0}});
function makeCourse(config,catalog,index){
 const r=rng((config.seed+Math.imul(index+1,2246822519))>>>0);
 const tier=config.mode==='endless'||config.mode==='timed'?Math.min(7,config.tier+Math.floor(index/7)):config.tier;
 const order=[0,12,1,4,5,3,7,17,18,16,2,6,8,10,13,11,15,19,20,22,14,9,21,23,24];
 const available=Math.min(25,5+(tier-1)*4);let type=order[Math.floor(r()*available)];
 if(config.mode==='campaign'&&config.id===1&&index===0)type=0;
 if(config.mode==='special')type=specialRule(config)==='exotic'?[9,15,19,21,23,24,7,14][index%8]:(Math.floor(r()*25)+index*7)%25;
 const variant=Math.floor(r()*2),p=catalog?catalog.find(x=>x.type===type&&x.tier===tier&&x.variant===variant):calibrate(type,tier,variant);
 if(!p)throw Error('catalog missing');
 // Alternate disjoint color pairs, with seeded variation and a seed-specific
 // permutation, so each changer always yields a different color.
 const palette=[0,1,2,3],pr=rng(config.seed^0x9e3779b9);
 for(let j=3;j>0;j--){let k=Math.floor(pr()*(j+1));[palette[j],palette[k]]=[palette[k],palette[j]]}
 const color=palette[(index%2)*2+(Math.floor(r()*2))];const rate=1+(r()-.5)*.004;const components=p.components.map(c=>({...c,spin:c.spin*rate}));return {index,type,tier,variant,color,components,base:index*SPAN,center:index*SPAN+CENTER,rate};
}
function stageColor(config,catalog,i){return makeCourse(config,catalog,i).color}
const specialRule=c=>['rhythm','exotic','budget'][c.seed%3];
function rating(g){if(g.status!=='won'||g.c.count===null)return 0;let n=g.c.count;return g.taps<=n*9&&g.time<=n*2.25?3:g.taps<=n*11&&g.time<=n*2.8?2:1}
function configOK(c){return c&&MODES.includes(c.mode)&&int(c.tier,1,7)&&int(c.seed,0,4294967295)&&(c.count===null||int(c.count,1,250))&&(c.mode!=='timed'||Number.isFinite(c.limit)&&c.limit>0)&&(c.mode!=='special'||c.count!==null)}
class ColorGame{
 constructor(config,catalog,raw){if(!configOK(config))throw Error('configuration');this.c=copy(config);this.catalog=catalog||null;this.stages=new Map();this.reset();if(raw)this.restore(raw)}
 stage(i){if(!int(i,0,1000000)||this.c.count!==null&&i>=this.c.count)return null;if(!this.stages.has(i))this.stages.set(i,makeCourse(this.c,this.catalog,i));return this.stages.get(i)}
 reset(){this.y=0;this.v=0;this.stepIndex=0;this.stageIndex=0;this.color=this.stage(0).color;this.maxY=0;this.status='ready';this.stars=[];this.taps=0;this.deaths=0;this.checkpoint=0;this.hit=null;this.lastTap=-10000;this.changes=0}
 get time(){return this.stepIndex*DT}
 get terminal(){return this.status==='lost'||this.status==='won'}
 get score(){return this.stars.length}
 get progress(){return this.c.count===null?null:clamp(this.stageIndex/this.c.count,0,1)}
 get remaining(){return this.c.mode==='timed'?Math.max(0,this.c.limit-this.time):null}
 frame(i,t=this.time){let s=this.stage(i);if(!s)return [];return s.components.flatMap(c=>componentsAt(c,t-i*STAGE_TIME,s.center,s.color))}
 collision(y,Y,t,T){
  const a=Math.max(0,Math.floor((Math.min(y,Y)-150)/SPAN)),b=Math.min(this.c.count===null?1e6:this.c.count-1,Math.floor((Math.max(y,Y)+150)/SPAN));
  for(let i=a;i<=b;i++){
   let s=this.stage(i);if(!s||Math.max(y,Y)<s.center-160||Math.min(y,Y)>s.center+160)continue;
   for(const c of s.components){const A=componentsAt(c,t-i*STAGE_TIME,s.center,s.color),B=componentsAt(c,T-i*STAGE_TIME,s.center,s.color);
    for(let k=0;k<A.length;k++)if(A[k].color!==this.color&&sweep(y,Y,A[k],B[k]))return {stage:i,type:s.type,color:A[k].color}
   }
  }return null
 }
 lose(hit){this.hit=hit;this.deaths++;if(this.c.mode==='training'){this.y=this.checkpoint*SPAN;this.maxY=this.y;this.v=0;this.stepIndex=this.checkpoint*STAGE_STEPS;this.stageIndex=this.checkpoint;this.color=this.stage(this.stageIndex)?.color??this.color;this.status='ready';this.lastTap=-10000;return}this.status='lost'}
 step(tap=false){if(this.terminal)return false;if(this.status==='ready'){if(!tap)return false;this.status='playing'}
  if(tap&&this.stepIndex-this.lastTap>=2){const interval=this.stepIndex-this.lastTap;this.v=JUMP;this.lastTap=this.stepIndex;this.taps++;if(this.c.mode==='special'){const rule=specialRule(this.c);if(rule==='budget'&&this.taps>this.c.count*9){this.lose({type:'tap-limit'});return false}if(rule==='rhythm'&&this.taps>1&&Math.abs(interval-HOP)>8){this.lose({type:'rhythm'});return false}}}
  let y=this.y,t=this.time;this.v-=GRAVITY*DT;const Y=y+this.v*DT,T=t+DT;let hit=this.collision(y,Y,t,T);this.stepIndex++;
  if(hit){this.lose(hit);return false}
  this.y=Y;this.maxY=Math.max(this.maxY,Y);
  const s=this.stage(this.stageIndex);if(s&&Y>=y&&y<=s.center&&Y>=s.center&&!this.stars.includes(s.index))this.stars.push(s.index);
  if(s&&Y>=s.base+SPAN-12&&Y>=y){this.stageIndex++;this.changes++;if(this.c.count!==null&&this.stageIndex>=this.c.count){this.status='won';return true}this.color=this.stage(this.stageIndex).color;if(this.c.mode==='training')this.checkpoint=this.stageIndex;for(const k of this.stages.keys())if(k<this.stageIndex-3)this.stages.delete(k)}
  if(Y<Math.max(-55,this.maxY-290)){this.lose({type:'fall'});return false}
  if(this.c.mode==='timed'&&this.time>=this.c.limit){this.status='won'}
  return true
 }
 snapshot(){return {c:copy(this.c),y:this.y,v:this.v,stepIndex:this.stepIndex,stageIndex:this.stageIndex,color:this.color,maxY:this.maxY,status:this.status,stars:this.stars.slice(),taps:this.taps,deaths:this.deaths,checkpoint:this.checkpoint,hit:this.hit,lastTap:this.lastTap,changes:this.changes}}
 restore(s){if(!s||JSON.stringify(s.c)!==JSON.stringify(this.c)||!int(s.stepIndex,0,1e9)||!int(s.stageIndex,0,1000000)||!int(s.color,0,3)||!['ready','playing','won','lost'].includes(s.status)||!Array.isArray(s.stars)||!s.stars.every(i=>int(i,0,s.stageIndex))||new Set(s.stars).size!==s.stars.length||![s.y,s.v,s.maxY].every(Number.isFinite)||!int(s.taps,0,1e9)||!int(s.deaths,0,1e9)||!int(s.checkpoint,0,s.stageIndex)||!Number.isInteger(s.lastTap)||!int(s.changes,0,1e6)||this.c.count!==null&&s.stageIndex>this.c.count)return false;
  if(Math.abs(s.y)>SPAN*(s.stageIndex+2)||Math.abs(s.v)>10000||s.maxY<s.y||s.maxY>SPAN*(s.stageIndex+2))return false;
  if(s.stageIndex<(this.c.count??1e6)&&s.color!==this.stage(s.stageIndex).color)return false;
  for(const k of ['y','v','stepIndex','stageIndex','color','maxY','status','taps','deaths','checkpoint','hit','lastTap','changes'])this[k]=s[k];this.stars=s.stars.slice();return true
 }
}
function campaign(id){let p=LEVELS[id-1];if(!p)throw Error('level');return {mode:'campaign',tier:p.tier,seed:p.seed,count:p.count,id:p.id}}
function daily(date){const s=String(date);let h=2166136261;for(const ch of s){h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0}return {mode:'daily',tier:3+h%5,seed:h,count:8,date:s}}
const api={DT,GRAVITY,JUMP,BALL,HOP,STAGE_STEPS,STAGE_TIME,SPAN,CENTER,COLORS,SYMBOLS,MODES,TIERS,names,LEVELS,template,componentsAt,distance,sweep,witnessY,witnessMask,calibrate,buildCatalog,makeCourse,ColorGame,campaign,daily,configOK,rng,specialRule,rating};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusColor=api;
})(typeof window!=='undefined'?window:globalThis);
