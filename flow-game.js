'use strict';
(function(root){
const F=typeof module!=='undefined'&&module.exports?require('./flow-core.js'):root.NexusFlowCore;
const MODES=['classic','timed','endless','daily','special'];
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bounded=(x,lo=0,hi=1e9)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):lo;
class FlowGame{
 constructor(level,raw){this.level=level;this.g=F.graph(level);this.ends=new Map();level.pairs.forEach((p,c)=>p.forEach(v=>this.ends.set(v,c)));this.paths=level.pairs.map(()=>[]);this.undoStack=[];this.redoStack=[];this.active=null;this.moves=0;this.hints=0;this.seconds=0;this.hintsEnabled=true;this.finished=false;this.notice='';if(raw)this.restore(raw)}
 snapshot(){return {paths:copy(this.paths),moves:this.moves,hints:this.hints,seconds:this.seconds,hintsEnabled:this.hintsEnabled,undo:copy(this.undoStack),redo:copy(this.redoStack)}}
 record(){return copy(this.paths)}
 validPartial(paths){if(!Array.isArray(paths)||paths.length!==this.level.pairs.length)return false;const seen=new Set(),owners=new Map();for(let c=0;c<paths.length;c++){let p=paths[c];if(!Array.isArray(p)||p.length>this.g.nodes.length)return false;if(p.length&&!this.level.pairs[c].includes(p[0]))return false;for(let i=0;i<p.length;i++){let v=p[i];if(!Number.isInteger(v)||!this.g.nodes[v]||seen.has(v)||this.ends.has(v)&&(this.ends.get(v)!==c||i>0&&i!==p.length-1))return false;if(i&&this.g.lookup.get(F.edgeKey(p[i-1],v))===undefined)return false;seen.add(v);owners.set(v,c);if(this.g.portalMate.has(v)){let other=this.g.portalMate.get(v);if(p[i-1]!==other&&p[i+1]!==other)return false}}}return this.g.bridgePairs.every(([a,b])=>!owners.has(a)||owners.get(a)!==owners.get(b))}
 restore(raw){if(!this.validPartial(raw.paths))return false;this.paths=copy(raw.paths);this.moves=Math.floor(bounded(raw.moves));this.hints=Math.floor(bounded(raw.hints));this.seconds=bounded(raw.seconds);this.hintsEnabled=raw.hintsEnabled!==false;this.undoStack=Array.isArray(raw.undo)?raw.undo.filter(p=>this.validPartial(p)).map(copy):[];this.redoStack=Array.isArray(raw.redo)?raw.redo.filter(p=>this.validPartial(p)).map(copy):[];this.finished=F.validate(this.level,this.paths);return true}
 owner(v){return this.paths.findIndex(p=>p.includes(v))}
 connected(c){const p=this.paths[c],e=this.level.pairs[c];return p.length>1&&e.includes(p.at(-1))&&p[0]!==p.at(-1)}
 get linked(){return this.paths.filter((p,c)=>this.connected(c)).length}
 get filled(){return this.paths.reduce((s,p)=>s+p.length,0)}
 get coverage(){return this.filled/this.g.nodes.length}
 get stars(){return this.finished?(this.hints===0&&this.moves<=this.paths.length?3:this.hints<=2&&this.moves<=this.paths.length*2?2:1):0}
 begin(v){if(this.finished||!this.g.nodes[v])return false;this.end();let c=this.ends.get(v);if(c===undefined)c=this.owner(v);if(c<0||c===undefined)return false;const before=this.record();let p=this.paths[c];if(this.ends.has(v))p=[v];else {const i=p.indexOf(v);p=p.slice(0,i+1);const mate=this.g.portalMate.get(v);if(mate!==undefined&&p.at(-2)!==mate){if(this.paths[c][i+1]===mate)p.push(mate);else return false}}this.paths[c]=p;this.active={c,before};return true}
 nodeForCell(cell){if(!this.active)return undefined;let {c}=this.active,p=this.paths[c],last=p.at(-1),a=this.g.nodes[last];if(!a)return undefined;return this.g.cells[cell]?.find(v=>this.g.lookup.has(F.edgeKey(last,v))&&!this.g.edges[this.g.lookup.get(F.edgeKey(last,v))].portal)}
 cut(c,v){let p=this.paths[c],i=p.indexOf(v);if(i<0)return;const mate=this.g.portalMate.get(v);if(i>0&&p[i-1]===mate)i--;this.paths[c]=p.slice(0,i)}
 step(v){if(!this.active||this.finished||!this.g.nodes[v])return false;const c=this.active.c,p=this.paths[c],last=p.at(-1);if(v===last)return false;const ei=this.g.lookup.get(F.edgeKey(last,v));if(ei===undefined)return false;const existing=p.indexOf(v);if(existing>=0){let end=existing+1;let mate=this.g.portalMate.get(v);if(mate!==undefined&&p[existing-1]!==mate){if(p[existing+1]===mate)end++;else return false}if(end===p.length)return false;this.paths[c]=p.slice(0,end);return true}
 if(this.connected(c)||this.ends.has(v)&&this.ends.get(v)!==c)return false;
 const e=this.g.edges[ei];if(e.portal)return false;
 const append=[v],mate=this.g.portalMate.get(v);if(mate!==undefined){if(p.includes(mate)||this.ends.has(mate))return false;append.push(mate)}
 for(const x of append){const bridge=this.g.bridgePairs.find(b=>b.includes(x));if(bridge&&p.includes(bridge.find(z=>z!==x)))return false}
 for(const x of append){const other=this.owner(x);if(other>=0&&other!==c)this.cut(other,x)}
 p.push(...append);return true}
 end(){if(!this.active)return false;const old=this.active.before;this.active=null;if(same(old,this.paths))return false;this.undoStack.push(old);this.redoStack=[];this.moves++;this.check();return true}
 check(){this.finished=F.validate(this.level,this.paths);return this.finished}
 undo(){this.end();if(!this.undoStack.length)return false;this.redoStack.push(this.record());this.paths=this.undoStack.pop();this.check();return true}
 redo(){this.end();if(!this.redoStack.length)return false;this.undoStack.push(this.record());this.paths=this.redoStack.pop();this.check();return true}
 reset(){this.end();if(this.filled){this.undoStack.push(this.record());this.redoStack=[];this.paths=this.level.pairs.map(()=>[]);this.moves++;this.finished=false}return true}
 hint(kind='next'){this.end();if(!this.hintsEnabled||this.finished)return null;const c=this.paths.findIndex((p,i)=>{const s=this.level.solution[i];return !this.connected(i)||!(same(p,s)||same(p,s.slice().reverse()))});if(c<0)return null;let path=this.level.solution[c].slice();const old=this.paths[c];if(old[0]===path.at(-1))path.reverse();let k=0;while(k<old.length&&old[k]===path[k])k++;this.hints++;if(kind==='next'||kind==='segment'){return {c,nodes:path.slice(Math.max(0,k-1),Math.min(path.length,k+(kind==='segment'?3:1)))}}if(kind==='route'){const before=this.record();for(const v of path){const o=this.owner(v);if(o>=0&&o!==c)this.cut(o,v)}this.paths[c]=path;this.undoStack.push(before);this.redoStack=[];this.moves++;this.check();return {c,nodes:path}}return null}
 tick(dt){if(!this.finished)this.seconds+=bounded(dt,0,1)}
}
class FlowProgress{
 constructor(catalog,raw){this.catalog=catalog;this.records={};this.sessions={};this.hintsEnabled=true;this.modeRecords={};this.restore(raw)}
 restore(raw){if(!raw||typeof raw!=='object')return;for(const p of this.catalog){const r=raw.records?.[p.id];if(r&&r.stars>=1&&r.stars<=3)this.records[p.id]={stars:Math.floor(r.stars),time:bounded(r.time),moves:Math.floor(bounded(r.moves)),plays:Math.floor(bounded(r.plays,1))}}if(raw.sessions&&typeof raw.sessions==='object'){for(const [k,v] of Object.entries(raw.sessions)){if(typeof k==='string'&&k.length<120&&v&&this.catalog.some(p=>p.id===v.levelId))this.sessions[k]=v}}this.hintsEnabled=raw.hintsEnabled!==false;for(const k of MODES){let v=raw.modeRecords?.[k];if(v&&typeof v==='object')this.modeRecords[k]={wins:Math.floor(bounded(v.wins)),best:Math.floor(bounded(v.best)),streak:Math.floor(bounded(v.streak))}}}
 unlocked(p){let a=this.catalog.filter(x=>x.pack===p.pack),i=a.findIndex(x=>x.id===p.id);if(i<0)return false;let j=F.PACKS.indexOf(p.pack);if(j>0&&this.catalog.filter(x=>x.pack===F.PACKS[j-1]&&this.records[x.id]).length<10)return false;return i===0||!!this.records[a[i-1].id]||!!this.records[p.id]}
 complete(game,mode,score=1){if(!game.finished)return false;let p=game.level,id=p.id;const r=this.records[id];if(mode==='classic')this.records[id]={stars:Math.max(game.stars,r?.stars||0),time:Math.min(game.seconds,r?.time??Infinity),moves:Math.min(game.moves,r?.moves??Infinity),plays:(r?.plays||0)+1};const m=this.modeRecords[mode]||{wins:0,best:0,streak:0};m.wins++;m.best=Math.max(m.best,score);m.streak++;this.modeRecords[mode]=m;return true}
 save(key,game,extra={}){game.end();this.sessions[key]={levelId:game.level.id,state:game.snapshot(),...extra}}
 snapshot(){return {records:this.records,sessions:this.sessions,hintsEnabled:this.hintsEnabled,modeRecords:this.modeRecords}}
}
const api={FlowGame,FlowProgress,MODES};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusFlowGame=api;
})(typeof window!=='undefined'?window:globalThis);
