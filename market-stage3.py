from pathlib import Path
import hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P06_2_MARKET_CANDIDATE.html'
out=root/'BVB_NEXUS_V61_WEB_P06_2_ECONOMY_CANDIDATE.html'
s=src.read_bytes().decode('utf-8')
def replace(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:120],s.count(a),n)
 s=s.replace(a,b)
# Reward hooks live inside the original settlement and claim transactions, before their native save.
replace("p.earned.push(a.id);reward.achievements.push(a.name);bonus(a.name,a.coins,a.gems,a.xp);","p.earned.push(a.id);reward.achievements.push(a.name);bonus(a.name,a.coins,a.gems,a.xp);if(window.NexusMarket062.stageAward('c1','Osiągnięcie: '+a.name,'achievement:'+a.id).ok)reward.bonuses.push('Skrzynia Pulsar · osiągnięcie');")
replace("p.history=p.history.slice(0,12);reward.saved=save();","p.history=p.history.slice(0,12);{const tournament=record.v53Mode==='tournament'&&won;const t=tournament?'c1':'c0';if(window.NexusMarket062.stageAward(t,tournament?'Wygrany turniej':'Ukończony mecz','match:'+p.matches).ok)reward.bonuses.push('Skrzynia '+(tournament?'Pulsar':'Aurora')+' · Ekwipunek')}reward.saved=save();")
replace("v.claimed=true;state.coins+=m[4];save();renderStats();renderProfile()","v.claimed=true;state.coins+=m[4];window.NexusMarket062.stageAward(m[0]==='daily'?'c0':'c1','Misja: '+m[2],'mission:'+missionKey(m));save();renderStats();renderProfile()")
replace("${v.n}/${m[3]} · ${m[4]} monet</span>","${v.n}/${m[3]} · ${m[4]} monet + skrzynia ${m[0]==='daily'?'Aurora':'Pulsar'}</span>")
replace("else if(mode===0)s.unlocked=Math.max(s.unlocked,i+1);","else if(mode===0){if(s.unlocked<=i)window.NexusMarket062.stageAward(i===story.length-1?'c3':'c2','Kampania: '+m[0],'campaign:'+i);s.unlocked=Math.max(s.unlocked,i+1);}")
replace("seasonXP(10*(t+1));persist();renderStats();return true;}","seasonXP(10*(t+1));window.NexusMarket062.stageAward(t>=3?'c2':'c1','Osiągnięcie: '+def.name,'v53-ach:'+key);persist();renderStats();return true;}")
# Keep native tree node topology, bonuses, gates and prior purchases. New purchases use coins.
replace("function buy(id,nid){if(!visible(by(id)))return false;let t=tree(id),n=nodes(id)[nid];if(!n||t.owned.includes(nid)||!n.req.every(x=>t.owned.includes(x))||!gate(id,n)||safe(d.points[id])<n.cost)return false;d.points[id]-=n.cost;t.owned.push(nid);persist();return true;}",'''function coinCost(n){return n.cost*20}
function marketTreeTransaction(apply,rollback,kind,label,cost,details){const before=state.extras.market062===undefined?undefined:JSON.parse(JSON.stringify(state.extras.market062));apply();try{window.NexusMarket062.stageHistory(kind,label,cost,details);if(persist()){renderStats();return true}}catch{}rollback();if(before===undefined)delete state.extras.market062;else state.extras.market062=before;return false}
function redeemPR(id){if(!visible(by(id)))return false;const pr=safe(d.points[id]),coins=pr*20,prev=state.coins;if(!pr||!Number.isSafeInteger(coins+prev))return false;return marketTreeTransaction(()=>{d.points[id]=0;state.coins+=coins},()=>{d.points[id]=pr;state.coins=prev},'legacy-credit','Wymiana PR · '+by(id).name,coins,{ball:id,pr})}
function buy(id,nid){if(!visible(by(id)))return false;let t=tree(id),n=nodes(id)[nid];if(!n||t.owned.includes(nid)||!n.req.every(x=>t.owned.includes(x))||!gate(id,n)||state.coins<coinCost(n))return false;const cost=coinCost(n),prev=state.coins;return marketTreeTransaction(()=>{state.coins-=cost;t.owned.push(nid)},()=>{state.coins=prev;t.owned=t.owned.filter(x=>x!==nid)},'upgrade',by(id).name+' · '+n.name,cost,{ball:id,node:nid})}''')
replace("function showTree(){let e=open('Drzewko rozwoju'),pool=roster.filter(visible),id=pool[0]?.id","function showTree(initial){let e=open('Drzewko rozwoju'),pool=roster.filter(visible),id=pool.some(p=>p.id===initial)?initial:pool[0]?.id")
replace("<span data-points></span><span class=\"designTag\">100 WĘZŁÓW · PERMANENTNE</span>","<span data-points></span><button class=\"action\" data-redeem-pr>Wymień PR</button><span class=\"designTag\">100 WĘZŁÓW · PERMANENTNE</span>")
replace("e.querySelector('[data-points]').textContent=\x60◆ ${safe(d.points[id])} PR · ${owned.size}/100\x60;","e.querySelector('[data-points]').textContent=\x60${state.coins} monet · ${owned.size}/100 · ${safe(d.points[id])} PR\x60;e.querySelector('[data-redeem-pr]').disabled=!safe(d.points[id]);e.querySelector('[data-redeem-pr]').textContent='Wymień PR (×20)';e.querySelector('[data-redeem-pr]').onclick=()=>{if(confirm('Wymienić '+safe(d.points[id])+' PR na '+safe(d.points[id])*20+' monet?')&&redeemPR(id))draw()};")
replace("able=prereq&&gate(id,n)&&safe(d.points[id])>=n.cost&&!owned.has(n.id)","able=prereq&&gate(id,n)&&state.coins>=coinCost(n)&&!owned.has(n.id)")
replace("<p>Koszt <b>${n.cost} PR</b></p>","<p>Koszt <b>${coinCost(n)} monet</b></p>")
replace("${esc(p.name.slice(0,1))}</div><h3>${esc(p.name)}</h3>","<img src=\"${BALL_SPRITES[id+version52(id,state.extras.evolved.includes(id)?2:1)]}\" alt=\"${esc(p.name)}\"></div><h3>${esc(p.name)}</h3>")
replace("e.querySelector('[data-ball]').onchange=ev=>{id=ev.target.value;","e.querySelector('[data-ball]').value=id;e.querySelector('[data-ball]').onchange=ev=>{id=ev.target.value;")
# Replace obsolete direct-upgrade and old chest descriptions inside Collection P06.
replace("const ch=T8.slice(0,4).filter(t=>T8All.includes(p)&&t.weights[T8R.indexOf(p.rarity)]>0);","const ch=window.NexusMarket062.definitions().filter(t=>window.NexusMarket062.quote(t.id).odds.some(g=>g.items.some(x=>x.kind==='ball'&&x.id===p.id)));")
replace("b('Ulepsz · '+money(100*(level+1))+' monet','upgrade',level>=50||state.coins<100*(level+1)?'disabled':'')","b('Drzewko rozwoju','upgrade')")
replace("else if(action==='upgrade'&&p&&owned(p)&&!hidden(p)){const u=num(state.extras.upgrades[p.id]),cost=100*(u+1);if(u<50&&state.coins>=cost&&confirm('Ulepszyć '+p.name+' za '+cost+' monet?')){state.coins-=cost;state.extras.upgrades[p.id]=u+1;roomUpdate();drawDetails();drawList()}}","else if(action==='upgrade'&&p&&owned(p)&&!hidden(p)){closeMobile();V53.showTree(p.id)}")
# Explicit import validation: retain the chest ledger, including pending result and claimed IDs.
replace("ex.puzzleStep=safeCount(r.extras.puzzleStep);out.extras=ex;","ex.puzzleStep=safeCount(r.extras.puzzleStep);if(r.extras.market062!==undefined)ex.market062=window.NexusMarket062.validate(r.extras.market062);ex.testV8Initialized=true;out.extras=ex;")
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
