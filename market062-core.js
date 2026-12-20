'use strict';
function createMarket062({getState,persist,roster,cosmetics,arcadeIds=[],rng=Math.random,now=()=>Date.now()}){
 const tiers=['Zwykła','Rzadka','Epicka','Legendarna','Mityczna','Egzotyczna','Omega'];
 const names=['Aurora','Pulsar','Pryzmat','Korona','Nadprzestrzeń','Horyzont'],prices=[150,280,500,850,1400,2400],saleValues=[25,45,80,140,230,380,600];
 const defs=names.map((name,i)=>({id:'c'+i,name,wallet:'coins',price:prices[i],kind:'ball',groups:[{rarity:tiers[i],weight:75},{rarity:tiers[i+1],weight:25}]}));
 defs.push({id:'cosmetic',name:'Widmo',wallet:'gems',price:80,kind:'cosmetic'},{id:'arcade',name:'Kapsuła Arcade',wallet:'arcadePoints',price:250,kind:'arcade'});
 const clone=v=>JSON.parse(JSON.stringify(v)),map=new Map(roster.map(p=>[p.id,p])),known=id=>defs.find(x=>x.id===id),number=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const fresh=()=>({version:1,next:1,chests:[],history:[],awarded:[]});
 function data(s=getState()){return s.extras.market062??=fresh()}
 const error=message=>({ok:false,error:message});let busy=false;
 function atomic(fn){
  if(busy)return error('Operacja w toku');busy=true;const s=getState();let before;
  try{before=clone({coins:s.coins,gems:s.gems,arcadePoints:s.arcadePoints,balls:s.balls,extras:s.extras});
   const result=fn(s,data(s));if(!result.ok)throw Error(result.error);
   if(!persist())throw Error('Zapis niedostępny — operacja cofnięta');return result
  }catch(e){if(before)for(const k of Object.keys(before))s[k]=before[k];return error(e.message||'Operacja nie powiodła się')}finally{busy=false}
 }
 function log(d,kind,c,details={}){d.history.unshift({kind,chest:c.id,type:c.type,at:now(),...details})}
 function add(d,type,source,details={}){const c={id:'M062-'+d.next++,type,source:String(source),at:now(),status:'stored'};d.chests.push(c);log(d,'acquired',c,details);return c}
 function groups(def,s=getState()){
  if(!def)return [];
  if(def.kind==='ball')return def.groups.map(g=>({...g,items:roster.filter(p=>p.rarity===g.rarity).map(p=>({kind:'ball',id:p.id,rarity:p.rarity}))})).filter(g=>g.items.length);
  if(def.kind==='arcade'){const items=arcadeIds.filter(id=>map.has(id)&&map.get(id).rarity==='Arcade').map(id=>({kind:'ball',id,rarity:'Arcade'}));return items.length?[{rarity:'Arcade',weight:100,items}]:[]}
  const items=cosmetics(s).filter(c=>!c.owned).map(c=>({kind:'cosmetic',id:c.id,rarity:c.rarity||'Kosmetyczna'}));
  return [...new Set(items.map(x=>x.rarity))].map(rarity=>({rarity,weight:1,items:items.filter(x=>x.rarity===rarity)}))
 }
 function odds(type,s=getState()){const def=known(type),gs=groups(def,s),sum=gs.reduce((a,g)=>a+g.weight,0);if(def?.kind==='ball'&&gs.length!==def.groups.length||!sum)return [];return gs.map(g=>({rarity:g.rarity,chance:g.weight/sum,items:g.items.map(r=>({...r,chance:g.weight/sum/g.items.length}))}))}
 function draw(type,s){const gs=odds(type,s);if(!gs.length)return null;const uniform=()=>Math.min(1-Number.EPSILON,Math.max(0,Number(rng())||0));let u=uniform(),g=gs.at(-1);for(const x of gs){u-=x.chance;if(u<0){g=x;break}}const item=g.items[Math.floor(uniform()*g.items.length)];return {kind:item.kind,id:item.id,rarity:item.rarity}}
 function quote(type){const def=known(type);if(!def)return null;const s=getState(),pool=odds(type,s);return {...clone(def),available:pool.length>0,affordable:number(s[def.wallet])>=def.price,odds:pool}}
 function purchase(type){return atomic((s,d)=>{const def=known(type);if(!def||!odds(type,s).length)return error('Brak dostępnej zawartości');if(number(s[def.wallet])<def.price)return error('Za mało waluty');if(def.kind==='cosmetic'&&d.chests.filter(c=>c.type===type&&c.status!=='claimed').length>=odds(type,s).flatMap(g=>g.items).length)return error('Wszystkie pozostałe kosmetyki są już zarezerwowane przez posiadane skrzynie');s[def.wallet]-=def.price;return {ok:true,chest:clone(add(d,type,'Sklep',{wallet:def.wallet,cost:def.price}))}})}
 function stageAward(type,source,eventId,s=getState()){if(typeof eventId!=='string'||!eventId.trim())return error('Brak identyfikatora nagrody');const d=data(s);if(d.awarded.includes(eventId))return error('Nagroda już zapisana');if(!known(type)||!odds(type,s).length)return error('Brak dostępnej zawartości');d.awarded.push(eventId);return {ok:true,chest:clone(add(d,type,source,{eventId}))}}
 function award(type,source,eventId){return atomic(s=>stageAward(type,source,eventId,s))}
 function stageHistory(kind,label,cost,details={}){if(!['upgrade','legacy-credit'].includes(kind)||typeof label!=='string'||!Number.isSafeInteger(cost)||cost<0)throw Error('Nieprawidłowy wpis historii');data().history.unshift({kind,type:label,cost,wallet:'coins',at:now(),...details});}
 function validate(raw){if(!raw||raw.version!==1||!Number.isSafeInteger(raw.next)||raw.next<1||!Array.isArray(raw.chests)||!Array.isArray(raw.history)||!Array.isArray(raw.awarded))throw Error('Nieprawidłowy zapis skrzyń');const ids=new Set();for(const c of raw.chests){if(!c||!/^M062-[1-9][0-9]*$/.test(c.id)||ids.has(c.id)||Number(c.id.slice(5))>=raw.next||!known(c.type)||!['stored','pending','claimed'].includes(c.status)||typeof c.source!=='string'||!Number.isFinite(c.at))throw Error('Nieprawidłowa skrzynia');ids.add(c.id);if(c.status!=='stored'){const r=c.reward;if(!r||!['ball','cosmetic'].includes(r.kind))throw Error('Brak zapisanej nagrody');if(r.kind==='ball'){const p=map.get(r.id),d=known(c.type);if(!p||p.rarity!==r.rarity||!(d.kind==='arcade'?arcadeIds.includes(r.id):d.kind==='ball'&&d.groups.some(g=>g.rarity===r.rarity)))throw Error('Nieprawidłowa pula nagród')}else if(known(c.type).kind!=='cosmetic'||!cosmetics(getState()).some(x=>x.id===r.id))throw Error('Nieprawidłowy kosmetyk')}}if(!raw.awarded.every(v=>typeof v==='string')||new Set(raw.awarded).size!==raw.awarded.length||!raw.history.every(x=>x&&Number.isFinite(x.at)&&['acquired','prepared','claimed','upgrade','legacy-credit'].includes(x.kind)))throw Error('Nieprawidłowa historia');return clone(raw)}

 function begin(id){const c=data().chests.find(c=>c.id===id);if(c?.status==='pending')return {ok:true,chest:clone(c),resumed:true};return atomic((s,d)=>{const c=d.chests.find(c=>c.id===id);if(!c||c.status!=='stored')return error('Skrzynia niedostępna');if(c.type==='cosmetic'&&d.chests.some(x=>x.type==='cosmetic'&&x.status==='pending'))return error('Najpierw odbierz poprzedni kosmetyk');const reward=draw(c.type,s);if(!reward)return error('Pula nagród niedostępna');c.reward=reward;c.status='pending';log(d,'prepared',c);return {ok:true,chest:clone(c)}})}
 function duplicateValue(id){const p=map.get(id);return p?.rarity==='Arcade'?80:saleValues[tiers.indexOf(p?.rarity)]||0}
 function claim(id,choice){return atomic((s,d)=>{const c=d.chests.find(c=>c.id===id);if(!c||c.status!=='pending'||!c.reward)return error('Nagroda nie jest gotowa');const reward=c.reward;let outcome,coins=0;
  if(reward.kind==='ball'){if(!map.has(reward.id))return error('Nieznana kulka');if(s.balls.includes(reward.id)){if(choice!=='keep'&&choice!=='coins')return error('Wybierz sposób odbioru duplikatu');if(choice==='keep'){s.extras.dupes[reward.id]=number(s.extras.dupes[reward.id])+1;outcome='duplicate'}else{coins=duplicateValue(reward.id);if(!Number.isSafeInteger(s.coins+coins))return error('Limit monet');s.coins+=coins;outcome='exchange'}}else{s.balls.push(reward.id);outcome='new-ball'}}
  else{const x=cosmetics(s).find(x=>x.id===reward.id);if(!x)return error('Nieznany kosmetyk');if(x.owned)return error('Kosmetyk został wcześniej zdobyty. Wymaga odzyskania transakcji.');if(x.system==='legacy')s.extras.skins.push(x.value);else if(x.system==='preview')(s.extras.testV8Skins??=[]).push(x.value);else return error('Nieobsługiwany kosmetyk');outcome='new-cosmetic'}
  c.status='claimed';c.claimedAt=now();c.outcome=outcome;log(d,'claimed',c,{reward:clone(reward),outcome,coins});return {ok:true,chest:clone(c),outcome,coins}
 })}
 return Object.freeze({definitions:()=>clone(defs),quote,purchase,award,stageAward,stageHistory,validate,begin,claim,duplicateValue,snapshot:()=>clone(data())});
}
if(typeof module!=='undefined'&&module.exports)module.exports=createMarket062;
