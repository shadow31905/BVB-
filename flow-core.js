'use strict';
(function(root){
const PACKS=['classic','obstacles','bridges','portals'];
const COLORS=['#65e5ff','#ff668c','#f6c95d','#83ec9b','#ac96ff','#ff9860','#48d7b6','#f390df','#8aafff','#dce87c','#ef8b8b','#b8e3f5','#d8a8ff','#e1b58b','#78d8ef','#b3dc89','#ffa8cc','#9a9ee9','#ffcf98','#86e5d9','#c9a1d9','#c6d9fc','#e5e9f1','#c4b96c'];
const color=i=>i<COLORS.length?COLORS[i]:'hsl('+Math.round((i*137.508)%360)+' 80% 66%)';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
function graph(spec){
 const n=spec.n;if(!Number.isInteger(n)||n<4||n>12)throw Error('board size');
 const blocked=new Set(spec.blocked||[]),bridges=new Set(spec.bridges||[]),ports=spec.portals||[];
 const nodes=[],cells=Array.from({length:n*n},()=>[]),edges=[],adj=[],forced=[],portalMate=new Map(),lookup=new Map();
 function add(c,ch){let id=nodes.length;nodes.push({cell:c,ch,x:c%n,y:Math.floor(c/n)});cells[c].push(id);adj.push([]);return id}
 for(let c=0;c<n*n;c++)if(!blocked.has(c)){if(bridges.has(c)){add(c,'h');add(c,'v')}else add(c,'n')}
 function edge(a,b,f=false,portal=false){if(a===undefined||b===undefined||a===b||lookup.has(edgeKey(a,b)))throw Error('invalid edge');let i=edges.length;edges.push({a,b,portal});adj[a].push(i);adj[b].push(i);lookup.set(edgeKey(a,b),i);if(f)forced.push(i);if(portal){portalMate.set(a,b);portalMate.set(b,a)}}
 function node(c,ch){return cells[c]?.find(i=>nodes[i].ch==='n'||nodes[i].ch===ch)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=y*n+x;if(blocked.has(c))continue;for(const [dx,dy,ch] of [[1,0,'h'],[0,1,'v']]){if(x+dx>=n||y+dy>=n)continue;const d=c+dy*n+dx;if(blocked.has(d))continue;let a=node(c,ch),b=node(d,ch);edge(a,b,bridges.has(c)||bridges.has(d))}}
 for(const [a,b] of ports){if(cells[a]?.length!==1||cells[b]?.length!==1||portalMate.has(cells[a][0])||portalMate.has(cells[b][0]))throw Error('portal placement');edge(cells[a][0],cells[b][0],true,true)}
 const bridgePairs=[...bridges].map(c=>cells[c]);for(const p of bridgePairs)if(p.length!==2||p.some(i=>adj[i].length!==2))throw Error('bridge channel blocked');
 return {n,nodes,cells,edges,adj,forced,portalMate,bridgePairs,lookup,blocked,bridges,ports};
}
function unionSet(n){const p=Int16Array.from({length:n},(_,i)=>i),sz=new Int16Array(n).fill(1);const find=x=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x]}return x};const join=(a,b)=>{a=find(a);b=find(b);if(a===b)return false;if(sz[a]<sz[b])[a,b]=[b,a];p[b]=a;sz[a]+=sz[b];return true};return {find,join,sz}}
function validate(spec,paths){
 let g;try{g=graph(spec)}catch{return false}if(!Array.isArray(paths)||paths.length!==spec.pairs.length)return false;
 const seen=new Set(),usedEdges=new Set(),owner=new Map();
 for(let c=0;c<paths.length;c++){let p=paths[c],ends=spec.pairs[c];if(!Array.isArray(p)||p.length<2||!((p[0]===ends[0]&&p.at(-1)===ends[1])||(p[0]===ends[1]&&p.at(-1)===ends[0])))return false;
 for(let j=0;j<p.length;j++){let v=p[j];if(!Number.isInteger(v)||!g.nodes[v]||seen.has(v))return false;seen.add(v);owner.set(v,c);if(j){const e=g.lookup.get(edgeKey(p[j-1],v));if(e===undefined)return false;usedEdges.add(e)}}}
 return seen.size===g.nodes.length&&g.forced.every(e=>usedEdges.has(e))&&g.bridgePairs.every(([a,b])=>owner.get(a)!==owner.get(b));
}
function solve(spec,limit=2,budget=15000,preferred=null){
 const g=graph(spec),N=g.nodes.length,M=g.edges.length,target=new Uint8Array(N).fill(2),label=new Int16Array(N).fill(-1);
 for(let c=0;c<spec.pairs.length;c++)for(const v of spec.pairs[c]){if(!g.nodes[v]||label[v]!==-1||g.nodes[v].ch!=='n'||g.portalMate.has(v))return {count:0,visits:0,limited:false};target[v]=1;label[v]=c}
 const pref=new Set();if(preferred)for(const p of preferred)for(let i=1;i<p.length;i++)pref.add(g.lookup.get(edgeKey(p[i-1],p[i])));
 let visits=0,count=0,limited=false,first=null,second=null;
 function dfs(st){
  if(count>=limit||limited)return;if(++visits>budget){limited=true;return}
  let on,unknown,ds,lab,ends;
  for(;;){
   let changed=false;on=new Uint8Array(N);unknown=new Uint8Array(N);
   ds=unionSet(N);
   for(let i=0;i<M;i++){const {a,b}=g.edges[i];if(st[i]===1){on[a]++;on[b]++;if(!ds.join(a,b))return}else if(st[i]===-1){unknown[a]++;unknown[b]++}}
   lab=new Int16Array(N).fill(-1);ends=new Uint8Array(N);
   for(let v=0;v<N;v++){if(on[v]>target[v]||on[v]+unknown[v]<target[v])return;if(label[v]>=0){const r=ds.find(v);if(lab[r]>=0&&lab[r]!==label[v])return;lab[r]=label[v];ends[r]++;if(ends[r]>2)return}}
   for(const [a,b] of g.bridgePairs)if(ds.find(a)===ds.find(b))return;
   const forbidden=new Set(g.bridgePairs.map(([a,b])=>edgeKey(ds.find(a),ds.find(b))));
   for(let i=0;i<M;i++)if(st[i]===-1){let {a,b}=g.edges[i],ra=ds.find(a),rb=ds.find(b);if(ra===rb||ends[ra]===2||ends[rb]===2||(lab[ra]>=0&&lab[rb]>=0&&lab[ra]!==lab[rb])||forbidden.has(edgeKey(ra,rb))||on[a]===target[a]||on[b]===target[b]){st[i]=0;changed=true}else if(on[a]+unknown[a]===target[a]||on[b]+unknown[b]===target[b]){st[i]=1;changed=true}}
   if(!changed)break;
  }
  // Connectivity pruning: each pair must still have a route through available edges.
  for(const [start,finish] of spec.pairs){if(ds.find(start)===ds.find(finish))continue;let seen=new Uint8Array(N),queue=[start];seen[start]=1;for(let j=0;j<queue.length&&!seen[finish];j++){let v=queue[j];for(const e of g.adj[v])if(st[e]!==0){let a=g.edges[e].a===v?g.edges[e].b:g.edges[e].a,r=ds.find(a);if(!seen[a]&&(lab[r]===-1||lab[r]===label[start])){seen[a]=1;queue.push(a)}}}if(!seen[finish])return}
  let pick=-1,best=Infinity;for(let v=0;v<N;v++){let k=unknown[v],need=target[v]-on[v];if(!k||need===0)continue;let score=k*10+(need===1?0:3)-(lab[ds.find(v)]>=0?2:0);if(score<best){best=score;pick=g.adj[v].find(e=>st[e]===-1)??-1}}
  if(pick===-1){if(on.some((v,i)=>v!==target[i]))return;let ps=spec.pairs.map(([start,finish])=>{let p=[start],prev=-1,v=start;while(v!==finish&&p.length<=N){let ei=g.adj[v].find(e=>st[e]===1&&(g.edges[e].a===v?g.edges[e].b:g.edges[e].a)!==prev);if(ei===undefined)break;let next=g.edges[ei].a===v?g.edges[ei].b:g.edges[ei].a;prev=v;v=next;p.push(v)}return p});if(validate(spec,ps)){count++;if(!first)first=ps;else second=ps}return}
  const choice=pref.has(pick)?1:0;for(const v of [choice,1-choice]){const next=st.slice();next[pick]=v;dfs(next);if(count>=limit||limited)return}
 }
 const st=new Int8Array(M).fill(-1);for(const e of g.forced)st[e]=1;dfs(st);
 return {count,visits,limited,first,second};
}
function candidate(n,pack,r){
 const spec={n,pack,blocked:[],bridges:[],portals:[],pairs:[]};
 const mid=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)mid.push(y*n+x);
 if(pack==='obstacles'){let wanted=Math.max(2,Math.floor(n*n*.10));for(const c of shuffle(mid.slice(),r)){if(spec.blocked.length>=wanted)break;if(spec.blocked.some(b=>Math.abs(b%n-c%n)+Math.abs(Math.floor(b/n)-Math.floor(c/n))<=1))continue;spec.blocked.push(c)}}
 if(pack==='bridges'){let wanted=n>=9?2:1;for(const c of shuffle(mid.slice(),r)){if(spec.bridges.length>=wanted)break;if(spec.bridges.some(b=>Math.abs(b%n-c%n)+Math.abs(Math.floor(b/n)-Math.floor(c/n))<3))continue;spec.bridges.push(c)}}
 if(pack==='portals'){let pool=shuffle(mid.slice(),r),a=pool[0],b=pool.find(c=>Math.abs(c%n-a%n)+Math.abs(Math.floor(c/n)-Math.floor(a/n))>=Math.max(3,Math.floor(n/2)));if(b===undefined)return null;spec.portals.push([a,b]);if(n>=10){let c=pool.find(x=>x!==a&&x!==b),d=pool.find(x=>x!==a&&x!==b&&x!==c&&Math.abs(x%n-c%n)+Math.abs(Math.floor(x/n)-Math.floor(c/n))>=4);if(d!==undefined)spec.portals.push([c,d])}}
 let g;try{g=graph(spec)}catch{return null}
 const N=g.nodes.length,ds=unionSet(N),links=Array.from({length:N},()=>[]),special=v=>g.nodes[v].ch!=='n'||g.portalMate.has(v);
 function merge(e,max=Infinity){let {a,b}=g.edges[e],ra=ds.find(a),rb=ds.find(b);if(ra===rb||links[a].length>=2||links[b].length>=2||ds.sz[ra]+ds.sz[rb]>max)return false;for(const [x,y] of g.bridgePairs){const rx=ds.find(x),ry=ds.find(y);if((rx===ra&&ry===rb)||(rx===rb&&ry===ra))return false}ds.join(a,b);links[a].push(b);links[b].push(a);return true}
 for(const e of g.forced)if(!merge(e))return null;
 const choices=shuffle(g.edges.map((_,i)=>i).filter(i=>!g.forced.includes(i)),r), max= Math.max(5,Math.round(n*1.35));
 for(const i of choices){let {a,b}=g.edges[i];if(!links[a].length||!links[b].length)merge(i,max)}
 for(const i of choices){let {a,b}=g.edges[i];if(ds.sz[ds.find(a)]<4||ds.sz[ds.find(b)]<4||r()<.32)merge(i,max)}
 for(const i of choices){let {a,b}=g.edges[i];if(!links[a].length||!links[b].length||(special(a)&&links[a].length<2)||(special(b)&&links[b].length<2))merge(i,max+5)}
 if(links.some((p,i)=>!p.length||(special(i)&&p.length!==2)))return null;
 let seen=new Set(),paths=[];for(let i=0;i<N;i++)if(links[i].length===1&&!seen.has(i)){let p=[],prev=-1,v=i;while(v!==undefined&&!seen.has(v)){seen.add(v);p.push(v);let next=links[v].find(x=>x!==prev);prev=v;v=next}paths.push(p)}
 if(seen.size!==N||paths.length<3||paths.length>Math.ceil(N/2))return null;
 shuffle(paths,r);spec.pairs=paths.map(p=>[p[0],p.at(-1)]);if(!validate(spec,paths))return null;return {spec,paths,g};
}
function baseGenerate(n,pack,seed,attempts=150){
 const r=rng(seed);
 for(let a=0;a<attempts;a++){
  let c=candidate(n,pack,r);if(!c)continue;let {spec,paths,g}=c;
  for(let split=0;split<Math.ceil(n*n/2);split++){
   spec.pairs=paths.map(p=>[p[0],p.at(-1)]);
   const res=solve(spec,2,2500,paths);
   if(res.count===1&&!res.limited){const longest=Math.max(...paths.map(p=>p.length)),turns=paths.reduce((sum,p)=>sum+p.slice(1,-1).filter((v,j)=>{let a=g.nodes[p[j]],b=g.nodes[v],c=g.nodes[p[j+2]];return (a.x===b.x)!==(b.x===c.x)}).length,0);if(longest>=Math.max(4,Math.floor(n*.72))&&turns>=Math.max(2,Math.floor(n/2))&&paths.length<=Math.ceil(g.nodes.length*.31))return {...spec,solution:paths,metrics:{visits:res.visits,turns,longest,pairs:paths.length,attempts:a+1}};break}
   const alt=new Set();if(res.second)for(const p of res.second)for(let k=1;k<p.length;k++)alt.add(edgeKey(p[k-1],p[k]));const options=[];for(let i=0;i<paths.length;i++){let p=paths[i];for(let j=2;j<=p.length-2;j++){let x=p[j-1],y=p[j];if(g.nodes[x].ch==='n'&&g.nodes[y].ch==='n'&&!g.portalMate.has(x)&&!g.portalMate.has(y)&&!g.forced.includes(g.lookup.get(edgeKey(x,y))))options.push([i,j,p.length+(alt.size&&!alt.has(edgeKey(x,y))?1000:0)])}}
   if(!options.length)break;options.sort((a,b)=>b[2]-a[2]);let [i,j]=options[Math.floor(r()*Math.min(3,options.length))];let p=paths[i];paths.splice(i,1,p.slice(0,j),p.slice(j));
  }
 }
 return null;
}

