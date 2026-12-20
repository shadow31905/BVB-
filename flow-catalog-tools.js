'use strict';
(function(root){
function canonical(p,F){
 const g=F.graph(p),n=p.n;
 const variants=[];
 for(let flip=0;flip<2;flip++)for(let rot=0;rot<4;rot++){
  function xy(c){let x=c%n,y=Math.floor(c/n);if(flip)x=n-1-x;for(let i=0;i<rot;i++)[x,y]=[n-1-y,x];return y*n+x}
  const node=v=>{const a=g.nodes[v];let ch=a.ch;if(rot%2&&ch!=='n')ch=ch==='h'?'v':'h';return xy(a.cell)+ch};
  const sortPairs=a=>a.map(x=>x.slice().sort()).sort((a,b)=>a.join(':').localeCompare(b.join(':')));
  variants.push(JSON.stringify([p.n,p.pack,p.blocked.map(xy).sort((a,b)=>a-b),p.bridges.map(xy).sort((a,b)=>a-b),sortPairs(p.portals.map(q=>q.map(xy))),sortPairs(p.pairs.map(q=>q.map(node)))]))
 }
 return variants.sort()[0]
}
function buildPack(pack,F,progress=()=>{}){
 if(!F.PACKS.includes(pack))throw Error('pack');
 const levels=[],keys=new Set(),base=F.PACKS.indexOf(pack)*10000019;
 for(let tier=1;tier<=7;tier++){
  let batch=[],count=tier===7?17:18;
  for(let i=0;i<count;i++){
   let n=tier===7?(i<8?11:12):tier+4,p=null,k='',attempt=0;
   while(attempt++<80){let seed=(Math.imul(base+tier*18397+i*431+attempt*9137,2654435761)>>>0);p=F.generate(n,pack,seed,100);if(!p)continue;k=canonical(p,F);if(keys.has(k)||p.pairs.length>Math.ceil(F.graph(p).nodes.length*.34))continue;break}
   if(!p||keys.has(k)||attempt>80)throw Error('could not certify '+pack+' '+tier+' '+i);
   const exact=F.solve(p,2,20000,p.solution);if(exact.count!==1||exact.limited||!F.validate(p,p.solution))throw Error('invalid solution');
   keys.add(k);batch.push({...p,tier,metrics:{...p.metrics,visits:exact.visits}})
  }
  batch.sort((a,b)=>(a.n-b.n)||((a.metrics.turns+a.metrics.longest*2+Math.log2(a.metrics.visits+1)*5)-(b.metrics.turns+b.metrics.longest*2+Math.log2(b.metrics.visits+1)*5)));
  for(const p of batch){p.id=pack+'-'+String(levels.length+1).padStart(3,'0');levels.push(p)}
  progress({pack,tier,count:levels.length})
 }
 return levels
}
const api={canonical,buildPack};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusFlowCatalogTools=api;
})(typeof window!=='undefined'?window:globalThis);
