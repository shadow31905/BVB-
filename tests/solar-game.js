'use strict';
const assert=require('node:assert/strict'),S=require('../solar-core.js');
let checks=0;const ok=x=>{assert.ok(x);checks++},eq=(x,y)=>{assert.deepEqual(x,y);checks++};
const near=(x,y,t)=>ok(Math.abs(x-y)<=t),rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(a),1),norm=a=>Math.hypot(...a);
eq(S.TYPES.length,8);eq(S.MODES.length,5);eq(S.SCENARIOS.length,20);eq(S.LESSONS.length,5);eq(new Set(S.SCENARIOS.map(s=>s.id)).size,20);
near(S.convert(1,'length','AU','km'),149597870.7,1e-5);near(S.convert(1,'mass','solar','earth'),S.MSUN/S.MEARTH,1e-8);eq(S.convert(1,'time','d','s'),86400);
for(const x of S.SCENARIOS){let s=new S.SolarSystem(x.create());ok(s.total>=2);ok(Number.isFinite(S.diagnostics(s.bodies).energy));for(let b of s.bodies){let d=s.bodyData(b.id);ok(Number.isFinite(d.temperature));ok(d.temperature>=2.725||b.type==='star');ok(Number.isFinite(d.speed))}
 let step=s.singleStep();ok(step.advanced>0);ok(s.t>0);ok(s.bodies.every(b=>b.p.every(Number.isFinite)&&b.v.every(Number.isFinite)));
 let save=s.export();eq(S.SolarSystem.import(save).snapshot(),s.snapshot());
}
let system=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='earth').create(),{precision:'high',collision:'none'}),d0=S.diagnostics(system.bodies),p0=system.bodies[1].p.slice(),T=S.orbitalElements(system.bodies[1],system.bodies[0]).period;
near(T/S.DAY,365.25,.1);near(S.temperature(system.bodies[1],system.bodies),255,5);
let a=system.advance(T,20000),d1=S.diagnostics(system.bodies);eq(a.remaining,0);ok(rel(d0.energy,d1.energy)<1e-6);ok(rel(norm(d0.angular),norm(d1.angular))<1e-11);ok(norm(system.bodies[1].p.map((x,i)=>x-p0[i]))/S.AU<.001);
console.log('PASS Earth orbit:',T/S.DAY,'days, energy drift',rel(d0.energy,d1.energy),'steps',a.steps);
let binary=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='binary').create(),{precision:'high',collision:'none'}),b0=S.diagnostics(binary.bodies),br=binary.advance(30*S.DAY,20000),b1=S.diagnostics(binary.bodies);eq(br.remaining,0);ok(rel(b0.energy,b1.energy)<1e-5);ok(norm(b1.com.p)<10000);
let merge=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='collision').create(),{precision:'high'}),m0=S.diagnostics(merge.bodies),mass=m0.com.mass;eq(merge.advance(20000,10000).remaining,0);eq(merge.total,1);eq(merge.bodies[0].mass,mass);eq(S.diagnostics(merge.bodies).momentum,m0.momentum);ok(merge.events.some(e=>e.kind==='merge'));
let elastic=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='elastic').create(),{precision:'high',collision:'elastic'}),e0=S.diagnostics(elastic.bodies);eq(elastic.advance(2000,10000).remaining,0);eq(elastic.total,2);ok(elastic.events.some(e=>e.kind==='impact'));ok(rel(e0.energy,S.diagnostics(elastic.bodies).energy)<1e-4);
let edit=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='earth').create());let original=edit.snapshot();let b=edit.addOrbit('mars',1,1.8*S.AU,.4,.03,.2);ok(b!==null);eq(edit.total,3);ok(edit.edit(b.id,{mass:1e24}));eq(edit.get(b.id).mass,1e24);ok(edit.undo());eq(edit.get(b.id).mass,b.mass);ok(edit.undo());eq(edit.total,2);eq(edit.snapshot().bodies,original.bodies);eq(edit.edit(2,{mass:-1}),false);
let prediction=edit.predict(2,30*S.DAY,40);eq(prediction.length,40);eq(edit.snapshot().bodies,original.bodies);eq(edit.t,0);edit.paused=false;edit.frame(.016);ok(edit.t>0);edit.paused=true;eq(edit.frame(.1).advanced,0);
let save=new S.SaveLibrary();ok(save.save('Orbita',edit));ok(save.save('Stan początkowy',new S.SolarSystem(original.bodies)));eq(save.load('Orbita').snapshot(),edit.snapshot());eq(S.SaveLibrary.import(save.export()).export(),save.export());eq(save.save('__proto__',edit),false);ok(save.remove('Orbita'));eq(save.load('Orbita'),null);
let capacity=edit.capacity;ok(edit.setPerformance(20)<capacity);ok(edit.setPerformance(1)>edit.total);
let lessons=S.LESSONS.map(x=>x.id);eq(new Set(lessons).size,5);let experiment=new S.SolarSystem(S.SCENARIOS.find(x=>x.id==='earth').create());ok(experiment.setOrbit(2,1,2*S.AU,0,0,0));ok(S.LESSONS[0].evaluate(experiment));ok(S.LESSONS.find(x=>x.id==='merge').evaluate(merge));
console.log('PASS',checks,'assertions; 20 scenarios, SI conversions, orbital period, energy/angular momentum, elastic/merge momentum, adaptive step, edit undo, trajectory and export/import');
