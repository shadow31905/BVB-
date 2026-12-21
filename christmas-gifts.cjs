'use strict';
// NEXUS Christmas Event — domain module, independent from rendering.
// Integrate with the game through an atomic, synchronous save adapter.
const raw = [
 [1,'Lodowy lampion','orbit','align-three-snowflake',[],0,0,150,['Lodowy Strażnik'],[]],
 [2,'Zimowa latarenka','expedition','light-and-shadow',[],0,0,100,[],[]],
 [3,'Fioletowy kryształ','orbit','align-three-crystals',[],0,0,0,['Ametyst Świąteczny'],[]],
 [4,'Śnieżny kryształ','expedition','remove-frost',[],0,0,0,[],['Lodowa Krystalizacja']],
 [5,'Złota gwiazdka','orbit','align-five-arms',[],0,0,0,[],['Złota Zorza']],
 [6,'Złoty lampion','expedition','final-five-fragments',[1,8,13,14,19],3000,500,500,['Świąteczny Władca','Gwiazda Polarna'],['Wieczna Zima'],5],
 [7,'Pod drewnianym mostem','expedition','loose-bridge-span',[],0,0,75,[],[],2],
 [8,'Przy dzwonnicy','expedition','eight-bells',[],0,0,0,['Świąteczny Dzwon'],[],3],
 [9,'Pod zaśnieżonym świerkiem','expedition','find-correct-snowdrift',[2,12,19],1000,150,150,['Śnieżny Duch'],['Szron'],4],
 [10,'Za skrzyniami pracowni','expedition','move-crates-in-order',[],600,100,0,[],[],3],
 [11,'Przy teleskopie obserwatorium','expedition','align-telescope-constellation',[3,8,16],1200,200,200,['Zimowa Kometa'],['Polarna Noc'],4],
 [12,'Arena I – strefa 1','arena-1','pulsing-edge-detail',[],0,0,75,[],[],2],
 [13,'Arena I – strefa 2','arena-1','activate-three-symbols',[],0,0,0,['Lodowy Wir'],[],3],
 [14,'Arena II – strefa 1','arena-2','inspect-winter-ornament',[],0,0,0,[],['Kryształowy Szron'],2],
 [15,'Arena II – strefa 2','arena-2','match-three-ornaments',[],0,0,0,[],['Świąteczna Girlanda'],3],
 [16,'Arena III – strefa 1','arena-3','three-pulsing-signs',[],0,0,125,[],[],3],
 [17,'Arena III – strefa 2','arena-3','decode-both-zones',[],1000,200,0,[],[],4],
 [18,'Arena IV','arena-4','join-two-symbol-halves',[],0,0,200,['Bałwan'],[],4],
 [19,'Świąteczne Arcade I','arcade-1','secret-symbol-and-task',[],0,0,0,[],['Neonowe Święta'],3],
 [20,'Świąteczne Arcade II','arcade-2','challenge-and-puzzle',[],1000,200,0,[],[],4]
];
const freeze = x => {if(x && typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const gifts=freeze(raw.map(([id,name,zone,mechanic,requires,coins,crystals,stars,balls,skins,difficulty])=>({id,name,zone,mechanic,requires,difficulty:difficulty??null,reward:{coins,crystals,stars,balls,skins},openingSeconds:id===6?[10,15]:[2,4],hintLimit:id===6?2:3})));
const byId=id=>{const g=gifts.find(g=>g.id===id);if(!g)throw new RangeError('Nieznany prezent');return g;};
const clone=x=>JSON.parse(JSON.stringify(x));
const fresh=()=>({version:1,revision:0,progress:{},revealed:[],claimed:[],hints:{}});
function assertState(s){
 if(!s||s.version!==1||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error('Nieobsługiwany lub uszkodzony zapis');
 for(const field of ['revealed','claimed']){const a=s[field];if(!Array.isArray(a)||new Set(a).size!==a.length)throw Error('Uszkodzona lista '+field);a.forEach(byId);}
 if(s.claimed.some(id=>!s.revealed.includes(id)))throw Error('Odbiór bez odkrycia');
 for(const id of s.revealed){if(!byId(id).requires.every(x=>s.claimed.includes(x)))throw Error('Brak wymaganych fragmentów');}
 for(const field of ['progress','hints']){const o=s[field];if(!o||typeof o!=='object'||Array.isArray(o))throw Error('Uszkodzone pole '+field);for(const [k,v] of Object.entries(o)){const g=byId(Number(k));if(String(g.id)!==k)throw Error('Nieprawidłowy klucz');if(field==='hints'&&(!Number.isInteger(v)||v<0||v>g.hintLimit))throw Error('Nieprawidłowa podpowiedź');}}
 return s;
}
function totals(ids=gifts.map(g=>g.id)){
 const t={coins:0,crystals:0,stars:0,balls:[],skins:[]};
 for(const id of [...new Set(ids)].sort((a,b)=>a-b)){const r=byId(id).reward;for(const k of ['coins','crystals','stars'])t[k]+=r[k];for(const k of ['balls','skins'])t[k].push(...r[k]);}
 t.balls=[...new Set(t.balls)];t.skins=[...new Set(t.skins)];return t;
}
function contextOK(g,ctx){return !!ctx&&ctx.zone===g.zone&&(!g.zone.startsWith('arena-')||ctx.roundActive===false);}
function createEngine({storage,key='nexus.christmas.gifts.v1',verify}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof verify!=='function')throw new TypeError('Wymagany adapter zapisu i walidator zagadek');
 // All mutations reread the saved state. One setItem commits the entire ledger.
 // This does not constitute cross-tab locking or atomic integration with a separate wallet.
 function read(){const v=storage.getItem(key);return v===null?fresh():assertState(JSON.parse(v));}
 function mutate(fn){const s=read(),r=fn(s);if(!r.changed)return r;s.revision++;assertState(s);storage.setItem(key,JSON.stringify(s));return r;}
 const denied=reason=>({ok:false,changed:false,reason});
 const result=reason=>({ok:true,changed:true,reason});
 function guard(g,s,ctx){if(!contextOK(g,ctx))return 'location';if(!g.requires.every(id=>s.claimed.includes(id)))return 'fragments';return null;}
 return Object.freeze({
  snapshot:()=>clone(read()),
  earned:()=>totals(read().claimed),
  saveProgress(id,progress,ctx){const g=byId(id);return mutate(s=>{const err=guard(g,s,ctx);if(err)return denied(err);if(s.revealed.includes(id))return denied('revealed');const encoded=JSON.stringify(progress);if(encoded===undefined||encoded.length>65536)throw Error('Nieprawidłowy lub zbyt duży postęp');s.progress[id]=JSON.parse(encoded);return result('saved');});},
  missing(id){const s=read();return byId(id).requires.filter(x=>!s.claimed.includes(x));},
  hint(id){const g=byId(id);return mutate(s=>{if(s.claimed.includes(id))return denied('claimed');const n=s.hints[id]||0;if(n>=g.hintLimit)return {ok:true,changed:false,level:n};s.hints[id]=n+1;return {...result('hint'),level:n+1};});},
  reveal(id,answer,ctx){const g=byId(id);return mutate(s=>{const err=guard(g,s,ctx);if(err)return denied(err);if(s.revealed.includes(id))return {ok:true,changed:false,reason:'already-revealed'};if(verify(g,clone(s.progress[id]??null),answer,ctx)!==true)return denied('incorrect');s.revealed.push(id);return result('revealed');});},
  claim(id,ctx){const g=byId(id);return mutate(s=>{const err=guard(g,s,ctx);if(err)return denied(err);if(s.claimed.includes(id))return {ok:true,changed:false,reason:'already-claimed',reward:null};if(!s.revealed.includes(id))return denied('hidden');s.claimed.push(id);return {...result('claimed'),reward:clone(g.reward)};});},
  replay(id){const g=byId(id);return read().claimed.includes(id)?{ok:true,reward:clone(g.reward),openingSeconds:[...g.openingSeconds],grantsReward:false}:denied('not-claimed');},
  archive(){const s=read();return gifts.map(g=>({id:g.id,name:g.name,claimed:s.claimed.includes(g.id),revealed:s.revealed.includes(g.id)}));}
 });
}
module.exports={gifts,totals,createEngine};
