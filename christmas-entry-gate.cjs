'use strict';
// Contract derived from P06.8's actual NexusChristmasTransit / Secrets APIs.
const {gifts}=require('./christmas-gifts.cjs');
const originalSites=Object.freeze({1:'o1',2:'e1',3:'o2',4:'e2',5:'o3',6:'e3'});
function ready(entry){return !!entry&&entry.kind==='entry'&&entry.status==='ready'&&entry.ready===true&&entry.percent===100&&entry.completed===4&&entry.visual===12}
function createEntryGate({getTransit,getSpawned,getVisibleZone}={}){
 if([getTransit,getSpawned,getVisibleZone].some(f=>typeof f!=='function'))throw TypeError('Wymagany rzeczywisty stan przejścia i lokacji');
 return (id,ctx)=>{
  const gift=gifts.find(g=>g.id===id);if(!gift||!ctx||ctx.zone!==gift.zone)return false;
  const t=getTransit();if(!t||t.active!==null||!ready(t.last))return false;
  if(getVisibleZone()!==gift.zone)return false;
  if(gift.zone.startsWith('arena-')&&ctx.roundActive!==false)return false;
  const site=originalSites[id];if(site){const spawned=getSpawned();if(!Array.isArray(spawned)||!spawned.includes(site))return false}
  return true;
 };
}
module.exports={originalSites,ready,createEntryGate};
