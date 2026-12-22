(function(root){
'use strict';
const W=720,H=540,DURATION=60,KEY='nexus.christmas.arcade.rain.v1';
const modes=Object.freeze({easy:{rate:.85,speed:115,lives:5,width:112},normal:{rate:.65,speed:155,lives:4,width:96},hard:{rate:.48,speed:195,lives:3,width:84}});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const num=x=>Number.isSafeInteger(x)&&x>=0?Math.min(x,1e9):0;
const goals=Object.freeze([{id:'score500',title:'500 punktów w jednej rundzie',xp:50,test:r=>r.best>=500},{id:'combo10',title:'Seria 10 prezentów',xp:60,test:r=>r.combo>=10},{id:'gold25',title:'25 złotych prezentów łącznie',xp:80,test:r=>r.gold>=25},{id:'clean',title:'Ukończ 60 sekund bez pułapki',xp:70,test:r=>r.clean>0},{id:'master',title:'Ukończ trudną rundę z wynikiem 1200',xp:100,test:r=>r.master>0}]);
function clean(raw){
 const o=raw&&typeof raw==='object'?raw:{};let r={best:num(o.best),combo:num(o.combo),gold:num(o.gold),games:num(o.games),clean:num(o.clean),master:num(o.master),bestBy:{},earned:[]};
 for(const k of Object.keys(modes))r.bestBy[k]=num(o.bestBy?.[k]);
 r.earned=goals.filter(g=>Array.isArray(o.earned)&&o.earned.includes(g.id)&&g.test(r)).map(g=>g.id);return r;
}
function record(raw,result){
 const r=clean(raw);if(!result||!Object.hasOwn(modes,result.mode)||result.ended!==true)return {save:r,newGoals:[]};
 r.games=num(r.games+1);r.best=Math.max(r.best,num(result.score));r.bestBy[result.mode]=Math.max(r.bestBy[result.mode],num(result.score));r.combo=Math.max(r.combo,num(result.maxCombo));r.gold=num(r.gold+num(result.gold));
 if(result.finished===true&&result.traps===0)r.clean=num(r.clean+1);
 if(result.finished===true&&result.mode==='hard'&&result.score>=1200)r.master=num(r.master+1);
 const fresh=goals.filter(g=>!r.earned.includes(g.id)&&g.test(r));r.earned.push(...fresh.map(g=>g.id));return {save:r,newGoals:fresh.map(g=>({id:'rain:'+g.id,xp:g.xp}))};
}
function store(storage){
 let raw;try{raw=JSON.parse(storage.getItem(KEY)||'null')}catch{}let s=clean(raw),last=null;
 return {read:()=>clean(s),commit(game){if(!game?.ended||last===game)return {save:clean(s),newGoals:[]};let v=record(s,game.result());storage.setItem(KEY,JSON.stringify(v.save));s=v.save;last=game;return v},rewardEvents:()=>goals.filter(g=>s.earned.includes(g.id)).map(g=>({id:'rain:'+g.id,xp:g.xp}))};
}
class Rain{
 constructor(mode='normal',seed=1){if(!Object.hasOwn(modes,mode))throw RangeError('Nieznany poziom');this.mode=mode;this.cfg=modes[mode];this.seed=seed>>>0;this.x=W/2;this.target=this.x;this.t=0;this.acc=0;this.spawnIn=.25;this.lastSafeX=W/2;this.lastTrapX=null;this.items=[];this.events=[];this.score=0;this.combo=0;this.maxCombo=0;this.gold=0;this.traps=0;this.misses=0;this.caught=0;this.lives=this.cfg.lives;this.ended=false;this.finished=false}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 aim(x){if(Number.isFinite(x))this.target=clamp(x,this.cfg.width/2,W-this.cfg.width/2)}
 spawn(){
 const z=this.rand(),kind=z<.12?'trap':z<.26?'gold':z<.38?'star':'gift',size=26+this.rand()*10;
 const gap=this.cfg.rate*(1-this.t*.005),lo=this.cfg.width/2,hi=W-lo,travel=(H-62+28)/(this.cfg.speed);
 // Arrival times follow spawn order. Reachable safe targets retain a movement
 // margin at the fastest difficulty, while traps occupy a separate corridor.
 let x;
 if(kind==='trap'){x=this.lastSafeX<W/2?hi:lo;this.lastTrapX=x}
 else{
  const reach=640*gap*.62;
  x=clamp(this.lastSafeX+(this.rand()*2-1)*reach,lo,hi);
  if(this.lastTrapX!==null&&Math.abs(x-this.lastTrapX)<this.cfg.width+36)x=clamp(this.lastTrapX<W/2?this.lastTrapX+this.cfg.width+36:this.lastTrapX-this.cfg.width-36,lo,hi);
  this.lastSafeX=x;this.lastTrapX=null;
 }
 this.items.push({x,y:-28,size,v:(H-62+28-size/2)/travel,kind,tone:Math.floor(this.rand()*5),spin:this.rand()*6.28})
 }
 advance(dt){if(!Number.isFinite(dt)||dt<=0||this.ended)return;this.acc+=Math.min(.25,dt);while(this.acc>=1/120&&!this.ended){this.step(1/120);this.acc-=1/120}}
 step(dt){this.t=Math.min(DURATION,this.t+dt);this.x+=clamp(this.target-this.x,-640*dt,640*dt);this.spawnIn-=dt;if(this.spawnIn<=0){this.spawn();this.spawnIn+=this.cfg.rate*(1-this.t*.005)}
 const next=[],arrivals=[],line=H-62;
 for(const it of this.items){const old=it.y+it.size/2;it.y+=it.v*dt;it.spin+=dt;const bottom=it.y+it.size/2;
  if(bottom>=line){arrivals.push({it,f:old>=line?0:clamp((line-old)/(bottom-old),0,1)});continue}
  next.push(it);
 }
 // Resolve crossings in chronological order, including simultaneous arrivals.
 // A missed collectible immediately breaks the streak at the catch plane.
 arrivals.sort((a,b)=>a.f-b.f);
 for(const {it} of arrivals){if(this.lives<=0)break;
  const hit=Math.abs(it.x-this.x)<=(this.cfg.width+it.size)/2;
  if(it.kind==='trap'&&!hit)continue;
  if(!hit||it.kind==='trap'){const previousCombo=this.combo;this.combo=0;this.lives--;if(hit)this.traps++;else this.misses++;this.events.push({kind:hit?'trap':'miss',x:it.x,y:line,previousCombo,lives:this.lives});continue}
  this.combo++;this.maxCombo=Math.max(this.combo,this.maxCombo);this.caught++;if(it.kind==='gold')this.gold++;
  const value=(it.kind==='gold'?40:it.kind==='star'?25:15)*Math.min(5,1+Math.floor(this.combo/5));this.score+=value;this.events.push({kind:it.kind,x:it.x,y:line,value});
 }
 this.items=next;if(this.t>=DURATION-1e-8||this.lives<=0){this.finished=this.t>=DURATION-1e-8&&this.lives>0;this.ended=true;this.lives=Math.max(0,this.lives)}
 }
 result(){return {mode:this.mode,score:this.score,combo:this.combo,maxCombo:this.maxCombo,gold:this.gold,traps:this.traps,misses:this.misses,ended:this.ended,finished:this.finished,caught:this.caught,lives:this.lives,seconds:this.t}}
 drain(){return this.events.splice(0)}
}
const api={Rain,W,H,DURATION,KEY,modes,goals,clean,record,store};
if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusGiftRain20=api;
})(typeof globalThis==='object'?globalThis:this);