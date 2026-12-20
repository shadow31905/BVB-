'use strict';
const assert=require('node:assert/strict'),R=require('../solar-reactions.js'),F=require('../solar-field.js');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
function all(){let l=new R.Lab();while(l.count<R.ELEMENTS.length){let n=l.count;for(let r of R.RECIPES)if(l.has(r.a)&&l.has(r.b))l.combine(r.a,r.b);ok(l.count>n)}return l}
function drop(f,a,t){let b=f.add(t,200,200);ok(b);ok(f.begin(b.id));ok(f.move(b.id,a.x,a.y));return f.end(b.id)}
function run(seq,l=new R.Lab()){let f=new F.Field(l),a=f.add(seq[0],800,450),events=[];ok(a);for(let t of seq.slice(1))events.push(drop(f,a,t));return {f,a,events,l}}
for(let r of R.RECIPES){let {f,a,events}=run([r.a,r.b],all());eq(events[0].status,'success');eq(a.type,r.out);eq(f.objects.length,1);eq(a.trace[0].inputs,[r.a,r.b])}
for(let r of R.MULTI){let {f,a,events,l}=run(r.inputs);eq(events.slice(0,-1).map(e=>e.status),Array(r.inputs.length-2).fill('pending'));eq(events.at(-1).status,'success');eq(a.type,r.out);eq(f.objects.length,1);eq(l.multiHistory,[r.id]);eq(new R.Lab(l.snapshot()).snapshot(),l.snapshot());eq(a.trace[0].inputs,[...r.inputs])}
const permutations=a=>a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
let patterns=new Map(R.MULTI.map(r=>[r.inputs.slice().sort().join(','),r.inputs])),orders=0,exact=0,other=0;
for(let seq of patterns.values())for(let p of permutations(seq)){let ref=R.MULTI.find(r=>r.id===p.join('+')),q=R.sequenceStatus(p);if(ref){eq(q.status,'success');eq(q.recipe.out,ref.out);exact++}else{eq(q.status,'none');other++}let a=run(p),b=run(p);eq(a.f.snapshot(),b.f.snapshot());ok(a.f.objects.length>=1);ok(a.f.objects.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)));orders++}
eq(exact,R.MULTI.length);
let a=run(['dust','water','stone','gravity']),b=run(['gravity','water','dust','stone']);eq(a.a.type,'rockplanet');eq(b.a.type,'oceanworld');
let c=run(['dust','water','metal']);eq(c.events[0].status,'pending');eq(c.events[1].status,'none');eq(c.f.objects.length,3);ok(c.f.objects.every(x=>x.parent===null));eq(c.l.count,16);
let d=run(['dust','water','stone']);eq(d.a.pending.length,2);let l2=new R.Lab(d.l.snapshot()),f2=new F.Field(l2,d.f.snapshot());eq(f2.get(d.a.id).pending.length,2);eq(drop(f2,f2.get(d.a.id),'gravity').out,'rockplanet');eq(f2.objects.length,1);
let e=run(['dust','water']);ok(e.f.cancel(e.a.id));eq(e.f.objects.length,2);eq(e.a.pending.length,0);ok(e.f.objects.every(x=>x.parent===null));
let f=new F.Field(new R.Lab()),stone=f.add('stone',600,450),dust=f.add('dust',300,450,520,0);
for(let i=0;i<150&&f.objects.length>1;i++)f.step();eq(f.objects.length,1);eq(stone.type,'regolith');ok(f.tick>0);
let rev=new F.Field(new R.Lab()),dustBase=rev.add('dust',600,450),stoneAdd=rev.add('stone',300,450,520,0);
for(let i=0;i<150&&rev.objects.length>1;i++)rev.step();eq(rev.objects.length,1);eq(dustBase.type,'dustyrock');
let wall=new F.Field(new R.Lab()),x=wall.add('metal',F.W-24,450,500,0);for(let i=0;i<20;i++)wall.step();ok(x.x<=F.W-x.r);ok(x.vx<0);
let paused=wall.snapshot();wall.paused=true;eq(wall.step(),false);eq(wall.tick,paused.tick);ok(wall.step(true));eq(wall.tick,paused.tick+1);
let cap=new F.Field(new R.Lab());for(let i=0;i<F.MAX;i++)ok(cap.add('dust',100+i%8*180,100+Math.floor(i/8)*95));eq(cap.add('dust',300,300),null);for(let i=0;i<120;i++)cap.step();eq(cap.objects.length,F.MAX);ok(cap.objects.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)));
eq(F.hitTime(0,0,100,0,1000,0,10,1),.09);
console.log('PASS',checks,'assertions;',R.RECIPES.length,'binary contact rules;',R.MULTI.length,'ordered multi-contact rules;',orders,'permutations from identical ingredient sets;',exact,'authored multi outcomes;',other,'nonmatching permutations; deterministic replay, incomplete cluster restore, cancellation, moving contact, reverse, wall, pause and 64 objects.');
