'use strict';
// P06.9: deterministic puzzle state machines; independent of graphics and host events.
// A trusted game adapter must supply Arcade completion proof and the actual zone.
const {gifts,createEngine}=require('./christmas-gifts.cjs');
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const unique=a=>new Set(a).size===a.length;
const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const specs=freeze({
 1:{kind:'rotate',target:[1,3,2],mod:4},
 2:{kind:'ordered',events:['light','inspect-shadow']},
 3:{kind:'rotate',target:[2,0,1],mod:3},
 4:{kind:'frost',cells:12,layers:3},
 5:{kind:'rotate',target:[1,3,0,2,1],mod:4},
 6:{kind:'fragments',target:[1,8,13,14,19]},
 7:{kind:'ordered',events:['inspect-span']},
 8:{kind:'sequence',target:[0,4,2,6,1,7,3,5],mod:8}, // existing Expedition melody
 9:{kind:'choice',event:'inspect-drift',target:2,options:3},
 10:{kind:'sequence',target:[2,0,1],mod:3},
 11:{kind:'constellation',target:[1,3,0,2,1],links:['0-2','0-3','1-3','1-4','2-4']}, // existing Expedition constellation
 12:{kind:'ordered',events:['inspect-edge']},
 13:{kind:'set',event:'activate-symbol',size:3},
 14:{kind:'ordered',events:['inspect-ornament']},
 15:{kind:'rotate',target:[2,1,0],mod:3},
 16:{kind:'sequence',target:[1,2,0],mod:3},
 17:{kind:'two-zone',target:[2,0,1,3]},
 18:{kind:'halves'},
 19:{kind:'arcade-task'},
 20:{kind:'arcade-puzzle',target:[2,1,0],mod:3}
});
function spec(id){if(!Object.hasOwn(specs,id)||!Number.isInteger(id))throw new RangeError('Nieznana zagadka');return specs[id]}
function initial(id){const s=spec(id);switch(s.kind){
 case 'rotate':return {values:s.target.map(()=>0)};
 case 'ordered':return {next:0};
 case 'frost':return {remaining:Array(s.cells).fill(s.layers)};
 case 'fragments':return {slots:s.target.map(()=>null),cache:false};
 case 'sequence':return {values:[]};
 case 'choice':return {found:false};
 case 'constellation':return {turns:s.target.map(()=>0),links:[]};
 case 'set':return {values:[]};
 case 'two-zone':return {zones:[],code:[]};
 case 'halves':return {parts:[],joined:false};
 case 'arcade-task':return {symbol:false,completed:false};
 case 'arcade-puzzle':return {completed:false,values:s.target.map(()=>0)};
 default:throw Error('Nieobsługiwany typ');
}}
function validProgress(s,p){
 if(!p||typeof p!=='object'||Array.isArray(p))return false;
 const list=(a,max,len,exact=true)=>Array.isArray(a)&&(exact?a.length===len:a.length<=len)&&a.every(n=>inRange(n,max));
 const boolean=x=>typeof x==='boolean';
 switch(s.kind){
 case 'rotate':return list(p.values,s.mod,s.target.length);
 case 'ordered':return inRange(p.next,s.events.length+1);
 case 'frost':return list(p.remaining,s.layers+1,s.cells);
 case 'fragments':return Array.isArray(p.slots)&&p.slots.length===s.target.length&&p.slots.every(n=>n===null||s.target.includes(n))&&unique(p.slots.filter(n=>n!==null))&&boolean(p.cache)&&(!p.cache||equal(p.slots,s.target));
 case 'sequence':return list(p.values,s.mod,s.target.length,false);
 case 'choice':return boolean(p.found);
 case 'constellation':return list(p.turns,4,s.target.length)&&Array.isArray(p.links)&&p.links.length<=10&&unique(p.links)&&p.links.every(k=>typeof k==='string'&&/^[0-4]-[0-4]$/.test(k)&&k[0]<k[2]);
 case 'set':return list(p.values,s.size,s.size,false)&&unique(p.values);
 case 'two-zone':return list(p.zones,2,2,false)&&unique(p.zones)&&list(p.code,4,s.target.length,false)&&(p.zones.length===2||!p.code.length);
 case 'halves':return list(p.parts,2,2,false)&&unique(p.parts)&&boolean(p.joined)&&(!p.joined||p.parts.length===2);
 case 'arcade-task':return boolean(p.symbol)&&boolean(p.completed)&&(!p.completed||p.symbol);
 case 'arcade-puzzle':return boolean(p.completed)&&list(p.values,s.mod,s.target.length)&&(p.completed||p.values.every(v=>v===0));
 default:return false;
 }
}
function solved(id,p){const s=spec(id);if(!validProgress(s,p))return false;switch(s.kind){
 case 'rotate':case 'sequence':return equal(p.values,s.target);
 case 'ordered':return p.next===s.events.length;
 case 'frost':return Array.isArray(p.remaining)&&p.remaining.length===s.cells&&p.remaining.every(n=>n===0);
 case 'fragments':return equal(p.slots,s.target)&&p.cache===true;
 case 'choice':return p.found===true;
 case 'constellation':return equal(p.turns,s.target)&&Array.isArray(p.links)&&equal([...p.links].sort(),s.links);
 case 'set':return Array.isArray(p.values)&&p.values.length===s.size&&unique(p.values)&&p.values.every(n=>inRange(n,s.size));
 case 'two-zone':return equal([...(p.zones||[])].sort(),[0,1])&&equal(p.code,s.target);
 case 'halves':return equal([...(p.parts||[])].sort(),[0,1])&&p.joined===true;
 case 'arcade-task':return p.symbol===true&&p.completed===true;
 case 'arcade-puzzle':return p.completed===true&&equal(p.values,s.target);
 default:return false;
}}
function step(id,previous,action,{arcadeProof=()=>false}={}){
 const s=spec(id),p=structuredClone(previous??initial(id)),a=action||{};
 const no=reason=>({ok:false,changed:false,reason,progress:previous??initial(id)}),yes=()=>({ok:true,changed:true,reason:solved(id,p)?'solved':'progress',progress:p});
 if(!validProgress(s,p))return no('invalid-progress');
 if(solved(id,p))return no('already-solved');
 const rotate=arr=>{if(a.type!=='rotate'||!inRange(a.index,arr.length))return false;arr[a.index]=(arr[a.index]+1)%(s.mod||4);return true};
 switch(s.kind){
 case 'rotate':return rotate(p.values)?yes():no('action');
 case 'ordered':if(a.type!==s.events[p.next])return no('order');p.next++;return yes();
 case 'frost':if(a.type!=='wipe'||!inRange(a.index,s.cells)||p.remaining[a.index]===0)return no('cell');p.remaining[a.index]--;return yes();
 case 'fragments':
  if(a.type==='inspect-cache'){if(!equal(p.slots,s.target))return no('alignment');p.cache=true;return yes()}
  if(a.type!=='place'||!inRange(a.index,s.target.length)||!s.target.includes(a.fragment))return no('fragment');
  if(p.slots[a.index]===a.fragment)return no('unchanged');
  {const old=p.slots.indexOf(a.fragment);if(old!==-1)p.slots[old]=p.slots[a.index];p.slots[a.index]=a.fragment}return yes();
 case 'sequence':
  if(a.type==='reset'){if(!p.values.length)return no('unchanged');p.values=[];return yes()}
  if(a.type!=='press'||!inRange(a.index,s.mod)||p.values.length>=s.target.length)return no('action');
  p.values.push(a.index);return yes();
 case 'choice':if(a.type!==s.event||!inRange(a.index,s.options))return no('action');if(a.index!==s.target)return no('incorrect');p.found=true;return yes();
 case 'constellation':
  if(a.type==='rotate')return rotate(p.turns)?yes():no('action');
  if(a.type!=='link'||!inRange(a.from,5)||!inRange(a.to,5)||a.from===a.to)return no('link');
  {const k=[a.from,a.to].sort().join('-'),i=p.links.indexOf(k);if(i===-1)p.links.push(k);else p.links.splice(i,1)}return yes();
 case 'set':if(a.type!==s.event||!inRange(a.index,s.size)||p.values.includes(a.index))return no('symbol');p.values.push(a.index);return yes();
 case 'two-zone':
  if(a.type==='inspect-zone'&&inRange(a.index,2)&&!p.zones.includes(a.index)){p.zones.push(a.index);return yes()}
  if(a.type==='reset-code'&&p.code.length){p.code=[];return yes()}
  if(a.type==='press'&&p.zones.length===2&&inRange(a.index,4)&&p.code.length<s.target.length){p.code.push(a.index);return yes()}return no('zones-or-code');
 case 'halves':
  if(a.type==='inspect-half'&&inRange(a.index,2)&&!p.parts.includes(a.index)){p.parts.push(a.index);return yes()}
  if(a.type==='join'&&p.parts.length===2){p.joined=true;return yes()}return no('halves');
 case 'arcade-task':
  if(a.type==='discover-symbol'&&!p.symbol){p.symbol=true;return yes()}
  if(a.type==='complete-task'&&p.symbol&&!p.completed&&arcadeProof(id,a.proof)===true){p.completed=true;return yes()}return no('task');
 case 'arcade-puzzle':
  if(a.type==='complete-challenge'&&!p.completed&&arcadeProof(id,a.proof)===true){p.completed=true;return yes()}
  if(p.completed&&rotate(p.values))return yes();return no('challenge');
 default:return no('action');
 }
}
function createPuzzleEngine({storage,key,arcadeProof=()=>false,access=()=>true,returnAccess=()=>false,roundAccess=()=>false}={}){
 if(typeof access!=='function'||typeof returnAccess!=='function'||typeof roundAccess!=='function')throw TypeError('Nieprawidłowa bramka dostępu');
 const ledger=createEngine({storage,key,verify:(g,p)=>solved(g.id,p)});
 const byId=id=>{spec(id);return gifts[id-1]};
 function guard(g,ctx){if(!ctx||ctx.zone!==g.zone||(g.zone.startsWith('arena-')&&ctx.roundActive!==false))return 'location';if(access(g.id,ctx)!==true)return 'unavailable';if(ledger.missing(g.id).length)return 'fragments';return null}
 function actAuthorized(id,action,ctx){const saved=ledger.snapshot();if(saved.revealed.includes(id))return {ok:false,reason:'revealed'};const r=step(id,saved.progress[id],action,{arcadeProof});if(!r.ok)return r;const result=ledger.saveProgress(id,r.progress,ctx);if(!result.ok)return result;return r}
 function roundContext(id,ctx){const g=byId(id);if(!g.zone.startsWith('arena-')||!ctx||roundAccess(id,ctx)!==true||ledger.missing(id).length)return null;return {zone:g.zone,roundActive:false}}
 return Object.freeze({snapshot:ledger.snapshot,earned:ledger.earned,archive:ledger.archive,missing:ledger.missing,hint:ledger.hint,replay:ledger.replay,
  progress(id){spec(id);return ledger.snapshot().progress[id]??initial(id)},
  act(id,action,ctx){const g=byId(id),err=guard(g,ctx);return err?{ok:false,reason:err}:actAuthorized(id,action,ctx)},
  actRound(id,action,ctx){const c=roundContext(id,ctx);return c?actAuthorized(id,action,c):{ok:false,reason:'location'}},
  revealRound(id,ctx){const c=roundContext(id,ctx);return c?ledger.reveal(id,null,c):{ok:false,reason:'location'}},
  reveal(id,ctx){const err=guard(byId(id),ctx);return err?{ok:false,reason:err}:ledger.reveal(id,null,ctx)},claim(id,ctx){const err=guard(byId(id),ctx);return err?{ok:false,reason:err}:ledger.claim(id,ctx)},
  claimReturned(id,ctx){const g=byId(id);if(!ctx||ctx.zone!=='main-orbit'||ctx.roundActive!==false||returnAccess(id,ctx)!==true)return {ok:false,reason:'location'};const saved=ledger.snapshot();if(ledger.missing(id).length||!saved.revealed.includes(id)||!solved(id,saved.progress[id]))return {ok:false,reason:'hidden'};return ledger.claim(id,{zone:g.zone,roundActive:false})}
 });
}

