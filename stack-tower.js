'use strict';
(function(root){
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
class StackTower{
 constructor(){this.reset()}
 reset(){this.initial=2.8;this.h=.43;this.score=0;this.streak=0;this.bestStreak=0;this.ended=false;this.blocks=[{x:0,z:0,w:2.8,d:2.8,y:0,tone:0}];this.fragments=[];this.spawn()}
 spawn(){const b=this.blocks.at(-1),axis=this.score%2?'z':'x',range=4.3;this.moving={...b,y:b.y+this.h,tone:this.score+1,axis,offset:-range,dir:1,range,speed:2.3+Math.min(3.9,this.score*.075)};this.moving[axis]=b[axis]-range}
 step(dt){if(!Number.isFinite(dt)||dt<0)return;dt=Math.min(.05,dt);for(const f of this.fragments){f.v-=9.5*dt;f.y+=f.v*dt;f[f.axis]+=f.side*.75*dt;f.age+=dt}this.fragments=this.fragments.filter(f=>f.age<1.6);if(this.ended)return;const m=this.moving,b=this.blocks.at(-1);m.offset+=m.dir*m.speed*dt;if(m.offset>m.range){m.offset=2*m.range-m.offset;m.dir=-1}else if(m.offset<-m.range){m.offset=-2*m.range-m.offset;m.dir=1}m[m.axis]=b[m.axis]+m.offset}
 drop(){if(this.ended)return null;const m=this.moving,b=this.blocks.at(-1),axis=m.axis,dim=axis==='x'?'w':'d',size=b[dim],delta=m[axis]-b[axis],ad=Math.abs(delta),perfect=ad<=Math.min(.095,size*.18);
 if(ad>=size&&!perfect){this.fragments.push({...m,side:Math.sign(delta)||1,v:0,age:0});this.ended=true;return {kind:'miss',score:this.score,streak:this.streak}}
 let next={x:m.x,z:m.z,w:m.w,d:m.d,y:m.y,tone:m.tone};
 if(perfect){next[axis]=b[axis];this.streak++;this.bestStreak=Math.max(this.streak,this.bestStreak);if(this.streak>=3){next.w=Math.min(this.initial,next.w+.12);next.d=Math.min(this.initial,next.d+.12)}}else{this.streak=0;const side=Math.sign(delta);next[dim]=size-ad;next[axis]=b[axis]+delta/2;const piece={...m,[dim]:ad,[axis]:m[axis]+side*(size-ad)/2,side,v:0,age:0};this.fragments.push(piece)}
 this.blocks.push(next);this.score++;this.spawn();return {kind:perfect?'perfect':'place',score:this.score,streak:this.streak}
 }
 snapshot(){return {score:this.score,streak:this.streak,bestStreak:this.bestStreak,ended:this.ended,top:{...this.blocks.at(-1)},moving:{...this.moving},fragments:this.fragments.length}}
}
root.StackTower=StackTower;
})(typeof module!=='undefined'&&module.exports?module.exports:window);
