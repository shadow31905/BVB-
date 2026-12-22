'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {gifts,totals}=require('../christmas-gifts.cjs'),{createPuzzleEngine,taskSummary,step,initial}=require('../christmas-puzzles.cjs'),{createPlayerStore}=require('../christmas-player-store.cjs'),{createEntryGate}=require('../christmas-entry-gate.cjs');
const A=(type,p={})=>({type,...p}),press=a=>a.map(index=>A('press',{index})),turn=a=>a.flatMap((n,index)=>Array.from({length:n},()=>A('rotate',{index})));
const actions={1:turn([1,3,2]),2:[A('light'),A('inspect-shadow')],3:turn([2,0,1]),4:Array.from({length:12},(_,index)=>Array.from({length:3},()=>A('wipe',{index}))).flat(),5:turn([1,3,0,2,1]),6:[...[1,8,13,14,19].map((fragment,index)=>A('place',{fragment,index})),A('inspect-cache')],7:[A('inspect-span')],8:press([0,4,2,6,1,7,3,5]),9:[A('inspect-drift',{index:2})],10:press([2,0,1]),11:[...turn([1,3,0,2,1]),...[[0,2],[0,3],[1,3],[1,4],[2,4]].map(([from,to])=>A('link',{from,to}))],12:[A('inspect-edge')],13:[0,1,2].map(index=>A('activate-symbol',{index})),14:[A('inspect-ornament')],15:turn([2,1,0]),16:press([1,2,0]),17:[A('inspect-zone',{index:0}),A('inspect-zone',{index:1}),...press([2,0,1,3])],18:[A('inspect-half',{index:0}),A('inspect-half',{index:1}),A('join')],19:[A('discover-symbol'),A('complete-task',{proof:'fixture-19'})],20:[A('complete-challenge',{proof:'fixture-20'}),...turn([2,1,0])]};
const ctx=id=>({zone:gifts[id-1].zone,roundActive:false});
test('P06.9 core: all 20 puzzles and exact atomic rewards; fixture assets/Arcade events',()=>{let state={version:1,coins:42,gems:13,balls:['fire'],extras:{skins:['Lazur'],evolved:['fire']}},commits=0;const store=createPlayerStore({read:()=>state,commit:n=>{commits++;state=structuredClone(n);return true},resolveBall:n=>'fixture-ball:'+n,resolveSkin:n=>'fixture-skin:'+n});let e=createPuzzleEngine({storage:store,arcadeProof:(id,p)=>p==='fixture-'+id});assert.equal(e.act(6,actions[6][0],ctx(6)).reason,'fragments');assert.equal(e.act(12,actions[12][0],{zone:'arena-1',roundActive:true}).reason,'location');for(const id of [1,2,3,4,5,7,8,10,12,13,14,15,16,17,18,19,20,6,9,11]){assert.equal(e.claim(id,ctx(id)).reason,'hidden');for(const a of actions[id]){assert.equal(e.act(id,a,ctx(id)).ok,true);e=createPuzzleEngine({storage:store,arcadeProof:(i,p)=>p==='fixture-'+i})}assert.equal(e.reveal(id,ctx(id)).ok,true);assert.equal(e.claim(id,ctx(id)).reason,'claimed');const n=commits;assert.equal(e.claim(id,ctx(id)).reward,null);assert.equal(e.replay(id).grantsReward,false);assert.equal(commits,n)}assert.deepEqual(e.earned(),totals());assert.equal(state.coins,7842);assert.equal(state.gems,1363);assert.equal(store.stars(),1575);assert.equal(state.balls.length,10);assert.equal(state.extras.skins.length,9);assert.deepEqual(state.extras.evolved,['fire']);});
test('entry gate: animation, readiness, cancellation and actual site',()=>{let active={},last=null,spawned=[];const gate=createEntryGate({getTransit:()=>({active,last}),getSpawned:()=>spawned,getVisibleZone:()=> 'orbit'});assert.equal(gate(1,ctx(1)),false);active=null;last={kind:'entry',status:'ready',ready:true,percent:100,completed:4,visual:12};assert.equal(gate(1,ctx(1)),false);spawned=['o1'];assert.equal(gate(1,ctx(1)),true);last.status='cancelled';assert.equal(gate(1,ctx(1)),false)});

test('P07.1 objective summary: all twenty actual puzzle state machines, partial progress and dependency text',()=>{
 for(const g of gifts){
  let p=initial(g.id),summary=taskSummary(g.id,p,[]);
  assert(summary.total>=1);assert.equal(summary.completed,0);assert.equal(summary.complete,false);assert(summary.tasks.every(t=>typeof t.text==='string'&&t.text.length>12));
  for(const a of actions[g.id]){
   const r=step(g.id,p,a,{arcadeProof:(id,proof)=>proof==='fixture-'+id});assert.equal(r.ok,true);
   p=r.progress;summary=taskSummary(g.id,p,g.requires);assert(summary.completed>=0&&summary.completed<=summary.total);
  }
  assert.equal(summary.complete,true,g.name);assert.equal(summary.completed,summary.total);
  if(g.requires.length){const without=taskSummary(g.id,p,[]);assert.equal(without.complete,false);assert.equal(without.total-without.completed,g.requires.length)}
  const malformed=taskSummary(g.id,{bad:true},g.requires);assert.equal(malformed.complete,false);assert.equal(malformed.completed,g.requires.length);
 }
 let p=initial(2);p=step(2,p,A('light')).progress;
 assert.deepEqual([taskSummary(2,p).completed,taskSummary(2,p).total],[1,2]);
 assert.deepEqual([taskSummary(6,initial(6),[1,8]).completed,taskSummary(6,initial(6),[1,8]).total],[2,7]);
 assert.throws(()=>taskSummary(21,{}),RangeError);
});

