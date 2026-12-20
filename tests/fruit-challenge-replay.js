'use strict';
const assert=require('node:assert/strict'),F=require('../fruit-core.js');
function solve(id){
 const g=new F.FruitGame(F.config('challenge',id));g.begin();let ptr=1,previous=null;
 const clear=(a,b)=>!g.fruits.some(t=>t.kind==='trap'&&F.segmentHit([a[0]-t.x,a[1]-t.y],[b[0]-t.x,b[1]-t.y],38,38)!==null);
 for(let i=0;i<Math.ceil(g.c.duration/F.DT)+5&&!g.terminal;i++){
  g.step();if(i%8!==0||g.terminal)continue;
  const list=g.fruits.filter(a=>a.kind==='fruit'&&a.y>55&&a.y<F.HEIGHT-45&&a.x>45&&a.x<F.WIDTH-45).sort((a,b)=>a.vy>0&&b.vy<=0?-1:b.vy>0&&a.vy<=0?1:a.id-b.id);
  for(let a of list){
   if(g.terminal||!g.fruits.includes(a))continue;
   let pos=[a.x,a.y],from=previous,ok=false;
   if(from&&Math.hypot(pos[0]-from[0],pos[1]-from[1])>5){let v=[pos[0]-from[0],pos[1]-from[1]],l=Math.hypot(...v),to=[pos[0]+v[0]/l*20,pos[1]+v[1]/l*20];if(clear(from,to)){let hits=g.move(ptr,...to);previous=to;ok=hits.includes(a.id)}}
   if(ok||g.terminal)continue;
   if(g.pointers[ptr])g.pointerUp(ptr);previous=null;
   for(let d of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){let dx=Math.cos(d)*70,dy=Math.sin(d)*70,A=[pos[0]-dx,pos[1]-dy],B=[pos[0]+dx,pos[1]+dy];if(!clear(A,B))continue;g.pointerDown(ptr,...A);g.move(ptr,...B);previous=B;break}
  }
 }
 return {id,status:g.status,kind:g.c.kind,target:g.c.target,score:g.score,combo:g.bestCombo,sliced:g.sliced,strokes:g.strokes,missed:g.missed,ticks:g.tick}
}
const results=Array.from({length:100},(_,i)=>solve(i+1));
console.log(JSON.stringify(results));
assert.equal(results.filter(x=>x.status==='won').length,100,JSON.stringify(results.filter(x=>x.status!=='won')));
console.log('PASS: 100 challenge replays via actual slice, spawn and scoring mechanics; '+results.reduce((a,x)=>a+x.sliced,0)+' fruits cut.');
