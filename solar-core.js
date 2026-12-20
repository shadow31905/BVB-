'use strict';
(function(root){
const G=6.67430e-11,AU=149597870700,DAY=86400,YEAR=365.25*DAY,MSUN=1.98847e30,MEARTH=5.9722e24,RSUN=6.957e8,REARTH=6.371e6,LSUN=3.828e26,SIGMA=5.670374419e-8,C=299792458;
const TYPES=['star','rocky','gas','moon','dwarf','asteroid','comet','blackhole'];
const MODES=['sandbox','solar','scenario','challenge','education'];
const PRECISION={fast:{eta:.045,maxSteps:100},balanced:{eta:.018,maxSteps:180},high:{eta:.006,maxSteps:320}};
const UNITS={length:{m:1,km:1000,AU,ly:C*YEAR},mass:{kg:1,earth:MEARTH,solar:MSUN},time:{s:1,h:3600,d:DAY,yr:YEAR},speed:{'m/s':1,'km/s':1000,'AU/day':AU/DAY},temperature:{K:1}};
const vec=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
const copy=x=>JSON.parse(JSON.stringify(x)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=Number.isFinite,validV=x=>Array.isArray(x)&&x.length===3&&x.every(finite);
const PRESETS=[
 {key:'sun',name:'Słońce',type:'star',mass:MSUN,radius:RSUN,luminosity:LSUN,color:'#ffca77',albedo:0},
 {key:'mercury',name:'Merkury',type:'rocky',mass:3.3011e23,radius:2.4397e6,color:'#a29c94',albedo:.12,axis:.3871,e:.2056},
 {key:'venus',name:'Wenus',type:'rocky',mass:4.8675e24,radius:6.0518e6,color:'#e6b866',albedo:.75,axis:.7233,e:.0068},
 {key:'earth',name:'Ziemia',type:'rocky',mass:MEARTH,radius:REARTH,color:'#4599dc',albedo:.30,axis:1,e:.0167,atmosphere:1},
 {key:'mars',name:'Mars',type:'rocky',mass:6.4171e23,radius:3.3895e6,color:'#d07852',albedo:.25,axis:1.5237,e:.0934},
 {key:'jupiter',name:'Jowisz',type:'gas',mass:1.8982e27,radius:6.9911e7,color:'#d8ba99',albedo:.50,axis:5.2028,e:.0484,atmosphere:1},
 {key:'saturn',name:'Saturn',type:'gas',mass:5.6834e26,radius:5.8232e7,color:'#e9d29b',albedo:.47,axis:9.5388,e:.0542,rings:true,atmosphere:1},
 {key:'uranus',name:'Uran',type:'gas',mass:8.681e25,radius:2.5362e7,color:'#7ccdd1',albedo:.51,axis:19.191,e:.0472,atmosphere:1},
 {key:'neptune',name:'Neptun',type:'gas',mass:1.02413e26,radius:2.4622e7,color:'#426bc7',albedo:.41,axis:30.07,e:.0086,atmosphere:1},
 {key:'moon',name:'Księżyc',type:'moon',mass:7.342e22,radius:1.7374e6,color:'#b8b8ba',albedo:.12},
 {key:'pluto',name:'Pluton',type:'dwarf',mass:1.303e22,radius:1.1883e6,color:'#c8b49f',albedo:.50,axis:39.48,e:.2488},
 {key:'ceres',name:'Ceres',type:'dwarf',mass:9.3835e20,radius:4.73e5,color:'#96908a',albedo:.09,axis:2.767,e:.076},
 {key:'asteroid',name:'Asteroida',type:'asteroid',mass:2e16,radius:1.1e4,color:'#a19386',albedo:.12},
 {key:'comet',name:'Kometa',type:'comet',mass:2.2e14,radius:5500,color:'#91bdd1',albedo:.04},
 {key:'red',name:'Czerwony karzeł',type:'star',mass:.25*MSUN,radius:.29*RSUN,luminosity:.008*LSUN,color:'#ef8d76',albedo:0},
 {key:'blue',name:'Niebieska gwiazda',type:'star',mass:4*MSUN,radius:3*RSUN,luminosity:240*LSUN,color:'#a0c4ff',albedo:0},
 {key:'blackhole',name:'Czarna dziura',type:'blackhole',mass:8*MSUN,radius:2*G*8*MSUN/(C*C),color:'#6b5b94',albedo:0},
 {key:'exoplanet',name:'Egzoplaneta',type:'rocky',mass:2.5*MEARTH,radius:1.4*REARTH,color:'#8ec9aa',albedo:.33,atmosphere:1}
];
const presetMap=Object.fromEntries(PRESETS.map(p=>[p.key,p]));
function convert(value,category,from,to){let a=UNITS[category]?.[from],b=UNITS[category]?.[to];if(!finite(value)||!a||!b)throw Error('unit');return value*a/b}
function validBody(b){
 return b&&Number.isInteger(b.id)&&b.id>0&&typeof b.name==='string'&&b.name.length<=100&&TYPES.includes(b.type)&&finite(b.mass)&&b.mass>=1&&b.mass<=1e42&&finite(b.radius)&&b.radius>=1e-4&&b.radius<=1e18&&validV(b.p)&&validV(b.v)&&b.p.every(x=>Math.abs(x)<=1e22)&&b.v.every(x=>Math.abs(x)<=C*10)&&finite(b.luminosity)&&b.luminosity>=0&&b.luminosity<=1e45&&finite(b.albedo)&&b.albedo>=0&&b.albedo<=1&&typeof b.color==='string'&&/^#[a-f0-9]{6}$/i.test(b.color)
}
function makeBody(id,key,over={}){let p=presetMap[key];if(!p)throw Error('preset');let b={id,name:p.name,type:p.type,mass:p.mass,radius:p.radius,luminosity:p.luminosity||0,albedo:p.albedo||0,color:p.color,atmosphere:p.atmosphere||0,rings:!!p.rings,p:vec(),v:vec(),...copy(over),id};if(b.type==='blackhole')b.radius=Math.max(b.radius,2*G*b.mass/(C*C));if(!validBody(b))throw Error('body');return b}
function orbit(center,child,r,phase=0,e=0,inclination=0){if(!finite(r)||r<=center.radius+child.radius||!finite(e)||e<0||e>=1)throw Error('orbit');let mu=G*(center.mass+child.mass),dist=r*(1-e*e)/(1+e*Math.cos(phase)),vr=Math.sqrt(mu/(r*(1-e*e)))*e*Math.sin(phase),vt=Math.sqrt(mu/(r*(1-e*e)))*(1+e*Math.cos(phase));let co=Math.cos(phase),si=Math.sin(phase),ci=Math.cos(inclination),sn=Math.sin(inclination);return {p:add(center.p,[dist*co,dist*si*ci,dist*si*sn]),v:add(center.v,[vr*co-vt*si,(vr*si+vt*co)*ci,(vr*si+vt*co)*sn])}}
function centerOfMass(bodies){let m=0,p=vec(),v=vec();for(let b of bodies){m+=b.mass;p=add(p,mul(b.p,b.mass));v=add(v,mul(b.v,b.mass))}return {mass:m,p:m?mul(p,1/m):p,v:m?mul(v,1/m):v}}
function barycentric(bodies){let c=centerOfMass(bodies);return bodies.map(b=>({...b,p:sub(b.p,c.p),v:sub(b.v,c.v)}))}
function diagnostics(bodies){let k=0,u=0,p=vec(),l=vec();for(let i=0;i<bodies.length;i++){let b=bodies[i];k+=.5*b.mass*dot(b.v,b.v);p=add(p,mul(b.v,b.mass));l=add(l,mul(cross(b.p,b.v),b.mass));for(let j=i+1;j<bodies.length;j++){let a=bodies[j];u-=G*b.mass*a.mass/Math.hypot(norm(sub(a.p,b.p)),Math.max(1e-3,(a.radius+b.radius)*.06))}}return{kinetic:k,potential:u,energy:k+u,momentum:p,angular:l,com:centerOfMass(bodies)}}
function orbitalElements(b,center){let r=sub(b.p,center.p),v=sub(b.v,center.v),d=norm(r);if(d<=0)return null;let mu=G*(b.mass+center.mass),h=cross(r,v),en=dot(v,v)/2-mu/d,e=norm(sub(mul(cross(v,h),1/mu),mul(r,1/d))),a=en<0?-mu/(2*en):null;return{distance:d,speed:norm(v),eccentricity:e,semiMajor:a,period:a&&e<1?2*Math.PI*Math.sqrt(a*a*a/mu):null,escape:Math.sqrt(2*mu/d),inclination:norm(h)>0?Math.acos(clamp(h[2]/norm(h),-1,1)):null}}
function temperature(b,bodies){let flux=0;for(let s of bodies)if(s.id!==b.id&&s.luminosity>0)flux+=s.luminosity/(4*Math.PI*Math.max(norm(sub(b.p,s.p)),s.radius)**2);if(b.luminosity>0)return (b.luminosity/(4*Math.PI*b.radius*b.radius*SIGMA))**.25;return Math.max(2.725,((1-b.albedo)*flux/(4*SIGMA))**.25)}
function accel(bodies){let a=bodies.map(()=>vec());for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){let b=bodies[i],c=bodies[j],d=sub(c.p,b.p),r2=dot(d,d),soft=Math.max(1e-3,(b.radius+c.radius)*.06);let inv=G/Math.pow(r2+soft*soft,1.5);a[i]=add(a[i],mul(d,inv*c.mass));a[j]=sub(a[j],mul(d,inv*b.mass))}return a}
function dtLimit(bodies,eta){let limit=DAY*15;for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){let a=bodies[i],b=bodies[j],r=norm(sub(a.p,b.p)),v=norm(sub(a.v,b.v)),rr=Math.max(r,(a.radius+b.radius)*.5,1e-3);let dyn=Math.sqrt(rr**3/(G*(a.mass+b.mass)));let transit=v>1e-9?rr/v:Infinity;let clear=r-a.radius-b.radius;
 let approach=dot(sub(b.p,a.p),sub(b.v,a.v))<0;
 if(approach&&clear>0&&v>0)transit=Math.min(transit,Math.max(clear/v,(a.radius+b.radius)/v*.05));
 limit=Math.min(limit,eta*Math.min(dyn,transit))}
 return Math.max(.001,limit)
}
function collisionTime(a,b,A,B){let p=sub(b.p,a.p),d=sub(sub(B,A),p),rr=a.radius+b.radius,k=dot(d,d),q=2*dot(p,d),c=dot(p,p)-rr*rr;if(c<=0)return 0;if(k<1e-20)return null;let disc=q*q-4*k*c;if(disc<0)return null;let t=(-q-Math.sqrt(disc))/(2*k);return t>=0&&t<=1?t:null}
class SolarSystem{
 constructor(bodies=[],opts={}){if(!Array.isArray(bodies)||bodies.length>500||!bodies.every(validBody)||new Set(bodies.map(b=>b.id)).size!==bodies.length)throw Error('bodies');this.bodies=copy(bodies);this.t=0;this.nextId=1+Math.max(0,...bodies.map(b=>b.id));this.precision=opts.precision in PRECISION?opts.precision:'balanced';this.collision=['physical','merge','elastic','none'].includes(opts.collision)?opts.collision:'physical';this.maxBodies=clamp(Math.round(opts.maxBodies||120),Math.max(2,bodies.length),500);this.paused=true;this.scale=DAY;this.history=[];this.events=[];this.trails={};this.samples=[];this.lastSample=-Infinity;this.steps=0;this.droppedTime=0;this.editRevision=0}
 get capacity(){return this.maxBodies}get total(){return this.bodies.length}
 setPerformance(ms){if(!finite(ms)||ms<0)return this.maxBodies;let target=ms>16?Math.floor(this.maxBodies*.9):ms<5?this.maxBodies+4:this.maxBodies;this.maxBodies=clamp(target,Math.max(2,this.total),500);return this.maxBodies}
 get(id){return this.bodies.find(b=>b.id===id)||null}
 checkpoint(){this.history.push(copy({bodies:this.bodies,t:this.t,nextId:this.nextId}));if(this.history.length>40)this.history.shift();this.editRevision++}
 undo(){if(!this.history.length)return false;let s=this.history.pop();this.bodies=s.bodies;this.t=s.t;this.nextId=s.nextId;this.trails={};this.samples=[];this.lastSample=-Infinity;this.events.push({kind:'undo'});this.editRevision++;return true}
 add(key,over={}){if(this.total>=this.maxBodies)return null;let b=makeBody(this.nextId,key,over);this.checkpoint();this.nextId++;this.bodies.push(b);return copy(b)}
 addOrbit(key,centerId,r,phase=0,e=0,inclination=0,over={}){let c=this.get(centerId);if(!c||this.total>=this.maxBodies)return null;let b=makeBody(this.nextId,key,over),o=orbit(c,b,r,phase,e,inclination);return this.add(key,{...over,...o})}
 edit(id,patch){let b=this.get(id);if(!b)return false;let a={...b,...copy(patch),id};if(a.type==='blackhole')a.radius=Math.max(a.radius,2*G*a.mass/(C*C));if(!validBody(a))return false;this.checkpoint();Object.assign(b,a);delete this.trails[id];return true}
 remove(id){if(!this.get(id))return false;this.checkpoint();this.bodies=this.bodies.filter(b=>b.id!==id);delete this.trails[id];return true}
 setOrbit(id,centerId,a,phase,e,inclination){let b=this.get(id),c=this.get(centerId);if(!b||!c||b===c)return false;return this.edit(id,orbit(c,b,a,phase,e,inclination))}
 // Deterministic perfectly inelastic merge, or elastic impulse for faster
 // impacts. A Newtonian point-mass approximation is used outside horizon.
 collide(a,b){
  if(this.collision==='none')return;
  let d=sub(b.p,a.p),r=norm(d),n=r>1e-9?mul(d,1/r):[1,0,0],rel=sub(b.v,a.v),speed=norm(rel),escape=Math.sqrt(2*G*(a.mass+b.mass)/(a.radius+b.radius));
  let merge=this.collision==='merge'||a.type==='blackhole'||b.type==='blackhole'||this.collision==='physical'&&speed<escape*1.35;
  if(merge){let mass=a.mass+b.mass,larger=a.mass>=b.mass?a:b,black=a.type==='blackhole'||b.type==='blackhole',newType=black?'blackhole':larger.type;let p=mul(add(mul(a.p,a.mass),mul(b.p,b.mass)),1/mass),v=mul(add(mul(a.v,a.mass),mul(b.v,b.mass)),1/mass);
   let radius=black?2*G*mass/(C*C):Math.cbrt(a.radius**3+b.radius**3);let out={...larger,id:larger.id,type:newType,mass,radius,p,v,luminosity:black?0:a.luminosity+b.luminosity,albedo:(a.albedo*a.mass+b.albedo*b.mass)/mass,name:larger.name+' + '+(larger===a?b.name:a.name)};out.name=out.name.slice(0,100);
   this.bodies=this.bodies.filter(x=>x!==a&&x!==b);this.bodies.push(out);delete this.trails[a.id];delete this.trails[b.id];this.events.push({kind:'merge',ids:[a.id,b.id],id:out.id,mass,time:this.t})
  }else{
   let vn=dot(rel,n),rest=this.collision==='elastic'?1:.45;if(vn<0){let j=-(1+rest)*vn/(1/a.mass+1/b.mass);a.v=sub(a.v,mul(n,j/a.mass));b.v=add(b.v,mul(n,j/b.mass))}
   let overlap=Math.max(0,a.radius+b.radius-r)+Math.max(1e-5,(a.radius+b.radius)*1e-9),m=a.mass+b.mass;a.p=sub(a.p,mul(n,overlap*b.mass/m));b.p=add(b.p,mul(n,overlap*a.mass/m));this.events.push({kind:'impact',ids:[a.id,b.id],speed,time:this.t})
  }
 }
 integrate(h){
  if(!finite(h)||h<=0)throw Error('step');
  let a=accel(this.bodies),before=this.bodies.map(b=>b.p.slice()),next=this.bodies.map((b,i)=>add(add(b.p,mul(b.v,h)),mul(a[i],.5*h*h)));
  // Detect moving-sphere crossings using relative swept trajectories.
  let first=null;
  if(this.collision!=='none')for(let i=0;i<this.bodies.length;i++)for(let j=i+1;j<this.bodies.length;j++){let u=collisionTime(this.bodies[i],this.bodies[j],next[i],next[j]);if(u!==null&&(!first||u<first.u))first={i,j,u}}
  let actual=first?Math.max(h*first.u,Math.min(h,1e-6)):h;
  for(let i=0;i<this.bodies.length;i++){let b=this.bodies[i];b.p=add(add(before[i],mul(b.v,actual)),mul(a[i],.5*actual*actual))}
  let b=accel(this.bodies);
  for(let i=0;i<this.bodies.length;i++)this.bodies[i].v=add(this.bodies[i].v,mul(add(a[i],b[i]),actual*.5));
  this.t+=actual;this.steps++;
  if(first){let a=this.bodies[first.i],b=this.bodies[first.j];this.collide(a,b)}
  return actual
 }
 advance(seconds,maxSteps=null){
  if(!finite(seconds)||seconds<0||seconds>YEAR*1e8)throw Error('duration');let cfg=PRECISION[this.precision],limit=maxSteps??cfg.maxSteps,remaining=seconds,i=0;
  while(remaining>1e-7&&i<limit){let h=Math.min(remaining,dtLimit(this.bodies,cfg.eta));let taken=this.integrate(h);remaining=Math.max(0,remaining-taken);i++}
  this.droppedTime=remaining;this.sample();return{requested:seconds,advanced:seconds-remaining,remaining,steps:i}
 }
 frame(realSeconds){return this.paused?{advanced:0,remaining:0,steps:0}:this.advance(Math.max(0,Math.min(.1,realSeconds))*this.scale)}
 singleStep(){let h=dtLimit(this.bodies,PRECISION[this.precision].eta);return this.advance(h,1)}
 sample(){
  let interval=Math.max(60,this.scale/20);if(this.t-this.lastSample<interval)return;this.lastSample=this.t;
  for(let b of this.bodies){let a=this.trails[b.id]??=[];a.push({t:this.t,p:b.p.slice()});if(a.length>512)a.shift();this.trails[b.id]=a}
  let d=diagnostics(this.bodies);this.samples.push({t:this.t,energy:d.energy,momentum:norm(d.momentum),bodies:this.total});if(this.samples.length>600)this.samples.shift()
 }
 bodyData(id,centerId){let b=this.get(id);if(!b)return null;let center=this.get(centerId)||this.bodies.filter(c=>c.id!==id).sort((a,b)=>b.mass-a.mass)[0];return {...copy(b),temperature:temperature(b,this.bodies),speed:norm(b.v),orbit:center?orbitalElements(b,center):null}}
 predict(id,duration,points=120){if(!this.get(id)||!finite(duration)||duration<=0)return [];points=clamp(Math.round(points),2,240);let s=new SolarSystem(this.bodies,{precision:this.precision,collision:this.collision,maxBodies:this.maxBodies}),out=[];s.t=this.t;for(let i=0;i<points;i++){let b=s.get(id);if(!b)break;out.push({t:s.t,p:b.p.slice()});let a=s.advance(duration/(points-1),1500);if(a.remaining>duration/points*.01)break}return out}
 snapshot(){return copy({format:'nexus-solar-v1',bodies:this.bodies,t:this.t,nextId:this.nextId,precision:this.precision,collision:this.collision,maxBodies:this.maxBodies,paused:this.paused,scale:this.scale,steps:this.steps})}
 static restore(raw){if(!raw||raw.format!=='nexus-solar-v1'||!finite(raw.t)||raw.t<0||!finite(raw.scale)||raw.scale<0||raw.scale>YEAR*1e6||!Number.isInteger(raw.nextId)||raw.nextId<=Math.max(0,...(raw.bodies||[]).map(b=>b.id))||!Number.isInteger(raw.steps)||raw.steps<0)throw Error('save');let s=new SolarSystem(raw.bodies,raw);s.t=raw.t;s.nextId=raw.nextId;s.scale=raw.scale;s.paused=!!raw.paused;s.steps=raw.steps;return s}
 export(){return JSON.stringify(this.snapshot())}
 static import(s){if(typeof s!=='string'||s.length>2000000)throw Error('import size');return SolarSystem.restore(JSON.parse(s))}
}
function system(primary='sun',planets=[['earth',1,.0167]],opts={}){
 let a=[makeBody(1,primary)],id=2;
 for(let [key,axis,e=0,phase=0,inc=0] of planets){let b=makeBody(id++,key);Object.assign(b,orbit(a[0],b,axis*AU,phase,e,inc));a.push(b)}
 return barycentric(a)
}
function binary(m1='sun',m2='red',sep=.3,withPlanet=false){let a=makeBody(1,m1),b=makeBody(2,m2),r=sep*AU,omega=Math.sqrt(G*(a.mass+b.mass)/r**3),x1=-r*b.mass/(a.mass+b.mass),x2=r*a.mass/(a.mass+b.mass);a.p=[x1,0,0];b.p=[x2,0,0];a.v=[0,omega*x1,0];b.v=[0,omega*x2,0];let out=[a,b];if(withPlanet){let c=makeBody(3,'exoplanet'),center={mass:a.mass+b.mass,radius:Math.max(a.radius,b.radius),p:vec(),v:vec()};Object.assign(c,orbit(center,c,3*r,.7,.04,.05));out.push(c)}return barycentric(out)}
function addMoon(a,planetKey='earth',axis=384400000){let p=a.find(b=>b.name===presetMap[planetKey].name),b=makeBody(a.length+1,'moon');Object.assign(b,orbit(p,b,axis,.4,.055,.09));a.push(b);return barycentric(a)}
const SCENARIOS=[
 ['solar','Układ Słoneczny','Osiem planet, planety karłowate i Księżyc.',()=>addMoon(system('sun',PRESETS.filter(x=>x.axis).map((p,i)=>[p.key,p.axis,p.e,i*.73,i%3*.03])))],
 ['earth','Ziemia i Słońce','Podstawowy okres orbitalny.',()=>system()],
 ['moon','Układ Ziemia–Księżyc','Porównanie ruchu wokół barycentrum.',()=>addMoon(system())],
 ['binary','Podwójna gwiazda','Dwie gwiazdy o różnej masie.',()=>binary()],
 ['circumbinary','Planeta dwóch słońc','Orbita okołopodwójna.',()=>binary('sun','red',.35,true)],
 ['red','Czerwony karzeł','Ciasna orbita egzoplanety.',()=>system('red',[['exoplanet',.095,.03]])],
 ['blue','Gorąca gwiazda','Silniejszy strumień promieniowania.',()=>system('blue',[['exoplanet',14,.04]])],
 ['elliptic','Elipsa','Ekscentryczna orbita planety.',()=>system('sun',[['earth',1,.67]])],
 ['inclined','Nachylenie','Porównanie płaszczyzn orbitalnych.',()=>system('sun',[['earth',1,.03,0,.7],['mars',1.8,.1,.6,1.1]])],
 ['jovian','Gazowe olbrzymy','Wzajemne oddziaływania olbrzymów.',()=>system('sun',[['jupiter',4,.04],['saturn',6.6,.02,1.2],['uranus',13,.05,2.1]])],
 ['resonance','Rezonans 2:1','Okresy bliskie stosunkowi 2:1.',()=>system('sun',[['earth',1,.01],['exoplanet',2**(2/3),.015,2]])],
 ['comet','Długookresowa kometa','Bardzo ekscentryczna orbita.',()=>system('sun',[['earth',1,.0167],['comet',15,.93,2.4,.4]])],
 ['belt','Pas asteroid','Małe ciała na różnych orbitach.',()=>system('sun',Array.from({length:36},(_,i)=>['asteroid',2.2+i*.037,.02+(i%7)*.016,i*2.399,i%5*.025]))],
 ['dwarf','Planety karłowate','Ceres i Pluton.',()=>system('sun',[['ceres',2.767,.076],['pluto',39.48,.2488,1,.3]])],
 ['blackhole','Orbita czarnej dziury','Newtonowskie przybliżenie daleko od horyzontu.',()=>system('blackhole',[['exoplanet',2.1,.07],['jupiter',5,.1,1.7]])],
 ['flyby','Przelot','Niezwiązany przelot małego ciała.',()=>{let a=system();a.push(makeBody(3,'comet',{p:[-3*AU,1.2*AU,0],v:[48000,0,2000]}));return barycentric(a)}],
 ['collision','Zderzenie asteroid','Model zachowania pędu.',()=>[makeBody(1,'asteroid',{p:[-30000,0,0],v:[2,0,0]}),makeBody(2,'asteroid',{p:[30000,0,0],v:[-2,0,0]})]],
 ['elastic','Odbicie ciał','Porównaj zderzenie sprężyste i niesprężyste.',()=>[makeBody(1,'asteroid',{p:[-60000,0,0],v:[35,0,0]}),makeBody(2,'asteroid',{p:[60000,0,0],v:[-35,0,0]})]],
 ['cluster','Gromada gwiazd','Kilka układów w przestrzeni 3D.',()=>{let a=[];for(let i=0;i<7;i++){let angle=i*2.399,r=(1+i*.7)*AU*100;let b=makeBody(i+1,i%2?'red':'sun',{p:[r*Math.cos(angle),r*Math.sin(angle),(i-3)*AU*30],v:[-250*Math.sin(angle),250*Math.cos(angle),0]});a.push(b)}return barycentric(a)}],
 ['habitable','Temperatura równowagowa','Porównanie planet na różnych odległościach.',()=>system('sun',[['venus',.72,0],['earth',1,0,2],['mars',1.52,0,4],['exoplanet',2.1,0,5]])]
].map(([id,name,description,create])=>({id,name,description,create}));
const LESSONS=[
 {id:'period',title:'Okres orbitalny',scenario:'earth',goal:'Porównaj okres dla orbity 1 AU i 2 AU.',explanation:'Dla dominującej masy centralnej T² jest proporcjonalne do a³. Podwojenie osi wielkiej daje około 2,83 razy dłuższy okres.',evaluate:(s)=>{let b=s.bodies.find(x=>x.type==='rocky'),c=s.bodies.find(x=>x.type==='star');let o=b&&c?orbitalElements(b,c):null;return !!o&&o.semiMajor>1.9*AU&&o.semiMajor<2.1*AU}},
 {id:'temperature',title:'Promieniowanie',scenario:'habitable',goal:'Znajdź planetę o temperaturze równowagowej 245–270 K.',explanation:'Strumień promieniowania maleje z kwadratem odległości; temperatura równowagowa jest przybliżeniem bez efektu cieplarnianego.',evaluate:(s)=>s.bodies.some(b=>b.type==='rocky'&&temperature(b,s.bodies)>=245&&temperature(b,s.bodies)<=270)},
 {id:'inclination',title:'Płaszczyzny orbit',scenario:'inclined',goal:'Utwórz orbitę o nachyleniu co najmniej 45°.',explanation:'Wektor momentu pędu określa płaszczyznę orbity, a inklinacja jej kąt względem płaszczyzny odniesienia.',evaluate:(s)=>s.bodies.some(b=>b.type!=='star'&&(orbitalElements(b,s.bodies[0])?.inclination||0)>=Math.PI/4)},
 {id:'merge',title:'Zachowanie pędu',scenario:'collision',goal:'Doprowadź do połączenia dwóch ciał.',explanation:'W zderzeniu niesprężystym pęd całkowity jest zachowany; część energii kinetycznej przechodzi w inne formy energii.',evaluate:(s)=>s.total===1},
 {id:'binary',title:'Barycentrum',scenario:'binary',goal:'Uruchom obieg przez co najmniej 10 dni.',explanation:'Obie gwiazdy krążą wokół wspólnego środka masy, który w izolowanym układzie porusza się ze stałą prędkością.',evaluate:(s)=>s.t>=10*DAY&&s.total===2}
];
class SaveLibrary{
 constructor(raw){this.saves=Object.create(null);if(raw&&typeof raw==='object')for(const [k,v] of Object.entries(raw)){try{if(k.length<=100&&!['__proto__','constructor','prototype'].includes(k))this.saves[k]=SolarSystem.restore(v).snapshot()}catch{}}}
 save(name,system){name=String(name).trim();if(!name||name.length>100||['__proto__','constructor','prototype'].includes(name)||!(system instanceof SolarSystem))return false;this.saves[name]=system.snapshot();return true}
 load(name){return this.saves[name]?SolarSystem.restore(this.saves[name]):null}
 remove(name){if(!Object.hasOwn(this.saves,name))return false;delete this.saves[name];return true}
 export(){return JSON.stringify({format:'nexus-solar-library-v1',saves:this.saves})}
 static import(s){if(typeof s!=='string'||s.length>20000000)throw Error('library size');let x=JSON.parse(s);if(x.format!=='nexus-solar-library-v1')throw Error('library');return new SaveLibrary(x.saves)}
}
const api={G,AU,DAY,YEAR,MSUN,MEARTH,RSUN,REARTH,LSUN,SIGMA,C,TYPES,MODES,PRECISION,UNITS,PRESETS,SCENARIOS,LESSONS,convert,makeBody,orbit,barycentric,centerOfMass,diagnostics,orbitalElements,temperature,accel,dtLimit,collisionTime,SolarSystem,SaveLibrary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusSolar=api;
})(typeof window!=='undefined'?window:globalThis);
