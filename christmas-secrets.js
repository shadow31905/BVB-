/* Six persistent real hiding places, independent of the legacy Christmas economy. */
(function(root){
'use strict';
const sites=Object.freeze([
 {id:'o1',zone:'orbit',x:8,y:25,name:'Lodowy lampion',detail:'Świąteczna Orbita · lewy górny obszar',color:'#9de0eb',kind:0},
 {id:'e1',zone:'expedition',x:8,y:47,name:'Zimowa latarenka',detail:'Ekspedycja · przy lewej krawędzi wioski',color:'#ffd28d',kind:1},
 {id:'o2',zone:'orbit',x:92,y:30,name:'Fioletowy kryształ',detail:'Świąteczna Orbita · prawa górna część',color:'#c6a9ec',kind:2},
 {id:'e2',zone:'expedition',x:62,y:69,name:'Śnieżny kryształ',detail:'Ekspedycja · nad rzeką',color:'#a7e4f0',kind:2},
 {id:'o3',zone:'orbit',x:9,y:79,name:'Złota gwiazdka',detail:'Świąteczna Orbita · lewa dolna część',color:'#efcd8a',kind:3},
 {id:'e3',zone:'expedition',x:92,y:91,name:'Złoty lampion',detail:'Ekspedycja · przy dolnej krawędzi lasu',color:'#edbc87',kind:1}
].map(Object.freeze)),ids=sites.map(s=>s.id),KEY='bvb.qa.remaster.v35.nexus-test.christmas.workshop.secrets.v1';
function clean(raw){raw=raw&&typeof raw==='object'?raw:{};const valid=x=>Array.isArray(x)?[...new Set(x.filter(v=>ids.includes(v)))]:[];const spawned=valid(raw.spawned),found=valid(raw.found).filter(v=>spawned.includes(v));return {spawned,found}}
function next(s){return sites.find(v=>!s.spawned.includes(v.id))||sites.find(v=>!s.found.includes(v.id))||null}
function add(s,id){const n=clean(s);if(ids.includes(id)&&!n.spawned.includes(id))n.spawned.push(id);return n}
function take(s,id){const n=clean(s);if(n.spawned.includes(id)&&!n.found.includes(id))n.found.push(id);return n}
const core={sites,clean,next,add,take};
if(typeof module==='object'&&module.exports){module.exports=core;return}
let model;function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return clean(null)}}model=read();
function write(v){localStorage.setItem(KEY,JSON.stringify(v));model=v}
const css=document.createElement('style');css.textContent='.cw-hideout{position:absolute!important;width:34px!important;height:34px!important;padding:2px!important;display:grid!important;place-items:center;transform:translate(-50%,-50%);border:0!important;background:transparent!important;z-index:2!important;pointer-events:none}.cw-hideout[data-active="true"]{pointer-events:auto;cursor:pointer}.cw-hideout svg{width:100%;height:100%;overflow:visible}.cw-hideout[data-active="true"]:hover{filter:drop-shadow(0 0 5px #ffe4a0)}.cw-secret-count{font:600 11px system-ui;color:#e5cba0}.cw-clue{position:relative;display:grid;place-items:center;overflow:hidden;height:100%;min-height:0;background:radial-gradient(ellipse at center,#203e56,#081321);border-radius:8px}.cw-clue .cw-preview{width:min(100%,660px);aspect-ratio:220/138;max-height:100%;position:relative;display:grid;place-items:center}.cw-clue .cw-preview>svg{max-width:100%;max-height:100%;width:100%;height:100%}.cw-clue .cw-caption{position:absolute;bottom:8px;left:8px;right:8px;text-align:center;padding:8px;background:#071321e8;color:#f6e4bc;border:1px solid #e1c08666;border-radius:8px;font:650 clamp(11px,1.6vw,16px) system-ui}.cw-clue .cw-caption small{display:block;color:#b9d1e0;font-size:.8em;margin-top:3px}';
document.head.append(css);
function art(s,gift=false){const c=s.color;let a='<ellipse cx="20" cy="33" rx="14" ry="5" fill="#09152599"/>';
 if(s.kind===2)a+='<path d="M20 3L31 17L20 31L9 17Z" fill="'+c+'" stroke="#e6f4f3" stroke-width="1"/><path d="M20 3V31L9 17Z" fill="#ffffff55"/>';
 else if(s.kind===3)a+='<path d="M20 2L24 15L37 20L24 24L20 37L15 24L3 20L15 15Z" fill="'+c+'" stroke="#fff1cd"/><circle cx="20" cy="20" r="5" fill="#fff3cd"/>';
 else a+='<path d="M14 4Q20 -1 26 4L29 10H11Z" fill="#af895c"/><rect x="11" y="10" width="18" height="20" rx="3" fill="#243f52" stroke="'+c+'" stroke-width="2"/><rect x="15" y="14" width="10" height="12" rx="2" fill="'+c+'"/><path d="M10 31H30M20 10V30" stroke="#b99b6d" stroke-width="2"/>';
 if(gift)a+='<g transform="translate(22 22)"><rect width="14" height="12" rx="2" fill="#b95365" stroke="#ffe0a2" stroke-width=".8"/><path d="M7 0V12M0 5H14" stroke="#f4d184" stroke-width="2"/><path d="M7 0Q0 -8 2 -2L7 0Q14 -8 12 -2Z" fill="#ffdf94"/></g>';
 return '<svg viewBox="0 0 40 40" aria-hidden="true">'+a+'</svg>';
}
function active(s){return model.spawned.includes(s.id)&&!model.found.includes(s.id)}
function paintSite(el,s){el.dataset.cwHideout=s.id;el.dataset.active=String(active(s));el.innerHTML=art(s,active(s));el.setAttribute('aria-label',active(s)?'Odbierz sekretny prezent: '+s.name:s.name);el.tabIndex=active(s)?0:-1;el.disabled=!active(s)}
function sync(){document.querySelectorAll('[data-cw-hideout]').forEach(el=>{const s=sites.find(v=>v.id===el.dataset.cwHideout);if(s)paintSite(el,s)});document.querySelectorAll('[data-cw-count]').forEach(el=>el.textContent='Sekrety warsztatu '+model.found.length+'/6')}
function mount(host,zone){if(!host)return;for(const s of sites.filter(v=>v.zone===zone)){let el=host.querySelector('[data-cw-hideout="'+s.id+'"]');if(!el){el=document.createElement('button');el.type='button';el.className='cw-hideout';el.style.left=s.x+'%';el.style.top=s.y+'%';el.onclick=()=>{if(!active(s))return;try{write(take(model,s.id));sync();el.title='Odebrano sekretny prezent'}catch{el.title='Nie udało się zapisać prezentu'}};host.append(el)}paintSite(el,s)}}
function activate(plan){if(plan){if(!ids.includes(plan.id))throw Error('Nieznana kryjówka');write(add(model,plan.id));sync()}return clean(model)}
function clue(plan,host){host.innerHTML='';const view=document.createElement('div');view.className='cw-preview';host.append(view);const caption=document.createElement('div');caption.className='cw-caption';host.append(caption);
 if(!plan){caption.textContent='Wszystkie sześć sekretów zostało odnalezionych';return}
 // Expedition uses a crop of the identical actual scene. Orbit uses a map of
 // the real three ornaments, at the same normalized positions as the menu.
 if(plan.zone==='expedition'&&root.NexusChristmasExpeditionUI?.scene){view.innerHTML=root.NexusChristmasExpeditionUI.scene();const svg=view.querySelector('svg'),x=plan.x*8,y=plan.y*5,w=220,h=138,l=Math.max(0,Math.min(800-w,x-w/2)),top=Math.max(0,Math.min(500-h,y-h/2));svg.setAttribute('viewBox',[l,top,w,h].join(' '));svg.insertAdjacentHTML('beforeend','<g transform="translate('+(x-20)+' '+(y-20)+')">'+art(plan,false).replace('viewBox="0 0 40 40"','width="40" height="40" viewBox="0 0 40 40"')+'</g><circle cx="'+x+'" cy="'+y+'" r="26" fill="none" stroke="#fff1b1" stroke-width="1.5" stroke-dasharray="3 3"/>')}
 else{view.innerHTML='<svg viewBox="0 0 660 330" aria-hidden="true"><defs><radialGradient id="cwSpace"><stop stop-color="#234460"/><stop offset="1" stop-color="#091322"/></radialGradient></defs><rect width="660" height="330" fill="url(#cwSpace)"/><ellipse cx="330" cy="150" rx="258" ry="106" fill="none" stroke="#779eae" stroke-width="1.5" stroke-dasharray="4 6"/><path d="M330 104L342 138L375 150L342 162L330 196L318 162L285 150L318 138Z" fill="#bda36d" opacity=".8"/>'+sites.filter(s=>s.zone==='orbit').map(s=>'<g transform="translate('+(s.x*6.6-20)+' '+(s.y*3.3-20)+')">'+art(s,false).replace('viewBox="0 0 40 40"','width="40" height="40" viewBox="0 0 40 40"')+'</g>').join('')+'<circle cx="'+plan.x*6.6+'" cy="'+plan.y*3.3+'" r="28" fill="none" stroke="#f6db9d" stroke-width="2" stroke-dasharray="4 3"/></svg>'}
 caption.textContent=plan.name;const small=document.createElement('small');small.textContent=plan.detail;caption.append(small);
}
root.NexusChristmasSecrets=Object.freeze({...core,plan:()=>next(model),activate,mount,sync,clue,inspect:()=>clean(model)});
})(typeof globalThis==='object'?globalThis:this);