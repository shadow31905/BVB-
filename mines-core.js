'use strict';
(function(root){
const MODES=['classic','relax'],TIERS=['Nowicjusz','Odkrywca','Strateg','Ekspert','Mistrz'];
const PRESETS=[{w:9,h:9,mines:10,tier:1},{w:12,h:12,mines:21,tier:2},{w:16,h:16,mines:40,tier:3},{w:24,h:16,mines:72,tier:4},{w:30,h:16,mines:99,tier:5}];
const LEVELS=Array.from({length:100},(_,i)=>{const tier=Math.floor(i/20)+1,base=PRESETS[tier-1],j=i%20;return {id:i+1,tier,w:base.w,h:base.h,mines:Math.max(1,base.mines-Math.round(base.mines*.22)+Math.round(j*base.mines*.22/19))}});
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const copy=x=>JSON.parse(JSON.stringify(x));
function configOK(c){return c&&int(c.w,5,30)&&int(c.h,5,24)&&int(c.mines,1,Math.floor(c.w*c.h*.35))&&int(c.tier,1,5)}
function neighbors(i,w,h){const x=i%w,y=Math.floor(i/w),out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h)out.push((y+dy)*w+x+dx);return out}
class MineGame{
 constructor(config,seed=1,raw=null){if(!configOK(config))throw Error('config');this.c={...config};this.seed=seed>>>0;this.n=config.w*config.h;this.adj=Array.from({length:this.n},(_,i)=>neighbors(i,config.w,config.h));this.reset();if(raw)this.restore(raw)}
 reset(){this.field=null;this.first=null;this.cells=Array(this.n).fill(0);this.status='ready';this.hit=-1;this.seconds=0;this.clicks=0;this.flagsPlaced=0;this.hints=0;this.revealed=0;this.chords=0;this.autoFlags=0;}
 generate(first){let pool=Array.from({length:this.n},(_,i)=>i).filter(i=>i!==first),r=rng(this.seed);for(let i=pool.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}let f=Array(this.n).fill(0);for(const i of pool.slice(0,this.c.mines))f[i]=-1;for(let i=0;i<this.n;i++)if(f[i]!==-1)f[i]=this.adj[i].filter(j=>f[j]===-1).length;this.first=first;this.field=f;this.status='playing'}
 get flags(){return this.cells.filter(x=>x===2).length}
 get remaining(){return this.c.mines-this.flags}
 get terminal(){return this.status==='won'||this.status==='lost'}
 mark(i,questions=true){if(!int(i,0,this.n-1)||this.terminal||this.cells[i]===1)return false;const prev=this.cells[i];this.cells[i]=prev===0?2:prev===2&&questions?3:0;if(this.cells[i]===2)this.flagsPlaced++;return true}
 revealMany(indices){let opened=[],q=indices.slice();for(let k=0;k<q.length;k++){let i=q[k];if(this.cells[i]===1||this.cells[i]===2)continue;if(this.field[i]===-1){this.hit=i;this.status='lost';break}this.cells[i]=1;this.revealed++;opened.push(i);if(this.field[i]===0)for(let j of this.adj[i])if(this.cells[j]!==1&&this.cells[j]!==2)q.push(j)}
 if(this.status!=='lost'&&this.revealed===this.n-this.c.mines)this.status='won';return opened}
 reveal(i){if(!int(i,0,this.n-1)||this.terminal||this.cells[i]===2)return [];if(this.cells[i]===1)return this.chord(i);if(!this.field)this.generate(i);this.clicks++;return this.revealMany([i])}
 chord(i){if(this.status!=='playing'||!int(i,0,this.n-1)||this.cells[i]!==1||this.field[i]<=0)return [];const ns=this.adj[i];if(ns.filter(j=>this.cells[j]===2).length!==this.field[i])return [];this.clicks++;this.chords++;return this.revealMany(ns)}
 // Deductions depend ONLY on visible numbers and player flags, never hidden truth.
 deduction(want=null){if(this.status!=='playing')return null;const constraints=[];
 for(let i=0;i<this.n;i++)if(this.cells[i]===1){const cells=this.adj[i].filter(j=>this.cells[j]===0||this.cells[j]===3),flags=this.adj[i].filter(j=>this.cells[j]===2).length,need=this.field[i]-flags;if(need<0||need>cells.length)return {kind:'contradiction',cells:[i],anchors:[i],need,flags};if(cells.length)constraints.push({cells,need,i,flags})}
 const result=(kind,cells,anchors,need,flags)=>({kind,cells,anchors,need,flags});
 for(const c of constraints){if(c.need===0&&want!=='flag')return result('safe',c.cells,[c.i],0,c.flags);if(c.need===c.cells.length&&want!=='safe')return result('flag',c.cells,[c.i],c.need,c.flags)}
 for(const a of constraints)for(const b of constraints){if(a===b||a.cells.length>=b.cells.length||!a.cells.every(x=>b.cells.includes(x)))continue;let cells=b.cells.filter(x=>!a.cells.includes(x)),need=b.need-a.need;if(need<0||need>cells.length)return result('contradiction',[],[a.i,b.i],need,0);if(need===0&&want!=='flag')return result('subset-safe',cells,[a.i,b.i],need,0);if(need===cells.length&&want!=='safe')return result('subset-flag',cells,[a.i,b.i],need,0)}
 const unknown=[];for(let i=0;i<this.n;i++)if(this.cells[i]===0||this.cells[i]===3)unknown.push(i);if(this.remaining<0||this.remaining>unknown.length)return result('contradiction',[],[],this.remaining,this.flags);if(unknown.length&&this.remaining===0&&want!=='flag')return result('global-safe',unknown,[],0,this.flags);if(unknown.length&&this.remaining===unknown.length&&want!=='safe')return result('global-flag',unknown,[],this.remaining,this.flags);return null}
 hint(){if(this.status!=='playing')return null;this.hints++;return this.deduction()}
 autoMark(){let count=0;if(this.status!=='playing')return 0;for(let k=0;k<this.n;k++){const d=this.deduction('flag');if(!d||!d.kind.endsWith('flag'))break;let changed=0;for(const i of d.cells)if(this.cells[i]===0||this.cells[i]===3){this.cells[i]=2;changed++}count+=changed;if(!changed)break}this.autoFlags+=count;return count}
 tick(dt){if(this.status==='playing'&&Number.isFinite(dt)&&dt>0)this.seconds+=Math.min(dt,1)}
 snapshot(){return {c:copy(this.c),seed:this.seed,first:this.first,cells:this.cells.slice(),status:this.status,hit:this.hit,seconds:this.seconds,clicks:this.clicks,flagsPlaced:this.flagsPlaced,hints:this.hints,revealed:this.revealed,chords:this.chords,autoFlags:this.autoFlags}}
 restore(s){if(!s||!Array.isArray(s.cells)||s.cells.length!==this.n||!s.cells.every(v=>int(v,0,3))||s.seed!==this.seed||s.c?.w!==this.c.w||s.c?.h!==this.c.h||s.c?.mines!==this.c.mines||!['ready','playing','won','lost'].includes(s.status))return false;
 if(s.status==='ready'){if(s.first!==null||s.cells.includes(1))return false}else{if(!int(s.first,0,this.n-1))return false;this.generate(s.first);if(s.cells.some((v,i)=>v===1&&this.field[i]===-1)){this.reset();return false}const r=s.cells.filter(v=>v===1).length;if(s.status==='won'&&r!==this.n-this.c.mines||s.status==='playing'&&r===this.n-this.c.mines||s.status==='lost'&&(!int(s.hit,0,this.n-1)||this.field[s.hit]!==-1)){this.reset();return false}}
 this.cells=s.cells.slice();this.status=s.status;this.hit=s.status==='lost'?s.hit:-1;this.revealed=this.cells.filter(v=>v===1).length;for(const k of ['seconds','clicks','flagsPlaced','hints','chords','autoFlags'])this[k]=Number.isFinite(s[k])&&s[k]>=0?Math.min(s[k],1e9):0;return true}
}
const freshStats=()=>({games:0,wins:0,losses:0,streak:0,bestStreak:0,seconds:0,opened:0,flags:0,chords:0,hints:0,cleanWins:0,fastWins:0});
const ACH=[['first','Pierwszy sukces',s=>s.wins>=1],['five','Pięć wygranych',s=>s.wins>=5],['ten','Dziesięć wygranych',s=>s.wins>=10],['fifty','50 wygranych',s=>s.wins>=50],['hundred','100 wygranych',s=>s.wins>=100],['streak3','Seria trzech',s=>s.bestStreak>=3],['streak10','Seria dziesięciu',s=>s.bestStreak>=10],['open1000','1000 odkrytych pól',s=>s.opened>=1000],['flags100','100 flag',s=>s.flags>=100],['chord50','50 szybkich odkryć',s=>s.chords>=50],['clean','Bez podpowiedzi',s=>s.cleanWins>=1],['speed','Poniżej 60 sekund',s=>s.fastWins>=1],['tier2','Próg II',(_,p)=>p.frontier>=20],['tier3','Próg III',(_,p)=>p.frontier>=40],['tier4','Próg IV',(_,p)=>p.frontier>=60],['tier5','Próg V',(_,p)=>p.frontier>=80],['campaign','Kampania ukończona',(_,p)=>p.frontier===100]];
class MineProgress{
 constructor(raw){this.records={};this.freeRecords={};this.sessions={};this.stats=freshStats();this.achievements=[];this.settings={questions:true,auto:false,volume:.7};if(raw)this.restore(raw)}
 get frontier(){let i=0;while(i<100&&this.records[i+1])i++;return i}
 unlocked(id){return int(id,1,100)&&id<=this.frontier+1}
 restore(raw){if(typeof raw!=='object'||!raw)return;for(let i=1;i<=100;i++){let r=raw.records?.[i];if(!r||!Number.isFinite(r.time)||r.time<0||!int(r.clicks,1,1e9))break;this.records[i]={time:r.time,clicks:r.clicks,plays:int(r.plays,1,1e9)?r.plays:1}}
 for(const k of Object.keys(this.stats)){let v=raw.stats?.[k];if(Number.isFinite(v)&&v>=0)this.stats[k]=Math.min(v,1e12)}
 for(const [k,v] of Object.entries(raw.freeRecords||{}))if(/^(classic|relax):\d+x\d+:\d+$/.test(k)&&Number.isFinite(v.time)&&v.time>=0)this.freeRecords[k]={time:v.time,clicks:int(v.clicks,1,1e9)?v.clicks:1,plays:int(v.plays,1,1e9)?v.plays:1};
 for(const [k,v] of Object.entries(raw.sessions||{})){if(k.length>80||!v||!configOK(v.c)||!MODES.includes(v.mode)||!int(v.state?.seed,0,4294967295)||v.id!==null&&!this.unlocked(v.id))continue;if(v.id!==null){let c=LEVELS[v.id-1];if(c.w!==v.c.w||c.h!==v.c.h||c.mines!==v.c.mines)continue}let g=new MineGame(v.c,v.state.seed,v.state);if(!g.terminal)this.sessions[k]={...v,state:g.snapshot()}}
 this.settings={questions:raw.settings?.questions!==false,auto:raw.settings?.auto===true,volume:Number.isFinite(raw.settings?.volume)?Math.max(0,Math.min(1,raw.settings.volume)):.7};this.updateAchievements()}
 updateAchievements(){let before=new Set(this.achievements);this.achievements=ACH.filter(a=>a[2](this.stats,this)).map(a=>a[0]);return this.achievements.filter(k=>!before.has(k))}
 save(key,g,mode,id){if(!g.terminal)this.sessions[key]={c:copy(g.c),id,mode,state:g.snapshot()}}
 complete(key,g,mode,id){if(!g.terminal||!MODES.includes(mode)||id!==null&&!this.unlocked(id))return false;delete this.sessions[key];let s=this.stats;s.games++;s.seconds+=g.seconds;s.opened+=g.revealed;s.flags+=g.flagsPlaced+g.autoFlags;s.chords+=g.chords;s.hints+=g.hints;
 if(g.status==='won'){s.wins++;s.streak++;s.bestStreak=Math.max(s.streak,s.bestStreak);if(!g.hints)s.cleanWins++;if(g.seconds<60)s.fastWins++;let r=id===null?this.freeRecords[key]:this.records[id],record={time:Math.min(g.seconds,r?.time??Infinity),clicks:Math.min(g.clicks,r?.clicks??Infinity),plays:(r?.plays||0)+1};if(id===null)this.freeRecords[key]=record;else this.records[id]=record}else{s.losses++;s.streak=0}return this.updateAchievements()}
 snapshot(){return {records:this.records,freeRecords:this.freeRecords,sessions:this.sessions,stats:this.stats,achievements:this.achievements,settings:this.settings}}
}
const api={MODES,TIERS,PRESETS,LEVELS,ACH,configOK,neighbors,MineGame,MineProgress,rng};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusMines=api;
})(typeof window!=='undefined'?window:globalThis);
