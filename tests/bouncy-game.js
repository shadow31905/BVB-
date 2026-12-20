'use strict';
const assert=require('node:assert/strict'),B=require('../bouncy-core.js');
let checks=0,ticks=0,stars=0,maxAttempt=0;const types=new Set(),worlds=Array(10).fill(0),tiers=new Set(),ids=new Set();
const ok=x=>{assert.ok(x);checks++},eq=(a,b)=>{assert.deepEqual(a,b);checks++};
eq(B.TYPES.length,25);eq(B.WORLDS.length,10);eq(B.TIERS.length,7);eq(B.MODES.length,5);
for(let id=1;id<=500;id++){
 let l=B.generateLevel(id);ok(B.validLevel(l));eq(l.id,id);eq(l.world,Math.floor((id-1)/50)+1);worlds[l.world-1]++;tiers.add(l.tier);
 let fingerprint=JSON.stringify(l.platforms);ok(!ids.has(fingerprint));ids.add(fingerprint);
 let g=B.replay(l);eq(g.status,'won');eq(g.score,l.platforms.length-1);eq(g.tick,l.parTicks);eq(g.deaths,0);eq(B.medals(g),3);
 for(let p of l.platforms)types.add(p.type);ticks+=g.tick;stars+=g.score;maxAttempt=Math.max(maxAttempt,l.attempt);
 if(id%50===0)console.log('PASS world',l.world,'50 levels, cumulative physics steps',ticks);
}
eq(worlds,Array(10).fill(50));eq(types.size,25);eq(tiers.size,7);
for(let i=0;i<40;i++){let l=B.generateEndless(i,12345);eq(B.replay(l).status,'won')}
let l=B.generateLevel(1),p=new B.Progress();ok(p.unlocked(1));eq(p.unlocked(2),false);let g=B.replay(l);ok(p.complete(g));ok(p.unlocked(2));eq(p.unlocked(3),false);eq(p.records[1].medal,3);
let time=new B.BouncyGame(l,'time');for(let [start,count,c] of l.witness){eq(time.tick,start);for(let i=0;i<count&&!time.terminal;i++)time.step(c)}eq(time.status,'won');ok(time.path.length>0);
let p2=new B.Progress();ok(p2.complete(time));ok(p2.ghosts[1].length>0);eq(new B.Progress(p2.snapshot()).snapshot(),p2.snapshot());
let live=new B.BouncyGame(l);for(let i=0;i<50;i++)live.step(B.controller(live));let restored=new B.BouncyGame(l,'campaign',live.snapshot());eq(restored.snapshot(),live.snapshot());for(let i=0;i<100;i++){let c=B.controller(live);live.step(c);restored.step(c)}eq(live.snapshot(),restored.snapshot());
let editor=new B.LevelEditor(l),before=editor.export();ok(editor.update(1,{w:140}));ok(editor.undo());eq(editor.export(),before);ok(editor.redo());eq(editor.level.platforms[1].w,140);eq(B.LevelEditor.import(editor.export()).export(),editor.export());ok(editor.add(B.platform(0,0,360,600,120,0,{star:false})));ok(editor.remove(editor.level.platforms.at(-1).id));eq(editor.remove(0),false);eq(editor.update(1,{w:1}),false);
let train=new B.BouncyGame(l,'training');for(let i=0;i<2000&&train.score<3;i++)train.step(B.controller(train));ok(train.checkpoint!==null);let mark=train.score;train.y=train.maxY-300;train.step(0);eq(train.status,'ready');eq(train.score,mark);
console.log('PASS',checks,'assertions;',ticks,'campaign steps;',stars,'required stars; 500 levels, 10 worlds, 25 platform types, 40 endless routes; max generation retries',maxAttempt);
