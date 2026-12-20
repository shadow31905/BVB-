'use strict';
(function(root){
const PACKS=['classic','obstacles','locked','gates'];
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const masks=cells=>{let a=0,b=0;for(const c of cells){if(c<32)a|=1<<c;else b|=1<<(c-32)}return [a,b]};
const overlap=(a,b,c,d)=>!!((a&c)|(b&d));
function compile(p){
 const n=p.n,blocks=p.blocks;if(!Number.isInteger(n)||n<5||n>8||!Array.isArray(blocks)||blocks.length<2||blocks.length>16)throw Error('board shape');
 const cells=(b,pos)=>Array.from({length:b.len},(_,i)=>b.axis==='h'?b.line*n+pos+i:(pos+i)*n+b.line);
 const B=blocks.map((b,i)=>{if(!['h','v'].includes(b.axis)||!Number.isInteger(b.line)||b.line<0||b.line>=n||!Number.isInteger(b.len)||b.len<1||b.len>4||b.len>=n)throw Error('block shape');return {...b,i,m:Array.from({length:n-b.len+1},(_,x)=>masks(cells(b,x)))}});
 if(B[0].axis!=='h'||B[0].len!==2||B[0].line!==p.exit)throw Error('target');
 const lists=[p.obstacles||[],p.locked||[],p.gates||[],p.switches||[]];if(lists.flat().some(c=>!Number.isInteger(c)||c<0||c>=n*n)||new Set(lists.flat()).size!==lists.flat().length)throw Error('terrain');
 const O=masks(lists[0]),L=masks(lists[1]),G=masks(lists[2]),S=masks(lists[3]),powers=B.map((_,i)=>8**i);
 if(lists[2].length!==lists[3].length||lists[2].length>2)throw Error('gate count');
 const gm=lists[2].map(c=>masks([c])),sm=lists[3].map(c=>masks([c]));
 const encode=pos=>pos.reduce((s,v,i)=>s+v*powers[i],0);
 function decode(k){let pos=[];for(let i=0;i<B.length;i++){pos.push(k%8);k=Math.floor(k/8)}return pos}
 function occupancy(pos,except=-1){let a=0,b=0;for(let i=0;i<B.length;i++)if(i!==except){const m=B[i].m[pos[i]];if(!m)return null;if(overlap(a,b,m[0],m[1]))return null;a|=m[0];b|=m[1]}return [a,b]}
 function gatesOK(a,b){for(let i=0;i<gm.length;i++)if(overlap(a,b,...gm[i])&&!overlap(a,b,...sm[i]))return false;return true}
 function valid(pos){if(!Array.isArray(pos)||pos.length!==B.length)return false;const occ=occupancy(pos);if(!occ||overlap(...occ,...O)||!gatesOK(...occ))return false;for(let i=1;i<B.length;i++)if(overlap(...B[i].m[pos[i]],...L))return false;return true}
 function moves(pos){const occ=occupancy(pos);if(!occ)return [];let out=[];for(let i=0;i<B.length;i++){const m=B[i].m[pos[i]],a=occ[0]^m[0],b=occ[1]^m[1];const wa=a|O[0]|(i?L[0]:0),wb=b|O[1]|(i?L[1]:0);for(const d of [-1,1])for(let q=pos[i]+d;q>=0&&q<B[i].m.length;q+=d){let v=B[i].m[q];if(overlap(wa,wb,...v)||!gatesOK(a|v[0],b|v[1]))break;out.push({i,to:q,delta:q-pos[i]})}}return out}
 const won=pos=>pos[0]===n-2;
 function apply(pos,i,to){if(!Number.isInteger(i)||!Number.isInteger(to)||!moves(pos).some(m=>m.i===i&&m.to===to))return null;let next=pos.slice();next[i]=to;return next}
 return {n,B,O,L,G,S,gm,sm,cells,encode,decode,occupancy,gatesOK,valid,moves,won,apply,powers}
}
function solve(p,pos=p.start,budget=180000){
 const g=compile(p);if(!g.valid(pos))return {solved:false,limited:false,visits:0};let key=g.encode(pos);const parent=new Map([[key,null]]),q=[key];let goal=null,visits=0;
 for(let h=0;h<q.length;h++){if(++visits>budget)return {solved:false,limited:true,visits};const k=q[h],a=g.decode(k);if(g.won(a)){goal=k;break}for(const m of g.moves(a)){const nk=k+m.delta*g.powers[m.i];if(parent.has(nk))continue;parent.set(nk,[k,m.i,m.to]);q.push(nk)}}
 if(goal===null)return {solved:false,limited:false,visits};
 let solution=[];for(let k=goal;k!==key;){let [prev,i,to]=parent.get(k);solution.push({i,to});k=prev}solution.reverse();return {solved:true,limited:false,visits,optimal:solution.length,solution}
}
function candidate(n,pack,r){
 const exit=1+Math.floor(r()*(n-2)),p={n,pack,exit,blocks:[{axis:'h',line:exit,len:2}],start:[n-2],obstacles:[],locked:[],gates:[],switches:[]};
 const target=[exit*n+n-2,exit*n+n-1],occupied=new Set(target);
 const all=shuffle(Array.from({length:n*n},(_,i)=>i),r);
 function pick(predicate){return all.find(c=>!occupied.has(c)&&predicate(c))}
 if(pack==='obstacles'){for(let i=0;i<(n>=7?2:1);i++){let c=pick(c=>Math.floor(c/n)!==exit);if(c===undefined)return null;p.obstacles.push(c);occupied.add(c)}}
 if(pack==='locked'){let c=pick(c=>Math.floor(c/n)===exit);if(c===undefined)return null;p.locked.push(c);occupied.add(c)}
 if(pack==='gates'){let c=pick(c=>Math.floor(c/n)===exit&&c%n<n-2);if(c===undefined)return null;p.gates.push(c);occupied.add(c);let sw=pick(c=>Math.floor(c/n)!==exit);if(sw===undefined)return null;p.switches.push(sw)}
 const targetCount=Math.min(13,Math.round(n*n*(.26+r()*.07)));
 for(let k=0;k<200&&p.blocks.length<targetCount;k++){
   let axis=r()<.5?'h':'v',len=r()<.25&&n>=6?3:2;if(n>=7&&r()<.08)len=4;if(pack==='gates'&&r()<.10)len=1;
   let line=Math.floor(r()*n),pos=Math.floor(r()*(n-len+1));if(axis==='h'&&line===exit)continue;
   let cells=Array.from({length:len},(_,i)=>axis==='h'?line*n+pos+i:(pos+i)*n+line);
   if(cells.some(c=>occupied.has(c)))continue;cells.forEach(c=>occupied.add(c));p.blocks.push({axis,line,len});p.start.push(pos)
 }
 if(p.blocks.length<Math.max(4,n-1))return null;
 const g=compile(p);if(!g.valid(p.start))return null;
 // Walk backwards from a solved position, avoiding immediate reversals.
 let pos=p.start.slice(),previous=-1,best=null,bestDist=-1;const steps=30+Math.floor(r()*90);
 for(let i=0;i<steps;i++){
   let ms=g.moves(pos).filter(m=>g.encode(pos)+m.delta*g.powers[m.i]!==previous);if(!ms.length)break;
   const opts=ms.filter(m=>m.i===0&&m.to<n-2);let m=(opts.length&&r()<.32?opts:ms);m=m[Math.floor(r()*m.length)];previous=g.encode(pos);pos[m.i]=m.to;
   if(!g.won(pos)){let dist=n-2-pos[0];if(dist>=bestDist||r()<.22){best=pos.slice();bestDist=dist}}
 }
 if(!best)return null;p.start=best;return p
}
function canonical(p){
 const n=p.n;function key(flip){const cell=c=>flip?(n-1-Math.floor(c/n))*n+c%n:c;const sort=a=>a.slice().sort((x,y)=>x-y);let b=p.blocks.map((x,i)=>[i===0?0:1,x.axis,x.len,flip&&x.axis==='h'?n-1-x.line:x.line,flip&&x.axis==='v'?n-x.len-p.start[i]:p.start[i]]);return JSON.stringify([n,p.pack,flip?n-1-p.exit:p.exit,sort(p.obstacles),sort(p.locked),p.gates.map((x,i)=>[cell(x),cell(p.switches[i])]).sort(),b.slice(0,1).concat(b.slice(1).sort()).map(x=>x.join(':'))].map((x,i)=>i===3||i===4?sort(x.map(cell)):x))}
 return [key(false),key(true)].sort()[0]
}
const api={PACKS,rng,shuffle,compile,solve,candidate,canonical};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusUnblockCore=api;
})(typeof window!=='undefined'?window:globalThis);
