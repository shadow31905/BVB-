'use strict';
(function(root){
const F=typeof module!=='undefined'&&module.exports?require('./unblock-core.js'):root.NexusUnblockCore;
const MODES=['classic','relax','timed','daily','special'];
const copy=x=>JSON.parse(JSON.stringify(x));
const clamp=(v,lo=0,hi=1e9)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):lo;
class UnblockGame{
 constructor(level,raw){this.level=level;this.g=F.compile(level);this.pos=level.start.slice();this.undoStack=[];this.redoStack=[];this.actions=0;this.hints=0;this.seconds=0;this.hintsEnabled=true;this.finished=false;if(raw)this.restore(raw)}
 get moves(){return this.undoStack.length}
 get stars(){return this.finished?(this.hints===0&&this.moves<=this.level.optimal?3:this.hints<=2&&this.moves<=this.level.optimal+3?2:1):0}
 get gateOpen(){const o=this.g.occupancy(this.pos);return this.g.sm.map(m=>!!((o[0]&m[0])|(o[1]&m[1])))}
 allowed(i){return this.g.moves(this.pos).filter(m=>m.i===i).map(m=>m.to)}
 move(i,to){if(this.finished)return false;const next=this.g.apply(this.pos,i,to);if(!next)return false;this.undoStack.push({i,from:this.pos[i],to});this.redoStack=[];this.pos=next;this.actions++;this.check();return true}
 check(){this.finished=this.g.won(this.pos);return this.finished}
 undo(){if(!this.undoStack.length)return false;const m=this.undoStack.at(-1),next=this.g.apply(this.pos,m.i,m.from);if(!next)return false;this.undoStack.pop();this.redoStack.push(m);this.pos=next;this.check();return true}
 redo(){if(!this.redoStack.length)return false;const m=this.redoStack.at(-1),next=this.g.apply(this.pos,m.i,m.to);if(!next)return false;this.redoStack.pop();this.undoStack.push(m);this.pos=next;this.check();return true}
 reset(){this.pos=this.level.start.slice();this.undoStack=[];this.redoStack=[];this.actions=0;this.seconds=0;this.hints=0;this.finished=false}
 snapshot(){return {pos:this.pos.slice(),undo:copy(this.undoStack),redo:copy(this.redoStack),actions:this.actions,hints:this.hints,seconds:this.seconds,hintsEnabled:this.hintsEnabled}}
 restore(raw){if(!raw||!Array.isArray(raw.undo)||!Array.isArray(raw.redo)||!this.g.valid(raw.pos))return false;
  let p=this.level.start.slice();for(const m of raw.undo){if(!m||p[m.i]!==m.from)return false;const next=this.g.apply(p,m.i,m.to);if(!next)return false;p=next}if(p.some((v,i)=>v!==raw.pos[i]))return false;
  let r=p.slice();for(const m of raw.redo.slice().reverse()){if(!m||r[m.i]!==m.from)return false;const next=this.g.apply(r,m.i,m.to);if(!next)return false;r=next}
  this.pos=p;this.undoStack=copy(raw.undo);this.redoStack=copy(raw.redo);this.actions=Math.max(this.moves,Math.floor(clamp(raw.actions)));this.hints=Math.floor(clamp(raw.hints));this.seconds=clamp(raw.seconds);this.hintsEnabled=raw.hintsEnabled!==false;this.check();return true
 }
 hint(kind){if(!this.hintsEnabled||this.finished||!['next','three','full'].includes(kind))return null;const res=F.solve(this.level,this.pos,200000);if(!res.solved)return {limited:res.limited,moves:[]};this.hints++;return {moves:res.solution.slice(0,kind==='next'?1:kind==='three'?3:Infinity),remaining:res.optimal}}
 tick(dt){if(!this.finished)this.seconds+=clamp(dt,0,1)}
}
class UnblockProgress{
 constructor(catalog,raw){this.catalog=catalog;this.records={};this.sessions={};this.modeRecords={};this.daily={};this.hintsEnabled=true;this.volume=.7;this.restore(raw)}
 get frontier(){let i=0;while(i<this.catalog.length&&this.records[this.catalog[i].id])i++;return i}
 unlocked(p){let i=this.catalog.findIndex(x=>x.id===p.id);return i>=0&&i<=this.frontier}
 restore(raw){if(!raw||typeof raw!=='object')return;
  // Only accept a contiguous prefix: malformed or legacy sparse saves cannot bypass locks.
  for(const p of this.catalog){const r=raw.records?.[p.id];if(!r||!Number.isInteger(r.stars)||r.stars<1||r.stars>3)break;this.records[p.id]={stars:r.stars,time:clamp(r.time),moves:Math.floor(clamp(r.moves,p.optimal)),plays:Math.floor(clamp(r.plays,1))}}
  if(raw.sessions&&typeof raw.sessions==='object')for(const [k,v] of Object.entries(raw.sessions)){let p=this.catalog.find(p=>p.id===v?.levelId);if(k.length<120&&p&&this.unlocked(p)&&v.state)this.sessions[k]=v}
  for(const k of MODES){let v=raw.modeRecords?.[k];if(v&&typeof v==='object')this.modeRecords[k]={wins:Math.floor(clamp(v.wins)),best:Math.floor(clamp(v.best)),streak:Math.floor(clamp(v.streak))}}
  for(const [date,v] of Object.entries(raw.daily||{})){const p=this.catalog.find(x=>x.id===v?.id);if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&p&&this.unlocked(p))this.daily[date]={id:p.id,done:!!v.done}}this.hintsEnabled=raw.hintsEnabled!==false;this.volume=Number.isFinite(raw.volume)?clamp(raw.volume,0,1):.7;
 }
 dailyLevel(date,hash){const old=this.daily[date],p=old&&this.catalog.find(x=>x.id===old.id);if(p&&this.unlocked(p))return p;const next=this.catalog[(hash>>>0)%Math.min(this.catalog.length,this.frontier+1)];this.daily[date]={id:next.id,done:false};return next}
 complete(game,mode,score=1,session=''){if(!game.finished||!this.unlocked(game.level)||!MODES.includes(mode))return false;let id=game.level.id,r=this.records[id];this.records[id]={stars:Math.max(game.stars,r?.stars||0),time:Math.min(game.seconds,r?.time??Infinity),moves:Math.min(game.moves,r?.moves??Infinity),plays:(r?.plays||0)+1};if(mode==='daily'&&session.startsWith('daily:')){let day=session.slice(6),d=this.daily[day];if(d?.done)return true;this.daily[day]={id,done:true}}let m=this.modeRecords[mode]||{wins:0,best:0,streak:0};m.wins++;m.best=Math.max(m.best,score);m.streak++;this.modeRecords[mode]=m;return true}
 save(key,game,extra={}){if(this.unlocked(game.level))this.sessions[key]={levelId:game.level.id,state:game.snapshot(),...extra}}
 snapshot(){return {records:this.records,sessions:this.sessions,modeRecords:this.modeRecords,daily:this.daily,hintsEnabled:this.hintsEnabled,volume:this.volume}}
}
const api={UnblockGame,UnblockProgress,MODES};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NexusUnblockGame=api;
})(typeof window!=='undefined'?window:globalThis);
