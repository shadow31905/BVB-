
/* P06.1 — Profile command centre. Existing player-save schema and reward handlers remain authoritative. */
(()=>{
'use strict';
const key=KEY+'.profile061',valid=['overview','progress','missions','history','notices','advanced'],labels={overview:'Przegląd',progress:'Postęp i osiągnięcia',missions:'Misje',history:'Historia',notices:'Powiadomienia',advanced:'Sezony i emblematy'};
let selected='overview';try{let x=localStorage.getItem(key);if(valid.includes(x))selected=x}catch{}
const n=x=>Math.max(0,Number(x)||0),pct=(a,b)=>b?Math.min(100,Math.max(0,100*a/b)):0;
const e=esc;
const stat=(label,value,extra='')=>'<article class="p61-stat"><small>'+e(label)+'</small><strong>'+e(value)+'</strong>'+(extra?'<span>'+e(extra)+'</span>':'')+'</article>';
const track=(a,b)=>'<div class="p61-track" role="progressbar" aria-valuemin="0" aria-valuemax="'+Math.max(1,b)+'" aria-valuenow="'+Math.min(a,b)+'"><i style="width:'+pct(a,b)+'%"></i></div>';
const panel=(title,body)=>'<section class="p61-panel"><h3>'+title+'</h3>'+body+'</section>';
const section=(host,id)=>host.querySelector('[data-p61panel="'+id+'"]');
const owner=()=>state.balls.filter(id=>BVB.roster.some(p=>p.id===id)).length;
const fmtNum=x=>fmt(n(x));
const baseRender=renderProfile;
function activate(host,id){if(!valid.includes(id))id='overview';selected=id;try{localStorage.setItem(key,id)}catch{}for(const btn of host.querySelectorAll('[data-p61tab]')){const on=btn.dataset.p61tab===id;btn.setAttribute('aria-selected',String(on));btn.tabIndex=on?0:-1}for(const el of host.querySelectorAll('[data-p61panel]'))el.hidden=el.dataset.p61panel!==id}
function overview(){
 const p=state.progress,max=state.level>=50,need=max?1:xpNeed(state.level),next=MILESTONES.find(m=>m.level>state.level),b=next&&BVB.roster.find(p=>p.id===next.id),rate=p.matches?(100*p.wins/p.matches).toFixed(1)+'%':'—',rank=V53.data.cosmetics.find(c=>c.id===V53.data.equipped);
 return '<div class="p61-identity"><div class="p61-sigil" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="M50 12 82 32 82 68 50 88 18 68 18 32Z"/><path d="m27 62 23-39 23 39-23 15Z"/><circle cx="50" cy="50" r="10"/></svg><b>'+state.level+'</b></div><div><small>LOKALNY PROFIL NEXUS</small><h2>'+e(state.name)+'</h2><p>'+(rank?e(rank.label):'Własna ścieżka rozwoju')+'</p></div><div class="p61-xp"><small>POZIOM '+state.level+' / 50</small><strong>'+(max?'Maksymalny poziom':fmtNum(state.xp)+' / '+fmtNum(need)+' XP')+'</strong>'+track(max?1:n(state.xp),need)+'<span>'+(max?'Wszystkie poziomy osiągnięte':fmtNum(Math.max(0,need-state.xp))+' XP do kolejnego poziomu')+'</span></div></div>'+
 '<div class="p61-grid p61-wallet">'+stat('Monety',fmtNum(state.coins))+stat('Kryształy',fmtNum(state.gems))+stat('Posiadane kulki',owner()+' / '+BVB.roster.length)+stat('Formy V2',new Set(state.extras.evolved).size)+'</div>'+
 '<div class="p61-grid">'+stat('Mecze',fmtNum(p.matches))+stat('Wygrane',fmtNum(p.wins))+stat('Skuteczność',rate)+stat('Najlepsza seria',fmtNum(p.bestStreak))+stat('Przegrane',fmtNum(p.losses))+stat('Wygrane rundy',fmtNum(p.roundWins))+stat('Aktualna seria',fmtNum(p.streak))+stat('Punkty Arcade',fmtNum(state.arcadePoints))+'</div>'+
 (b?panel('Następna nagroda poziomowa','<div class="p61-next"><img src="'+BALL_SPRITES[b.id+'1']+'" alt="'+e(b.name)+'"><div><strong>'+e(b.name)+'</strong><p>Poziom '+next.level+' · pozostało '+Math.max(0,next.level-state.level)+' poziomów</p>'+track(state.level,next.level)+'</div></div>'):panel('Nagrody poziomowe','<p>Osiągnięto ostatni próg poziomowy.</p>'))
}
function progress(){
 const p=state.progress;
 return panel('Ścieżka poziomów','<div class="p61-timeline">'+MILESTONES.map(m=>{const b=BVB.roster.find(x=>x.id===m.id),owned=state.balls.includes(m.id);return '<article class="p61-milestone" data-level="'+m.level+'" data-owned="'+owned+'"><img src="'+BALL_SPRITES[b.id+'1']+'" alt="'+e(b.name)+'"><div><small>POZIOM '+m.level+'</small><strong>'+e(b.name)+'</strong><span>'+(owned?'Odblokowana':'Brakuje '+Math.max(0,m.level-state.level)+' poziomów')+'</span>'+track(state.level,m.level)+'</div></article>'}).join('')+'</div>')+
 panel('Osiągnięcia podstawowe','<p>'+ACHIEVEMENTS.filter(a=>p.earned.includes(a.id)).length+' / '+ACHIEVEMENTS.length+' ukończonych</p><div class="p61-ach-grid">'+ACHIEVEMENTS.map(a=>{let v=Math.min(a.goal,n(a.value(p))),done=p.earned.includes(a.id);return '<article data-ach="'+e(a.id)+'" data-done="'+done+'"><strong>'+e(a.name)+'</strong><span>'+e(a.desc)+'</span>'+track(v,a.goal)+'<small>'+v+' / '+a.goal+' · '+(done?'Zdobyte':'W trakcie')+'</small><span class="p61-reward">+'+a.coins+' monet · +'+a.gems+' kryształów · +'+a.xp+' XP</span></article>'}).join('')+'</div>')+
 panel('Eksploracja i kolekcja','<div class="p61-grid">'+stat('Odwiedzone areny',new Set(p.maps).size)+stat('Odblokowane kulki',owner())+stat('Formy V2',new Set(state.extras.evolved).size)+stat('Rozwiązane zagadki',new Set(state.extras.solved).size)+'</div>')
}
function installExtras(host){if(!host?.isConnected)return;const adv=section(host,'advanced');if(!adv)return;const room=host.parentElement;for(const node of [...room.children]){if(node===host)continue;if(node.matches('.cityProfile')){const title=node.querySelector('h2');if(title)title.textContent='Wyniki rund z zapisanych statystyk kulek';section(host,'history').append(node)}else if(node.matches('.v53box,.c59entry,.c59badge'))adv.append(node)}}
function mount(){
 const room=document.querySelector('#roomContent');if(!room)return;
 const old=[...room.children],name=room.querySelector('#playerName')?.closest('.formrow'),missions=old.find(x=>x.querySelector('[data-mission]')),notice=old.find(x=>x.querySelector('#clearNotice')),detail=old.find(x=>x.querySelector('[data-replay03]')||x.textContent.includes('Szczegółowa historia walk'));
 const host=document.createElement('section');host.id='profile061';host.className='p61';host.innerHTML='<header class="p61-title"><div><small>STACJA DANYCH / PROFIL</small><h2>Centrum dowodzenia</h2></div><span class="p61-local">'+(saveOK?'Zapis lokalny aktywny':'Zapis niedostępny')+'</span></header><nav role="tablist" aria-label="Profil" class="p61-nav">'+valid.map(id=>'<button type="button" role="tab" id="p61-tab-'+id+'" aria-controls="p61-panel-'+id+'" data-p61tab="'+id+'">'+labels[id]+'</button>').join('')+'</nav>'+valid.map(id=>'<div class="p61-body" role="tabpanel" aria-labelledby="p61-tab-'+id+'" id="p61-panel-'+id+'" data-p61panel="'+id+'" hidden></div>').join('');
 section(host,'overview').innerHTML=overview();
 if(name){name.classList.add('p61-name');section(host,'overview').append(name);const input=name.querySelector('#playerName');const change=input.onchange;input.onchange=function(ev){if(change)change.call(this,ev);host.querySelector('.p61-identity h2').textContent=state.name}}
 section(host,'overview').insertAdjacentHTML('beforeend','<p class="p61-note">Dane znajdują się w tej przeglądarce. Nie są kontem internetowym ani kopią w chmurze. Nazwa nie jest publiczna.</p>');
 section(host,'progress').innerHTML=progress();
 if(missions)section(host,'missions').append(missions);
 else section(host,'missions').innerHTML=panel('Misje','<p>Brak dostępnych misji.</p>');
 const history=section(host,'history');history.innerHTML=panel('Ostatnie nagrody','<div class="p61-history">'+(state.progress.history.length?state.progress.history.map(h=>'<article><strong>'+e(h.label)+'</strong><div><span>+'+fmtNum(h.coins)+' monet</span><span>+'+fmtNum(h.gems)+' kryształów</span><span>+'+fmtNum(h.xp)+' XP</span></div></article>').join(''):'<p>Brak zapisanych nagród.</p>')+'</div>');
 if(notice){const headings=[...notice.children],h=headings.find(x=>x.tagName==='H2'&&x.textContent==='Historia meczów');if(h){let node=h;const hist=document.createElement('section');hist.className='p61-panel p61-legacy';while(node){const next=node.nextElementSibling;hist.append(node);node=next}history.append(hist)}section(host,'notices').append(notice)}
 if(detail)history.append(detail);
 section(host,'advanced').innerHTML=panel('Dalsza progresja','<p>Istniejące wyzwania NEXUS, osiągnięcia 2.0, sezon i emblematy. Otwórz odpowiedni moduł, by zarządzać postępem.</p>');
 for(const node of old)if(node.matches('.v53box,.c59entry,.c59badge'))section(host,'advanced').append(node);
 room.replaceChildren(host);
 for(const button of host.querySelectorAll('[data-p61tab]'))button.addEventListener('click',()=>activate(host,button.dataset.p61tab));
 host.querySelector('.p61-nav').addEventListener('keydown',ev=>{const idx=valid.indexOf(selected);let id=ev.key==='ArrowRight'?valid[(idx+1)%valid.length]:ev.key==='ArrowLeft'?valid[(idx+valid.length-1)%valid.length]:ev.key==='Home'?valid[0]:ev.key==='End'?valid.at(-1):null;if(id){ev.preventDefault();activate(host,id);host.querySelector('[data-p61tab="'+id+'"]').focus()}});
 activate(host,selected);
 return host
}
renderProfile=function(){const previous=document.querySelector('#profile061');const preserved=previous?[...previous.querySelectorAll('.c59entry,.c59badge,.cityProfile')]:[];baseRender();let host=mount();if(host){V53.install('profile');for(const node of preserved)section(host,node.matches('.cityProfile')?'history':'advanced').append(node);installExtras(host)}};
const extra=ng64RoomExtras;ng64RoomExtras=function(id){extra(id);if(id==='profile')installExtras(document.querySelector('#profile061'))};
// Escape closes a profile dialog before the legacy global navigation receives it.
document.addEventListener('keydown',ev=>{if(ev.key!=='Escape'||!document.querySelector('#profile061')?.getClientRects().length)return;const d=document.querySelector('.v53dlg[open]');if(!d)return;ev.preventDefault();ev.stopImmediatePropagation();d.close()},true);
window.NexusProfile061={get snapshot(){return {tab:selected,level:state.level,xp:state.xp,coins:state.coins,gems:state.gems,owned:owner(),matches:state.progress.matches,wins:state.progress.wins,missions:missionsDef.map(m=>({...missionValue(m)})),earned:[...state.progress.earned]}}};
})();
