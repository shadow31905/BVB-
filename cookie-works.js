'use strict';
(function(root){
const MAX=1e100;
const defs=[
 ['cursor','Pomocnik',15,.1,'#a4b9d1'],['bakery','Piekarnia',100,1,'#cd995d'],['mill','Młyn',1100,8,'#bbad87'],['farm','Plantacja',12000,47,'#9bba76'],['factory','Fabryka',130000,260,'#90a5b4'],['lab','Laboratorium',1400000,1400,'#a7c7d7'],['reactor','Reaktor',20000000,7800,'#a9b5ed'],['station','Stacja orbitalna',330000000,44000,'#a3b8df'],['portal','Portal',5100000000,260000,'#ba9fd5'],['stellar','Gwiezdna kuźnia',75000000000,1600000,'#e1bd80']
].map(([id,name,cost,cps,color])=>Object.freeze({id,name,cost,cps,color}));

const safe=(v,max=MAX)=>Number.isFinite(v)&&v>=0?Math.min(max,v):0;
const tiers=[1,10,25], milestones=[100,1000,10000,100000,1000000,1e8,1e10,1e12];
const upgrades=defs.flatMap((d,i)=>tiers.map((n,j)=>({id:d.id+'-'+n,name:d.name+' · '+['Usprawnienie','Automatyzacja','Mistrzostwo'][j],kind:'production',index:i,requires:n,cost:d.cost*[20,100,750][j],mult:2,description:'Podwaja produkcję tego generatora.'}))).concat([1,2,3,4,5].map((n,i)=>({id:'hand-'+n,name:['Lepsza receptura','Podwójna porcja','Mistrz pieczenia','Doskonałe ciasto','Wielka partia'][i],kind:'hand',index:-1,requires:10**n,cost:100*10**(i*2),mult:2,description:'Podwaja siłę ręcznego kliknięcia.'})));
for(let i=0;i<10;i++){
 const d=defs[i], other=(i+1)%10;
 upgrades.push({id:'discount-'+d.id,name:d.name+' · Umowa dostaw',kind:'discount',index:i,requires:15,cost:d.cost*180,mult:.85,description:'Cena kolejnych zakupów tego generatora −15%.'});
 upgrades.push({id:'synergy-'+d.id,name:d.name+' × '+defs[other].name,kind:'synergy',index:i,other,requires:10,otherRequires:5,cost:Math.max(d.cost,defs[other].cost)*80,mult:.015,description:'Produkcja +1,5% za każdy generator partnerski (maks. +150%).'});
}
for(let i=0;i<5;i++){
 const n=i+1,cost=1000*20**i,req=50*5**i;
 upgrades.push({id:'crit-chance-'+n,name:'Precyzja '+n,kind:'chance',index:-1,requires:req,cost,mult:.04,description:'Szansa na krytyczne ręczne kliknięcie +4 pkt proc.'});
 upgrades.push({id:'crit-power-'+n,name:'Impuls '+n,kind:'critPower',index:-1,requires:req*2,cost:cost*2,mult:.5,description:'Mnożnik krytyczny +0,5.'});
 upgrades.push({id:'global-'+n,name:'Sieć produkcyjna '+n,kind:'global',index:-1,requires:20*3**i,cost:cost*3,mult:.15,description:'Globalna produkcja +15%.'});
 upgrades.push({id:'event-'+n,name:'Katalizator '+n,kind:'duration',index:-1,requires:2*n,cost:cost*4,mult:5,description:'Każdy aktywny bonus trwa o 5 s dłużej.'});
}
const eventDefs=[{id:'rush',name:'Złota receptura',description:'Ręczne kliknięcia ×4',duration:20},{id:'factory',name:'Fala produkcji',description:'Produkcja ×3',duration:25},{id:'festival',name:'Festiwal wypieków',description:'Kliknięcia ×2 i produkcja ×2',duration:30}];
const achievements=milestones.map(n=>({id:n,kind:'total',target:n,name:'Upiecz '+n.toLocaleString('pl-PL')+' ciastek'}));
for(const [kind,values,label] of [['clicks',[10,100,500,2000,10000,50000],'Ręczne kliknięcia'],['buildings',[1,10,25,75,200,500],'Posiadane generatory'],['upgrades',[1,10,25,50,75],'Kupione ulepszenia'],['events',[1,3,10,25,50],'Aktywowane wydarzenia']])for(const target of values)achievements.push({id:kind+'-'+target,kind,target,name:label+': '+target});
class CookieWorks{
 constructor(raw){raw=raw||{};this.balance=safe(raw.balance);this.total=Math.max(this.balance,safe(raw.total));this.clicks=Math.floor(safe(raw.clicks,Number.MAX_SAFE_INTEGER));this.owned=defs.map((d,i)=>Math.floor(safe(raw.owned?.[i],2000)));this.upgrades=new Set(Array.isArray(raw.upgrades)?raw.upgrades.filter(x=>upgrades.some(u=>u.id===x)):[]);this.seconds=safe(raw.seconds,1e12);this.spent=safe(raw.spent);this.events=Math.floor(safe(raw.events,1e9));this.eventClock=safe(raw.eventClock,60);this.eventRemaining=safe(raw.eventRemaining,120);this.eventId=eventDefs.some(x=>x.id===raw.eventId)?raw.eventId:null;if(!this.eventId)this.eventRemaining=0;this.achieved=new Set(Array.isArray(raw.achieved)?raw.achieved.filter(x=>achievements.some(a=>a.id===x)):[]);this.checkAchievements()}
 get buildings(){return this.owned.reduce((a,b)=>a+b,0)}
 sum(kind){return upgrades.filter(u=>u.kind===kind&&this.upgrades.has(u.id)).reduce((a,u)=>a+u.mult,0)}
 get bonus(){return this.eventRemaining>0?this.eventId:null}
 get clickPower(){return 2**upgrades.filter(u=>u.kind==='hand'&&this.upgrades.has(u.id)).length*(this.bonus==='rush'?4:this.bonus==='festival'?2:1)}
 get criticalChance(){return this.sum('chance')}
 get criticalMultiplier(){return 2+this.sum('critPower')}
 rate(i){if(!defs[i])return 0;let v=defs[i].cps*2**upgrades.filter(u=>u.kind==='production'&&u.index===i&&this.upgrades.has(u.id)).length;const s=upgrades.find(u=>u.kind==='synergy'&&u.index===i&&this.upgrades.has(u.id));if(s)v*=1+Math.min(1.5,this.owned[s.other]*s.mult);return v*(1+this.sum('global'))*(this.bonus==='factory'?3:this.bonus==='festival'?2:1)}
 get cps(){return Math.min(MAX,this.owned.reduce((sum,n,i)=>sum+n*this.rate(i),0))}
 checkAchievements(){const fresh=achievements.filter(a=>(a.kind==='upgrades'?this.upgrades.size:this[a.kind])>=a.target&&!this.achieved.has(a.id)).map(a=>a.id);fresh.forEach(x=>this.achieved.add(x));return fresh}
 earn(n){n=safe(n);this.balance=Math.min(MAX,this.balance+n);this.total=Math.min(MAX,this.total+n);return this.checkAchievements()}
 click(random=Math.random){this.clicks=Math.min(Number.MAX_SAFE_INTEGER,this.clicks+1);const critical=this.criticalChance>0&&random()<this.criticalChance;this.lastClick={critical,amount:this.clickPower*(critical?this.criticalMultiplier:1)};return this.earn(this.lastClick.amount)}
 tick(dt){if(!Number.isFinite(dt)||dt<=0)return [];dt=Math.min(dt,1);this.seconds+=dt;const boosted=Math.min(dt,this.eventRemaining);let n=this.cps*boosted;this.eventRemaining=Math.max(0,this.eventRemaining-boosted);if(!this.eventRemaining)this.eventId=null;n+=this.cps*(dt-boosted);this.eventClock=Math.min(60,this.eventClock+dt);return this.earn(n)}
 get nextEvent(){return eventDefs[this.events%eventDefs.length]}
 get eventReady(){return this.eventClock>=60&&!this.bonus&&this.clicks>=10}
 activateEvent(){if(!this.eventReady)return false;const d=this.nextEvent;this.eventId=d.id;this.eventRemaining=d.duration+this.sum('duration');this.eventClock=0;this.events++;this.checkAchievements();return true}
 quote(i,n){if(!Number.isInteger(i)||!defs[i]||![1,10,100].includes(n)||this.owned[i]+n>2000)return Infinity;const discount=this.upgrades.has('discount-'+defs[i].id)?.85:1;let sum=0;for(let j=0;j<n;j++){sum+=Math.ceil(defs[i].cost*discount*1.15**(this.owned[i]+j));if(sum>MAX)return Infinity}return sum}
 buy(i,n){const price=this.quote(i,n);if(!Number.isFinite(price)||this.balance<price)return false;this.balance-=price;this.spent=Math.min(MAX,this.spent+price);this.owned[i]+=n;this.checkAchievements();return true}
 requirement(u){switch(u.kind){case 'production':case 'discount':return this.owned[u.index]>=u.requires;case 'synergy':return this.owned[u.index]>=u.requires&&this.owned[u.other]>=u.otherRequires;case 'global':return this.buildings>=u.requires;case 'duration':return this.events>=u.requires;default:return this.clicks>=u.requires}}
 available(u){return !this.upgrades.has(u.id)&&this.requirement(u)}
 upgrade(id){const u=upgrades.find(x=>x.id===id);if(!u||!this.available(u)||this.balance<u.cost)return false;this.balance-=u.cost;this.spent=Math.min(MAX,this.spent+u.cost);this.upgrades.add(id);this.checkAchievements();return true}
 snapshot(){return {balance:this.balance,total:this.total,clicks:this.clicks,owned:[...this.owned],upgrades:[...this.upgrades],seconds:this.seconds,spent:this.spent,achieved:[...this.achieved],events:this.events,eventClock:this.eventClock,eventRemaining:this.eventRemaining,eventId:this.eventId,cps:this.cps,clickPower:this.clickPower}}
}
root.CookieWorks=CookieWorks;root.CookieDefs=defs;root.CookieUpgrades=upgrades;root.CookieMilestones=milestones;root.CookieAchievements=achievements;root.CookieEvents=eventDefs;
})(typeof module!=='undefined'&&module.exports?module.exports:window);
