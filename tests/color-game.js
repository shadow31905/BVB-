'use strict';
const assert=require('node:assert/strict'),F=require('../color-core.js'),P=require('../color-progress.js'),catalog=require('../color-catalog.json');
let checks=0,stages=0,taps=0,components=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
eq(catalog.length,350);eq(new Set(catalog.map(x=>[x.type,x.tier,x.variant].join(':'))).size,350);eq(F.LEVELS.length,250);eq(F.names.length,25);eq(F.TIERS.length,7);eq(F.COLORS.length,4);eq(P.SKINS.length,50);eq(P.ACH.length,22);
for(const p of catalog){eq(p.components.length,F.template(p.type).length);for(const c of p.components){for(const shift of [-F.DT*4,0,F.DT*4]){ok(F.witnessMask(c,false,shift,shift?.65:0)<=1)}components++}}
const progress=new P.ColorProgress(catalog),used=new Set();
function solve(g,jitter=false,max=undefined){let n=0,next=0,t=0;const limit=max??(g.c.count??300)*F.STAGE_STEPS;for(;n<limit&&!g.terminal;n++){let tap=n===next;if(tap){next+=F.HOP+(jitter?(t++%2?-1:1):0)}g.step(tap)}return g}
for(const level of F.LEVELS){
 const id=level.id,c=P.makeConfig('campaign',id,0,'2026-12-20','campaign-'+id),g=new F.ColorGame(c,catalog);
 ok(progress.unlocked(id));if(id<250)eq(progress.unlocked(id+1),false);
 for(let i=0;i<c.count;i++){let p=g.stage(i);used.add(p.type);if(i)ok(p.color!==g.stage(i-1).color)}
 ok(progress.save(g));solve(g);
 eq(g.status,'won');eq(g.stageIndex,c.count);eq(g.score,c.count);eq(g.deaths,0);eq(g.changes,c.count);eq(g.taps,c.count*8);
 eq(new F.ColorGame(c,catalog,JSON.parse(JSON.stringify(g.snapshot()))).snapshot(),g.snapshot());
 const reward=progress.complete(g);eq(reward.stars,c.count);eq(progress.complete(g),null);eq(progress.frontier,id);eq(progress.campaign[id].medal,3);eq(reward.medal,3);
 stages+=c.count;taps+=g.taps;
}
eq(used.size,25);eq(progress.frontier,250);eq(progress.stats.wins,250);eq(progress.stats.stars,stages);ok(progress.achievements.includes('campaign250'));
for(let id of [1,37,73,109,145,181,217,250]){const g=new F.ColorGame(F.campaign(id),catalog);g.stepIndex=4;solve(g,true);eq(g.status,'won')}
const inf=P.makeConfig('endless',null,0x45764783,'2026-12-20','endless-1'),endless=new F.ColorGame(inf,catalog);solve(endless,false,250*F.STAGE_STEPS);eq(endless.status,'playing');eq(endless.stageIndex,250);eq(endless.score,250);ok(endless.stages.size<=6);
const timed=new F.ColorGame(P.makeConfig('timed',null,123,'2026-12-20','time-1'),catalog);solve(timed,false,61/F.DT);eq(timed.status,'won');ok(timed.time>=60&&timed.time<60+F.DT*2);
const daily=new F.ColorGame(P.makeConfig('daily',null,0,'2026-12-20','daily-1'),catalog);solve(daily);eq(daily.status,'won');eq(daily.score,8);eq(F.daily('2026-12-20'),F.daily('2026-12-20'));
const special=new F.ColorGame(P.makeConfig('special',null,5,'2026-12-20','special-1'),catalog);solve(special);eq(special.status,'won');eq(special.score,8);ok(special.taps<=72);
for(let seed of [0,1,2]){const g=new F.ColorGame(P.makeConfig('special',null,seed,'2026-12-20','special-'+seed),catalog);solve(g);eq(g.status,'won');eq(g.score,8)}
const rhythm=new F.ColorGame(P.makeConfig('special',null,0,'2026-12-20','rhythm-1'),catalog);rhythm.step(true);for(let n=0;n<10;n++)rhythm.step(false);rhythm.step(true);eq(rhythm.status,'lost');eq(rhythm.hit.type,'rhythm');
const budget=new F.ColorGame(special.c,catalog);budget.taps=72;budget.step(true);eq(budget.status,'lost');eq(budget.hit.type,'tap-limit');
const seg=(ax,ay,bx,by)=>({ax,ay,bx,by,r:5,color:1});
ok(F.sweep(-100,100,seg(-40,0,40,0),seg(-40,0,40,0)));
ok(F.sweep(0,0,seg(-100,-30,-100,30),seg(100,-30,100,30)));
eq(F.sweep(-100,100,seg(50,-20,50,20),seg(50,-20,50,20)),false);
eq(F.sweep(0,0,seg(-40,40,40,40),seg(-40,40,40,40)),false);
const wrong=new F.ColorGame(F.campaign(1),catalog);wrong.color=(wrong.color+1)%4;solve(wrong);eq(wrong.status,'lost');ok(wrong.hit.stage===0&&wrong.hit.color!==wrong.color);
const fall=new F.ColorGame(F.campaign(1),catalog);fall.step(true);for(let n=0;n<1000&&!fall.terminal;n++)fall.step(false);eq(fall.status,'lost');eq(fall.hit.type,'fall');
const train=new F.ColorGame(P.makeConfig('training',1,5,'2026-12-20','training-1'),catalog);solve(train,false,F.STAGE_STEPS);eq(train.checkpoint,1);const mark=train.score;for(let n=0;n<1500&&train.deaths===0;n++)train.step(false);eq(train.status,'ready');eq(train.stageIndex,1);eq(train.y,F.SPAN);eq(train.score,mark);
const resume=new F.ColorGame(P.makeConfig('campaign',1,2,'2026-12-20','resume-1'),catalog);solve(resume,false,77);ok(progress.save(resume));const restored=new P.ColorProgress(catalog,JSON.parse(JSON.stringify(progress.snapshot())));eq(restored.resume(resume.c).snapshot(),resume.snapshot());eq(restored.frontier,250);eq(restored.wallet,stages);
const skins=new P.ColorProgress(catalog,{wallet:100000});for(let id=1;id<50;id++){const prior=skins.wallet;ok(skins.purchase(id));eq(skins.wallet,prior-P.SKINS[id].cost);eq(skins.equipped,id);eq(skins.purchase(id),false)}
eq(skins.owned.length,50);ok(skins.achievements.includes('skins50'));eq(skins.equip(0),true);eq(skins.equipped,0);eq(skins.purchase(50),false);
const sparse=new P.ColorProgress(catalog,{campaign:{2:{time:2,taps:8,score:F.LEVELS[1].count,plays:1}},owned:[0,0,-1,50],wallet:-3});eq(sparse.frontier,0);eq(sparse.owned,[0]);eq(sparse.wallet,0);
console.log('PASS',checks,'assertions;',components,'components with three timing checks;',stages,'campaign stages;',taps,'campaign taps; 250 endless stages, all 250 campaign levels, 25 families, modes, swept collisions, checkpoints, progression and all 50 skins');
