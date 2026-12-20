'use strict';
(function(root){
const R=typeof module==='object'&&module.exports?require('./solar-reactions.js'):root.NexusReactions;
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),wrap=n=>((n+Math.PI)%TAU+TAU)%TAU-Math.PI;
const COLORS={heat:[255,145,67],cold:[167,230,255],light:[255,239,153],gravity:[160,133,255],magnetism:[103,241,192]};
const TYPES=Object.freeze(Object.keys(COLORS));
const eligible=id=>['planet','ringplanet','moon','star','rock'].includes(R.BY_ID[id]?.shape);
function unproject(u,v,yaw=0,pitch=0){
 if(![u,v,yaw,pitch].every(Number.isFinite)||u*u+v*v>1)return null;
 let z=Math.sqrt(Math.max(0,1-u*u-v*v)),c=Math.cos(pitch),s=Math.sin(pitch),y=-v*c+z*s,Z=z*c+v*s;
 return {lon:wrap(Math.atan2(u,Z)+yaw),lat:Math.asin(clamp(y,-1,1))};
}
function project(lon,lat,yaw=0,pitch=0){
 let l=wrap(lon-yaw),x=Math.cos(lat)*Math.sin(l),y=Math.sin(lat),z=Math.cos(lat)*Math.cos(l),c=Math.cos(pitch),s=Math.sin(pitch);
 return {u:x,v:-(y*c-z*s),z:y*s+z*c};
}
function distance(a,b){return Math.acos(clamp(Math.sin(a.lat)*Math.sin(b.lat)+Math.cos(a.lat)*Math.cos(b.lat)*Math.cos(a.lon-b.lon),-1,1))}
class Surface{
 constructor(raw){this.regions=new Map();if(raw)this.restore(raw)}
 get(id){return this.regions.get(id)||[]}
 mark(id,tool,p,r=.22){
  if(!Number.isSafeInteger(id)||id<1||!TYPES.includes(tool)||!p||![p.lon,p.lat,r].every(Number.isFinite))return null;
  let a=this.get(id).slice(),m={tool,lon:wrap(p.lon),lat:clamp(p.lat,-Math.PI/2,Math.PI/2),r:clamp(r,.08,.42),strength:1};
  const i=a.findIndex(v=>v.tool===tool&&distance(v,m)<Math.min(v.r,m.r)*.6);
  if(i>=0){m={...a[i],strength:Math.min(3,a[i].strength+1),r:Math.min(.48,a[i].r+.025)};a[i]=m}else a.push(m);
  this.regions.set(id,a.slice(-32));return m
 }
 erase(id){this.regions.delete(id)}
 prune(ids){const keep=new Set(ids);for(let id of this.regions.keys())if(!keep.has(id))this.regions.delete(id)}
 snapshot(){return {version:1,regions:[...this.regions].map(([id,a])=>[id,a.map(m=>({...m}))])}}
 restore(raw){if(raw?.version!==1||!Array.isArray(raw.regions))return false;this.regions.clear();for(let entry of raw.regions.slice(0,64)){if(!Array.isArray(entry)||!Number.isSafeInteger(entry[0])||entry[0]<1||!Array.isArray(entry[1]))continue;let a=entry[1].slice(-32).filter(m=>m&&TYPES.includes(m.tool)&&[m.lon,m.lat,m.r,m.strength].every(Number.isFinite)).map(m=>({tool:m.tool,lon:wrap(m.lon),lat:clamp(m.lat,-Math.PI/2,Math.PI/2),r:clamp(m.r,.08,.48),strength:clamp(Math.round(m.strength),1,3)}));if(a.length)this.regions.set(entry[0],a)}return true}
}
function hash(x,y,seed){let n=Math.imul(x+seed*179,374761393)+Math.imul(y+seed*23,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function texture(id,w=384,h=192){
 let e=R.BY_ID[id];if(!e)throw Error('Unknown surface');const seed=R.ELEMENTS.indexOf(e)+17,base=[1,3,5].map(i=>parseInt(e.color.slice(i,i+2),16)),out=new Uint8ClampedArray(w*h*3);
 // Periodic longitude noise, avoiding a seam when rotating the sphere.
 const n=(x,y,k)=>{let ix=Math.floor(x),iy=Math.floor(y),a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);let f=(i,j)=>hash(((i%k)+k)%k,j,seed);return (f(ix,iy)*(1-a)+f(ix+1,iy)*a)*(1-b)+(f(ix,iy+1)*(1-a)+f(ix+1,iy+1)*a)*b};
 let ocean=['oceanworld','tidalworld','atmosphere','polarworld'].includes(id),ice=['iceworld','icecore','glacier','frost'].includes(id),gas=['gasgiant','ringworld'].includes(id),star=e.shape==='star';
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let u=i/w,v=j/(h-1),lat=(v-.5)*Math.PI,a=n(u*8,v*5,8)*.5+n(u*24,v*15,24)*.29+n(u*64,v*38,64)*.15+n(u*160,v*85,160)*.06,cloud=n(u*18,v*12+31,18),col;
 if(star){col=[255,100+125*a,32+125*a];if(id==='bluestar')col=[140+90*a,185+65*a,255]}
 else if(gas){let band=.5+.5*Math.sin(lat*30+2.6*n(u*12,v*15,12));col=base.map((k,i)=>k*(.58+band*.43)+a*24+(i===0?10:0))}
 else if(ocean){col=a>.54?[47+100*a,83+91*a,50+48*a]:[12+30*a,54+83*a,102+120*a];if(Math.abs(lat)>1.24)col=col.map(k=>k*.5+124);if(cloud>.77)col=col.map(k=>k*.56+100)}
 else if(ice){col=[105+130*a,145+104*a,188+61*a];if(a<.37)col=col.map(k=>k*.67)}
 else{col=base.map(k=>k*(.46+a*.88));if(a<.28)col=col.map(k=>k*.63)}
 let p=(j*w+i)*3;for(let k=0;k<3;k++)out[p+k]=col[k]}
 return {w,h,data:out};
}
const api={Surface,eligible,unproject,project,distance,texture,TYPES,COLORS};if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusSurface=api
})(typeof window==='object'?window:globalThis);
