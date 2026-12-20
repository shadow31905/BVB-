'use strict';
const assert=require('node:assert/strict'),R=require('../solar-reactions.js'),F=require('../solar-field.js'),P=require('../solar-play.js'),S=require('../solar-surface.js');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
for(let yaw of [-3,-1,0,1.3,3,7])for(let pitch of [-1.1,-.4,0,.4,1.1])for(let u of [-.9,-.6,0,.5,.9])for(let v of [-.8,-.4,0,.35,.8])if(u*u+v*v<=1){let p=S.unproject(u,v,yaw,pitch),q=S.project(p.lon,p.lat,yaw,pitch);ok(Math.abs(q.u-u)<1e-10);ok(Math.abs(q.v-v)<1e-10);ok(q.z>=-1e-9);ok(Number.isFinite(p.lon)&&Number.isFinite(p.lat))}
eq(S.unproject(1,1),null);eq(S.unproject(NaN,0),null);
let s=new S.Surface(),p={lon:1.0,lat:.3};eq(s.mark(1,'cold',p).strength,1);eq(s.mark(1,'cold',p).strength,2);eq(s.mark(1,'cold',p).strength,3);eq(s.mark(1,'cold',p).strength,3);eq(s.get(1).length,1);s.mark(1,'heat',p);eq(s.get(1).length,2);s.mark(2,'light',{lon:3,lat:0});s.prune([1]);eq(s.get(2).length,0);eq(new S.Surface(s.snapshot()).snapshot(),s.snapshot());
for(let i=0;i<60;i++)s.mark(2,S.TYPES[i%5],{lon:i*.6,lat:Math.sin(i*3)*1.5},.08);ok(s.get(2).length<=32);s.erase(2);eq(s.get(2).length,0);
let shapes=R.ELEMENTS.filter(e=>S.eligible(e.id));for(let e of shapes){let t=S.texture(e.id,96,48),other=S.texture(e.id,96,48);eq(t.data.length,96*48*3);ok(t.data.every(Number.isFinite));eq([...t.data],[...other.data]);ok(new Set(t.data).size>10)}
let lab=new R.Lab(),f=new F.Field(lab),a=f.add('gravity',800,450);for(let t of ['water','dust','stone']){let b=f.add(t,200,200);f.begin(b.id);f.move(b.id,a.x,a.y);f.end(b.id)}eq(a.type,'oceanworld');
s.mark(a.id,'cold',p);let ev=P.apply(f,'cold',a.x,a.y,a.id);eq(ev.out,'iceworld');eq(f.objects.length,1);eq(f.objects[0].id,a.id);eq(s.get(a.id).length,2);s.mark(a.id,'heat',{lon:-1,lat:.2});eq(P.apply(f,'heat',a.x,a.y,a.id).out,'oceanworld');eq(f.objects.length,1);eq(s.get(a.id).length,3);
console.log('PASS',checks,'assertions; spherical projection round trips;',shapes.length,'deterministic textures; localized mark limits, persistence, same-object heat/cold transformation and independent region history.');
