/* P06.9: bind the new core to the real NEXUS profile and verified event lifecycle.
   No existing gift UI is replaced until all new scene and asset adapters are ready. */
const NexusChristmasGiftRuntime69=(()=>{
 'use strict';
 const Gifts=NexusChristmasModules69.require('./christmas-gifts.cjs');
 const Puzzles=NexusChristmasModules69.require('./christmas-puzzles.cjs');
 const Store=NexusChristmasModules69.require('./christmas-player-store.cjs');
 const Gate=NexusChristmasModules69.require('./christmas-entry-gate.cjs');
 const Returns=NexusChristmasModules69.require('./christmas-return-gifts.cjs').createStore({storage:localStorage});
 const atHome=()=>{const orbit=document.querySelector('#orbit61');return !!orbit&&!orbit.hidden&&orbit.getClientRects().length>0&&!document.body.classList.contains('match-active')&&!document.querySelector('#cxOrbit[open],#christmas59[open],#cx70Sector[open],#cxTransit[open]')};
 const visibleZone=()=>{
  if(document.body.classList.contains('match-active')||document.querySelector('#cxTransit[open]'))return null;
  const visible=e=>!!e&&e.getClientRects().length>0;
  const sector=document.querySelector('#cx70Sector[open] [data-cx70-zone]');if(visible(sector))return sector.dataset.cx70Zone;
  if(visible(document.querySelector('#christmas59[open] #cxExpedition .cx-map')))return 'expedition';
  if(!document.querySelector('#christmas59[open]')&&visible(document.querySelector('#cxOrbit[open] .xo-stage')))return 'orbit';
  return atHome()?'main-orbit':null;
 };
 const store=Store.bindNexusProfile({getState:()=>state,setState:v=>{state=v},save:()=>save(),readDurable:()=>JSON.parse(localStorage.getItem(KEY)||'null'),
  resolveBall:name=>{const p=BVB.roster.find(p=>p.name===name&&p.rarity==='Eventowa');return p&&BALL_SPRITES[p.id+'1']?p.id:null},
  resolveSkin:name=>SKINS.find(k=>k[0]===name)?.[0]??null});
 const previewGate=Gate.createEntryGate({getTransit:()=>({active:window.NexusChristmasTransit.inspect(),last:window.NexusChristmasTransit.last}),getSpawned:()=>window.NexusChristmasSecrets.inspect().spawned,getVisibleZone:visibleZone});
 // Arena previews are information only; native round authorization is separate.
 const access=(id,ctx)=>{const site=window.NexusChristmasOrbit?.inspectionSite(id);if(site&&window.NexusChristmasOrbit.inspect().inspection.active!==site.object)return false;return !(id>=12&&id<=18)&&(!(id===19||id===20)||window.NexusChristmasSectors70?.canAccess(id)===true)&&previewGate(id,ctx)};
 const canRoundPuzzle=id=>Number.isInteger(id)&&id>=12&&id<=18&&window.NexusChristmasRounds76?.has(id)===true&&!document.querySelector('#cxTransit[open],#cxOrbit[open],#cx70Sector[open],#christmas59[open]')&&(document.body.classList.contains('match-active')||atHome()&&Returns.has(id));
 const engine=Puzzles.createPuzzleEngine({storage:store,access,roundAccess:id=>canRoundPuzzle(id),returnAccess:id=>atHome()&&Returns.has(id),arcadeProof:(id,proof)=>window.NexusChristmasGiftUI70?.arcadeProof(id,proof)===true});
 function recoverRoundReturns(){
  if(!atHome())return;
  const round=window.NexusChristmasRounds76;
  if(!round)return;
  const delivered=Returns.inspect().returned;
  const roundIds=Object.keys(round.inspect().saved.found).map(Number).filter(id=>id>=12&&id<=18&&round.has(id));
  const arcadeIds=window.NexusChristmasSectors70?.foundIds()||[];
  const missing=[...roundIds,...arcadeIds].filter(id=>!delivered.includes(id));
  if(!missing.length)return;
  for(const id of missing)Returns.discover(id);
  Returns.finish(window.NexusChristmasSecrets.inspect().spawned,engine.snapshot());
 }
 const context=()=>({zone:visibleZone(),roundActive:document.body.classList.contains('match-active')});
 const refreshReward=r=>{if(r.ok&&r.reason==='claimed')try{renderStats()}catch{}return r};
 return Object.freeze({catalog:Gifts.gifts,inspect:engine.snapshot,earned:engine.earned,stars:store.stars,archive:engine.archive,progress:engine.progress,missing:engine.missing,
  act:(id,action)=>engine.act(id,action,context()),reveal:id=>engine.reveal(id,context()),claim:id=>refreshReward(engine.claim(id,context())),claimReturned:id=>refreshReward(engine.claimReturned(id,context())),replay:engine.replay,hint:engine.hint,
  recoverRoundReturns,canRoundPuzzle,roundAct:(id,action)=>engine.actRound(id,action,context()),roundReveal:id=>engine.revealRound(id,context()),
  atHome,returned:Returns.inspect,hasReturned:Returns.has,discover:id=>Returns.discover(id),finishReturn:()=>Returns.finish(window.NexusChristmasSecrets.inspect().spawned,engine.snapshot())});
})();
// Diagnostics are read-only; mutations are owned by the event UI.
window.NexusChristmasGifts69=Object.freeze({inspect:NexusChristmasGiftRuntime69.inspect,earned:NexusChristmasGiftRuntime69.earned,stars:NexusChristmasGiftRuntime69.stars});
