'use strict';
(function(root){
const MAX=1e100;
const defs=[
 ['cursor','Pomocnik',15,.1,'#a4b9d1'],['bakery','Piekarnia',100,1,'#cd995d'],['mill','Młyn',1100,8,'#bbad87'],['farm','Plantacja',12000,47,'#9bba76'],['factory','Fabryka',130000,260,'#90a5b4'],['lab','Laboratorium',1400000,1400,'#a7c7d7'],['reactor','Reaktor',20000000,7800,'#a9b5ed'],['station','Stacja orbitalna',330000000,44000,'#a3b8df'],['portal','Portal',5100000000,260000,'#ba9fd5'],['stellar','Gwiezdna kuźnia',75000000000,1600000,'#e1bd80']
].map(([id,name,cost,cps,color])=>Object.freeze({id,name,cost,cps,color}));
const safe=(v,max=MAX)=>Number.isFinite(v)&&v>=0?Math.min(max,v):0;
const tiers=[1,10,25], milestones=[100,1000,10000,100000,1000000,1e8,1e10,1e12];
const upgrades=defs.flatMap((d,i)=>tiers.map((n,j)=>({id:d.id+'-'+n,name:d.name+' · '+['Usprawnienie','Automatyzacja','Mistrzostwo'][j],index:i,requires:n,cost:d.cost*[20,100,750][j],mult:2}))).concat([1,2,3,4,5].map((n,i)=>({id:'hand-'+n,name:['Lepsza receptura','Podwójna porcja','Mistrz pieczenia','Doskonałe ciasto','Wielka partia'][i],index:-1,requires:10**n,cost:100*10**(i*2),mult:2})));
class CookieWorks{
 constructor(raw){raw=raw||{};this.balance=safe(raw.balance);this.total=Math.max(this.balance,safe(raw.total));this.clicks=Math.floor(safe(raw.clicks,Number.MAX_SAFE_INTEGER));this.owned=defs.map((d,i)=>Math.floor(safe(raw.owned?.[i],2000)));this.upgrades=new Set(Array.isArray(raw.upgrades)?raw.upgrades.filter(x=>upgrades.some(u=>u.id===x)):[]);this.seconds=safe(raw.seconds,1e12);this.spent=safe(raw.spent);this.achieved=new Set(Array.isArray(raw.achieved)?raw.achieved.filter(x=>milestones.includes(x)):[]);for(const n of milestones)if(this.total>=n)this.achieved.add(n)}
 get clickPower(){return 2**upgrades.filter(u=>u.index===-1&&this.upgrades.has(u.id)).length}
 rate(i){return defs[i].cps*2**upgrades.filter(u=>u.index===i&&this.upgrades.has(u.id)).length}
 get cps(){return Math.min(MAX,this.owned.reduce((sum,n,i)=>sum+n*this.rate(i),0))}
 earn(n){n=safe(n);this.balance=Math.min(MAX,this.balance+n);this.total=Math.min(MAX,this.total+n);const fresh=milestones.filter(v=>this.total>=v&&!this.achieved.has(v));fresh.forEach(v=>this.achieved.add(v));return fresh}
 click(){this.clicks=Math.min(Number.MAX_SAFE_INTEGER,this.clicks+1);return this.earn(this.clickPower)}
 tick(dt){if(!Number.isFinite(dt)||dt<=0)return [];dt=Math.min(dt,1);this.seconds+=dt;return this.earn(this.cps*dt)}
 quote(i,n){if(!defs[i]||![1,10,100].includes(n)||this.owned[i]+n>2000)return Infinity;let sum=0;for(let j=0;j<n;j++){sum+=Math.ceil(defs[i].cost*1.15**(this.owned[i]+j));if(sum>MAX)return Infinity}return sum}
 buy(i,n){const price=this.quote(i,n);if(!Number.isFinite(price)||this.balance<price)return false;this.balance-=price;this.spent=Math.min(MAX,this.spent+price);this.owned[i]+=n;return true}
 available(u){return !this.upgrades.has(u.id)&&(u.index===-1?this.clicks>=u.requires:this.owned[u.index]>=u.requires)}
 upgrade(id){const u=upgrades.find(x=>x.id===id);if(!u||!this.available(u)||this.balance<u.cost)return false;this.balance-=u.cost;this.spent=Math.min(MAX,this.spent+u.cost);this.upgrades.add(id);return true}
 snapshot(){return {balance:this.balance,total:this.total,clicks:this.clicks,owned:[...this.owned],upgrades:[...this.upgrades],seconds:this.seconds,spent:this.spent,achieved:[...this.achieved],cps:this.cps,clickPower:this.clickPower}}
}
root.CookieWorks=CookieWorks;root.CookieDefs=defs;root.CookieUpgrades=upgrades;root.CookieMilestones=milestones;
})(typeof module!=='undefined'&&module.exports?module.exports:window);
