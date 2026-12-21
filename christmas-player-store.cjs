'use strict';
// Adapter for the existing NEXUS profile fields (coins, gems, balls, extras.skins).
// The event ledger and all newly earned rewards must be written in one profile commit.
const {gifts}=require('./christmas-gifts.cjs');
const KEY='nexus.christmas.gifts.v1',FIELD='christmasGifts',STARS='christmasStars';
const byId=id=>gifts.find(g=>g.id===id);
const safe=x=>Number.isSafeInteger(x)&&x>=0;
const add=(a,b)=>{if(!safe(a)||!safe(b)||!safe(a+b))throw Error('Nieprawidłowa suma waluty');return a+b};
const array=a=>Array.isArray(a)&&a.every(x=>typeof x==='string');
const copy=x=>JSON.parse(JSON.stringify(x));
function validateLedger(l){
 if(!l||l.version!==1||!safe(l.revision))throw Error('Nieprawidłowy rejestr prezentów');
 for(const field of ['claimed','revealed'])if(!Array.isArray(l[field])||new Set(l[field]).size!==l[field].length||!l[field].every(id=>Number.isInteger(id)&&byId(id)))throw Error('Nieprawidłowa lista prezentów');
 if(!l.claimed.every(id=>l.revealed.includes(id)))throw Error('Odbiór bez odkrycia');
 if(!l.revealed.every(id=>byId(id).requires.every(x=>l.claimed.includes(x))))throw Error('Brak fragmentów');
 for(const f of ['progress','hints'])if(!l[f]||typeof l[f]!=='object'||Array.isArray(l[f]))throw Error('Nieprawidłowy postęp');
 return l;
}
function createPlayerStore({read,commit,resolveBall,resolveSkin}={}){
 if([read,commit,resolveBall,resolveSkin].some(f=>typeof f!=='function'))throw TypeError('Wymagany rzeczywisty adapter profilu i katalogu');
 function current(){const s=read();if(!s||s.version!==1||!safe(s.coins)||!safe(s.gems)||!array(s.balls)||!s.extras||!array(s.extras.skins)||!safe(s.extras[STARS]??0))throw Error('Nieprawidłowy profil NEXUS');return s}
 function registered(resolve,name,kind){const id=resolve(name);if(typeof id!=='string'||!id.trim())throw Error('Brak zarejestrowanej nagrody '+kind+': '+name);return id}
 return Object.freeze({
  getItem(key){if(key!==KEY)throw Error('Nieznany klucz');const l=current().extras[FIELD];return l==null?null:JSON.stringify(validateLedger(l))},
  setItem(key,value){
   if(key!==KEY)throw Error('Nieznany klucz');
   const before=current(),next=copy(before),incoming=validateLedger(JSON.parse(value)),old=next.extras[FIELD]??{revision:0,claimed:[],revealed:[]};
   if(next.extras[FIELD])validateLedger(old);
   if(incoming.revision!==old.revision+1)throw Error('Nieaktualna rewizja');
   if(!old.claimed.every(id=>incoming.claimed.includes(id))||!old.revealed.every(id=>incoming.revealed.includes(id)))throw Error('Niedozwolone cofnięcie odkrycia');
   const added=incoming.claimed.filter(id=>!old.claimed.includes(id));
   if(added.length>1)throw Error('Jedna transakcja może odebrać najwyżej jeden prezent');
   for(const id of added){
    if(!old.revealed.includes(id))throw Error('Odbiór wymaga osobnego odkrycia');
    const r=byId(id).reward;
    // Resolve the complete bundle before mutating any balance or inventory.
    const balls=r.balls.map(n=>registered(resolveBall,n,'kulka'));
    const skins=r.skins.map(n=>registered(resolveSkin,n,'skin'));
    next.coins=add(next.coins,r.coins);next.gems=add(next.gems,r.crystals);
    next.extras[STARS]=add(next.extras[STARS]??0,r.stars);
    next.balls=[...new Set([...next.balls,...balls])];next.extras.skins=[...new Set([...next.extras.skins,...skins])];
   }
   next.extras[FIELD]=copy(incoming);
   // commit must return true only after the single primary profile write succeeds.
   if(commit(next)!==true)throw Error('Nie udało się atomowo zapisać profilu');
  },
  stars(){return current().extras[STARS]??0}
 });
}
// Binding for the verified primary NEXUS save format. A synchronous save() may
// wrap collection notifications. If a wrapper fails after persistence, compare
// the durable ledger and reward fields before deciding whether to roll back.
function bindNexusProfile({getState,setState,save,readDurable,resolveBall,resolveSkin}){
 if([getState,setState,save,readDurable].some(f=>typeof f!=='function'))throw TypeError('Brak funkcji zapisu NEXUS');
 return createPlayerStore({read:getState,resolveBall,resolveSkin,commit(next){
  const previous=getState();setState(next);
  let result=false;try{result=save()===true}catch{}
  if(result)return true;
  try{const actual=readDurable();if(actual&&JSON.stringify(actual.extras?.[FIELD])===JSON.stringify(next.extras[FIELD])&&actual.coins===next.coins&&actual.gems===next.gems&&JSON.stringify(actual.balls)===JSON.stringify(next.balls)&&JSON.stringify(actual.extras?.skins)===JSON.stringify(next.extras.skins)&&(actual.extras?.[STARS]??0)===(next.extras[STARS]??0))return true}catch{}
  setState(previous);return false;
 }});
}
module.exports={KEY,FIELD,STARS,createPlayerStore,bindNexusProfile};
