'use strict';
const F=require('./unblock-core.js');
function buildPack(pack){
 const r=F.rng(0x61b54+F.PACKS.indexOf(pack)*931157),seen=new Set(),pool=[];
 for(const n of [5,6,7,8]){
  let count=0;for(let attempt=0;attempt<3500&&count<34;attempt++){
   const p=F.candidate(n,pack,r);if(!p)continue;
   const k=F.canonical(p);if(seen.has(k))continue;
   const s=F.solve(p,p.start,n>=7?22000:35000);
   if(!s.solved||s.limited||s.optimal<2)continue;
   seen.add(k);pool.push({...p,optimal:s.optimal,solution:s.solution,visits:s.visits});count++;
  }
  if(count!==34)throw Error(pack+' '+n+' collected '+count)
 }
 // Additional hard candidates, with genuine minimum solution distance.
 let hard=0;
 for(let a=0;a<4000&&hard<18;a++){
   const n=a%2?5:6,p=F.candidate(n,pack,r);if(!p)continue;
   const k=F.canonical(p);if(seen.has(k))continue;
   const s=F.solve(p,p.start,35000);
   if(!s.solved||s.limited||s.optimal<7)continue;
   seen.add(k);pool.push({...p,optimal:s.optimal,solution:s.solution,visits:s.visits});hard++
 }
 const score=p=>p.optimal*100+Math.log2(p.visits+1)*3+p.n;
 pool.sort((a,b)=>score(a)-score(b));
 // Retain difficult puzzles while evenly sampling the remaining range.
 const selected=[];for(let i=0;i<125;i++){let j=Math.round(i*(pool.length-1)/124);selected.push(pool[j])}
 return selected.map((p,i)=>({...p,id:pack+'-'+String(i+1).padStart(3,'0'),tier:Math.min(7,Math.floor(i/18)+1)}))
}
module.exports={buildPack};
if(require.main===module){const fs=require('node:fs');for(const pack of F.PACKS){const p=buildPack(pack);fs.writeFileSync('unblock-levels-'+pack+'.json',JSON.stringify(p)+'\n');console.log(pack,p.length)}}
