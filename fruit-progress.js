'use strict';
(function(root){
const F=typeof module==='object'&&module.exports?require('./fruit-core.js'):root.NexusFruit;
const copy=x=>JSON.parse(JSON.stringify(x)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const ACH=[['first','Pierwszy owoc',s=>s.sliced>=1],['hundred','Setka owoców',s=>s.sliced>=100],['thousand','Tysiąc owoców',s=>s.sliced>=1000],['precision','Precyzja',s=>s.precision>=100],['combo','Kombinacja ×5',s=>s.bestCombo>=5],['sequence','Sekwencje',s=>s.sequences>=10],['challenge','Pierwsze wyzwanie',(s,p)=>p.frontier>=1],['all','100 wyzwań',(s,p)=>p.frontier===100],['trails','Pełna kolekcja',(s,p)=>p.owned.length===30],['variety','24 owoce',(s,p)=>p.fruits.every(n=>n>0)],['zen','Zen',(s,p)=>(p.records.zen?.score||0)>=100],['arcade','Arcade',(s,p)=>(p.records.arcade?.score||0)>=200]];
class Progress{
 constructor(raw){this.challenges={};this.records={};this.sessions={};this.wallet=0;this.owned=[0];this.equipped=0;this.scene=0;this.volume=.7;this.music=true;this.fruits=Array(24).fill(0);this.stats={runs:0,wins:0,sliced:0,missed:0,precision:0,sequences:0,bestCombo:0,strokes:0,successStrokes:0};this.achievements=[];this.receipts=[];if(raw)this.restore(raw)}
 get frontier(){let i=0;while(i<100&&this.challenges[i+1])i++;return i}
 unlocked(i){return int(i,1,100)&&i<=this.frontier+1}
 restore(r){for(let i=1;i<=100;i++){let x=r.challenges?.[i];if(!x||!int(x.score,0,1e9)||!Number.isFinite(x.time))break;this.challenges[i]={score:x.score,time:x.time}}
 for(let k of F.MODES){let x=r.records?.[k];if(x&&int(x.score,0,1e9)&&int(x.combo,0,1e9))this.records[k]={score:x.score,combo:x.combo}}
 this.wallet=int(r.wallet,0,1e9)?r.wallet:0;this.owned=[...new Set([0,...(Array.isArray(r.owned)?r.owned.filter(i=>int(i,0,29)):[])])];this.equipped=this.owned.includes(r.equipped)?r.equipped:0;this.scene=int(r.scene,0,9)?r.scene:0;this.volume=Number.isFinite(r.volume)?Math.max(0,Math.min(1,r.volume)):.7;this.music=r.music!==false;
 if(Array.isArray(r.fruits)&&r.fruits.length===24&&r.fruits.every(n=>int(n,0,1e9)))this.fruits=r.fruits.slice();for(const k of Object.keys(this.stats))if(int(r.stats?.[k],0,1e9))this.stats[k]=r.stats[k];
 for(const [k,v] of Object.entries(r.sessions||{})){try{if(typeof v.run!=='string'||v.state.c.id&&!this.unlocked(v.state.c.id))continue;let g=new F.FruitGame(v.state.c);if(g.restore(v.state)&&!g.terminal)this.sessions[k]={run:v.run,state:g.snapshot()}}catch{}}
 this.receipts=Array.isArray(r.receipts)?r.receipts.filter(x=>typeof x==='string').slice(-200):[];this.update()}
 key(c){return c.mode==='challenge'?'challenge:'+c.id:c.mode}
 update(){this.achievements=ACH.filter(a=>a[2](this.stats,this)).map(a=>a[0])}
 save(g,run){if(!g||g.terminal||typeof run!=='string'||g.c.id&&!this.unlocked(g.c.id))return false;this.sessions[this.key(g.c)]={run,state:g.snapshot()};return true}
 resume(c){let s=this.sessions[this.key(c)];if(!s)return null;return {game:new F.FruitGame(s.state.c,s.state),run:s.run}}
 finish(g,run){let k=this.key(g.c);if(!g.terminal||this.receipts.includes(run)||this.sessions[k]?.run!==run||g.c.id&&!this.unlocked(g.c.id))return 0;delete this.sessions[k];this.receipts.push(run);this.receipts=this.receipts.slice(-200);if(g.c.mode==='training')return 0;const s=this.stats;s.runs++;s.wins+=Number(g.status==='won');for(const x of ['sliced','missed','precision','sequences','strokes','successStrokes'])s[x]+=g[x];s.bestCombo=Math.max(s.bestCombo,g.bestCombo);g.byFruit.forEach((v,i)=>this.fruits[i]+=v);
 if(g.c.mode==='challenge'&&g.status==='won'){let p=this.challenges[g.c.id];this.challenges[g.c.id]={score:Math.max(p?.score||0,g.score),time:Math.min(p?.time??Infinity,g.time)}}
 let p=this.records[g.c.mode];this.records[g.c.mode]={score:Math.max(p?.score||0,g.score),combo:Math.max(p?.combo||0,g.bestCombo)};
 let award=Math.min(100,Math.floor(g.score/5)+Number(g.status==='won')*3);this.wallet+=award;this.update();return award}
 equip(id){if(!int(id,0,29))return false;if(!this.owned.includes(id)){let cost=F.TRAILS[id].cost;if(this.wallet<cost)return false;this.wallet-=cost;this.owned.push(id)}this.equipped=id;this.update();return true}
 snapshot(){return copy({challenges:this.challenges,records:this.records,sessions:this.sessions,wallet:this.wallet,owned:this.owned,equipped:this.equipped,scene:this.scene,volume:this.volume,music:this.music,fruits:this.fruits,stats:this.stats,achievements:this.achievements,receipts:this.receipts})}
}
const api={Progress,ACH};if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusFruitProgress=api;
})(typeof window==='object'?window:globalThis);
