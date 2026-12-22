/* P06.9: bind the new core to the real NEXUS profile and verified event lifecycle.
   No existing gift UI is replaced until all new scene and asset adapters are ready. */
const NexusChristmasGiftRuntime69=(()=>{
 'use strict';
 const Gifts=NexusChristmasModules69.require('./christmas-gifts.cjs');
 const Puzzles=NexusChristmasModules69.require('./christmas-puzzles.cjs');
 const Store=NexusChristmasModules69.require('./christmas-player-store.cjs');
 const Gate=NexusChristmasModules69.require('./christmas-entry-gate.cjs');
 const visibleZone=()=>{
  if(document.body.classList.contains('match-active')||document.querySelector('#cxTransit[open]'))return null;
  const visible=e=>!!e&&e.getClientRects().length>0;
  const sector=document.querySelector('#cx70Sector[open] [data-cx70-zone]');if(visible(sector))return sector.dataset.cx70Zone;
  if(visible(document.querySelector('#christmas59[open] #cxExpedition .cx-map')))return 'expedition';
  if(!document.querySelector('#christmas59[open]')&&visible(document.querySelector('#cxOrbit[open] .xo-stage')))return 'orbit';
  // P06.8 only opens the legacy Rewards, Market and Expedition sectors.
  // Arena and Arcade interactions remain disabled until their actual hosts exist.
  return null;
 };
 const store=Store.bindNexusProfile({getState:()=>state,setState:v=>{state=v},save:()=>save(),readDurable:()=>JSON.parse(localStorage.getItem(KEY)||'null'),
  resolveBall:name=>{const p=BVB.roster.find(p=>p.name===name&&p.rarity==='Eventowa');return p&&BALL_SPRITES[p.id+'1']?p.id:null},
  resolveSkin:name=>SKINS.find(k=>k[0]===name)?.[0]??null});
 const access=Gate.createEntryGate({getTransit:()=>({active:window.NexusChristmasTransit.inspect(),last:window.NexusChristmasTransit.last}),getSpawned:()=>window.NexusChristmasSecrets.inspect().spawned,getVisibleZone:visibleZone});
 const engine=Puzzles.createPuzzleEngine({storage:store,access,arcadeProof:(id,proof)=>window.NexusChristmasGiftUI70?.arcadeProof(id,proof)===true});
 const context=()=>({zone:visibleZone(),roundActive:document.body.classList.contains('match-active')});
 return Object.freeze({catalog:Gifts.gifts,inspect:engine.snapshot,earned:engine.earned,stars:store.stars,archive:engine.archive,progress:engine.progress,missing:engine.missing,
  act:(id,action)=>engine.act(id,action,context()),reveal:id=>engine.reveal(id,context()),claim:id=>{const r=engine.claim(id,context());if(r.ok&&r.reason==='claimed')try{renderStats()}catch{}return r},replay:engine.replay,hint:engine.hint});
})();
// Diagnostics are read-only; mutations are owned by the event UI.
window.NexusChristmasGifts69=Object.freeze({inspect:NexusChristmasGiftRuntime69.inspect,earned:NexusChristmasGiftRuntime69.earned,stars:NexusChristmasGiftRuntime69.stars});
