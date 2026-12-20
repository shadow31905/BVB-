'use strict';
const assert=require('node:assert/strict'),F=require('../unblock-core.js'),{UnblockGame,UnblockProgress,MODES}=require('../unblock-game.js');
const all=F.PACKS.flatMap(p=>require('../unblock-levels-'+p+'.json'));
let checks=0,steps=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
eq(all.length,500);eq(new Set(all.map(p=>p.id)).size,500);eq(new Set(all.map(F.canonical)).size,500);eq(MODES.length,5);
const progress=new UnblockProgress(all),stats={};eq(progress.frontier,0);
for(const pack of F.PACKS){const levels=all.filter(p=>p.pack===pack);eq(levels.length,125);eq([...new Set(levels.map(p=>p.n))].sort(),[5,6,7,8]);eq(new Set(levels.map(p=>p.tier)).size,7);let prev=0,max=0;
 for(const p of levels){const g=new UnblockGame(p);ok(g.g.valid(g.pos));eq(g.finished,false);ok(p.optimal>=prev);prev=p.optimal;max=Math.max(max,p.optimal);
  const sol=F.solve(p,p.start,100000);ok(sol.solved&&!sol.limited);eq(sol.optimal,p.optimal);eq(p.solution.length,p.optimal);
  ok(progress.unlocked(p));const idx=all.indexOf(p);if(idx<499)eq(progress.unlocked(all[idx+1]),false);
  if(pack==='classic')eq(p.obstacles.length+p.locked.length+p.gates.length,0);
  if(pack==='obstacles')ok(p.obstacles.length>0&&p.locked.length+p.gates.length===0);
  if(pack==='locked')ok(p.locked.length>0&&p.obstacles.length+p.gates.length===0);
  if(pack==='gates'){ok(p.gates.length>0&&p.obstacles.length+p.locked.length===0);ok(g.gateOpen.every(x=>!x))}
  let gateUsed=false;for(const m of p.solution){ok(g.allowed(m.i).includes(m.to));ok(g.move(m.i,m.to));ok(g.g.valid(g.pos));if(g.gateOpen.some(Boolean))gateUsed=true;steps++}
  eq(g.finished,true);eq(g.moves,p.optimal);eq(g.stars,3);if(pack==='gates')ok(gateUsed);
  const saved=new UnblockGame(p,JSON.parse(JSON.stringify(g.snapshot())));eq(saved.snapshot(),g.snapshot());ok(saved.undo());eq(saved.finished,false);ok(saved.redo());eq(saved.finished,true);
  ok(progress.complete(g,'classic'));eq(progress.frontier,idx+1);if(idx<499)ok(progress.unlocked(all[idx+1]));if(idx<498)eq(progress.unlocked(all[idx+2]),false);
 }
 stats[pack]={count:levels.length,maxMoves:max}
}
eq(progress.frontier,500);const restored=new UnblockProgress(all,JSON.parse(JSON.stringify(progress.snapshot())));eq(restored.frontier,500);eq(restored.snapshot(),progress.snapshot());
const p=all[0],g=new UnblockGame(p),m=p.solution[0];eq(g.move(-1,0),false);eq(g.move(0,99),false);ok(g.move(m.i,m.to));ok(g.undo());eq(g.pos,p.start);ok(g.redo());eq(g.moves,1);const h=new UnblockGame(p);eq(h.hint('next').moves.length,1);ok(h.hint('three').moves.length<=3);eq(h.hint('full').moves.length,p.optimal);h.hintsEnabled=false;eq(h.hint('next'),null);
let partial=new UnblockProgress(all);ok(partial.unlocked(p));eq(partial.unlocked(all[125]),false);partial.save('classic:'+p.id,g);const rr=new UnblockProgress(all,JSON.parse(JSON.stringify(partial.snapshot())));eq(new UnblockGame(p,rr.sessions['classic:'+p.id].state).snapshot(),g.snapshot());eq(new UnblockProgress(all,{records:{[all[1].id]:{stars:3,time:1,moves:3,plays:1}}}).frontier,0);
for(const mode of MODES){let x=new UnblockGame(p);for(const q of p.solution)ok(x.move(q.i,q.to));ok(partial.complete(x,mode));eq(partial.frontier,1)}
// Explicit swept collision check: a blocker prevents a jump over occupied cells.
const collision={n:5,pack:'classic',exit:2,blocks:[{axis:'h',line:2,len:2},{axis:'v',line:2,len:2}],start:[0,1],obstacles:[],locked:[],gates:[],switches:[],optimal:2};let cg=new UnblockGame(collision);eq(cg.move(0,3),false);ok(cg.move(1,3));ok(cg.move(0,3));eq(cg.finished,true);
console.log('PASS:',checks,'assertions;',steps,'optimal gameplay moves;',JSON.stringify(stats),'all 500 BFS shortest paths, uniqueness of layouts, terrain, collision, saves and cross-pack linear progression.');
