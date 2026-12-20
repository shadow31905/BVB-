'use strict';
const assert=require('node:assert/strict'),R=require('../solar-reactions.js');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
eq(R.STARTERS.length,16);eq(R.ELEMENTS.length,87);eq(R.RECIPES.length,152);
eq(new Set(R.ELEMENTS.map(e=>e.id)).size,R.ELEMENTS.length);
eq(new Set(R.ELEMENTS.map(e=>e.name)).size,R.ELEMENTS.length);
eq(new Set(R.RECIPES.map(r=>r.id)).size,R.RECIPES.length);
let reach=R.reachability();eq(reach.known.length,R.ELEMENTS.length);eq(Math.max(...Object.values(reach.depth)),7);
let lab=new R.Lab(),rounds=0;
eq(lab.count,16);eq(lab.select(0,'archive'),false);eq(lab.combine('archive','light').status,'invalid');eq(lab.attempts,0);
while(lab.count<R.ELEMENTS.length){let before=lab.count;rounds++;for(let r of R.RECIPES)if(lab.has(r.a)&&lab.has(r.b)&&!lab.has(r.out)){let v=lab.combine(r.a,r.b);eq(v.status,'success');eq(v.out,r.out);eq(v.fresh,true)}ok(lab.count>before)}
eq(lab.count,87);
const expected=new Map(R.RECIPES.map(r=>[r.a+'+'+r.b,r.out]));let successes=0,none=0,asym=0,symmetric=0,oneWay=0;
for(const a of R.ELEMENTS)for(const b of R.ELEMENTS){
 const key=a.id+'+'+b.id,out=expected.get(key),before=lab.history.length,known=lab.count,v=lab.combine(a.id,b.id);
 if(out){successes++;eq(v.status,'success');eq(v.out,out);eq(R.resolve(a.id,b.id).out,out);eq(v.fresh,false);eq(lab.history.length,before+Number(v.newRecipe))}
 else{none++;eq(v.status,'none');eq(R.resolve(a.id,b.id),null);eq(lab.history.length,before)}
 eq(lab.count,known);
 if(a.id!==b.id&&out){let rev=expected.get(b.id+'+'+a.id);if(!rev)oneWay++;else if(rev!==out)asym++;else symmetric++}
}
eq(successes,152);eq(none,87*87-152);eq(asym/2,21);eq(lab.history.length,152);
eq(lab.select(0,'stone'),true);eq(lab.select(1,'dust'),true);eq(lab.combine().out,'regolith');lab.swap();eq(lab.combine().out,'dustyrock');
let snap=lab.snapshot(),restored=new R.Lab(JSON.parse(JSON.stringify(snap)));eq(restored.snapshot(),snap);eq(restored.count,87);eq(restored.history.length,152);
let dirty=new R.Lab({version:1,history:['chronoring+echo','unknown','stone+dust','stone+dust','dust+stone'],attempts:-5,slots:['archive','stone']});
eq(dirty.count,18);eq(dirty.history,['stone+dust','dust+stone']);eq(dirty.slots,[null,'stone']);eq(dirty.attempts,2);
let fresh=new R.Lab();let seq=['gas+gravity','gascore+heat','protostar+time','star+star','star+binary','cluster+gravity','galaxy+galaxy','galaxypair+time','cosmicweb+light'];
for(let key of seq){let [a,b]=key.split('+');eq(fresh.combine(a,b).status,'success')}ok(fresh.has('archive'));
eq(new R.Lab(fresh.snapshot()).count,fresh.count);
console.log('PASS',checks,'assertions;',R.STARTERS.length,'starters;',R.ELEMENTS.length,'elements;',successes,'ordered reactions;',none,'non-reactions;',asym/2,'different reverse pairs;',symmetric/2,'same-output reverse pairs;',oneWay,'one-way recipes; reachable depth 7; save validation and a 9-reaction chain.');
