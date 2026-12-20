
/* Stage 2: connect the validated market transactions to the actual game's save, collection and shop. */
const Market062=(()=>{
const {specs,art}=Market062Art;
const names={coins:'monet',gems:'kryształów',arcadePoints:'punktów Arcade'};
const rarityName=r=>r==='Egzotyczna'?'Anomalia':r;
const roster=BVB.roster,by=id=>roster.find(p=>p.id===id),esc62=esc;
const cosmetics=s=>SKINS.map(([n,color])=>({id:'legacy:'+n,value:n,name:n,system:'legacy',rarity:'Kosmetyczna',color,owned:s.extras.skins.includes(n)}));
const api=createMarket062({getState:()=>state,persist:()=>save(),roster,cosmetics,arcadeIds:roster.filter(p=>p.rarity==='Arcade').map(p=>p.id)});
const spec=id=>specs[id]||null,defs=api.definitions(),def=id=>defs.find(x=>x.id===id);
const all=()=>api.snapshot().chests.filter(c=>c.status!=='claimed');
const info=c=>({id:'chest:'+c.id,name:def(c.type).name,color:spec(c.type).accent,type:c.status==='pending'?'Nagroda do odebrania':'Nieotwarta skrzynia',sub:c.source+' · '+new Date(c.at).toLocaleDateString('pl-PL'),kind:'chest',chest:c});
const num=v=>fmt(v);
const text=(v)=>esc62(v??'');
const money=d=>num(d.price)+' '+names[d.wallet];
const reduced=()=>!state.settings.animations||ng64Prefs.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches;
let tab='chests',search='',filter='',sort='rarity',host=null,modal=null;
function button(label,action,attrs=''){return '<button type="button" class="m62-button" data-market="'+action+'" '+attrs+'>'+label+'</button>'}
function close(){if(modal?.open)modal.close()}
function dialog(title,html,onClose=null){
 if(modal?.open)modal.close();
 const d=document.createElement('dialog');d.className='m62-modal';d.innerHTML='<header><div><small>NEXUS / TRANSFER</small><h2>'+text(title)+'</h2></div>'+button('Zamknij','close')+'</header><div class="m62-modal-body">'+html+'</div>';
 document.body.append(d);modal=d;d._refresh62=onClose;d._timer62=null;d.addEventListener('click',dispatch);d.addEventListener('cancel',e=>{e.preventDefault();d.close()});
 d.addEventListener('close',()=>{if(d._timer62)clearTimeout(d._timer62);d.remove();if(modal===d)modal=null;if(d._refresh62)d._refresh62()},{once:true});d.showModal();return d
}
function error(msg){let e=(modal?.open?modal:host)?.querySelector('[data-market-error]');if(e){e.textContent=msg;e.hidden=false}else toast(msg)}
function errorBox(){return '<p class="m62-error" data-market-error role="alert" hidden></p>'}
function wallet(){return '<div class="m62-wallet"><div><small>MONETY</small><b>'+num(state.coins)+'</b></div><div><small>KRYSZTAŁY</small><b>'+num(state.gems)+'</b></div><div><small>PUNKTY ARCADE</small><b>'+num(state.arcadePoints)+'</b></div><div><small>EKWIPUNEK SKRZYŃ</small><b>'+all().length+'</b></div></div>'}
function oddsText(q){return q.odds.map(g=>'<div class="m62-odds-line"><span>'+text(rarityName(g.rarity))+'</span><b>'+Math.round(g.chance*10000)/100+'%</b><small>'+g.items.length+' przedmiotów</small></div>').join('')}
function oddsDetails(q){
 return q.odds.map(g=>'<section class="m62-pool-group"><header><b>'+text(rarityName(g.rarity))+'</b><span>'+Math.round(g.chance*10000)/100+'% puli</span></header><div class="m62-pool">'+g.items.map(r=>{const p=r.kind==='ball'?by(r.id):cosmetics(state).find(c=>c.id===r.id);return '<article>'+ (r.kind==='ball'?'<img loading="lazy" data-m62sprite="'+text(r.id)+'" alt="'+text(p.name)+'">':'<span class="m62-color-chip" style="--chip:'+p.color+'"></span>')+'<b>'+text(p.name)+'</b><small>'+(100*r.chance).toFixed(3).replace('.',',')+'%</small>'+(r.kind==='ball'&&state.balls.includes(r.id)?'<small>Posiadana</small>':'')+'</article>'}).join('')+'</div></section>').join('')
}
function images(e){e.querySelectorAll('img[data-m62sprite]').forEach(im=>{const src=BALL_SPRITES[im.dataset.m62sprite+'1'];if(src)im.src=src})}
function card(d){
 const q=api.quote(d.id),s=spec(d.id);
 return '<article class="m62-card" data-chest-type="'+d.id+'" style="--m62-accent:'+s.accent+'"><div class="m62-cardtop"><small>'+s.sub+'</small><span>'+d.id.toUpperCase()+'</span></div><div class="m62-display">'+art(d.id)+'</div><h3>'+text(d.name)+'</h3><p>'+text(s.desc)+'</p><div class="m62-card-odds">'+(q.available?oddsText(q):'<small>Brak dostępnej zawartości</small>')+'</div><div class="m62-cardfoot"><strong>'+money(d)+'</strong>'+button('Zawartość','odds:'+d.id,q.available?'':'disabled')+button('Kup skrzynię','buy:'+d.id,q.available&&q.affordable?'':'disabled')+'</div></article>'
}
function history(){
 const snapshot=api.snapshot(),byChest=new Map(snapshot.chests.map(c=>[c.id,c])),rows=snapshot.history.filter(x=>x.kind!=='prepared');
 return '<section class="m62-history"><h3>Historia zakupów i nagród</h3>'+(rows.length?rows.map(x=>{const c=byChest.get(x.chest),d=def(x.type);return '<article data-history="'+x.kind+'"><div><b>'+text(d?.name||x.type)+'</b><small>'+text(c?.id||x.chest)+' · '+text(c?.source||'')+' · '+new Date(x.at).toLocaleString('pl-PL')+'</small></div><strong>'+ (x.kind==='upgrade'?'-'+num(x.cost)+' monet':x.kind==='legacy-credit'?'+'+num(x.cost)+' monet':x.kind==='acquired'?(x.cost?'-'+num(x.cost)+' '+names[x.wallet]:'Nagroda'):(x.outcome==='exchange'?'+'+num(x.coins)+' monet':x.reward?.kind==='ball'?text(by(x.reward.id)?.name||'Kulka'):text(cosmetics(state).find(k=>k.id===x.reward?.id)?.name||'Kosmetyk')))+'</strong></article>'}).join(''):'<p>Brak zapisanych zakupów i nagród.</p>')+'</section>'
}
function catalog(){
 const r=roster.filter(p=>p.rarity!=='Sekretna'||state.extras.solved.includes(p.id));let rows=r.filter(p=>(!filter||p.rarity===filter)&&(!search||[p.name,p.rarity,p.skill].join(' ').toLocaleLowerCase('pl').includes(search.toLocaleLowerCase('pl'))));if(sort==='name')rows.sort((a,b)=>a.name.localeCompare(b.name,'pl'));
 return '<div class="m62-info"><h3>Indeks źródeł kulek</h3><p>Nie można kupować konkretnych kulek. Odkrywaj je poprzez skrzynie, poziomy i zagadki.</p></div><div class="m62-search"><input id="m62Search" aria-label="Szukaj kulki" value="'+text(search)+'" placeholder="Nazwa lub zdolność"><select id="m62Rarity" aria-label="Rzadkość"><option value="">Wszystkie rzadkości</option>'+[...new Set(r.map(p=>p.rarity))].map(x=>'<option value="'+text(x)+'" '+(x===filter?'selected':'')+'>'+text(rarityName(x))+'</option>').join('')+'</select></div><div id="m62Catalog" class="m62-pool">'+rows.map(p=>{const sources=defs.filter(d=>d.groups?.some(g=>g.rarity===p.rarity)).map(d=>d.name);const milestone=MILESTONES.find(m=>m.id===p.id);return '<article><img loading="lazy" data-m62sprite="'+text(p.id)+'" alt="'+text(p.name)+'"><b>'+text(p.name)+'</b><small>'+text(rarityName(p.rarity))+'</small><small>'+text(sources.length?sources.join(' / '):milestone?'Poziom '+milestone.level:p.rarity==='Sekretna'?'Zagadka':p.rarity==='Arcade'?'Kapsuła Arcade':'Inna nagroda progresji')+'</small></article>'}).join('')+'</div>'
}
function render(){
 host=document.querySelector('#roomContent');if(!host)return;
 const tabs=[['balls','Kulki'],['chests','Skrzynie'],['cosmetic','Kosmetyki'],['upgrade','Ulepszenia'],['arcade','Arcade']];
 const selected=tab==='chests'?'<div class="m62-intro"><h3>Magazyn kontenerów</h3><p>W każdej skrzyni jest jedna nagroda. Szanse są widoczne przed zakupem. Po zakupie możesz otworzyć skrzynię albo zachować ją w Ekwipunku.</p></div><div class="m62-grid">'+defs.filter(d=>d.kind==='ball').map(card).join('')+'</div>':tab==='cosmetic'?'<div class="m62-intro"><h3>Archiwum kosmetyków</h3><p>Barwy z tej skrzyni możesz wyposażyć na posiadanych kulkach. Nie zmieniają statystyk walki.</p></div><div class="m62-grid m62-single">'+card(def('cosmetic'))+'</div>':tab==='balls'?catalog():tab==='upgrade'?'<section class="m62-info"><h3>Drzewko rozwoju</h3><p>Każda posiadana kulka ma 100 węzłów rozwoju, z wymaganiami i rzeczywistymi bonusami. Ulepszenia kupujesz za monety. Zachowane punkty PR możesz wymienić na monety w drzewku.</p>'+button('Otwórz drzewko','tree')+'</section>':'<section class="m62-info"><h3>Arcade</h3><p>Osobna pula Arcade wymaga rzeczywistych nowych kulek. W tym etapie nie wydajemy punktów na zastępcze nagrody.</p></section>';
 host.innerHTML='<section id="market062" class="m62" data-section="'+tab+'"><header class="m62-title"><div><small>NEXUS / CENTRUM WYMIANY</small><h2>Stacja handlowa</h2><p>Wyłącznie waluta i nagrody zdobywane w grze.</p></div>'+wallet()+'</header><nav class="m62-tabs" aria-label="Sekcje sklepu">'+tabs.map(([id,n])=>button(n,'tab:'+id,'aria-pressed="'+(tab===id)+'"')).join('')+'</nav><div class="m62-toolbar">'+button('Ekwipunek skrzyń','inventory')+button('Historia','history')+'</div>'+errorBox()+'<section id="m62Section">'+selected+'</section></section>';
 images(host);host.querySelector('#market062').addEventListener('click',dispatch);
 if(tab==='balls'){const input=host.querySelector('#m62Search');input.oninput=()=>{search=input.value;const temp=document.createElement('div');temp.innerHTML=catalog();const old=host.querySelector('#m62Catalog');old.replaceWith(temp.querySelector('#m62Catalog'));images(host)};host.querySelector('#m62Rarity').onchange=e=>{filter=e.target.value;render()}}
}
function update(){renderStats();if(window.NexusPremium55?.module==='shop')render()}
function openInventory(){const prior=JSON.parse(localStorage.getItem(KEY+'.p06.archive')||'{}');prior.tab='inventory';prior.inventory={...(prior.inventory||{}),category:'chests'};try{localStorage.setItem(KEY+'.p06.archive',JSON.stringify(prior))}catch{};openRoom('collection');const root=document.querySelector('#archive06');if(root){root.querySelector('[data-p06="tab:inventory"]')?.click();root.querySelector('[data-p06="category:chests"]')?.click()}}
function confirmBuy(type){const d=def(type),q=api.quote(type);if(!d||!q.available)return;const body=art(type,true)+'<p class="m62-confirm-cost">Koszt: <b>'+money(d)+'</b></p><p>Po potwierdzeniu skrzynia zostanie zapisana w Ekwipunku. Nagroda zostanie przyznana dopiero po otwarciu.</p><div class="m62-modal-actions">'+button('Anuluj','close')+button('Potwierdź zakup','confirm:'+type,q.affordable?'':'disabled')+'</div>'+errorBox();dialog('Zakup: '+d.name,body)}
function purchase(type){const r=api.purchase(type);if(!r.ok){error(r.error);return}const d=def(type);close();update();dialog('Skrzynia zapisana',art(type,true)+'<p>'+text(d.name)+' · egzemplarz '+text(r.chest.id)+'</p><p>Znajduje się już w Ekwipunku.</p><div class="m62-modal-actions">'+button('Zachowaj w Ekwipunku','close')+button('Otwórz teraz','open:'+r.chest.id)+'</div>')}
function reveal(c,callback,animate){
 const d=def(c.type),s=spec(c.type);
 const dlg=dialog(d.name,'<div class="m62-opening '+(animate?'m62-animate':'m62-opened')+'" data-opening="'+c.type+'">'+art(c.type,true)+'</div><div id="m62RewardPanel" '+(animate?'hidden':'')+'></div><div class="m62-modal-actions" id="m62OpeningActions">'+(animate?button('Pomiń animację','skip:'+c.id):'')+'</div>'+errorBox(),callback);
 const finish=()=>{if(!dlg.open)return;const stage=dlg.querySelector('.m62-opening');stage.classList.remove('m62-animate');stage.classList.add('m62-opened');showReward(c,dlg)};
 dlg._finish62=finish;
 if(animate){dlg._timer62=setTimeout(()=>{dlg._timer62=null;finish()},s.duration*1000)}else finish();
}
function showReward(c,d){
 const r=c.reward,p=r.kind==='ball'?by(r.id):cosmetics(state).find(x=>x.id===r.id);if(!p){error('Brak danych nagrody');return}
 const duplicate=r.kind==='ball'&&state.balls.includes(r.id),panel=d.querySelector('#m62RewardPanel');panel.hidden=false;
 let content='<div class="m62-reward"><div class="m62-reward-art">'+(r.kind==='ball'?'<img data-m62sprite="'+text(p.id)+'" alt="'+text(p.name)+'">':'<span class="m62-color-chip" style="--chip:'+p.color+'"></span>')+'</div><div><small>'+text(rarityName(r.rarity))+' · '+(duplicate?'DUPLIKAT':r.kind==='ball'?'KULKA V1':'KOSMETYK')+'</small><h3>'+text(p.name)+'</h3>';
 if(r.kind==='ball'){const prof=combatProfile(p.id,1,false,false);content+='<div class="m62-reward-stats"><div><b>'+prof.maxHP+'</b><small>HP</small></div><div><b>'+prof.damage+'</b><small>DMG</small></div><div><b>'+prof.cooldown+' s</b><small>CD</small></div><div><b>'+prof.speed+'</b><small>PRĘDKOŚĆ</small></div></div><h4>'+text(prof.skill||p.skill)+'</h4><p>'+text(prof.desc||p.desc)+'</p>'}else content+='<p>Barwa kosmetyczna. Dostępna do wyposażenia w Ekwipunku.</p>';
 content+='</div></div>';panel.innerHTML=content;images(panel);
 d.querySelector('#m62OpeningActions').innerHTML=duplicate?button('Zachowaj duplikat','claim:'+c.id+':keep')+button('Wymień za '+num(api.duplicateValue(r.id))+' monet','claim:'+c.id+':coins'):button('Odbierz nagrodę','claim:'+c.id+':take');
}
function openChest(id,onClose=null){const a=api.begin(id);if(!a.ok){error(a.error);return false}if(modal?.open)close();reveal(a.chest,onClose,!a.resumed&&!reduced());return true}
function claim(id,choice){const r=api.claim(id,choice);if(!r.ok){error(r.error);return}const body=modal?.querySelector('#m62OpeningActions');if(body)body.innerHTML='<span class="m62-success" role="status">Nagroda zapisana.</span>'+button('Gotowe','close');if(modal?._refresh62){const redraw=modal._refresh62;modal._refresh62=null;redraw()}update()}
function dispatch(e){const btn=e.target.closest('[data-market]');if(!btn)return;const [action,...args]=btn.dataset.market.split(':'),a=args[0],b=args[1];
 if(action==='close')close();else if(action==='tab'){tab=a;render()}else if(action==='buy')confirmBuy(a);else if(action==='confirm')purchase(a);else if(action==='odds'){const q=api.quote(a);const d=dialog('Zawartość: '+q.name,oddsDetails(q));images(d)}else if(action==='open')openChest(a,()=>update());else if(action==='skip'){if(modal?._timer62){clearTimeout(modal._timer62);modal._timer62=null}modal?._finish62?.()}else if(action==='claim')claim(a,b);else if(action==='inventory')openInventory();else if(action==='history')dialog('Historia',history());else if(action==='tree'){V53.showTree()}
}
renderShop=render;
const old=ng64RoomExtras;ng64RoomExtras=function(id){old(id);if(id==='shop'){const e=document.querySelector('#roomContent');for(const ch of [...e.children])if(ch.id!=='market062'&&!ch.matches('.c59entry,.c59badge'))ch.remove()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal?.open){e.preventDefault();e.stopImmediatePropagation();close()}},true);
return {get snapshot(){return api.snapshot()},quote:api.quote,definitions:api.definitions,inventory:()=>all().map(info),art,openChest,history,award:api.award,stageAward:api.stageAward,stageHistory:api.stageHistory,validate:api.validate};
})();
window.NexusMarket062=Market062;
