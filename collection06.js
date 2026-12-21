
/* P06: Archive / Inventory. Uses the same roster, sprites, save, and combat profiles as the game. */
const Collection06=(()=>{
'use strict';
const roster=BVB.roster, by=new Map(roster.map(p=>[p.id,p])), key=KEY+'.p06.archive', esc6=esc;
const $6=(s,e=document)=>e.querySelector(s), $$6=(s,e=document)=>[...e.querySelectorAll(s)];
const num=x=>Number.isFinite(+x)?+x:0, uniq=a=>[...new Set(a)], owned=p=>state.balls.includes(p.id);
const hidden=p=>p.rarity==='Sekretna'&&(!owned(p)||!state.extras.solved.includes(p.id));
const secretKeys=new Map(roster.filter(p=>p.rarity==='Sekretna').map((p,i)=>[p.id,'unknown-'+(i+1)]));
const publicKey=p=>hidden(p)?secretKeys.get(p.id):p.id;
const resolve=id=>by.get(id)||roster.find(p=>hidden(p)&&publicKey(p)===id);
const forms=p=>[1,...(p.rarity!=='Sekretna'&&BALL_SPRITES[p.id+2]?[2]:[])];
const ownsForm=(p,v)=>owned(p)&&(v===1||forms(p).includes(2)&&state.extras.evolved.includes(p.id));
const colors={'Zwykła':'#a9b5cb','Rzadka':'#6dcaff','Epicka':'#ae90ff','Legendarna':'#f6c56f','Mityczna':'#f0839c','Egzotyczna':'#59d6bd','Anomalia':'#59d6bd','Omega':'#ffb475','Sekretna':'#b8c2d6','Specjalna':'#e0c3f6'};
const accent=p=>colors[p?.rarity]||'#b7a3ef';
const metrics=[['HP','maxHP'],['DMG','damage'],['Prędkość','speed'],['Odnowienie','cooldown']];
const historyMetrics=[['Rundy','rounds'],['Wygrane','wins'],['Przegrane','losses'],['Remisy','draws'],['Obrażenia','damage'],['Sekundy walki','seconds'],['Aktywacje','skills']];
const blank=()=>({q:'',rarity:'',form:'',attack:'',owned:'all',favorite:false,onlyNew:false,sort:'default',size:'auto',category:'balls',selected:'',version:1,detail:'overview',scroll:0});
let ui={tab:'collection',collection:blank(),inventory:blank(),known:null,newItems:[]};
try{const d=JSON.parse(localStorage.getItem(key)||'null');if(d&&typeof d==='object'){ui={...ui,...d,collection:{...blank(),...d.collection},inventory:{...blank(),...d.inventory}}}}catch{}
if(!['collection','inventory'].includes(ui.tab))ui.tab='collection';
if(!Array.isArray(ui.newItems))ui.newItems=[];
let host=null,root6=null,side=null,list=null,media=matchMedia('(max-width:900px)'),selectedSkin='',pan={x:0,y:0,z:1},drag=null,compare=null;
const cfg=()=>ui[ui.tab];
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(ui))}catch{}};
const fav=p=>U().favorites.includes(p.id);
function snapshotItems(){
 const all={};
 for(const p of roster)if(owned(p)){all['ball:'+p.id]=1;if(ownsForm(p,2))all['v2:'+p.id]=1;const n=num(state.extras.dupes[p.id]);if(n>0)all['dupe:'+p.id]=n}
 for(const s of state.extras.skins||[])all['legacy:'+s]=1;
 for(const s of state.extras.testV8Skins||[])all['preview:'+s]=1;
 for(const s of V53.data.cosmetics||[])if(s?.id)all['emblem:'+s.id]=1;
 for(const s of V53.data.rushCampaign?.skins||[])all['rush:'+s]=1;
 const ev=Christmas59.snapshot();
 for(const s of ev.owned||[])all['christmas:'+s]=1;
 for(const l of ev.levels||[])if(l%10===0){all['christmas:r'+(l/10)]=1;all['title:'+(l/10)]=1}
 return all
}
function scan(){
 const now=snapshotItems();
 if(ui.known&&typeof ui.known==='object')for(const [k,v] of Object.entries(now))if(v>num(ui.known[k]))ui.newItems.push(k);
 ui.newItems=uniq(ui.newItems).filter(k=>now[k]>0);ui.known=now;persist()
}
const fresh=k=>ui.newItems.includes(k);
const seen=k=>{ui.newItems=ui.newItems.filter(x=>x!==k);persist()};
scan();
const previousSave=save;
save=function(...args){const result=previousSave(...args);if(result)scan();return result};
function profile(p,v,progress=false){return combatProfile(p.id,v,false,progress)}
const defaultVersion=p=>ownsForm(p,2)?2:1;
const effectiveVersion=(p,f)=>(f.form==='2'||f.category==='forms')&&forms(p).includes(2)?2:f.form==='1'?1:defaultVersion(p);
const str=x=>String(x??'').toLocaleLowerCase('pl');
function searchable(p,v){if(hidden(p))return '???';const q=profile(p,v);return str([p.name,p.rarity,p.skill,p.desc,q.skill,q.desc,Studio60.attack(p.id)].join(' '))}
function filtered(f,inventory=false){
 const all=roster.filter(p=>{
  const h=hidden(p),v=effectiveVersion(p,f);
  if(inventory&&!owned(p))return false;
  if(f.category==='forms'&&(!ownsForm(p,2)||h))return false;
  if(f.category==='dupes'&&(!num(state.extras.dupes[p.id])||h))return false;
  if(f.onlyNew&&!['ball:','v2:','dupe:'].some(k=>fresh(k+p.id)))return false;
  if(f.q&&!searchable(p,v).includes(str(f.q).trim()))return false;
  if(f.rarity&&p.rarity!==f.rarity)return false;
  if(f.form&&(!forms(p).includes(+f.form)||inventory&&!ownsForm(p,+f.form)))return false;
  if(f.attack&&(h||Studio60.attack(p.id)!==f.attack))return false;
  if(f.owned==='owned'&&!owned(p)||f.owned==='locked'&&owned(p))return false;
  if(f.favorite&&(h||!fav(p)))return false;
  return true
 });
 const rank=p=>{if(hidden(p))return -Infinity;const q=profile(p,effectiveVersion(p,f));if(f.sort==='rarity')return ['Zwykła','Rzadka','Epicka','Legendarna','Mityczna','Egzotyczna','Anomalia','Omega','Specjalna','Sekretna'].indexOf(p.rarity);if(f.sort==='wins'||f.sort==='rounds'||f.sort==='skills'||f.sort==='totalDamage')return num(ballStats(p.id)[f.sort==='totalDamage'?'damage':f.sort]);return num(q[f.sort])};
 if(f.sort==='name')all.sort((a,b)=>Number(hidden(a))-Number(hidden(b))||(!hidden(a)&&!hidden(b)?a.name.localeCompare(b.name,'pl'):0));
 else if(f.sort!=='default')all.sort((a,b)=>rank(b)-rank(a)||Number(hidden(a))-Number(hidden(b)));
 return all
}
function info(p){
 if(hidden(p))return {text:'Rozwiąż zagadkę, aby odkryć kulkę.',room:'puzzles'};
 const m=MILESTONES.find(x=>x.id===p.id),a=ACHIEVEMENTS.find(x=>x.ball===p.id);
 if(m)return {text:'Osiągnij poziom '+m.level,progress:Math.min(state.level,m.level)+' / '+m.level,room:'profile'};
 if(a)return {text:'Osiągnięcie: '+a.name,progress:Math.min(a.goal,num(a.value(state.progress)))+' / '+a.goal,room:'profile'};
 if(p.rarity==='Sekretna')return {text:'Nagroda za rozwiązaną zagadkę',room:'puzzles'};
 const ch=T8.slice(0,4).filter(t=>T8All.includes(p)&&t.weights[T8R.indexOf(p.rarity)]>0);
 if(ch.length)return {text:'Skrzynie: '+ch.map(t=>t.name).join(', ')+'. Dostępność według rzeczywistej puli sklepu.',room:'shop'};
 return {text:owned(p)?'Odblokowana w zapisanej progresji.':'Brak potwierdzonej ścieżki zdobycia w aktualnej wersji.'}
}
const b=(text,action,attrs='')=>'<button type="button" '+(attrs.includes('class="')?'':'class="p06-btn" ')+'data-p06="'+action+'" '+attrs+'>'+text+'</button>';
const option=(v,label)=>'<option value="'+esc6(v)+'">'+esc6(label)+'</option>';
const options=(rows,value)=>rows.map(([v,l])=>option(v,l)).join('');
const label=(t,id,rows)=>'<label>'+t+'<select id="'+id+'">'+options(rows)+'</select></label>';
const image=(p,v,cls='')=>'<img class="'+cls+'" data-portrait="'+esc6(p.id+v)+'" alt="'+esc6(p.name+' V'+v)+'" draggable="false">';
function loadImages(e){for(const im of $$6('img[data-portrait]',e)){if(im.classList.contains('p06-tile-portrait'))im.loading='lazy';const src=BALL_SPRITES[im.dataset.portrait];if(src&&im.getAttribute('src')!==src)im.src=src;else if(!src){im.removeAttribute('src');im.alt='Brak grafiki formy w tej wersji'}}}
const name=p=>hidden(p)?'???':p.name;
const money=x=>fmt(num(x));
const val=(q,k)=>k==='cooldown'?(num(q[k])>0?num(q[k]).toFixed(2)+' s':'Pasywna / brak'):(Number.isFinite(+q[k])?String(Math.round(num(q[k])*100)/100):'—');
function skinRows(p){
 if(!p||hidden(p))return [];
 const arr=SKINS.map(([n,c])=>({id:'legacy:'+n,name:n,color:c,system:'Barwa w walce',owned:state.extras.skins.includes(n),equipped:state.extras.equipped[p.id]===n,canEquip:owned(p)&&state.extras.skins.includes(n),type:'legacy'}));
 if(T8All.includes(p))for(let i=0;i<T8SkinDefs.length;i++){let q=T8Skin(p,i);arr.push({id:'preview:'+q.id,name:q.name,color:q.color,system:'Motyw 2D · V1',owned:(state.extras.testV8Skins||[]).includes(q.id),equipped:false,canEquip:false,type:'preview',q})}
 for(const id of [4,9,14].map(i=>V53.bosses[i]).filter(Boolean)){const r=V53.data.rushCampaign;arr.push({id:'rush:'+id,name:V53.bossData[id].name,color:V53.bossData[id].color,system:'Uniwersalny skin Boss Rush',owned:(r?.skins||[]).includes(id),equipped:r?.equipped===id,canEquip:(r?.skins||[]).includes(id),type:'rush',boss:id})}
 return arr
}
function inventoryItems(category){
 const items=[];
 if(category==='skins'){
  for(const [n,c] of SKINS)if(state.extras.skins.includes(n))items.push({id:'legacy:'+n,name:n,color:c,type:'Barwa w walce',sub:'Uniwersalna; wybierz posiadaną kulkę, aby wyposażyć.',kind:'legacy'});
  for(const id of state.extras.testV8Skins||[]){const [ball,i]=id.split('~'),p=by.get(ball);if(!p||hidden(p)||!T8SkinDefs[+i])continue;const q=T8Skin(p,+i);items.push({id:'preview:'+id,name:q.name,color:q.color,type:'Motyw 2D · tylko podgląd',sub:p.name,kind:'preview',q,ball:p.id})}
  for(const id of V53.data.rushCampaign?.skins||[]){let d=V53.bossData[id];if(d)items.push({id:'rush:'+id,name:d.name,color:d.color,type:'Boss Rush',sub:'Uniwersalny skin',kind:'rush',boss:id})}
 }else if(category==='cosmetics'){
  for(const v of V53.data.cosmetics||[])if(v?.id)items.push({id:'emblem:'+v.id,name:v.label,color:v.color,type:'Emblemat NEXUS',sub:V53.data.equipped===v.id?'Wyposażony':'Posiadany',kind:'emblem',value:v.id});
  const ev=Christmas59.snapshot(),C=ChristmasCore59;
  for(const v of C.shop)if(ev.owned.includes(v.id))items.push({id:'christmas:'+v.id,name:v.name,color:'#91e6d3',type:'Emblemat świąteczny',sub:ev.equipped===v.id?'Wyposażony':'Posiadany',kind:'christmas'});
  for(let i=0;i<C.titles.length;i++)if(ev.levels.includes((i+1)*10)){items.push({id:'christmas:r'+(i+1),name:C.emblems[i],color:'#91e6d3',type:'Emblemat świąteczny',sub:ev.equipped==='r'+(i+1)?'Wyposażony':'Posiadany',kind:'christmas'});items.push({id:'title:'+(i+1),name:C.titles[i],color:'#dcc5ff',type:'Tytuł świąteczny',sub:ev.title===i+1?'Aktywny':'Posiadany',kind:'christmas'})}
 }return items
}
function decorateSkin(e,row){
 if(row.type==='preview'||row.kind==='preview'){
  const cv=$6('canvas',e),im=T8Image(row.q);if(!cv)return;
  const draw=()=>{const art=T9Art(row.q);if(art){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv.getContext('2d').drawImage(art,0,0,cv.width,cv.height);cv.dataset.loaded='true';cv.setAttribute('aria-label',row.name)}};
  if(im.complete&&im.naturalWidth)draw();else im.addEventListener('load',draw,{once:true})
 }else if(row.type==='rush'||row.kind==='rush'){const im=$6('img',e);if(im)im.src=V53.bossArt[row.boss][0]}
}
function skinArt(row){return row.type==='preview'||row.kind==='preview'?'<canvas width="256" height="256" aria-label="Ładowanie motywu"></canvas>':row.type==='rush'||row.kind==='rush'?'<img alt="'+esc6(row.name)+'">':'<span class="p06-emblem" aria-hidden="true">'+(row.kind==='emblem'?'◆':row.kind==='christmas'?'✧':'◈')+'</span>'}
function equipSkin(row,p){
 if(!row.canEquip)return;
 if(row.type==='legacy'){if(V53.data.rushCampaign?.equipped){V53.data.rushCampaign.equipped=null;V53.persist()}state.extras.equipped[p.id]=row.equipped?'':row.name;save()}
 if(row.type==='rush'){const r=V53.rushProgress();if(!r.skins.includes(row.boss))return;r.equipped=row.equipped?null:row.boss;V53.persist()}
 seen(row.id);drawDetails();drawList()
}
function mount(){
 host=$6('#roomContent');if(!host)return;
 scan();host.innerHTML='<section id="archive06" class="p06" aria-label="Archiwum NEXUS"><header class="p06-head"><div><small>ARCHIWUM NEXUS / 06</small><h2>Archiwum form</h2><p>Pełny katalog i rzeczywisty stan posiadania.</p></div><div class="p06-counts" id="p06Counts"></div></header><nav class="p06-tabs" aria-label="Kolekcja i ekwipunek">'+b('Kolekcja','tab:collection')+b('Ekwipunek','tab:inventory')+'</nav><div class="p06-layout"><section class="p06-catalog"><div id="p06Categories"></div><div id="p06Filters"></div><div class="p06-results" id="p06Results" aria-live="polite"></div><div id="p06List" tabindex="0" aria-label="Wyniki katalogu"></div></section><aside id="p06Detail" class="p06-detail" aria-label="Szczegóły wybranego elementu"></aside></div><dialog id="p06Mobile" class="p06-mobile"></dialog><dialog id="p06Compare" class="p06-compare"></dialog></section>';
 root6=$6('#archive06');side=$6('#p06Detail',root6);list=$6('#p06List',root6);
 root6.addEventListener('click',click);root6.addEventListener('input',change);root6.addEventListener('change',change);
 list.addEventListener('scroll',()=>{cfg().scroll=list.scrollTop;persist()},{passive:true});
 $6('#p06Mobile',root6).addEventListener('close',()=>{if(side&&side.parentNode!==$6('.p06-layout',root6))$6('.p06-layout',root6).append(side);persist()});
 drawAll();requestAnimationFrame(()=>{list.scrollTop=num(cfg().scroll)});
}
function statsHeader(){
 const n=roster.filter(owned).length,v=roster.filter(p=>ownsForm(p,2)).length,skins=inventoryItems('skins').length;
 $6('#p06Counts',root6).innerHTML='<div><b>'+roster.length+'</b><small>KATALOG</small></div><div><b>'+n+'</b><small>POSIADANE</small></div><div><b>'+v+'</b><small>FORMY V2</small></div><div><b>'+skins+'</b><small>SKINY</small></div>';
}
function categories(){
 const e=$6('#p06Categories',root6);
 if(ui.tab==='collection'){const favorites=roster.filter(p=>!hidden(p)&&fav(p));e.innerHTML='<div class="p06-kicker">INDEKS WSZYSTKICH KULEK</div><div class="p06-favorite-list"><small>ULUBIONE · '+favorites.length+'</small><div>'+favorites.map(p=>b(esc6(p.name),'pick:'+p.id)).join('')+(favorites.length?'':'<span>Oznacz kulkę gwiazdką.</span>')+'</div></div>';cfg().category='balls';return}
 e.innerHTML='<div class="p06-categories">'+[['balls','Kulki'],['forms','Formy V2'],['dupes','Duplikaty'],['skins','Skiny'],['cosmetics','Emblematy i tytuły']].map(([v,n])=>b(n,'category:'+v,'aria-pressed="'+(cfg().category===v)+'"')).join('')+'</div>';
}
function filters(){
 const f=cfg(),items=ui.tab==='inventory'&&['skins','cosmetics'].includes(f.category);
 $6('#p06Filters',root6).innerHTML='<div class="p06-filters"><label class="p06-search">Szukaj<input id="colSearch" autocomplete="off" placeholder="'+(items?'Szukaj przedmiotu':'Nazwa, zdolność, forma ataku…')+'" value="'+esc6(f.q)+'"></label>'+
 (!items?label('Rzadkość','colRarity',[['','Wszystkie'],...uniq(roster.map(p=>p.rarity)).map(r=>[r,r])])+label('Forma','p06Form',[['','Wszystkie'],['1','V1'],['2','V2']])+label('Atak','atk60',[['','Wszystkie'],...Studio60.types.map(t=>[t,t])])+label('Posiadanie','colOwned',ui.tab==='inventory'?[['all','Posiadane']]:[['all','Wszystkie'],['owned','Odblokowane'],['locked','Zablokowane']]):'')+
 label('Sortowanie','colSort',items?[['default','Domyślnie'],['name','Nazwa']]:[['default','Domyślnie'],['name','Nazwa'],['rarity','Rzadkość'],['maxHP','HP'],['damage','DMG'],['speed','Prędkość'],['cooldown','Odnowienie'],['wins','Wygrane'],['rounds','Rundy'],['skills','Aktywacje'],['totalDamage','Obrażenia w walkach']])+
 label('Rozmiar kart','p06Size',[['auto','Automatyczny'],['small','Małe'],['medium','Średnie'],['large','Duże']])+
 '<div class="p06-filter-actions">'+(!items?b('☆ Ulubione','favorite','aria-pressed="'+f.favorite+'"'):'')+b('Nowe','new','aria-pressed="'+f.onlyNew+'"')+b('Wyczyść','clear')+(!items?b('Porównaj','compare','id="compareBalls"'):'')+'</div></div>';
 const map={colRarity:'rarity',p06Form:'form',atk60:'attack',colOwned:'owned',colSort:'sort',p06Size:'size'};for(const [id,k] of Object.entries(map)){const el=$6('#'+id,root6);if(el){el.value=f[k];if(el.selectedIndex<0)el.selectedIndex=0}}
}
function drawAll(){if(!root6?.isConnected)return;for(const el of $$6('.p06-tabs button',root6))el.setAttribute('aria-selected',String(el.dataset.p06==='tab:'+ui.tab));statsHeader();categories();filters();drawList();drawDetails()}
function drawList(){
 const f=cfg(),items=ui.tab==='inventory'&&['skins','cosmetics'].includes(f.category);list.dataset.size=f.size;
 if(items){
  let rows=inventoryItems(f.category).filter(r=>(!f.q||str(r.name+' '+r.sub+' '+r.type).includes(str(f.q)))&&(!f.onlyNew||fresh(r.id)));
  if(f.sort==='name')rows.sort((a,b)=>a.name.localeCompare(b.name,'pl'));
  list.innerHTML=rows.map(r=>'<article class="p06-item" style="--rare:'+esc6(r.color||'#b7a3ef')+'" data-item="'+esc6(r.id)+'">'+b(skinArt(r)+'<strong>'+esc6(r.name)+'</strong><small>'+esc6(r.type)+'</small><small>'+esc6(r.sub)+'</small>'+(fresh(r.id)?'<span class="p06-new">NOWE</span>':''),'item:'+esc6(r.id))+'</article>').join('')||'<p class="p06-empty">Brak posiadanych przedmiotów spełniających filtry.</p>';
  rows.forEach((r,i)=>decorateSkin($$6('[data-item]',list)[i],r));
  $6('#p06Results',root6).textContent=rows.length+' posiadanych przedmiotów';return
 }
 const rows=filtered(f,ui.tab==='inventory');
 list.innerHTML=rows.map(p=>{
  let h=hidden(p),v=effectiveVersion(p,f),id=publicKey(p),q=h?null:profile(p,v,ownsForm(p,v)),nw=!h&&['ball:','v2:','dupe:'].some(k=>fresh(k+p.id));
  return '<article class="p06-card '+(h?'p06-secret':'')+'" data-card="'+esc6(id)+'" style="--rare:'+accent(p)+'">'+
   '<button class="p06-card-main" type="button" data-p06="pick:'+esc6(id)+'" aria-label="'+esc6(name(p))+'" aria-pressed="'+(f.selected===id)+'">'+
   '<span class="p06-card-top"><span>'+esc6(h?'???':p.rarity)+'</span>'+(h?'':('<span>V'+v+'</span>'))+'</span>'+
   '<div class="p06-card-art">'+(h?'<span class="p06-mystery">???</span>':image(p,v,'p06-tile-portrait'))+'</div>'+
   '<strong>'+esc6(name(p))+'</strong>'+
   '<small>'+(h?'???':owned(p)?(f.category==='dupes'?'Duplikaty: '+num(state.extras.dupes[p.id]):ownsForm(p,v)?'Posiadana forma':'Forma zablokowana'):'Nieodblokowana')+'</small>'+
   (q?'<span class="p06-card-stat"><span>'+val(q,'maxHP')+' HP</span><span>'+val(q,'damage')+' DMG</span></span>':'')+
   (nw?'<span class="p06-new">NOWE</span>':'')+'</button>'+
   (h?'':b(fav(p)?'★':'☆','fav:'+p.id,'class="p06-btn p06-fav" aria-label="Ulubione: '+esc6(p.name)+'" aria-pressed="'+fav(p)+'"'))+'</article>'
 }).join('')||'<p class="p06-empty">Brak wyników. Zmień filtry.</p>';
 loadImages(list);$6('#p06Results',root6).textContent=rows.length+' / '+(ui.tab==='inventory'?roster.filter(owned).length:roster.length)+' '+(ui.tab==='inventory'?'posiadanych kulek':'w katalogu');
}
function detailStats(p,v){const base=profile(p,v,false),current=profile(p,v,ownsForm(p,v)),s=ballStats(p.id);return '<table class="p06-table"><thead><tr><th>Parametr</th><th>Bazowy</th><th>Aktualny'+(ownsForm(p,v)?'':' (podgląd)')+'</th></tr></thead><tbody>'+metrics.map(([n,k])=>'<tr><th>'+n+'</th><td>'+val(base,k)+'</td><td>'+val(current,k)+'</td></tr>').join('')+'</tbody></table><h4>Rzeczywiste walki · wszystkie formy</h4><div class="p06-stat-grid">'+historyMetrics.map(([n,k])=>'<div><b>'+money(s[k])+'</b><small>'+n+'</small></div>').join('')+'<div><b>'+(s.rounds?(100*s.wins/s.rounds).toFixed(1)+'%':'—')+'</b><small>Wygrane</small></div></div>'}
function skinGallery(p){
 const rows=skinRows(p);
 return '<h4>Skiny i motywy</h4><p>Barwy i skiny Boss Rush są wyposażalne zgodnie z istniejącym systemem. Motywy 2D V1 to podglądy; nie zmieniają wyglądu w walce.</p><div class="p06-skins">'+rows.map(r=>'<article data-skin="'+esc6(r.id)+'" style="--rare:'+esc6(r.color||'#b7a3ef')+'">'+skinArt(r)+'<strong>'+esc6(r.name)+'</strong><small>'+esc6(r.system)+'</small><small>'+(r.equipped?'Wyposażony':r.owned?'Posiadany':'Nieposiadany')+'</small>'+b('Podgląd','skin:'+esc6(r.id))+(r.canEquip?b(r.equipped?'Zdejmij':'Wyposaż','equip:'+esc6(r.id)):'')+'</article>').join('')+'</div>'
}
function drawDetails(){
 if(!side?.isConnected)return;
 const f=cfg(),item=ui.tab==='inventory'&&['skins','cosmetics'].includes(f.category);
 if(item){
  const row=inventoryItems(f.category).find(r=>r.id===f.selected);
  side.style.setProperty('--rare',row?.color||'#b7a3ef');
  side.innerHTML='<div class="p06-detail-top"><small>EKWIPUNEK</small>'+b('Zamknij','close','class="p06-btn p06-mobile-close"')+'</div>'+
   (row?'<h3>'+esc6(row.name)+'</h3><div class="p06-item-view">'+skinArt(row)+'</div><p>'+esc6(row.type)+' · '+esc6(row.sub)+'</p>'+(row.kind==='preview'?'<p>Posiadany motyw V1. Obecny silnik nie obsługuje wyposażania tego motywu w walce.</p>':row.kind==='emblem'?b('Wyposaż emblemat','emblem:'+esc6(row.value)):row.kind==='christmas'?b('Przejdź do Christmas Event','event'):row.kind==='rush'?b(V53.data.rushCampaign?.equipped===row.boss?'Zdejmij skin':'Wyposaż skin','rush:'+esc6(row.boss)):b('Wybierz posiadaną kulkę','equip-ball')):'<p>Wybierz posiadany przedmiot.</p>');
  if(row)decorateSkin(side,row);return
 }
 let p=resolve(f.selected);
 if(!p||(ui.tab==='inventory'&&!owned(p))){p=filtered(f,ui.tab==='inventory').find(p=>!hidden(p));if(p)f.selected=publicKey(p)}
 if(!p){side.innerHTML='<div class="p06-empty">Wybierz kulkę z katalogu.</div>';return}
 const h=hidden(p);side.style.setProperty('--rare',accent(p));
 if(h){side.innerHTML='<div class="p06-detail-top"><small>???</small>'+b('Zamknij','close','class="p06-btn p06-mobile-close"')+'</div><div class="p06-hero-art"><div class="p06-mystery">???</div></div><h3>???</h3><p>Rozwiąż zagadkę, aby odkryć kulkę.</p>'+b('Przejdź do Zagadek','room:puzzles');return}
 let v=forms(p).includes(+f.version)?+f.version:1;f.version=v;const own=ownsForm(p,v),q=profile(p,v,own),base=profile(p,v),ac=info(p),level=num(state.extras.upgrades[p.id]),skin=skinRows(p).find(r=>r.id===selectedSkin);
 let body='';
 if(f.detail==='stats')body=detailStats(p,v);
 else if(f.detail==='ability')body='<h4>'+esc6(q.skill||p.skill)+'</h4><p>'+esc6(q.desc||p.desc||'')+'</p><dl class="p06-dl"><dt>Forma ataku</dt><dd>'+esc6(Studio60.attack(p.id))+'</dd><dt>Aktywacja</dt><dd>'+esc6(q.trigger||p.trigger||'Czasowa')+'</dd><dt>Odnowienie</dt><dd>'+val(q,'cooldown')+'</dd></dl>';
 else if(f.detail==='unlock')body='<h4>Zdobywanie</h4><p>'+esc6(ac.text)+'</p>'+(ac.progress?'<p>'+esc6(ac.progress)+'</p>':'')+(ac.room?b('Przejdź do modułu','room:'+ac.room):'')+(forms(p).includes(2)?'<h4>Forma V2</h4><p>'+(ownsForm(p,2)?'Odblokowana':num(state.extras.dupes[p.id])+' / 5 duplikatów')+'</p>'+b('Ewolucje','room:evolution'):'');
 else if(f.detail==='skins')body=skinGallery(p);
 else body='<div class="p06-stat-grid">'+metrics.map(([n,k])=>'<div><b>'+val(q,k)+'</b><small>'+n+'</small></div>').join('')+'</div><h4>'+esc6(q.skill||p.skill)+'</h4><p>'+esc6(q.desc||p.desc||'')+'</p><p>'+esc6(Studio60.attack(p.id))+' · '+(owned(p)?'Poziom ulepszenia '+level:'Podgląd katalogowy')+'</p>'+(owned(p)?b('Ulepsz · '+money(100*(level+1))+' monet','upgrade',level>=50||state.coins<100*(level+1)?'disabled':''):'')+b('Porównaj formy','compare');
 side.innerHTML='<div class="p06-detail-top"><small>'+esc6(p.rarity)+' / '+(own?'POSIADANA':'PODGLĄD')+'</small>'+b('Zamknij','close','class="p06-btn p06-mobile-close"')+'</div><div class="p06-name"><h3>'+esc6(p.name)+'</h3>'+b(fav(p)?'★':'☆','fav:'+p.id,'aria-label="Ulubione: '+esc6(p.name)+'" aria-pressed="'+fav(p)+'"')+'</div>'+
 '<div class="p06-hero-art" id="p06Art" tabindex="0" aria-label="Podgląd grafiki; przeciągnij, aby przesunąć"><div class="p06-reticle"></div><div id="p06Image">'+(skin&&(skin.type==='preview'||skin.type==='rush')?skinArt(skin):image(p,v))+'</div><span class="p06-art-label">'+(skin?esc6(skin.name)+' · '+esc6(skin.system):'FORMA V'+v+' · GRAFIKA 2D')+'</span></div>'+
 '<div class="p06-view-controls">'+b('−','zoom:-1','aria-label="Oddal"')+'<output id="p06Zoom">'+Math.round(pan.z*100)+'%</output>'+b('+','zoom:1','aria-label="Przybliż"')+b('Reset','reset-view')+(skin?b('Oryginał','base-skin'):'')+'</div>'+
 '<div class="p06-forms">'+forms(p).map(n=>b(image(p,n)+'<span>V'+n+'</span><small>'+(ownsForm(p,n)?'Posiadana':'Podgląd')+'</small>','version:'+n,'aria-pressed="'+(v===n)+'"')).join('')+'</div>'+
 '<nav class="p06-info-tabs" aria-label="Informacje">'+[['overview','Przegląd'],['stats','Statystyki'],['ability','Zdolności'],['unlock','Zdobywanie'],['skins','Skiny']].map(([k,n])=>b(n,'detail:'+k,'aria-pressed="'+(f.detail===k)+'"')).join('')+'</nav><div id="p06Info">'+body+'</div>';
 loadImages(side);if(skin){if(skin.type==='preview'||skin.type==='rush')decorateSkin($6('#p06Image',side),skin);else $6('#p06Art',side).style.setProperty('--skin-accent',skin.color)}
 if(f.detail==='skins')for(const e of $$6('[data-skin]',side)){const r=skinRows(p).find(r=>r.id===e.dataset.skin);if(r)decorateSkin(e,r)}
 applyPan();const art=$6('#p06Art',side);
 art.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};art.setPointerCapture(e.pointerId)};
 art.onpointermove=e=>{if(!drag)return;pan.x=drag.px+e.clientX-drag.x;pan.y=drag.py+e.clientY-drag.y;applyPan()};
 art.onpointerup=art.onpointercancel=()=>{drag=null};art.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1:-1)},{passive:false};
}
function applyPan(){const img=$6('#p06Image',side);if(!img)return;const max=180*pan.z;pan.x=Math.max(-max,Math.min(max,pan.x));pan.y=Math.max(-max,Math.min(max,pan.y));img.style.transform='translate('+pan.x+'px,'+pan.y+'px) scale('+pan.z+')';$6('#p06Zoom',side).textContent=Math.round(pan.z*100)+'%'}
function zoom(dir){pan.z=Math.max(1,Math.min(3,pan.z+dir*.25));if(pan.z===1)pan.x=pan.y=0;applyPan()}
function openMobile(){if(!media.matches)return;const d=$6('#p06Mobile',root6);d.append(side);if(!d.open)d.showModal()}
function closeMobile(){const d=$6('#p06Mobile',root6);if(d.open)d.close()}
function compareView(){
 const pool=roster.filter(p=>!hidden(p)),f=cfg(),p=resolve(f.selected),a=p&&!hidden(p)?p:pool[0];if(!a)return;
 compare={a:a.id,b:a.id,va:1,vb:forms(a).includes(2)?2:1};
 const d=$6('#p06Compare',root6);
 d.innerHTML='<header class="p06-detail-top"><h3>Porównywarka</h3>'+b('Zamknij','compare-close')+'</header><div class="p06-compare-select">'+label('Kulka A','p06CmpA',pool.map(p=>[p.id,p.name]))+label('Forma A','p06CmpVA',[['1','V1'],['2','V2']])+label('Kulka B','p06CmpB',pool.map(p=>[p.id,p.name]))+label('Forma B','p06CmpVB',[['1','V1'],['2','V2']])+'</div><div id="p06CmpBody"></div>';
 // Nested modal must be a sibling of the mobile dialog, not hidden within it.
 if(!d.open)d.showModal();drawCompare()
}
function drawCompare(){
 const d=$6('#p06Compare',root6);if(!compare||!d.open)return;
 const a=by.get(compare.a),b2=by.get(compare.b);if(!a||!b2||hidden(a)||hidden(b2))return;
 for(const [p,k,v] of [[a,'A','va'],[b2,'B','vb']]){if(!forms(p).includes(compare[v]))compare[v]=1;$6('#p06Cmp'+k,d).value=p.id;const sel=$6('#p06CmpV'+k,d);sel.innerHTML=forms(p).map(n=>option(n,'V'+n)).join('');sel.value=compare[v]}
 const qa=profile(a,compare.va),qb=profile(b2,compare.vb);
 $6('#p06CmpBody',d).innerHTML='<div class="p06-compare-art">'+[[a,compare.va],[b2,compare.vb]].map(([p,v])=>'<div style="--rare:'+accent(p)+'">'+image(p,v)+'<strong>'+esc6(p.name)+' V'+v+'</strong></div>').join('')+'</div><p>Parametry bazowe, bez ulepszeń. Różnica = B − A.</p><table class="p06-table"><thead><tr><th>Parametr</th><th>A</th><th>B</th><th>Różnica</th></tr></thead><tbody>'+metrics.map(([n,k])=>{let delta=Math.round((num(qb[k])-num(qa[k]))*100)/100;return '<tr><th>'+n+'</th><td>'+val(qa,k)+'</td><td>'+val(qb,k)+'</td><td class="'+(delta>0?'p06-plus':delta<0?'p06-minus':'')+'">'+(delta>0?'+':'')+delta+(k==='cooldown'?' s':'')+'</td></tr>'}).join('')+'</tbody></table>';loadImages(d)
}
function change(e){
 const map={colSearch:'q',colRarity:'rarity',p06Form:'form',atk60:'attack',colOwned:'owned',colSort:'sort',p06Size:'size'};
 if(map[e.target.id]){cfg()[map[e.target.id]]=e.target.value;cfg().scroll=0;drawList();list.scrollTop=0;persist();return}
 const cmp={p06CmpA:'a',p06CmpB:'b',p06CmpVA:'va',p06CmpVB:'vb'};if(compare&&cmp[e.target.id]){const k=cmp[e.target.id];compare[k]=k.startsWith('v')?+e.target.value:e.target.value;drawCompare()}
}
function click(e){
 const el=e.target.closest('[data-p06]');if(!el||!root6.contains(el))return;const [action,...parts]=el.dataset.p06.split(':'),arg=parts.join(':'),f=cfg(),p=resolve(f.selected);
 if(action==='tab'){closeMobile();f.scroll=list.scrollTop;ui.tab=arg;selectedSkin='';pan={x:0,y:0,z:1};drawAll();list.scrollTop=num(cfg().scroll)}
 else if(action==='category'){closeMobile();f.category=arg;f.selected='';f.scroll=0;f.q='';f.sort='default';f.owned='all';selectedSkin='';drawAll();list.scrollTop=0}
 else if(action==='pick'){const selected=resolve(arg);if(!selected)return;f.selected=arg;f.version=effectiveVersion(selected,f);selectedSkin='';pan={x:0,y:0,z:1};seen('ball:'+selected.id);if(f.version===2)seen('v2:'+selected.id);if(f.category==='dupes')seen('dupe:'+selected.id);drawList();drawDetails();openMobile()}
 else if(action==='item'){f.selected=arg;seen(arg);drawList();drawDetails();openMobile()}
 else if(action==='fav'){const q=by.get(arg);if(!q||hidden(q))return;U().favorites=fav(q)?U().favorites.filter(x=>x!==q.id):[...U().favorites,q.id];save();categories();drawList();drawDetails()}
 else if(action==='favorite'){f.favorite=!f.favorite;filters();drawList()}
 else if(action==='new'){f.onlyNew=!f.onlyNew;filters();drawList()}
 else if(action==='clear'){Object.assign(f,{q:'',rarity:'',form:'',attack:'',owned:'all',favorite:false,onlyNew:false,sort:'default',scroll:0});filters();drawList();list.scrollTop=0}
 else if(action==='version'&&p&&!hidden(p)&&forms(p).includes(+arg)){f.version=+arg;selectedSkin='';pan={x:0,y:0,z:1};if(f.version===2)seen('v2:'+p.id);drawDetails();drawList()}
 else if(action==='detail'){f.detail=arg;drawDetails()}
 else if(action==='skin'){selectedSkin=arg;pan={x:0,y:0,z:1};drawDetails()}
 else if(action==='base-skin'){selectedSkin='';drawDetails()}
 else if(action==='equip'&&p){const r=skinRows(p).find(r=>r.id===arg);if(r)equipSkin(r,p)}
 else if(action==='upgrade'&&p&&owned(p)&&!hidden(p)){const u=num(state.extras.upgrades[p.id]),cost=100*(u+1);if(u<50&&state.coins>=cost&&confirm('Ulepszyć '+p.name+' za '+cost+' monet?')){state.coins-=cost;state.extras.upgrades[p.id]=u+1;roomUpdate();drawDetails();drawList()}}
 else if(action==='zoom')zoom(+arg);else if(action==='reset-view'){pan={x:0,y:0,z:1};applyPan()}
 else if(action==='close')closeMobile();
 else if(action==='compare')compareView();
 else if(action==='compare-close')$6('#p06Compare',root6).close();
 else if(action==='room'){closeMobile();persist();openRoom(arg)}
 else if(action==='event'){closeMobile();persist();Christmas59.open()}
 else if(action==='emblem'){if(V53.data.cosmetics.some(c=>c.id===arg)){V53.data.equipped=arg;V53.persist();drawDetails();drawList()}}
 else if(action==='rush'){const r=V53.rushProgress();if(r.skins.includes(arg)){r.equipped=r.equipped===arg?null:arg;V53.persist();drawDetails();drawList()}}
 else if(action==='equip-ball'){closeMobile();f.category='balls';f.selected=state.balls.find(id=>by.has(id))||'';f.detail='skins';drawAll()}
 statsHeader();persist()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root6?.isConnected&&($6('#p06Mobile',root6)?.open||$6('#p06Compare',root6)?.open)){e.stopImmediatePropagation();const d=$6('#p06Compare',root6);if(d.open)d.close();else closeMobile();e.preventDefault()}},true);