// User-facing objectives, not a count of individual input events. A partial
// action only changes the counter when its independent objective is completed.
function taskSummary(id,progress,claimed=[]){
 const s=spec(id),g=gifts[id-1],raw=progress??initial(id),valid=validProgress(s,raw),p=valid?raw:initial(id);
 const tasks=[],owned=new Set(Array.isArray(claimed)?claimed:[]);
 const add=(text,done)=>tasks.push({text,done:!!done});
 for(const source of g.requires)add('Zdobądź fragment wskazówki: '+gifts[source-1].name,owned.has(source));
 switch(s.kind){
 case 'rotate':
  add(id===1?'Dopasuj trzy segmenty płatka śniegu.':id===3?'Ustaw trzy barwne segmenty kryształu.':id===5?'Dopasuj pięć ramion gwiazdy.':'Dopasuj trzy świąteczne ozdoby.',equal(p.values,s.target));break;
 case 'ordered':
  if(id===2){add('Rozpal zimową latarenkę.',p.next>=1);add('Odszukaj ujawniony przez światło cień.',p.next>=2)}
  else add(id===7?'Odszukaj luźną deskę drewnianego mostu.':id===12?'Zbadaj pulsujący fragment obramowania areny.':'Odszukaj odmienną zimową ozdobę.',p.next===s.events.length);
  break;
 case 'frost':
  for(let n=1;n<=s.layers;n++)add('Usuń warstwę szronu '+n+' ze wszystkich pól.',p.remaining.every(v=>v<=s.layers-n));
  break;
 case 'fragments':add('Połącz pięć zebranych fragmentów wskazówki.',equal(p.slots,s.target));add('Odszukaj i zbadaj ukrytą skrytkę.',p.cache===true);break;
 case 'sequence':
  add(id===8?'Odtwórz właściwą melodię ośmiu dzwonów.':id===10?'Przesuń skrzynie w kolejności wynikającej ze wskazówki.':'Odtwórz kolejność trzech pulsujących znaków.',equal(p.values,s.target));break;
 case 'choice':add('Na podstawie wskazówek wybierz właściwą zaspę pod zaśnieżonym świerkiem.',p.found);break;
 case 'constellation':add('Ustaw pierścienie teleskopu według wskazówki.',equal(p.turns,s.target));add('Połącz punkty w prawidłowy gwiazdozbiór.',equal([...p.links].sort(),s.links));break;
 case 'set':add('Odszukaj i aktywuj wszystkie trzy znaki.',p.values.length===s.size);break;
 case 'two-zone':add('Zbadaj pierwszy fragment szyfru w strefie I.',p.zones.includes(0));add('Zbadaj drugi fragment szyfru w strefie II.',p.zones.includes(1));add('Połącz obie wskazówki i wpisz poprawny szyfr.',equal(p.code,s.target));break;
 case 'halves':add('Odszukaj pierwszą połowę świątecznego symbolu.',p.parts.includes(0));add('Odszukaj drugą połowę świątecznego symbolu.',p.parts.includes(1));add('Połącz obie części w jeden symbol.',p.joined);break;
 case 'arcade-task':add('Odszukaj ukryty symbol w świątecznym Arcade.',p.symbol);add('Ukończ rzeczywiste wyzwanie Stack Tower: pięć bloków.',p.completed);break;
 case 'arcade-puzzle':add('Ukończ wyznaczone wyzwanie Flow Free.',p.completed);add('Dopasuj trzy znaki po ukończeniu wyzwania.',p.completed&&equal(p.values,s.target));break;
 }
 // Corrupt local puzzle progress cannot be reported as completed.
 if(!valid)for(let i=g.requires.length;i<tasks.length;i++)tasks[i].done=false;
 const completed=tasks.filter(t=>t.done).length,total=tasks.length;
 return {completed,total,tasks,complete:valid&&completed===total&&solved(id,p)};
}

module.exports={specs,initial,solved,step,createPuzzleEngine,taskSummary};
