/* Native arena wall fixtures. Geometry is derived from the actual arena polygon. */
(function(root){
'use strict';
const configurations=[
 {ids:[12,13],theme:0,colors:['#385665','#97b5c3','#203947'],anchors:[[.17,.78],[.82,.22]],labels:['Łączenie osłony lodowej','Płytka z nacięciami']},
 {ids:[14,15],theme:1,colors:['#63564e','#b09a76','#3a353c'],anchors:[[.18,.24],[.82,.78]],labels:['Kamień z ornamentem','Gzyms z trzema żłobieniami']},
 {ids:[16,17],theme:2,colors:['#454764','#9a9fc9','#252a49'],anchors:[[.17,.23],[.83,.77]],labels:['Łącznik pierścienia','Złącze obwodu']},
 {ids:[18],theme:3,colors:['#575d60','#b1aa91','#30383d'],anchors:[[.82,.23]],labels:['Łączenie płyt mechanizmu']}
];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function layout(index,poly){
 const cfg=configurations[index];
 if(!cfg||!Array.isArray(poly)||poly.length<3||poly.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v))))throw TypeError('Invalid arena polygon');
 const edges=[];let total=0;
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.01)continue;edges.push({a,dx,dy,l,start:total});total+=l}
 if(total<200)throw RangeError('Arena perimeter too short');
 const count=Math.max(16,Math.floor(total/67)),pitch=total/count,slots=[];
 for(let i=0;i<count;i++){
  const d=(i+.5)*pitch,e=edges.find(e=>d<e.start+e.l)||edges.at(-1),u=(d-e.start)/e.l;
  const x=e.a[0]+u*e.dx,y=e.a[1]+u*e.dy;
  if(x<24||x>936||y<17||y>483)continue;
  slots.push({index:i,x,y,angle:Math.atan2(e.dy,e.dx),id:null});
 }
 if(slots.length<cfg.ids.length+4)throw RangeError('Insufficient visible wall fixtures');
 const targets={};
 for(let j=0;j<cfg.ids.length;j++){
  const id=cfg.ids[j],anchor={x:cfg.anchors[j][0]*960,y:cfg.anchors[j][1]*500};
  const slot=slots.filter(s=>s.id===null&&Object.values(targets).every(t=>dist(s,t)>64)).sort((a,b)=>dist(a,anchor)-dist(b,anchor))[0];
  if(!slot)throw Error('Overlapping arena fixtures');
  slot.id=id;targets[id]={x:slot.x,y:slot.y,w:52,h:38,label:cfg.labels[j],slot:slot.index};
 }
 return {index,slots,targets};
}
function line(c,x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function paint(c,geometry,t=0,reduced=false){
 const cfg=configurations[geometry.index],[base,light,dark]=cfg.colors;
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const slot of geometry.slots){
  c.save();c.translate(slot.x,slot.y);c.rotate(slot.angle);
  c.fillStyle=dark;c.fillRect(-15,-6,30,12);c.fillStyle=base;c.fillRect(-14,-5,28,10);
  line(c,-14,-5,14,-5,light,1);line(c,-14,5,14,5,dark,1.3);
  for(const x of [-11,11]){c.beginPath();c.arc(x,0,1.35,0,Math.PI*2);c.fillStyle=dark;c.fill();line(c,x-.5,-.4,x+.5,.4,light,.55)}
  c.save();c.globalAlpha=.60+(reduced?.08:.09*Math.sin(t*1.1+slot.index*.7));
  if(cfg.theme===0){
   for(let j=-1;j<=1;j++){let x=j*5;line(c,x-1.6,-2,x+1.6,2,light,.9);line(c,x-1.6,2,x+1.6,-2,light,.9)}
   if(slot.id===12){c.globalAlpha=.66+(reduced?.06:.12*Math.sin(t*2.6));line(c,-4,-1,4,-1,light,1.25)}
   if(slot.id===13)line(c,-4,2,4,2,light,1.05);
  }else if(cfg.theme===1){
   for(let j=-1;j<=1;j++){const x=j*5;line(c,x-2,-1,x,2,light,1);line(c,x,2,x+2,-1,light,1)}
   if(slot.id===14)line(c,-2,0,2,0,light,.9);if(slot.id===15)line(c,-6,-2,6,-2,light,.9);
  }else if(cfg.theme===2){
   line(c,-7,0,-2,0,light,1);line(c,-2,0,0,-2,light,1);line(c,0,-2,3,1,light,1);line(c,3,1,7,1,light,1);
   if(slot.id===16)line(c,0,-2,0,2,light,.9);if(slot.id===17){line(c,-5,2,-1,2,light,.8);line(c,3,-2,7,-2,light,.8)}
  }else{
   for(let j=-1;j<=1;j++){let x=j*5;line(c,x-2,2,x+2,-2,light,1.1)}
   if(slot.id!==null){line(c,-2,-2,0,0,light,.8);line(c,0,0,2,2,light,.8)}
  }
  c.restore();c.restore();
 }
 c.restore();
}
const api=Object.freeze({layout,paint,configurations});
if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusChristmasArenaHiding74=api;
})(typeof globalThis==='object'?globalThis:this);