media.addEventListener('change',()=>{if(root6?.isConnected&&!media.matches)closeMobile()});
const extras=ng64RoomExtras;
ng64RoomExtras=function(id){extras(id);if(id==='collection'){const content=$6('#roomContent');content?.querySelectorAll('.cityGallery,.cityGalleryStage,#cityGalleryDemo').forEach(el=>el.remove());if(!$6('#archive06',content))mount();if(root6){const legacy=$6('.v53box[data-module="collection"]',content);if(legacy){legacy.classList.add('p06-existing-tools');root6.append(legacy)}root6.dataset.reduced=String(!state.settings.animations||ng64Prefs.reduce||Visual60.prefs.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches)}}};
renderBallCollection=mount;
return {selectTab(tab){if(!['collection','inventory'].includes(tab)||!root6?.isConnected)return false;closeMobile();cfg().scroll=list.scrollTop;ui.tab=tab;selectedSkin='';pan={x:0,y:0,z:1};drawAll();list.scrollTop=num(cfg().scroll);persist();return true;},get previewItems(){return [...roster.filter(p=>owned(p)&&!hidden(p)).flatMap(p=>forms(p).filter(v=>ownsForm(p,v)).map(v=>({id:p.id+':'+v,name:p.name+' V'+v,color:accent(p),portrait:p.id+v,type:'Kulka',count:v===1?1+num(state.extras.dupes[p.id]):1}))),...['skins','cosmetics'].flatMap(category=>inventoryItems(category).map(r=>({id:r.id,name:r.name,color:r.color,type:r.type,count:1})))];},get snapshot(){return {tab:ui.tab,collection:{...ui.collection},inventory:{...ui.inventory},catalog:roster.length,owned:roster.filter(owned).length,unrevealed:roster.filter(hidden).length,actualItems:snapshotItems(),newItems:[...ui.newItems]}},get entries(){return roster.map(p=>({key:publicKey(p),name:name(p),owned:owned(p),secret:hidden(p),forms:hidden(p)?[]:forms(p),rarity:hidden(p)?'???':p.rarity}))}};
})();
window.NexusCollection06=Collection06;
