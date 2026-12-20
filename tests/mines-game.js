'use strict';
const assert=require('node:assert/strict'),F=require('../mines-core.js');
let checks=0,boards=0,opened=0,logical=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
eq(F.LEVELS.length,100);eq(F.MODES,['classic','relax']);eq(new Set(F.LEVELS.map(x=>x.tier)).size,5);
const p=new F.MineProgress();
for(const c of F.LEVELS){
 ok(F.configOK(c));ok(p.unlocked(c.id));if(c.id<100)eq(p.unlocked(c.id+1),false);
 for(let seed=1;seed<=12;seed++){
  const g=new F.MineGame(c,seed*9137+c.id),start=(seed*17+c.id*5)%g.n;
  eq(g.field,null);g.reveal(start);ok(g.field[start]>=0);eq(g.field.filter(x=>x===-1).length,c.mines);boards++;
  for(let i=0;i<g.n;i++){const x=i%c.w,y=Math.floor(i/c.w),ns=[];for(let j=0;j<g.n;j++)if(j!==i&&Math.abs(j%c.w-x)<=1&&Math.abs(Math.floor(j/c.w)-y)<=1)ns.push(j);eq(g.adj[i].slice().sort((a,b)=>a-b),ns);if(g.field[i]>=0)eq(g.field[i],ns.filter(j=>g.field[j]===-1).length)}
  for(let t=0;t<25&&g.status==='playing';t++){
   const h=g.deduction();if(!h||h.kind==='contradiction')break;
   for(const i of h.cells){if(h.kind.endsWith('safe')){ok(g.field[i]>=0);g.reveal(i)}else{ok(g.field[i]===-1);if(g.cells[i]!==2)g.mark(i)}logical++}
  }
  // All remaining safe cells are opened by the test oracle; this is a mechanic test, not a no-guess proof.
  for(let i=0;i<g.n&&!g.terminal;i++)if(g.field[i]>=0&&g.cells[i]!==1)g.reveal(i);
  eq(g.status,'won');eq(g.revealed,g.n-c.mines);opened+=g.revealed;
  const r=new F.MineGame(c,g.seed,JSON.parse(JSON.stringify(g.snapshot())));eq(r.snapshot(),g.snapshot());
  if(seed===1){ok(Array.isArray(p.complete('classic:level:'+c.id,g,'classic',c.id)));eq(p.frontier,c.id)}
 }
}
eq(p.frontier,100);eq(p.stats.wins,100);eq(p.stats.games,100);ok(p.achievements.includes('campaign'));eq(new F.MineProgress(JSON.parse(JSON.stringify(p.snapshot()))).snapshot(),p.snapshot());
const c=F.LEVELS[0],g=new F.MineGame(c,99);ok(g.mark(0));eq(g.cells[0],2);eq(g.reveal(0),[]);eq(g.field,null);ok(g.mark(0));eq(g.cells[0],3);ok(g.mark(0));eq(g.cells[0],0);g.mark(1,false);g.mark(1,false);eq(g.cells[1],0);g.reveal(0);let mine=g.field.indexOf(-1);g.mark(mine);eq(g.reveal(mine),[]);g.mark(mine,false);g.reveal(mine);eq(g.status,'lost');eq(g.hit,mine);
const progress=new F.MineProgress();progress.complete('classic:level:1',g,'classic',1);eq(progress.frontier,0);eq(progress.stats.losses,1);
const resume=new F.MineGame(c,100);resume.reveal(0);let covered=resume.cells.findIndex(v=>v===0);resume.mark(covered);resume.tick(.5);progress.save('classic:level:1',resume,'classic',1);const pr=new F.MineProgress(JSON.parse(JSON.stringify(progress.snapshot())));eq(pr.sessions['classic:level:1'].state,resume.snapshot());
let sparse=new F.MineProgress({records:{2:{time:2,clicks:2,plays:1}}});eq(sparse.frontier,0);eq(sparse.unlocked(2),false);
// Find a real number with hidden neighbors, check correct chord, then deliberately wrong flag.
let valid=0,wrong=0,auto=0;
for(let seed=1;seed<500&&(valid<30||wrong<30||auto<30);seed++){
 const a=new F.MineGame(c,seed);a.reveal(seed%a.n);if(a.terminal)continue;const i=a.cells.findIndex((v,i)=>v===1&&a.field[i]>0&&a.adj[i].some(j=>a.field[j]>0&&a.cells[j]!==1)&&a.adj[i].some(j=>a.field[j]===-1));if(i<0)continue;
 const mines=a.adj[i].filter(j=>a.field[j]===-1),safe=a.adj[i].filter(j=>a.field[j]>=0&&a.cells[j]!==1);let bad=new F.MineGame(c,seed,a.snapshot());
 for(const j of mines)a.mark(j);const out=a.chord(i);ok(out.length>0);ok(a.status!=='lost');valid++;
 if(safe.length){bad.mark(safe[0]);for(const j of mines.slice(1))bad.mark(j);bad.chord(i);eq(bad.status,'lost');wrong++}
 const z=new F.MineGame(c,seed);z.reveal(seed%z.n);let n=z.autoMark();if(n){ok(z.cells.every((v,i)=>v!==2||z.field[i]===-1));auto++}
}
ok(valid>=30);ok(wrong>=30);ok(auto>=30);
console.log('PASS',checks,'assertions;',boards,'random boards;',opened,'safe cells opened;',logical,'logical deductions; correct and wrong chord, flags, auto-mark, save and 100 levels of strict progression');
