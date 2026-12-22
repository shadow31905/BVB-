'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),A=require('../christmas-assets.js');
test('nine event balls and eight universal skins, unique art and no V2 fabricated',()=>{
 assert.equal(A.balls.length,9);assert.equal(A.skins.length,8);
 assert.equal(new Set(A.balls.map(b=>b.id)).size,9);assert.equal(new Set(A.balls.map(b=>b.name)).size,9);
 assert.equal(new Set(A.balls.map(b=>A.ballSvg(b.id))).size,9);
 let roster=[{id:'fire',name:'Ognista'}],sprites={},skins=[['Lazur','#65d8ff']];
 assert.equal(A.installRoster(roster,sprites,skins),9);assert.equal(A.installRoster(roster,sprites,skins),9);
 assert.equal(roster.length,10);assert.equal(skins.length,9);assert.equal(Object.keys(sprites).length,9);
 for(const b of A.balls){assert.equal(b.rarity,'Eventowa');assert.ok(sprites[b.id+'1'].startsWith('data:image/svg+xml'));assert.ok(!sprites[b.id+'2'])}
});
test('existing Bałwan ability and sprite preserved',()=>{
 let roster=[{id:'snowman',name:'Bałwan',skill:'existing',rarity:'Specjalna'}],sprites={snowman1:'original'},skins=[];
 A.installRoster(roster,sprites,skins);assert.equal(roster[0].skill,'existing');assert.equal(roster[0].rarity,'Eventowa');assert.equal(sprites.snowman1,'original');assert.equal(roster.length,9);
});
class World{
 constructor(id){let p=A.byId(id);this.t=0;this.status='fight';this.skills=0;this.balls=[{...p,kind:p.id,id:0,x:100,y:100,r:24,hp:p.hp,maxHP:p.hp,speed:240,vx:240,vy:0,shield:0,shieldUntil:0},{id:1,kind:'fire',hp:1000,r:24,x:200,y:100,vx:0,vy:0}];this.echo=[]}
 skill(b){this.oldSkill=true}
 abilityTick(){}
 damage(b,v){if(b.shieldUntil>this.t&&b.shield>0){const d=Math.min(b.shield,v);b.shield-=d;v-=d}b.hp-=v;return v}
 noteSkill(b){this.skills++;b.activations=(b.activations||0)+1}
 has(){return false}
 ring(){}
 run(n=4){for(let j=0;j<n*120;j++){this.t+=1/120;this.abilityTick(1/120)}}
}
A.installCombat(World.prototype);
for(const b of A.balls)test('native effect logic '+b.name,()=>{
 const w=new World(b.id),p=w.balls[0],q=w.balls[1];w.skill(p);assert.equal(p.cd,p.cooldown);assert.equal(w.skills,1);
 if(b.model==='guard'){assert.equal(w.damage(p,20,q),0);assert.equal(p.shield,4);assert.equal(w.damage(p,10,q),6);assert.ok(w.cx70Effects.some(e=>e.kind==='shatter'))}
 if(b.model==='ghost'){assert.equal(w.damage(p,20,q),11)}
 if(b.model==='king'){assert.equal(w.damage(q,20,p),25)}
 if(b.model==='comet'){assert.equal(p.speed,312)}
 if(b.model==='snowman'){assert.equal(p.shield,12);assert.equal(w.cx70Effects.filter(e=>e.kind==='snow').length,3)}
 if(b.model==='polar'){q.x=186;q.y=100}
 if(b.model==='ghost'||b.model==='comet'){q.x=100;q.y=100}
 w.run(5);assert.ok(Number.isFinite(q.hp)&&Number.isFinite(p.hp));assert.equal(w.cx70Effects?.length||0,0);
 if(!['guard'].includes(b.model))assert.ok(q.hp<1000,b.model);
 assert.equal(p.speed,240);
});
test('non-event ball uses previous engine',()=>{let w=new World('cx70_guard');w.balls[0].kind='fire';w.skill(w.balls[0]);assert.equal(w.oldSkill,true)});