function compose(n,pack,seed,attempts=90){
 const r=rng(seed),k=Math.floor(n/2),offsets=[[0,0],[k,0],[0,k],[k,k]];
 for(let a=0;a<attempts;a++){
  let parts=[],bad=false,featureSlot=Math.floor(r()*4);
  for(let i=0;i<4;i++){const kind=pack==='classic'?'classic':i===featureSlot||((i===((featureSlot+2)%4))&&n>=10)?pack:'classic';const p=baseGenerate(k,kind,Math.floor(r()*4294967296),30);if(!p){bad=true;break}parts.push(p)}
  if(bad)continue;
  const spec={n,pack,blocked:[],bridges:[],portals:[],pairs:[]};let mapped=[];
  for(let i=0;i<4;i++){const p=parts[i],g=graph(p),[ox,oy]=offsets[i],map=c=>(oy+Math.floor(c/k))*n+ox+c%k;spec.blocked.push(...p.blocked.map(map));spec.bridges.push(...p.bridges.map(map));spec.portals.push(...p.portals.map(([a,b])=>[map(a),map(b)]));for(const path of p.solution)mapped.push(path.map(v=>[map(g.nodes[v].cell),g.nodes[v].ch]))}
  if(n%2){const edge=[];for(let x=0;x<n;x++)edge.push([((n-1)*n+x),'n']);for(let y=n-2;y>=0;y--)edge.push([y*n+n-1,'n']);let j=0;while(j<edge.length){let rem=edge.length-j, len=rem<=5?rem:3+Math.floor(r()*3);if(rem-len===1)len++;mapped.push(edge.slice(j,j+len));j+=len}}
  let g;try{g=graph(spec)}catch{continue}
  let paths=mapped.map(p=>p.map(([c,ch])=>g.cells[c].find(v=>g.nodes[v].ch===ch)));
  shuffle(paths,r);spec.pairs=paths.map(p=>[p[0],p.at(-1)]);
  if(!validate(spec,paths))continue;
  const res=solve(spec,2,4000,paths);if(res.count!==1||res.limited)continue;
  const longest=Math.max(...paths.map(p=>p.length)),turns=paths.reduce((sum,p)=>sum+p.slice(1,-1).filter((v,j)=>{let a=g.nodes[p[j]],b=g.nodes[v],c=g.nodes[p[j+2]];return (a.x===b.x)!==(b.x===c.x)}).length,0);
  return {...spec,solution:paths,metrics:{visits:res.visits,turns,longest,pairs:paths.length,attempts:a+1}};
 }
 return null;
}

