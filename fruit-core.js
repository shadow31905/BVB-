'use strict';
(function(root){
const DT=1/120,WIDTH=720,HEIGHT=520,GRAVITY=670,TAU=Math.PI*2;
const MODES=['classic','zen','arcade','challenge','training'];
// radius, height ratio, profile, lobes, peel, flesh, seed, weight, group
const data=[
 ['Jabłko',37,1.02,'apple',5,'#c52c3b','#f2e7b5','#52362c',.18,'orchard'],
 ['Gruszka',36,1.38,'pear',0,'#83b248','#f1e7b0','#593b28',.19,'orchard'],
 ['Pomarańcza',39,1,'round',0,'#f88b1b','#ffb443','#fff0ad',.21,'citrus'],
 ['Cytryna',32,1.30,'lemon',0,'#e9d732','#fff1a0','#fffbe1',.12,'citrus'],
 ['Limonka',29,1.04,'lemon',0,'#64a82c','#c4e77e','#e7f3c1',.10,'citrus'],
 ['Grejpfrut',43,1,'round',0,'#e7ac55','#ef7b85','#ffe4aa',.32,'citrus'],
 ['Mandarynka',32,.84,'round',9,'#f58c22','#ffa939','#ffe4b2',.11,'citrus'],
 ['Brzoskwinia',36,1.03,'apple',2,'#ee8c78','#ffc77e','#a56442',.16,'orchard'],
 ['Śliwka',28,1.24,'oval',0,'#594180','#e2b85f','#7a4c30',.08,'orchard'],
 ['Morela',29,1.07,'apple',2,'#f3a347','#ffcd88','#a1653b',.07,'orchard'],
 ['Mango',43,1.35,'mango',0,'#d9aa36','#ffc33d','#e9c69b',.31,'tropical'],
 ['Papaja',44,1.65,'pear',0,'#a8b94f','#f79142','#33272d',.38,'tropical'],
 ['Kiwi',31,1.20,'oval',0,'#92754a','#83ba42','#252a1c',.10,'tropical'],
 ['Pitaja',38,1.18,'dragon',7,'#e64b99','#faf4e9','#302835',.24,'tropical'],
 ['Granat',36,1.11,'crown',5,'#b74453','#cf435f','#f6d5bd',.25,'orchard'],
 ['Figa',30,1.16,'pear',0,'#76517d','#d28680','#f6d19f',.09,'orchard'],
 ['Truskawka',31,1.18,'berry',0,'#d93f4b','#f3a4a2','#f1d36b',.05,'berry'],
 ['Borówka',23,.92,'crown',5,'#3f5b96','#b5a2c2','#7b657c',.02,'berry'],
 ['Malina',27,1.12,'cluster',9,'#cc3b6a','#e9879d','#e1bf99',.03,'berry'],
 ['Jeżyna',27,1.22,'cluster',8,'#3c294c','#7d527a','#bd91aa',.04,'berry'],
 ['Ananas',44,1.50,'pine',10,'#bd8e36','#f6db60','#fff0b0',.47,'tropical'],
 ['Arbuz',53,.93,'stripe',10,'#358455','#ee5669','#342e33',.70,'melon'],
 ['Melon',48,1.02,'round',12,'#b7b17b','#f2b56c','#e4d8ac',.54,'melon'],
 ['Kokos',40,1.08,'oval',0,'#805536','#f6f1db','#d6c5a5',.41,'tropical']
];
const FRUITS=data.map((a,id)=>({id,name:a[0],r:a[1],height:a[2],shape:a[3],lobes:a[4],peel:a[5],flesh:a[6],seed:a[7],mass:a[8],group:a[9]}));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),copy=x=>JSON.parse(JSON.stringify(x)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,finite=Number.isFinite;
const trailNames=['Ion','Pryzmat','Gwiezdny pył','Błysk','Wstęga','Mgławica','Wektor','Fala','Kryształ','Impuls'];
const TRAILS=Array.from({length:30},(_,id)=>({id,name:trailNames[id%10]+' '+['I','II','III'][Math.floor(id/10)],pattern:id%10,style:Math.floor(id/10),cost:id?12+id*4:0}));
const SCENES=['Neonowy sad','Szklarnia orbitalna','Dolina brzasku','Księżycowy taras','Ogród deszczowy','Pryzmatyczna grota','Letni port','Tropikalna stacja','Zorza nad sadem','Archipelag gwiazd'];
const OBJECTIVES=['score','combo','precision','sequence','group','limited','survive','bonus','variety','clean'];
const CHALLENGES=Array.from({length:100},(_,i)=>{let tier=1+Math.floor(i/20),kind=OBJECTIVES[i%10],duration=25+tier*5+(i%3)*5,group=['orchard','citrus','berry','tropical','melon'][Math.floor(i/10)%5];let target={score:70+tier*45,combo:3+Math.floor(tier/2),precision:3+tier,sequence:1+Math.floor(tier/2),group:4+tier,limited:50+tier*20,survive:duration,bonus:1+Math.floor(tier/2),variety:4+tier,clean:8+tier*2}[kind];return{id:i+1,tier,kind,target,duration,group,limit:kind==='limited'?10+tier*3:null,seed:(Math.imul(i+1,0x9e3779b1)^0x46525549^(i===19?1:0))>>>0}});
function radiusAt(f,u,a){
 let z=Math.cos(u),s=Math.sin(u),factor=1;
 if(f.shape==='pear')factor=.89-.30*z;
 if(f.shape==='apple')factor=1+.075*Math.cos(u*4);
 if(f.shape==='lemon')factor=.80+.23*s;
 if(f.shape==='mango')factor=1+.12*z+.055*Math.sin(a)*s;
 if(f.shape==='berry')factor=.86+.23*z;
 if(f.shape==='crown')factor=1+.04*Math.cos(u*5);
 if(f.shape==='pine')factor=1+.06*Math.cos(u*10);
 if(f.lobes)factor*=1+(f.shape==='cluster'?.10:f.shape==='dragon'?.075:.035)*Math.cos(a*f.lobes+u*(f.shape==='cluster'?7:0))*s;
 return s*f.r*factor
}
const meshes=new Map();
function makeMesh(id,res=24){
 const f=FRUITS[id];if(!f||!int(res,12,64))throw Error('fruit mesh');
 const key=id+':'+res;if(meshes.has(key))return meshes.get(key);
 const n=res,m=Math.round(res*.75),verts=[[0,-f.r*f.height,0]],faces=[];
 for(let j=1;j<m;j++){let u=Math.PI*j/m;for(let i=0;i<n;i++){let a=TAU*i/n,r=radiusAt(f,u,a);verts.push([Math.cos(a)*r,-Math.cos(u)*f.r*f.height,Math.sin(a)*r])}}
 const bottom=verts.length;verts.push([0,f.r*f.height,0]);
 function tri(a,b,c){faces.push([verts[a],verts[b],verts[c]])}
 for(let i=0;i<n;i++)tri(0,1+i,1+(i+1)%n);
 for(let j=0;j<m-2;j++)for(let i=0;i<n;i++){const a=1+j*n+i,b=1+j*n+(i+1)%n,c=a+n,d=b+n;tri(a,c,b);tri(b,c,d)}
 for(let i=0;i<n;i++)tri(bottom,1+(m-2)*n+(i+1)%n,1+(m-2)*n+i);
 const mesh={fruit:id,faces};meshes.set(key,mesh);return mesh
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>Math.hypot(...a),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const keyV=a=>a.map(v=>Math.round(v*1e5)).join(',');
function signedVolume(faces){let v=0;for(const f of faces)v+=dot(f[0],cross(f[1],f[2]))/6;return v}
function polygonClip(tri,normal,d,side){
 let out=[];for(let i=0;i<tri.length;i++){let a=tri[i],b=tri[(i+1)%tri.length],da=dot(a,normal)-d,db=dot(b,normal)-d,ina=da*side>=-1e-8,inb=db*side>=-1e-8;if(ina)out.push(a);if(ina!==inb)out.push(mix(a,b,da/(da-db)))}return out
}
function triangulate(poly,normal){
 let points=poly.map(p=>[dot(p,[-normal[1],normal[0],0]),p[2]]),ids=points.map((_,i)=>i),out=[];
 const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let signed=0;for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length];signed+=a[0]*b[1]-a[1]*b[0]}
 if(signed<0)ids.reverse();
 for(let safe=0;ids.length>3&&safe<points.length*points.length;safe++){
  let removed=false;for(let j=0;j<ids.length;j++){let a=ids[(j+ids.length-1)%ids.length],b=ids[j],c=ids[(j+1)%ids.length];if(area(points[a],points[b],points[c])<=1e-9)continue;
   if(ids.some(k=>k!==a&&k!==b&&k!==c&&area(points[a],points[b],points[k])>=-1e-8&&area(points[b],points[c],points[k])>=-1e-8&&area(points[c],points[a],points[k])>=-1e-8))continue;
   out.push([poly[a],poly[b],poly[c]]);ids.splice(j,1);removed=true;break
  }if(!removed){const j=ids.findIndex((b,j)=>Math.abs(area(points[ids[(j+ids.length-1)%ids.length]],points[b],points[ids[(j+1)%ids.length]]))<1e-7);if(j<0)return null;ids.splice(j,1)}
 }
 if(ids.length===3)out.push(ids.map(i=>poly[i]));return out
}
// Clip actual 3D triangles, reconstruct all closed section contours and cap
// both halves. Interior triangles are separately tagged for rendering.
function sliceMesh(mesh,normal,offset){
 const l=norm(normal);if(l<1e-9||Math.abs(normal[2])>1e-8)return null;normal=mul(normal,1/l);offset/=l;
 const halves=[[],[]],edges=new Map(),vertices=new Map();
 function edge(a,b){const ka=keyV(a),kb=keyV(b);if(ka===kb)return;vertices.set(ka,a);vertices.set(kb,b);const id=ka<kb?ka+'|'+kb:kb+'|'+ka;edges.set(id,[ka,kb])}
 for(const tri of mesh.faces){
  const ds=tri.map(v=>dot(v,normal)-offset),cuts=[];
  for(let i=0;i<3;i++){let j=(i+1)%3,a=tri[i],b=tri[j],da=ds[i],db=ds[j];if(Math.abs(da)<1e-8)cuts.push(a);if(da*db<-1e-16)cuts.push(mix(a,b,da/(da-db)))}
  const uniq=[...new Map(cuts.map(v=>[keyV(v),v])).values()];if(uniq.length===2)edge(...uniq);
  for(let k=0;k<2;k++){const poly=polygonClip(tri,normal,offset,k===0?1:-1);for(let i=1;i+1<poly.length;i++)if(norm(cross(sub(poly[i],poly[0]),sub(poly[i+1],poly[0])))>1e-8)halves[k].push([poly[0],poly[i],poly[i+1]])}
 }
 if(!halves[0].length||!halves[1].length||edges.size<3)return null;
 const adj=new Map();for(const [a,b] of edges.values()){if(!adj.has(a))adj.set(a,new Set());if(!adj.has(b))adj.set(b,new Set());adj.get(a).add(b);adj.get(b).add(a)}
 if([...adj.values()].some(s=>s.size!==2))return null;
 const used=new Set(),caps=[];
 for(const a of adj.keys()){if(used.has(a))continue;let chain=[],current=a,prev=null;do{chain.push(vertices.get(current));used.add(current);let next=[...adj.get(current)].find(k=>k!==prev);prev=current;current=next;if(chain.length>adj.size+1)return null}while(current!==a);
  if(chain.length<3)return null;const t=triangulate(chain,normal);if(!t||!t.length)return null;caps.push(...t)
 }
 const orientation=Math.sign(signedVolume(mesh.faces))||1;
 // cap normal of positive half is -normal, negative half +normal.
 const aCap=caps.map(t=>orientation>0?[t[0],t[2],t[1]]:t),bCap=caps.map(t=>orientation>0?t:[t[0],t[2],t[1]]);
 const out=[{shell:halves[0],interior:aCap},{shell:halves[1],interior:bCap}];
 const full=Math.abs(signedVolume(mesh.faces));if(out.some(x=>Math.abs(signedVolume([...x.shell,...x.interior]))<full*.004))return null;
 return {normal,offset,halves:out,area:caps.reduce((n,t)=>n+norm(cross(sub(t[1],t[0]),sub(t[2],t[0])))/2,0)}
}
function segmentHit(a,b,rx,ry){const x=a[0]/rx,y=a[1]/ry,dx=(b[0]-a[0])/rx,dy=(b[1]-a[1])/ry,A=dx*dx+dy*dy,B=2*(x*dx+y*dy),C=x*x+y*y-1;if(A<1e-12)return C<=0?0:null;const disc=B*B-4*A*C;if(disc<0)return null;let t0=(-B-Math.sqrt(disc))/(2*A),t1=(-B+Math.sqrt(disc))/(2*A);return t1<0||t0>1?null:clamp(t0,0,1)}
// Narrow phase: intersect the real projected mesh, not merely its broad
// ellipse. Degenerate projected triangles are handled as line segments.
function segmentMeshHit(a,b,mesh){
 const dx=b[0]-a[0],dy=b[1]-a[1],cross2=(x,y,u,v)=>x*v-y*u;
 let best=Infinity;
 for(const tri of mesh.faces){
  const [A,B,C]=tri;let orient=cross2(B[0]-A[0],B[1]-A[1],C[0]-A[0],C[1]-A[1]);
  if(Math.abs(orient)>1e-8){
   let sides=tri.map((p,i)=>{let q=tri[(i+1)%3];return cross2(q[0]-p[0],q[1]-p[1],a[0]-p[0],a[1]-p[1])*Math.sign(orient)});
   if(sides.every(x=>x>=-1e-7))return 0;
  }
  for(let i=0;i<3;i++){let p=tri[i],q=tri[(i+1)%3],ex=q[0]-p[0],ey=q[1]-p[1],den=cross2(dx,dy,ex,ey);if(Math.abs(den)<1e-9)continue;
   let t=cross2(p[0]-a[0],p[1]-a[1],ex,ey)/den,u=cross2(p[0]-a[0],p[1]-a[1],dx,dy)/den;
   if(t>=-1e-8&&t<=1+1e-8&&u>=-1e-8&&u<=1+1e-8)best=Math.min(best,Math.max(0,t))
  }
 }
 return Number.isFinite(best)?best:null
}
function rotate2(x,y,a){let c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
function config(mode,id,seed=1,tier=1){if(!MODES.includes(mode))throw Error('mode');if(mode==='challenge'){let c=CHALLENGES[id-1];if(!c)throw Error('challenge');return {mode,...c}}
 return {mode,id:null,tier:clamp(Math.round(tier),1,5),seed:seed>>>0,duration:mode==='zen'?90:mode==='arcade'?60:null}}
class FruitGame{
 constructor(c,raw){this.c=copy(c);if(!MODES.includes(c.mode)||!int(c.tier,1,5)||!int(c.seed,0,4294967295))throw Error('config');this.reset();if(raw)this.restore(raw)}
 reset(){this.tick=0;this.nextId=1;this.rstate=this.c.seed;this.spawnAt=0;this.status='ready';this.score=0;this.lives=3;this.lifeNext=100;this.sliced=0;this.missed=0;this.traps=0;this.precision=0;this.sequences=0;this.bestCombo=0;this.bonusCount=0;this.strokes=0;this.successStrokes=0;this.comboCount=0;this.fruits=[];this.fragments=[];this.particles=[];this.pointers={};this.byFruit=Array(24).fill(0);this.groups={};this.effects={freeze:0,double:0,frenzy:0,prism:0};this.events=[];this.lastGroup=null;this.sequence=[]}
 get time(){return this.tick*DT}get remaining(){return this.c.duration===null?null:Math.max(0,this.c.duration-this.time)}
 get terminal(){return this.status==='won'||this.status==='lost'}get multiplier(){return (this.effects.double>this.tick?2:1)*(this.effects.prism>this.tick?1.5:1)}
 rand(){this.rstate=(Math.imul(this.rstate,1664525)+1013904223)>>>0;return this.rstate/4294967296}
 get cap(){let base={classic:5,zen:7,arcade:8,challenge:5,training:9}[this.c.mode];return Math.min(18,base+this.c.tier*2+Math.floor(this.time/30)+(this.effects.frenzy>this.tick?4:0))}
 begin(){if(this.status==='ready')this.status='playing'}
 spawn(type=null,opts={}){
  if(this.terminal||this.fruits.length>=this.cap)return null;
  let kind=type==='trap'?'trap':'fruit',f=null;
  if(kind==='fruit'){let id=type===null?Math.floor(this.rand()*FRUITS.length):type;f=FRUITS[id];if(!f)throw Error('fruit')}
  let r=f?.r||29,fromX=opts.x??(r+20+this.rand()*(WIDTH-2*r-40)),fromY=opts.y??HEIGHT+r+8;
  const bonus=opts.bonus??(kind==='fruit'&&this.c.mode==='arcade'&&this.rand()<.10?['freeze','double','frenzy','prism'][Math.floor(this.rand()*4)]:null);
  const a={id:this.nextId++,kind,type:f?.id??null,x:fromX,y:fromY,px:fromX,py:fromY,vx:opts.vx??((WIDTH/2-fromX)*.53+(this.rand()-.5)*95),vy:opts.vy??(-650-this.rand()*170),angle:opts.angle??this.rand()*TAU,pa:0,omega:opts.omega??((this.rand()-.5)*4.2)/Math.sqrt(f?.mass||.2),mass:f?.mass||.23,bonus,age:0,entered:false};a.pa=a.angle;this.fruits.push(a);return a
 }
 wave(){
  let count=1+Math.floor(this.rand()*(2+this.c.tier*.6));if(this.effects.frenzy>this.tick)count+=2;
  for(let i=0;i<count&&this.fruits.length<this.cap;i++){
   let trap=this.c.mode!=='zen'&&this.c.mode!=='training'&&this.rand()<Math.min(.22,.035+this.c.tier*.019);
   let id=null;if(!trap&&this.c.mode==='challenge'&&this.c.kind==='group'&&this.rand()<.48){let a=FRUITS.filter(f=>f.group===this.c.group);id=a[Math.floor(this.rand()*a.length)].id}
   const bonus=this.c.mode==='challenge'&&this.c.kind==='bonus'&&i===0?['freeze','double','frenzy'][Math.floor(this.rand()*3)]:undefined;
   this.spawn(trap?'trap':id,{bonus})
  }
  this.spawnAt=this.tick+Math.round((.98-this.c.tier*.085+(this.rand()*.35))*(this.effects.frenzy>this.tick?.65:1)/DT)
 }
 effect(type){let duration={freeze:4,double:6,frenzy:5,prism:3}[type];if(!duration)return;this.effects[type]=Math.max(this.effects[type],this.tick)+Math.round(duration/DT);this.bonusCount++;this.events.push({kind:'bonus',type})}
 addPoints(n){this.score+=Math.max(0,Math.round(n*this.multiplier));if(this.c.mode==='classic')while(this.score>=this.lifeNext){if(this.lives<3){this.lives++;this.events.push({kind:'life'})}this.lifeNext+=100}}
 endStroke(p){if(!p)return;if(p.hits>0)this.successStrokes++;if(p.hits>=3)this.comboCount++;this.bestCombo=Math.max(this.bestCombo,p.hits)}
 pointerDown(id,x,y){if(this.terminal||![x,y].every(finite))return false;this.begin();if(this.pointers[id])this.pointerUp(id);this.pointers[id]={x,y,tick:this.tick,hits:0,groups:[],lastHit:this.tick};this.strokes++;return true}
 pointerUp(id){let p=this.pointers[id];if(!p)return false;this.endStroke(p);delete this.pointers[id];return true}
 move(id,x,y){
  let p=this.pointers[id];if(!p||this.terminal||![x,y].every(finite))return [];
  const dx=x-p.x,dy=y-p.y,length=Math.hypot(dx,dy);if(length<1.5)return [];
  if(this.tick-p.lastHit>Math.round(.28/DT)&&p.hits){this.endStroke(p);p.hits=0;p.groups=[]}
  let found=[];
  for(const a of this.fruits){let f=FRUITS[a.type],r=f?.r||29;
   const A=rotate2(p.x-a.px,p.y-a.py,-a.pa),B=rotate2(x-a.x,y-a.y,-a.angle),broad=segmentHit(A,B,r*1.18,r*(f?.height||1));
   if(broad===null)continue;const t=f?segmentMeshHit(A,B,makeMesh(f.id)):broad;if(t!==null)found.push({a,A,B,t})
  }
  found.sort((a,b)=>a.t-b.t||a.a.id-b.a.id);
  let hits=[];
  for(const h of found){
   if(this.terminal||!this.fruits.some(a=>a.id===h.a.id))continue;
   const a=h.a;if(a.kind==='trap'){this.traps++;this.fruits=this.fruits.filter(x=>x.id!==a.id);this.events.push({kind:'trap',x:a.x,y:a.y});if(this.c.mode==='classic'){this.lives=0;this.status='lost'}else if(this.c.mode==='arcade'||this.c.mode==='challenge'){this.score=Math.max(0,this.score-10);if(this.c.kind==='clean')this.status='lost'}continue}
   let lx=h.B[0]-h.A[0],ly=h.B[1]-h.A[1],len=Math.hypot(lx,ly);if(len<1e-8)continue;
   let normal=[-ly/len,lx/len,0],offset=dot([h.A[0],h.A[1],0],normal);
   let f=FRUITS[a.type],cut=sliceMesh(makeMesh(a.type),normal,offset);
   if(!cut)continue; // actual geometric cross-section must exist.
   this.fruits=this.fruits.filter(x=>x.id!==a.id);this.sliced++;this.byFruit[a.type]++;this.groups[f.group]=(this.groups[f.group]||0)+1;
   let precise=Math.abs(offset)<=f.r*.13;if(precise)this.precision++;
   p.hits++;p.lastHit=this.tick;p.groups.push(f.group);
   let combo=p.hits>=3?2+Math.min(7,p.hits-3):0;
   this.bestCombo=Math.max(this.bestCombo,p.hits);
   if(this.sequence.at(-1)!==f.group)this.sequence.push(f.group);else this.sequence=[f.group];
   let seq=0;if(this.sequence.length>=3){this.sequences++;seq=4;this.sequence=[]}
   this.addPoints(1+(precise?2:0)+combo+seq);
   if(a.bonus)this.effect(a.bonus);
   for(let side=0;side<2;side++){const world=rotate2(normal[0],normal[1],a.angle),sign=side===0?1:-1;this.fragments.push({fruit:a.type,side,normal:cut.normal,offset:cut.offset,x:a.x,y:a.y,vx:a.vx+sign*world[0]*(80+this.rand()*65)/Math.sqrt(f.mass),vy:a.vy+sign*world[1]*85-35,angle:a.angle,omega:a.omega+sign*(1.4+this.rand()*2),mass:f.mass*.5,age:0})}
   for(let j=0;j<12;j++){let theta=this.rand()*TAU,speed=50+this.rand()*160;this.particles.push({x:a.x,y:a.y,vx:Math.cos(theta)*speed+a.vx*.2,vy:Math.sin(theta)*speed+a.vy*.15,age:0,life:.25+this.rand()*.55,color:f.flesh,size:1.5+this.rand()*4})}
   this.events.push({kind:'slice',fruit:a.type,precise,combo:p.hits,sequence:!!seq,x:a.x,y:a.y});hits.push(a.id)
  }
  p.x=x;p.y=y;p.tick=this.tick;this.checkChallenge();return hits
 }
 checkChallenge(){
  if(this.terminal||this.c.mode!=='challenge')return;
  let c=this.c,value={score:this.score,combo:this.bestCombo,precision:this.precision,sequence:this.sequences,group:this.groups[c.group]||0,limited:this.score,survive:this.time,bonus:this.bonusCount,variety:this.byFruit.filter(n=>n>0).length,clean:this.sliced}[c.kind];
  if(c.kind==='limited'&&this.strokes>c.limit){this.status='lost';return}
  if(c.kind==='clean'&&(this.traps||this.missed)){this.status='lost';return}
  if(value>=c.target)this.status='won';
 }
 step(){
  if(this.status!=='playing')return false;this.tick++;const dt=DT*(this.effects.freeze>this.tick?.48:1);
  if(this.tick>=this.spawnAt)this.wave();
  for(const a of this.fruits){a.px=a.x;a.py=a.y;a.pa=a.angle;a.x+=a.vx*dt;a.vy+=GRAVITY*dt;a.y+=a.vy*dt;a.angle+=a.omega*dt;a.age+=dt;if(a.y<HEIGHT)a.entered=true;let r=FRUITS[a.type]?.r||29;if(a.entered&&a.y>HEIGHT+r*1.9&&a.vy>0)a.gone=true}
  for(const a of this.fruits.filter(a=>a.gone)){if(a.kind==='fruit'){this.missed++;if(this.c.mode==='classic'){this.lives=Math.max(0,this.lives-1);this.events.push({kind:'miss'});if(!this.lives)this.status='lost'}}}
  this.fruits=this.fruits.filter(a=>!a.gone);
  for(const a of this.fragments){a.x+=a.vx*dt;a.vy+=GRAVITY*dt;a.y+=a.vy*dt;a.angle+=a.omega*dt;a.age+=dt}
  this.fragments=this.fragments.filter(a=>a.age<2.8&&a.y<HEIGHT+150).slice(-100);
  for(const a of this.particles){a.x+=a.vx*dt;a.vy+=GRAVITY*.65*dt;a.y+=a.vy*dt;a.age+=dt}
  this.particles=this.particles.filter(a=>a.age<a.life).slice(-500);
  this.checkChallenge();if(!this.terminal&&this.remaining===0)this.status=this.c.mode==='challenge'?'lost':'won';return true
 }
 drain(){let a=this.events;this.events=[];return a}
 snapshot(){const o={c:this.c};for(const k of ['tick','nextId','rstate','spawnAt','status','score','lives','lifeNext','sliced','missed','traps','precision','sequences','bestCombo','bonusCount','strokes','successStrokes','comboCount','fruits','fragments','particles','byFruit','groups','effects','lastGroup','sequence'])o[k]=this[k];return copy(o)}
 restore(raw){if(!raw||JSON.stringify(raw.c)!==JSON.stringify(this.c)||!int(raw.tick,0,1e9)||!int(raw.rstate,0,4294967295)||!['ready','playing','won','lost'].includes(raw.status)||!Array.isArray(raw.fruits)||raw.fruits.length>18||!Array.isArray(raw.byFruit)||raw.byFruit.length!==24||!raw.byFruit.every(x=>int(x,0,1e8)))return false;
 const s=copy(raw);for(const k of ['nextId','spawnAt','score','lives','lifeNext','sliced','missed','traps','precision','sequences','bestCombo','bonusCount','strokes','successStrokes','comboCount'])if(!int(s[k],0,1e9))return false;
 if(s.lives>3||!s.fruits.every(a=>a&&int(a.id,1,1e9)&&(a.kind==='trap'||a.kind==='fruit'&&int(a.type,0,23))&&[a.x,a.y,a.px,a.py,a.vx,a.vy,a.angle,a.omega,a.mass].every(finite)))return false;
 if(!Array.isArray(s.fragments)||s.fragments.length>100||!Array.isArray(s.particles)||s.particles.length>500||!s.effects||!Object.values(s.effects).every(v=>int(v,0,1e9))||!s.groups||!Array.isArray(s.sequence))return false;
 for(const k of Object.keys(this.snapshot()))if(k!=='c')this[k]=s[k];this.pointers={};this.events=[];return true
 }
}
const api={DT,WIDTH,HEIGHT,GRAVITY,FRUITS,MODES,TRAILS,SCENES,CHALLENGES,makeMesh,signedVolume,sliceMesh,segmentHit,segmentMeshHit,rotate2,config,FruitGame,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusFruit=api;
})(typeof window!=='undefined'?window:globalThis);
