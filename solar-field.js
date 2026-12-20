'use strict';
(function(root){
const R=typeof module==='object'&&module.exports?require('./solar-reactions.js'):root.NexusReactions;
const W=1600,H=900,DT=1/120,MAX=64,V=520,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),hyp=Math.hypot;
const radius=id=>1.5*({cloud:29,cluster:33,planet:30,ringplanet:34,star:28,binary:32,rock:23,comet:24,orbit:25,wave:23,crystal:22,drop:20,flare:24,moon:24}[R.BY_ID[id].shape]||24);
const mass=id=>({cloud:.6,cluster:2.4,planet:3.2,ringplanet:3.5,star:3,binary:4,rock:1.6,comet:1.2,orbit:.7,wave:.5,crystal:1.3,drop:1,flare:.7,moon:1.8}[R.BY_ID[id].shape]||1);
const copy=o=>JSON.parse(JSON.stringify(o));
const pos=(b,x,y)=>{b.x=clamp(x,b.r,W-b.r);b.y=clamp(y,b.r,H-b.r)};
const order=(a,b)=>a.born-b.born||a.id-b.id;
function hitTime(ax,ay,bx,by,vx,vy,r,limit){let x=ax-bx,y=ay-by,c=x*x+y*y-r*r;if(c<=1e-8)return 0;let a=vx*vx+vy*vy,b=x*vx+y*vy;if(a<1e-10||b>=0)return Infinity;let d=b*b-a*c;if(d<0)return Infinity;let t=(-b-Math.sqrt(d))/a;return t>=0&&t<=limit?t:Infinity}
class Field{
 constructor(lab,raw){this.lab=lab;this.objects=[];this.next=1;this.tick=0;this.events=[];this.paused=false;this.held=null;this.contacts=new Set();this.log=[];if(raw)this.restore(raw)}
 get(id){return this.objects.find(b=>b.id===id)}
 add(type,x,y,vx=0,vy=0){if(!this.lab.has(type)||this.objects.length>=MAX||![x,y,vx,vy].every(Number.isFinite))return null;let b={id:this.next++,type,x:0,y:0,vx:clamp(vx,-V,V),vy:clamp(vy,-V,V),r:radius(type),born:this.tick,parent:null,pending:[],trace:[]};pos(b,x,y);this.objects.push(b);return b}
 emit(e){let ev={tick:this.tick,...e};this.events.push(ev);if(this.events.length>80)this.events.shift();this.log.push(ev);if(this.log.length>60)this.log.shift();return ev}
 drain(){return this.events.splice(0)}
 roots(){return this.objects.filter(b=>b.parent===null)}
 cancel(id,reason='cancel'){let a=this.get(id);if(!a)return false;if(a.parent!==null)a=this.get(a.parent);if(!a?.pending.length)return false;
 const n=a.pending.length;let members=a.pending.map(i=>this.get(i)).filter(Boolean);a.pending=[];
 for(let i=0;i<members.length;i++){let b=members[i],ang=(i+1)*Math.PI*2/(n+1),d=a.r+b.r+16;b.parent=null;pos(b,a.x+Math.cos(ang)*d,a.y+Math.sin(ang)*d);b.vx=Math.cos(ang)*45;b.vy=Math.sin(ang)*45;this.contacts.add(this.key(a,b))}
 this.emit({status:'cancel',base:a.id,reason,x:a.x,y:a.y});return true}
 remove(id){let a=this.get(id);if(!a)return false;if(a.parent!==null){let p=this.get(a.parent);if(p)this.cancel(p.id)}else this.cancel(a.id);
 this.objects=this.objects.filter(b=>b.id!==id);if(this.held===id)this.held=null;this.contacts=new Set([...this.contacts].filter(k=>!k.split(':').includes(String(id))));return true}
 clear(){this.objects=[];this.held=null;this.contacts.clear();this.events=[];this.log=[]}
 key(a,b){return Math.min(a.id,b.id)+':'+Math.max(a.id,b.id)}
 layout(a){for(let i=0;i<a.pending.length;i++){let b=this.get(a.pending[i]);if(!b)continue;let ang=-Math.PI/2+i*Math.PI*2/Math.max(3,a.pending.length),d=a.r+b.r+9;pos(b,a.x+Math.cos(ang)*d,a.y+Math.sin(ang)*d);b.vx=b.vy=0}}
 begin(id){let b=this.get(id);if(!b)return false;if(b.parent!==null){this.cancel(b.parent);b=this.get(id)}this.held=id;b.vx=b.vy=0;return true}
 move(id,x,y){let a=this.get(id);if(!a||this.held!==id||![x,y].every(Number.isFinite))return false;
 // Drag is a deliberate placement operation. The release location determines
 // which body receives the addition; crossing a body without releasing is not a contact.
 pos(a,x,y);this.layout(a);return true}
 end(id,vx=0,vy=0){let b=this.get(id);if(this.held!==id||!b)return null;this.held=null;
 let hits=this.roots().filter(a=>a.id!==id&&hyp(a.x-b.x,a.y-b.y)<=a.r+b.r+2).sort((a,c)=>hyp(a.x-b.x,a.y-b.y)-hyp(c.x-b.x,c.y-b.y)||order(a,c));
 if(hits.length){let a=hits[0];return this.contact(a,b)}
 b.vx=clamp(Number.isFinite(vx)?vx:0,-V,V);b.vy=clamp(Number.isFinite(vy)?vy:0,-V,V);return null}
 finish(a,additions,result){const parts=[a,...additions],m=parts.reduce((s,b)=>s+mass(b.type),0),vx=parts.reduce((s,b)=>s+mass(b.type)*b.vx,0)/m,vy=parts.reduce((s,b)=>s+mass(b.type)*b.vy,0)/m;
 const inputs=result.inputs||[result.a,result.b],old=a.type,ids=new Set(additions.map(b=>b.id));a.type=result.out;a.r=radius(a.type);a.pending=[];a.trace=[...a.trace,{inputs:[...inputs],out:a.type,tick:this.tick}].slice(-24);a.vx=vx;a.vy=vy;pos(a,a.x,a.y);this.objects=this.objects.filter(b=>!ids.has(b.id));if(ids.has(this.held))this.held=null;
 return this.emit({...result,status:'success',inputs:[...inputs],base:a.id,old,x:a.x,y:a.y})}
 bounce(a,b){let dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy),nx=d>1e-7?dx/d:1,ny=d>1e-7?dy/d:0,gap=Math.max(0,a.r+b.r-d+1.5);
 const ma=mass(a.type),mb=mass(b.type),sum=ma+mb;pos(a,a.x-nx*gap*mb/sum,a.y-ny*gap*mb/sum);pos(b,b.x+nx*gap*ma/sum,b.y+ny*gap*ma/sum);
 let rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){let impulse=-(1+.65)*rel/(1/ma+1/mb);a.vx-=impulse*nx/ma;a.vy-=impulse*ny/ma;b.vx+=impulse*nx/mb;b.vy+=impulse*ny/mb}
 this.layout(a);this.layout(b)}
 contact(a,b){if(!a||!b||a===b||a.parent!==null||b.parent!==null||!this.get(a.id)||!this.get(b.id))return null;
 this.contacts.add(this.key(a,b));
 if(b.pending.length){this.bounce(a,b);return this.emit({status:'none',inputs:[a.type,b.type],base:a.id,x:a.x,y:a.y,reason:'cluster'})}
 let additions=a.pending.map(id=>this.get(id)).filter(Boolean),inputs=[a.type,...additions.map(x=>x.type),b.type];
 if(inputs.length===2){let binary=R.resolve(...inputs);if(binary)return this.finish(a,[b],this.lab.combine(...inputs))}
 let q=R.sequenceStatus(inputs);
 if(q.status==='success')return this.finish(a,[...additions,b],this.lab.combineSequence(inputs));
 if(q.status==='pending'){a.pending.push(b.id);b.parent=a.id;b.vx=b.vy=0;a.vx=a.vy=0;this.layout(a);return this.emit({status:'pending',inputs,base:a.id,x:a.x,y:a.y})}
 if(additions.length){this.lab.combineSequence(inputs);this.cancel(a.id,'wrong-order')}else this.lab.combine(...inputs);
 this.bounce(a,b);return this.emit({status:'none',inputs,base:a.id,x:a.x,y:a.y})}
 step(force=false){if(this.paused&&!force)return false;this.tick++;
 // Contacts of already touching roots are suppressed until they separate.
 for(let k of [...this.contacts]){let [i,j]=k.split(':').map(Number),a=this.get(i),b=this.get(j);if(!a||!b||a.parent!==null||b.parent!==null||hyp(a.x-b.x,a.y-b.y)>a.r+b.r+3)this.contacts.delete(k)}
 let remaining=DT,loops=0;
 while(remaining>1e-7&&loops++<MAX*2){let roots=this.roots().filter(b=>b.id!==this.held),best=null,tt=remaining;
  for(let b of roots){for(let [axis,max] of [['x',W],['y',H]]){let vel=b['v'+axis];if(!vel)continue;let t=((vel>0?max-b.r:b.r)-b[axis])/vel;if(t>=-1e-8&&t<tt){tt=Math.max(0,t);best={wall:b,axis}}}}
  for(let i=0;i<roots.length;i++)for(let j=i+1;j<roots.length;j++){let a=roots[i],b=roots[j];if(this.contacts.has(this.key(a,b)))continue;let t=hitTime(a.x,a.y,b.x,b.y,a.vx-b.vx,a.vy-b.vy,a.r+b.r,tt);if(t<tt-1e-9||Number.isFinite(t)&&Math.abs(t-tt)<1e-9&&!best){tt=t;best={a,b}}}
  for(let b of roots){pos(b,b.x+b.vx*tt,b.y+b.vy*tt);this.layout(b)}remaining-=tt;
  if(!best)break;
  if(best.wall){let b=best.wall;b['v'+best.axis]*=-.80;continue}
  let {a,b}=best,sa=hyp(a.vx,a.vy),sb=hyp(b.vx,b.vy);if(sa>sb+1e-6||Math.abs(sa-sb)<=1e-6&&order(a,b)>0)[a,b]=[b,a];this.contact(a,b)
 }
 for(let b of this.roots()){if(b.id===this.held)continue;b.vx=clamp(b.vx*.999,-V,V);b.vy=clamp(b.vy*.999,-V,V)}
 return true}
 snapshot(){return copy({version:1,next:this.next,tick:this.tick,paused:this.paused,objects:this.objects,log:this.log})}
 restore(raw){if(raw?.version!==1||!Array.isArray(raw.objects))return false;let ids=new Set(),objects=[];
 for(let v of raw.objects.slice(0,MAX)){if(!Number.isSafeInteger(v.id)||v.id<1||ids.has(v.id)||!this.lab.has(v.type)||![v.x,v.y,v.vx,v.vy].every(Number.isFinite))continue;ids.add(v.id);let b={id:v.id,type:v.type,x:0,y:0,vx:clamp(v.vx,-V,V),vy:clamp(v.vy,-V,V),r:radius(v.type),born:Number.isSafeInteger(v.born)?v.born:0,parent:null,pending:[],trace:Array.isArray(v.trace)?v.trace.filter(t=>R.BY_ID[t?.out]&&Array.isArray(t.inputs)&&t.inputs.every(id=>R.BY_ID[id])).slice(-24):[]};pos(b,v.x,v.y);objects.push(b)}
 this.objects=objects;for(let v of raw.objects){let a=this.get(v.id);if(!a||a.parent!==null||!Array.isArray(v.pending)||!v.pending.length||v.pending.length>4)continue;let members=v.pending.map(id=>this.get(id));if(new Set(members).size!==members.length||members.some(b=>!b||b===a||b.parent!==null||b.pending.length))continue;if(R.sequenceStatus([a.type,...members.map(b=>b.type)]).status!=='pending')continue;a.pending=members.map(b=>b.id);members.forEach(b=>b.parent=a.id);this.layout(a)}
 this.next=Math.max(1,...objects.map(b=>b.id+1),Number.isSafeInteger(raw.next)?raw.next:1);this.tick=Number.isSafeInteger(raw.tick)?Math.max(0,raw.tick):0;this.paused=!!raw.paused;this.held=null;this.contacts.clear();this.events=[];this.log=[];return true}
}
const api={Field,W,H,DT,MAX,radius,mass,hitTime};if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusField=api
})(typeof window==='object'?window:globalThis);