test('Returned parcel state: no delivery before return, persistent distinct packages, hidden finds, malformed storage',()=>{
 const M=require('../christmas-return-gifts.cjs');let raw=null,writes=0;
 const storage={getItem:()=>raw,setItem:(k,v)=>{writes++;raw=v}};
 let s=M.createStore({storage});
 assert.deepEqual(s.inspect(),{version:1,seen:[],returned:[]});
 s.discover(7);s.discover(19);s.discover(1);s.discover(99);
 assert.deepEqual(s.inspect().seen,[7,19]);assert.equal(s.has(7),false);
 s.finish(['o1'],{progress:{'8':{}},revealed:[],claimed:[]});
 assert.deepEqual(s.inspect().returned,[1,7,8,19]);assert.equal(s.has(2),false);
 const n=writes;s.finish(['o1'],{progress:{'8':{}}});assert.equal(writes,n);
 s=M.createStore({storage});assert.equal(s.has(1),true);
 s.finish(['o1','e1','o1','bad'],{claimed:[20]});assert.deepEqual(s.inspect().returned,[1,2,7,8,19,20]);
 raw='bad-json';assert.deepEqual(s.inspect().returned,[]);
 assert.deepEqual(M.clean({version:1,seen:[1,7,7,-1],returned:[21,2,2]}),{version:1,seen:[7],returned:[2]});
 const denied=M.createStore({storage:{getItem:()=>null,setItem:()=>{throw Error('quota')}}});assert.throws(()=>denied.finish(['o1'],{}),/quota/);
});
test('Returned claim: no remote puzzle mutation; only genuinely delivered and revealed prizes are claimable once',()=>{
 let state={version:1,coins:0,gems:0,balls:['fire'],extras:{skins:[]}},home=false,returned=false;
 const store=createPlayerStore({read:()=>state,commit:n=>{state=structuredClone(n);return true},resolveBall:n=>'ball:'+n,resolveSkin:n=>'skin:'+n});
 const engine=createPuzzleEngine({storage:store,access:()=>!home,returnAccess:id=>home&&returned&&id===1});
 const h={zone:'main-orbit',roundActive:false};
 assert.equal(engine.claimReturned(1,h).ok,false);
 home=true;returned=true;
 assert.equal(engine.act(1,A('rotate',{index:0}),h).ok,false);
 assert.equal(engine.claimReturned(1,h).reason,'hidden');
 home=false;for(const a of actions[1])assert.equal(engine.act(1,a,ctx(1)).ok,true);
 assert.equal(engine.reveal(1,ctx(1)).ok,true);
 home=true;returned=false;assert.equal(engine.claimReturned(1,h).ok,false);
 returned=true;assert.equal(engine.claimReturned(1,{...h,roundActive:true}).ok,false);
 assert.equal(engine.claimReturned(1,h).reason,'claimed');
 assert.equal(engine.claimReturned(1,h).reason,'already-claimed');
 assert.equal(store.stars(),150);assert.equal(state.balls.length,2);
});

test('Round puzzle route requires durable discovery authorization and never grants rewards during a round',()=>{
 let state={version:1,coins:0,gems:0,balls:['fire'],extras:{skins:[]}},found=false,home=false;
 const store=createPlayerStore({read:()=>state,commit:n=>{state=structuredClone(n);return true},resolveBall:n=>'ball:'+n,resolveSkin:n=>'skin:'+n});
 const engine=createPuzzleEngine({storage:store,access:()=>false,roundAccess:id=>found&&id>=12&&id<=18,returnAccess:id=>home&&found&&id>=12&&id<=18});
 const live={zone:null,roundActive:true},h={zone:'main-orbit',roundActive:false};
 assert.equal(engine.actRound(12,A('inspect-edge'),live).reason,'location');found=true;
 assert.equal(engine.actRound(1,A('rotate',{index:0}),live).reason,'location');
 for(const id of [12,13,14,15,16,17,18]){
  assert.equal(engine.revealRound(id,live).ok,false);
  for(const a of actions[id])assert.equal(engine.actRound(id,a,live).ok,true);
  assert.equal(engine.revealRound(id,live).ok,true);assert.equal(engine.claim(id,live).ok,false);assert.equal(engine.claimReturned(id,h).ok,false);
 }
 assert.equal(store.stars(),0);assert.equal(engine.snapshot().claimed.length,0);
 home=true;for(const id of [12,13,14,15,16,17,18]){assert.equal(engine.claimReturned(id,h).reason,'claimed');assert.equal(engine.claimReturned(id,h).reason,'already-claimed')}
 assert.equal(store.stars(),400);assert.equal(state.coins,1000);assert.equal(state.gems,200);
});
