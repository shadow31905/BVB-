'use strict';
(function(root){
const F=typeof module!=='undefined'&&module.exports?require('./color-core.js'):root.NexusColor;
const {ColorGame,LEVELS,MODES,campaign,daily,configOK}=F;
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,copy=x=>JSON.parse(JSON.stringify(x));
const shapes=['Kula','Diament','Trójkąt','Kostka','Heksagon','Gwiazda','Orbita','Rdzeń','Kryształ','Soczewka'];
const finishes=['Czysty','Widmowy','Pryzmat','Impuls','Korona'];
const trails=['Wstęga','Iskry','Światło','Pierścienie','Piksele','Komety','Łuki','Kryształy','Puls','Konstelacja'];
const SKINS=Array.from({length:50},(_,i)=>({id:i,name:shapes[i%10]+' · '+finishes[Math.floor(i/10)],shape:i%10,finish:Math.floor(i/10),trail:i%10,trailStyle:Math.floor(i/10),cost:i===0?0:8+i*3}));
const ACH=[
 ['first','Pierwsza gwiazda',s=>s.stars>=1],
 ['ten','Dziesięć gwiazd',s=>s.stars>=10],
 ['hundred','Setka gwiazd',s=>s.stars>=100],
 ['thousand','Tysiąc gwiazd',s=>s.stars>=1000],
 ['campaign1','Pierwszy poziom',(_,p)=>p.frontier>=1],
 ['campaign25','25 poziomów',(_,p)=>p.frontier>=25],
 ['campaign50','50 poziomów',(_,p)=>p.frontier>=50],
 ['campaign100','100 poziomów',(_,p)=>p.frontier>=100],
 ['campaign200','200 poziomów',(_,p)=>p.frontier>=200],
 ['campaign250','Kampania Omega',(_,p)=>p.frontier===250],
 ['endless10','Niekończący się rytm',(_,p)=>(p.records.endless?.score||0)>=10],
 ['endless25','Długa wspinaczka',(_,p)=>(p.records.endless?.score||0)>=25],
 ['timed','Czas pod kontrolą',s=>s.timedWins>=1],
 ['daily','Dzienne wyzwanie',s=>s.dailyWins>=1],
 ['daily7','Siedem dni',(_,p)=>Object.keys(p.days).length>=7],
 ['special','Oszczędny impuls',s=>s.specialWins>=1],
 ['tap1000','1000 skoków',s=>s.taps>=1000],
 ['run100','100 prób',s=>s.runs>=100],
 ['streak5','Seria zwycięstw',s=>s.bestStreak>=5],
 ['skins10','Kolekcjoner',(_,p)=>p.owned.length>=10],
 ['skins50','Pełna garderoba',(_,p)=>p.owned.length>=50],
 ['variety','Wszystkie przeszkody',(_,p)=>p.encountered.length===25]
];
const stats=()=>({runs:0,wins:0,losses:0,stars:0,taps:0,seconds:0,stages:0,streak:0,bestStreak:0,timedWins:0,dailyWins:0,specialWins:0});
function keyFor(c){return c.mode==='campaign'||c.mode==='training'?c.mode+':'+c.id:c.mode==='daily'?'daily:'+c.date:c.mode}
function configMatches(a,b){return ['mode','tier','seed','count','id','date','limit'].every(k=>a[k]===b[k])}
function validConfig(c){
 if(!configOK(c)||typeof c.run!=='string'||!/^[a-z0-9-]{1,60}$/.test(c.run))return false;
 if(c.mode==='campaign'||c.mode==='training'){
  if(!int(c.id,1,250))return false;
  return configMatches(c,{...campaign(c.id),mode:c.mode})
 }
 if(c.mode==='daily')return /^\d{4}-\d{2}-\d{2}$/.test(c.date)&&configMatches(c,daily(c.date));
 if(c.mode==='timed')return c.count===null&&c.limit===60;
 if(c.mode==='endless')return c.count===null;
 if(c.mode==='special')return c.count===8&&c.tier===5;
 return false
}
function makeConfig(mode,id,seed,date,run){
 let c;if(mode==='campaign'||mode==='training')c={...campaign(id),mode};
 else if(mode==='daily')c=daily(date);
 else if(mode==='endless')c={mode,tier:1,seed:seed>>>0,count:null};
 else if(mode==='timed')c={mode,tier:2,seed:seed>>>0,count:null,limit:60};
 else if(mode==='special')c={mode,tier:5,seed:seed>>>0,count:8};
 else throw Error('mode');
 return {...c,run}
}
class ColorProgress{
 constructor(catalog,raw){this.catalog=catalog;this.campaign={};this.records={};this.days={};this.sessions={};this.owned=[0];this.equipped=0;this.wallet=0;this.stats=stats();this.achievements=[];this.encountered=[];this.settings={symbols:true,volume:.7,music:true};if(raw)this.restore(raw)}
 get frontier(){let i=0;while(i<250&&this.campaign[i+1])i++;return i}
 unlocked(id){return int(id,1,250)&&id<=this.frontier+1}
 restore(raw){
  if(!raw||typeof raw!=='object')return;
  for(let i=1;i<=250;i++){let r=raw.campaign?.[i];if(!r||!Number.isFinite(r.time)||r.time<=0||!int(r.taps,1,1e9)||!int(r.score,1,100)||r.score!==LEVELS[i-1].count)break;this.campaign[i]={time:r.time,taps:r.taps,score:r.score,medal:int(r.medal,1,3)?r.medal:F.rating({status:'won',c:{count:LEVELS[i-1].count},taps:r.taps,time:r.time}),plays:int(r.plays,1,1e9)?r.plays:1}}
  for(const [k,r] of Object.entries(raw.records||{}))if(MODES.includes(k)&&k!=='campaign'&&k!=='training'&&r&&int(r.score,0,1e6)&&Number.isFinite(r.time)&&r.time>=0)this.records[k]={score:r.score,time:r.time,wins:int(r.wins,0,1e9)?r.wins:0,plays:int(r.plays,1,1e9)?r.plays:1};
  for(const [k,r] of Object.entries(raw.days||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&r&&Number.isFinite(r.time)&&r.time>0&&int(r.taps,1,1e9))this.days[k]={time:r.time,taps:r.taps};
  this.owned=[...new Set([0,...(Array.isArray(raw.owned)?raw.owned.filter(i=>int(i,0,49)):[])])].sort((a,b)=>a-b);
  this.equipped=this.owned.includes(raw.equipped)?raw.equipped:0;this.wallet=int(raw.wallet,0,1e9)?raw.wallet:0;
  for(const k of Object.keys(this.stats)){let v=raw.stats?.[k];if(Number.isFinite(v)&&v>=0)this.stats[k]=Math.min(v,1e12)}
  this.encountered=[...new Set((Array.isArray(raw.encountered)?raw.encountered:[]).filter(i=>int(i,0,24)))];
  this.settings={symbols:raw.settings?.symbols!==false,music:raw.settings?.music!==false,volume:Number.isFinite(raw.settings?.volume)?Math.max(0,Math.min(1,raw.settings.volume)):.7};
  for(const [k,s] of Object.entries(raw.sessions||{})){
   if(!s||!validConfig(s.config)||k!==keyFor(s.config)||s.config.id!==undefined&&!this.unlocked(s.config.id))continue;
   const g=new ColorGame(s.config,this.catalog);
   if(g.restore(s.state)&&!g.terminal)this.sessions[k]={config:copy(s.config),state:g.snapshot()}
  }
  this.updateAchievements()
 }
 updateAchievements(){const before=new Set(this.achievements);this.achievements=ACH.filter(a=>a[2](this.stats,this)).map(a=>a[0]);return this.achievements.filter(k=>!before.has(k))}
 resume(c){const k=keyFor(c),s=this.sessions[k];return s?new ColorGame(s.config,this.catalog,s.state):null}
 save(g){if(!validConfig(g.c)||g.terminal||g.c.id!==undefined&&!this.unlocked(g.c.id))return false;this.sessions[keyFor(g.c)]={config:copy(g.c),state:g.snapshot()};return true}
 abandon(c){delete this.sessions[keyFor(c)]}
 complete(g){
  const c=g.c,k=keyFor(c),session=this.sessions[k];
  if(!g.terminal||!validConfig(c)||!session||session.config.run!==c.run||c.id!==undefined&&!this.unlocked(c.id))return null;
  delete this.sessions[k];if(c.mode==='training')return {stars:0,achievements:[]};
  const s=this.stats,win=g.status==='won';s.runs++;s.seconds+=g.time;s.stars+=g.score;s.taps+=g.taps;s.stages+=g.stageIndex;
  this.wallet=Math.min(1e9,this.wallet+g.score);
  const known=new Set(this.encountered);
  for(let i=0;i<g.stageIndex;i++)known.add(g.stage(i).type);
  this.encountered=[...known].sort((a,b)=>a-b);
  if(win){s.wins++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak)}else{s.losses++;s.streak=0}
  if(c.mode==='campaign'&&win){const r=this.campaign[c.id];this.campaign[c.id]={time:Math.min(r?.time??Infinity,g.time),taps:Math.min(r?.taps??Infinity,g.taps),score:g.score,medal:Math.max(r?.medal||0,F.rating(g)),plays:(r?.plays||0)+1}}
  if(c.mode!=='campaign'){
   const old=this.records[c.mode],best=!old||g.score>old.score||g.score===old.score&&g.time<old.time;
   this.records[c.mode]={score:best?g.score:old.score,time:best?g.time:old.time,plays:(old?.plays||0)+1,wins:(old?.wins||0)+(win?1:0)}
  }
  if(win&&c.mode==='timed')s.timedWins++;
  if(win&&c.mode==='special')s.specialWins++;
  if(win&&c.mode==='daily'){s.dailyWins++;let old=this.days[c.date];this.days[c.date]={time:Math.min(old?.time??Infinity,g.time),taps:Math.min(old?.taps??Infinity,g.taps)}}
  return {stars:g.score,medal:F.rating(g),achievements:this.updateAchievements()}
 }
 purchase(id){if(!int(id,0,49)||this.owned.includes(id)||this.wallet<SKINS[id].cost)return false;this.wallet-=SKINS[id].cost;this.owned.push(id);this.owned.sort((a,b)=>a-b);this.equipped=id;this.updateAchievements();return true}
 equip(id){if(!this.owned.includes(id))return false;this.equipped=id;return true}
 snapshot(){return {campaign:this.campaign,records:this.records,days:this.days,sessions:this.sessions,owned:this.owned,equipped:this.equipped,wallet:this.wallet,stats:this.stats,achievements:this.achievements,encountered:this.encountered,settings:this.settings}}
}
const api={ColorProgress,SKINS,ACH,shapes,finishes,trails,makeConfig,keyFor,validConfig};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusColorProgress=api;
})(typeof window!=='undefined'?window:globalThis);
