const createMarket062=require('../market062-core.js');
function testMarket062(factory,assert){
 const roster=[...['Zwykła','Rzadka','Epicka','Legendarna','Mityczna','Egzotyczna','Omega'].flatMap((rarity,i)=>[0,1,2].map(j=>({id:'b'+i+j,rarity}))),{id:'secret',rarity:'Sekretna'},{id:'level',rarity:'Specjalna'},{id:'arc1',rarity:'Arcade'}];
 const initial={coins:10000,gems:200,arcadePoints:500,balls:['b00'],extras:{dupes:{},skins:[],upgrades:{b00:3},evolved:['b00'],solved:['secret']}};
 let state=JSON.parse(JSON.stringify(initial)),saved=JSON.stringify(state),shouldSave=true,seq=[0,0],draws=0;
 const make=()=>factory({getState:()=>state,persist:()=>{if(!shouldSave)return false;saved=JSON.stringify(state);return true},roster,arcadeIds:['arc1'],cosmetics:s=>[{id:'skin1',value:'Lazur',system:'legacy',owned:s.extras.skins.includes('Lazur')}],rng:()=>{draws++;return seq.shift()??0},now:()=>1700000000000});
 let m=make();assert(m.definitions().length===8,'eight definitions');
 for(let i=0;i<6;i++){const q=m.quote('c'+i);assert(q.odds.length===2,'adjacent rarity '+i);assert(Math.abs(q.odds.reduce((a,g)=>a+g.chance,0)-1)<1e-10,'normalized rarity');assert(q.odds.every(g=>g.items.every(x=>Math.abs(x.chance-g.chance/g.items.length)<1e-10)),'equal within rarity');assert(q.odds.flatMap(g=>g.items).every(x=>!['secret','level','arc1'].includes(x.id)),'excluded specials')}
 const old=state.coins,p=m.purchase('c0');assert(p.ok&&state.coins===old-150,'debit once');assert(state.balls.length===1,'purchase does not grant');
 state=JSON.parse(saved);m=make();assert(m.snapshot().chests[0].id===p.chest.id,'inventory reload');
 const a=m.begin(p.chest.id);assert(a.ok&&a.chest.reward.id==='b00','first draw saved');assert(draws===2,'two-stage draw');
 state=JSON.parse(saved);m=make();assert(m.begin(p.chest.id).resumed&&draws===2,'resume without reroll');assert(!m.claim(p.chest.id).ok,'duplicate decision required');
 assert(m.claim(p.chest.id,'keep').ok&&state.extras.dupes.b00===1,'duplicate kept');assert(!m.claim(p.chest.id,'coins').ok&&state.extras.dupes.b00===1,'no double claim');
 const p2=m.purchase('c0');seq=[0,0];assert(m.begin(p2.chest.id).ok,'second open');let before=state.coins;assert(m.claim(p2.chest.id,'coins').ok&&state.coins===before+25,'duplicate exchange');
 const p3=m.purchase('c0');seq=[.9,.9];assert(m.begin(p3.chest.id).chest.reward.id==='b12','second rarity selection');assert(m.claim(p3.chest.id).ok&&state.balls.includes('b12'),'new ball');
 const cosmetic=m.purchase('cosmetic');assert(cosmetic.ok&&state.gems===120,'cosmetic currency');assert(!m.purchase('cosmetic').ok,'no oversell');assert(m.begin(cosmetic.chest.id).ok&&m.claim(cosmetic.chest.id).ok&&state.extras.skins.includes('Lazur'),'owned skin');assert(!m.purchase('cosmetic').ok,'empty pool cannot be bought');
 const arcade=m.purchase('arcade');assert(arcade.ok&&state.arcadePoints===250,'arcade wallet');assert(m.begin(arcade.chest.id).chest.reward.id==='arc1'&&m.claim(arcade.chest.id).ok,'exclusive arcade reward');
 const gift=m.award('c0','Mecz','match:1');assert(gift.ok&&!m.award('c0','Mecz','match:1').ok,'idempotent award');
 const beforeFail=JSON.stringify(state);shouldSave=false;assert(!m.purchase('c1').ok,'save failure reported');assert(JSON.stringify(state)===beforeFail,'rollback');shouldSave=true;
 assert(state.extras.upgrades.b00===3&&state.extras.evolved[0]==='b00'&&state.extras.solved[0]==='secret','old progression untouched');
 assert(m.snapshot().history.some(x=>x.kind==='claimed')&&m.snapshot().history.some(x=>x.kind==='acquired'),'unified history');
 return 'PASS: 8 definitions, 6 normalized pools, save/reload, pending reward, idempotency, duplicate exchange, cosmetics, arcade fixture, rollback and old progression';
}
let n=0;console.log(testMarket062(createMarket062,(c,m)=>{n++;if(!c)throw Error(m)}));console.log('Assertions:',n);