function refine(p,seed){
 const r=rng(seed^0x9E3779B9),g=graph(p);let paths=p.solution.map(x=>x.slice()),checks=0;
 // Join adjacent endpoints of separate routes only when the merged puzzle is still provably unique.
 const target=Math.max(3,Math.round(p.n*1.35));
 for(let pass=0;pass<4&&paths.length>target;pass++){
  let options=[],ends=new Map();
  paths.forEach((v,i)=>{ends.set(v[0],[i,0]);ends.set(v.at(-1),[i,1])});
  for(const e of g.edges){if(e.portal)continue;const a=ends.get(e.a),b=ends.get(e.b);if(a&&b&&a[0]!==b[0]&&paths[a[0]].length+paths[b[0]].length<=p.n*2.7)options.push([a,b])}
  shuffle(options,r);let merged=false;
  for(const [a,b] of options){if(checks++>=90)break;const x=paths[a[0]],y=paths[b[0]],u=a[1]?x.slice():x.slice().reverse(),v=b[1]?y.slice().reverse():y.slice(),next=paths.filter((_,i)=>i!==a[0]&&i!==b[0]);next.push(u.concat(v));const spec={...p,pairs:next.map(q=>[q[0],q.at(-1)])};if(!validate(spec,next))continue;
   const res=solve(spec,2,900,next);if(res.count===1&&!res.limited){paths=next;merged=true;break}}
  if(!merged)break;
  // Continue until the target is reached or no merge can be certified.
  pass=-1;
 }
 const spec={...p,pairs:paths.map(q=>[q[0],q.at(-1)])},res=solve(spec,2,8000,paths);if(res.count!==1||res.limited)return p;
 const longest=Math.max(...paths.map(q=>q.length)),turns=paths.reduce((sum,q)=>sum+q.slice(1,-1).filter((v,j)=>{let a=g.nodes[q[j]],b=g.nodes[v],c=g.nodes[q[j+2]];return (a.x===b.x)!==(b.x===c.x)}).length,0);
 return {...spec,solution:paths,metrics:{...p.metrics,visits:res.visits,turns,longest,pairs:paths.length,mergeChecks:checks}};
}
function generate(n,pack,seed,attempts=100){const p=n>=9?(compose(n,pack,seed,Math.min(attempts,60))||baseGenerate(n,pack,seed^0x8674,attempts)):baseGenerate(n,pack,seed,attempts);return p?refine(p,seed):null}
function puzzleKey(p){return JSON.stringify([p.n,p.pack,[...p.blocked].sort((a,b)=>a-b),[...p.bridges].sort((a,b)=>a-b),p.portals.map(x=>x.slice().sort((a,b)=>a-b)).sort(),p.pairs.map(x=>x.slice().sort((a,b)=>a-b)).sort()])}
const api={PACKS,COLORS,color,rng,shuffle,graph,edgeKey,validate,solve,generate,puzzleKey};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusFlowCore=api;
})(typeof window!=='undefined'?window:globalThis);
