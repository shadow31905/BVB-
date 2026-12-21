
window.NexusSectorLoading=(()=>{
  'use strict';
  let active=null,last=null,seq=0;
  const key='nexus:sector-loading:p065',defaults={enabled:true,demo:true,fx:true,music:true,tips:true,adaptive:true,fps:'60',transition:'normal'};
  function readPrefs(){let p={};try{p=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{};return {...Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,typeof v==='boolean'?(typeof p[k]==='boolean'?p[k]:v):(['auto','30','60','120'].includes(p[k])&&k==='fps'||['normal','short','off'].includes(p[k])&&k==='transition'?p[k]:v)]))};}
  let prefs=readPrefs();
  function installSettings(){
    const host=document.querySelector('#page #roomContent')||document.querySelector('#page');
    if(!host||host.querySelector('#nxSectorLoadingSettings'))return;
    const section=document.createElement('section');section.id='nxSectorLoadingSettings';section.className='sheet60 settings60';
    section.innerHTML='<h3>Ekrany ładowania NEXUS</h3><p>Ustawienia ekranów ładowania sektorów. Nie zmieniają rozgrywki ani zapisów.</p>';
    for(const [k,label] of [['enabled','Ekrany ładowania'],['demo','Runda pokazowa'],['fx','Dźwięki walki'],['music','Muzyka ładowania'],['tips','Wskazówki'],['adaptive','Adaptacyjna jakość']]){
      const row=document.createElement('label');row.className='formrow';const input=document.createElement('input');input.type='checkbox';input.name=k;input.checked=prefs[k];row.append(label,input);section.append(row);
    }
    for(const [k,label,options] of [['fps','Limit animacji',{auto:'Automatyczny','30':'30 FPS','60':'60 FPS','120':'120 FPS'}],['transition','Przejście',{normal:'Standardowe',short:'Krótkie',off:'Wyłączone'}]]){
      const row=document.createElement('label');row.className='formrow';const select=document.createElement('select');select.name=k;for(const [v,n] of Object.entries(options)){const o=document.createElement('option');o.value=v;o.textContent=n;select.append(o)}select.value=prefs[k];row.append(label,select);section.append(row);
    }
    section.addEventListener('change',e=>{const el=e.target;if(!(el.name in defaults))return;prefs={...prefs,[el.name]:el.type==='checkbox'?el.checked:el.value};try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}});
    host.append(section);
  }
  const originalExtras=ng64RoomExtras;
  ng64RoomExtras=function(id){const result=originalExtras(id);if(id==='settings')installSettings();return result;};
  const css=document.createElement('style');css.id='nexus-sector-loading-style';
  css.textContent=`
#nxSectorLoading{position:fixed;inset:0;z-index:2147482000;background:#060b14;color:#edf6ff;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(6px,1.5vh,15px);padding:clamp(8px,2.1vw,26px);box-sizing:border-box;font-family:system-ui,sans-serif;isolation:isolate;overflow:hidden}
#nxSectorLoading *{box-sizing:border-box}
#nxSectorLoading .sl-head,#nxSectorLoading .sl-foot{width:min(1120px,100%);margin:0 auto}
#nxSectorLoading .sl-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
#nxSectorLoading .sl-kicker{font-size:clamp(9px,1.2vw,13px);letter-spacing:.18em;color:#f4bb99}
#nxSectorLoading h2{font-size:clamp(19px,3vw,34px);line-height:1.04;margin:5px 0;letter-spacing:.1em}
#nxSectorLoading .sl-battle{position:relative;display:grid;grid-template-rows:auto minmax(0,1fr);justify-items:center;min-height:0;width:min(1120px,100%);margin:0 auto;background:radial-gradient(ellipse at 50% 50%,#20334b,#080d17 70%);border:1px solid #516179;border-radius:12px;overflow:hidden}
#nxSectorLoading .sl-board{display:grid;grid-template-columns:1fr auto 1fr;width:100%;padding:8px 12px;gap:12px;align-items:center;background:#101b2c}
#nxSectorLoading .sl-side{min-width:0;font-size:clamp(10px,1.4vw,14px)}
#nxSectorLoading .sl-side:last-child{text-align:right}
#nxSectorLoading .sl-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:800}
#nxSectorLoading .sl-skill{color:#bdcde0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.85em}
#nxSectorLoading .sl-hp{height:5px;background:#293b4f;border-radius:4px;overflow:hidden;margin:5px 0}
#nxSectorLoading .sl-hp i{display:block;height:100%;background:#79dafa;width:100%}
#nxSectorLoading .sl-side:last-child .sl-hp i{background:#ff899b;margin-left:auto}
#nxSectorLoading .sl-meta{text-align:center;color:#c7d7e7;font-size:clamp(8px,1.2vw,12px);max-width:22vw}
#nxSectorLoading canvas{width:100%;height:100%;min-height:0;object-fit:contain;display:block}
#nxSectorLoading .sl-progress{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:clamp(10px,1.5vw,14px)}
#nxSectorLoading progress{display:block;width:100%;height:7px;accent-color:#f6b493;margin:7px 0;background:#253145;border:0;border-radius:5px}
#nxSectorLoading .sl-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
#nxSectorLoading button{background:#152238;color:#e3efff;border:1px solid #495d79;border-radius:6px;padding:7px 10px;font:inherit;font-size:clamp(10px,1.2vw,13px);cursor:pointer}
#nxSectorLoading button:focus-visible{outline:2px solid #ffd1a8;outline-offset:2px}
#nxSectorLoading .sl-tip{color:#adbed1;font-size:clamp(10px,1.1vw,13px);flex:1}
#nxSectorLoading .sl-battle.sl-static{display:grid;place-items:center}#nxSectorLoading .sl-static img{width:min(42vw,260px);max-height:70%;object-fit:contain}#nxSectorLoading .sl-static .sl-board,#nxSectorLoading .sl-static canvas{display:none}#nxSectorLoading .sl-error{color:#ffd2d2;font-size:13px;margin:6px 0}
#nxSectorLoading [hidden]{display:none!important}
#nxSectorLoading.sl-out{opacity:0;transition:opacity 160ms ease;pointer-events:none}
@media(max-height:460px){#nxSectorLoading{padding:5px;gap:4px}#nxSectorLoading .sl-kicker{display:none}#nxSectorLoading h2{font-size:17px}#nxSectorLoading .sl-board{padding:4px 8px}#nxSectorLoading .sl-tip{display:none}#nxSectorLoading .sl-hp{margin:2px 0}}
@media(prefers-reduced-motion:reduce){#nxSectorLoading.sl-out{transition:none}}
`;
  document.head.append(css);
  const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const timeout=(promise,ms,label)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error(label)),ms);
    Promise.resolve(promise).then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)});
  });
  const imageCache=new Map();
  function sprite(id,v){
    const src=BALL_SPRITES[id+v];
    if(!src) return Promise.reject(Error('Brak grafiki: '+id+' V'+v));
    let image=imageCache.get(id+v);
    if(!image){image=new Image();image.src=src;imageCache.set(id+v,image)}
    return image.decode().catch(e=>{imageCache.delete(id+v);throw e});
  }
  async function assets(snapshot){
    const art=typeof V34_ART!=='undefined'?V34_ART[snapshot.mapId]:null;
    const images=[...(art?.images||[]),...(art?.objs||[]).map(o=>o.image),art?.gearImage].filter(Boolean);
    await timeout(Promise.all([...snapshot.balls.map(b=>sprite(b.id,b.version)),...images.map(im=>im.decode())]),12000,'Przekroczono czas dekodowania zasobów');
  }
  async function destinationAssets(){
    const lobby=document.querySelector('#matchLobby');
    if(!lobby||lobby.hidden)throw Error('Nie znaleziono aktywnego lobby');
    const images=[...lobby.querySelectorAll('img[src]')].filter(im=>im.getAttribute('src')&&!im.closest('[hidden]'));
    await timeout(Promise.all(images.map(im=>im.decode())),12000,'Przekroczono czas ładowania interfejsu Graj');
    if(document.fonts)await timeout(document.fonts.ready,12000,'Przekroczono czas ładowania czcionek');
  }
  function music(a){
    if(!a.ac||!prefs.music||a.ac.state!=='running'||a.ac.currentTime<(a.nextMusic||0))return;
    const ac=a.ac,t=ac.currentTime+.015,volume=Math.max(0,Math.min(1,(state.settings.volume||0)/100));
    // Original, locally synthesized four-chord score; no external music asset.
    const notes=[[110,164.81,220,261.63],[130.81,196,261.63,329.63],[82.41,123.47,164.81,196],[98,146.83,196,246.94]][(a.chord||0)%4];
    a.chord=(a.chord||0)+1;a.nextMusic=t+2;
    for(const f of notes){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028*volume,t+.22);g.gain.linearRampToValueAtTime(.028*volume,t+1.6);g.gain.linearRampToValueAtTime(0,t+2.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+2.25);}
  }
  async function reroll(a){
    if(active!==a||a.switching||!a.demo||a.completed>=4)return;
    const button=a.root.querySelector('[data-shuffle]');
    const candidate=NexusSectorLoadingBattle.create();a.switching=true;button.disabled=true;
    try{const snap=candidate.newRound();await assets(snap);if(active!==a||a.completed>=4){candidate.dispose();return;}a.demo.dispose();a.demo=candidate;a.switches++;a.prev=0;info(a,snap);}
    catch(e){candidate.dispose();if(active===a){a.root.querySelector('[data-tip]').textContent='Nie można zmienić demonstracji: '+String(e);a.root.querySelector('[data-tip]').hidden=false;}}
    finally{if(active===a){a.switching=false;button.disabled=false}}
  }
  function info(a,s){
    if(!s)return;
    const root=a.root;
    // Keep references for the loader lifetime; don't invalidate layout for unchanged values.
    const hud=a.hud||(a.hud={names:[0,1].map(i=>root.querySelector('[data-name="'+i+'"]')),
      hp:[0,1].map(i=>root.querySelector('[data-hp="'+i+'"]')),
      skills:[0,1].map(i=>root.querySelector('[data-skill="'+i+'"]')),
      meta:root.querySelector('[data-meta]'),tip:root.querySelector('[data-tip]')});
    const write=(el,v)=>{if(el.textContent!==v)el.textContent=v};
    s.balls.forEach((b,i)=>{
      write(hud.names[i],b.name+' V'+b.version);
      const width=Math.max(0,Math.min(100,100*b.hp/b.maxHP)).toFixed(2)+'%';
      if(hud.hp[i].style.width!==width)hud.hp[i].style.width=width;
      write(hud.skills[i],b.skill+' · '+Math.ceil(Math.max(0,b.hp))+'/'+b.maxHP+' HP');
    });
    write(hud.meta,s.map+' · R'+s.round+' · '+s.t.toFixed(1)+' s');
    if(a.details)write(hud.tip,'Umiejętności: '+s.skills+' · Trafienia: '+s.hits+' · CD '+s.balls.map(b=>b.cooldown>0?Math.max(0,b.cd).toFixed(1)+' s':'—').join(' / '));
  }
  function phase(a,n,label){
    if(active!==a)return;
    a.completed=n;a.label=label;
    a.root.querySelector('progress').value=n;
    a.root.querySelector('[data-pct]').textContent=(n*25)+'%';
    a.root.querySelector('[data-status]').textContent=label;
  }
  function cleanup(a,status,back=false){
    if(active!==a)return;
    active=null;
    cancelAnimationFrame(a.raf);
    a.demo?.dispose();
    const textureStats=a.textures?.stats();a.textures?.dispose();
    for(const [el,prior,visibility] of a.inert||[])if(el.isConnected){el.inert=prior;el.style.visibility=visibility;}
    if(a.ac)a.ac.close().catch(()=>{});
    document.removeEventListener('keydown',a.keys,true);
    last={status,completed:a.completed,frames:a.frames,session:a.id,rounds:a.rounds||0,error:a.error||null,renderError:a.renderError||null,switches:a.switches,attempts:a.attempts,targetFPS:a.targetFPS,meanRenderMs:a.frames?a.renderMs/a.frames:0,frameCallbacks:a.frameCallbacks,skippedFrames:a.skippedFrames,textureStats};
    a.root.remove();
    if(back&&a.entered)a.back();
    else if(back&&a.focus?.isConnected)a.focus.focus({preventScroll:true});
    else if(status==='ready')document.querySelector('#matchLobby button:not([disabled])')?.focus({preventScroll:true});
  }
  function frame(a,now){
    if(active!==a)return;
    // Register the next refresh before simulation/rendering to avoid missing its deadline.
    a.raf=requestAnimationFrame(t=>frame(a,t));
    try{
      const elapsed=a.prev?Math.max(0,now-a.prev):0;
      const dt=Math.min(.25,elapsed/1000);
      a.prev=now;
      if(elapsed>0&&elapsed<100){
        (a.intervals||=[]).push(elapsed);if(a.intervals.length>15)a.intervals.shift();
        if(!a.refreshMs||++a.refreshSamples%4===0){
          const ordered=a.intervals.slice().sort((x,y)=>x-y);a.refreshMs=ordered[Math.floor(ordered.length/2)];
        }
      }
      if(a.demo){
        const snap=a.demo.advance(dt);a.rounds=snap.round;
        if(a.entered&&typeof window.NexusPaintBattle==='function'){
          const requested=prefs.fps==='auto'?(Number(Visual60.prefs.fps)||60):Number(prefs.fps);
          const target=a.targetFPS||requested,period=1000/target,clock=now;
          if(a.cadenceTarget!==target||!Number.isFinite(a.due)){a.cadenceTarget=target;a.due=clock;}
          a.frameCallbacks=(a.frameCallbacks||0)+1;
          // At native 60 Hz render on each callback. At a faster refresh rate,
          // keep a phase-locked deadline, retaining fractional timing error.
          const nativeRefresh=a.intervals?.length>=6&&a.refreshMs>=period*.92;
          if(nativeRefresh||clock+Math.min(1.6,period*.10)>=a.due){
            if(nativeRefresh)a.due=clock+period;
            else a.due+=period*Math.max(1,Math.floor((clock-a.due)/period)+1);
            const begin=performance.now(),ok=a.demo.render(a.canvas,{quality:a.lowQuality?'low':null}),cost=performance.now()-begin;
            if(ok){a.frames++;a.lastRender=now;a.renderMs+=cost;a.cost=a.cost===0?cost:a.cost*.85+cost*.15;}
            if(prefs.adaptive&&ok){
              // Ignore isolated spikes (e.g. first asset upload). Adapt only to sustained pressure.
              a.overBudget=cost>period*.85?(a.overBudget||0)+1:0;
              a.underBudget=cost<1000/requested*.45?(a.underBudget||0)+1:0;
              if(a.overBudget>=8){
                a.overBudget=0;a.underBudget=0;
                if(!a.lowQuality){a.lowQuality=true;}
                else {const next=target>60?60:30;if(next!==target){a.targetFPS=next;a.targetChanges=(a.targetChanges||0)+1;}}
              }else if(a.underBudget>=45&&(a.lowQuality||target!==requested)){
                a.underBudget=0;a.lowQuality=false;
                if(target!==requested){a.targetFPS=requested;a.targetChanges=(a.targetChanges||0)+1;}
              }
            }
          }else a.skippedFrames=(a.skippedFrames||0)+1;
          if(a.ac&&prefs.fx&&(!a.lastAudio||now-a.lastAudio>=25)){a.demo.audio(a.ac);a.lastAudio=now;}
        }
        if(!a.lastInfo||now-a.lastInfo>=100){info(a,snap);a.lastInfo=now}
      }
      music(a);
    }catch(e){a.renderError=String(e)}
  }
  async function prepare(a){
    if(active!==a||a.busy)return;
    a.busy=true;a.error=null;a.renderError=null;
    const err=a.root.querySelector('[data-error]'),retry=a.root.querySelector('[data-retry]');
    err.hidden=true;retry.hidden=true;
    try{
      for(let attempt=0;attempt<2;attempt++){
        try{
          if(active!==a)return;
          if(prefs.demo&&!a.demo){a.demo=NexusSectorLoadingBattle.create();a.demo.newRound();info(a,a.demo.snapshot());}
          phase(a,1,a.demo?'Uruchomiono silnik rundy pokazowej':'Inicjalizacja sektora Graj');
          if(!a.raf)a.raf=requestAnimationFrame(t=>frame(a,t));
          await nextFrame();if(active!==a)return;
          if(!a.entered){a.open();a.entered=true;}
          if(!document.querySelector('#matchLobby')||(a.demo&&typeof window.NexusPaintBattle!=='function'))throw Error('Sektor Graj nie zainicjalizował interfejsu');
          phase(a,2,'Wczytano interfejs trybów gry');
          // Resource promises belong to the initial demonstration and destination;
          // choosing a different demonstration cannot hold up navigation.
          await Promise.all([destinationAssets(),a.demo?assets(a.demo.snapshot()):Promise.resolve()]);
          if(active!==a)return;
          phase(a,3,'Zdekodowano zasoby');
          if(a.demo){if(!a.demo.render(a.canvas))throw Error('Nie można wyrenderować rundy BVB');a.frames++;}
          if(active!==a)return;
          phase(a,4,'Sektor Graj gotowy');a.error=null;
          await nextFrame();if(active!==a)return;
          if(prefs.transition!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!Visual60.prefs.reduce&&state.settings.animations){
            const duration=prefs.transition==='short'?70:160;a.root.style.transitionDuration=duration+'ms';for(const [el,,visibility] of a.inert)if(el.isConnected)el.style.visibility=visibility;a.root.classList.add('sl-out');
            await new Promise(r=>setTimeout(r,duration));
          }
          cleanup(a,'ready');return;
        }catch(e){
          if(active!==a)return;
          a.attempts++;a.error=String(e);
          if(attempt===0){a.root.querySelector('[data-status]').textContent='Ponawianie ładowania';await nextFrame();}
        }
      }
      err.textContent='Błąd ładowania: '+a.error;err.hidden=false;retry.hidden=false;
      a.root.querySelector('[data-status]').textContent='Ładowanie przerwane';
    }finally{if(active===a)a.busy=false}
  }
  function enterArena(open,back){
    if(active||document.body.classList.contains('match-active'))return;
    if(!prefs.enabled||!state.settings.animations||matchMedia('(prefers-reduced-motion: reduce)').matches||Visual60.prefs.reduce){open();return;}
    const focus=document.activeElement,root=document.createElement('section');
    root.id='nxSectorLoading';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Ładowanie sektora Graj');
    root.innerHTML=`<header class="sl-head"><div><div class="sl-kicker">NEXUS / SECTOR TRANSIT</div><h2>GRAJ</h2></div><button data-back>Wróć do Orbity</button></header>
    <div class="sl-battle"><div class="sl-board">
      <div class="sl-side"><div class="sl-name" data-name="0"></div><div class="sl-hp"><i data-hp="0"></i></div><div class="sl-skill" data-skill="0"></div></div>
      <div class="sl-meta" data-meta></div>
      <div class="sl-side"><div class="sl-name" data-name="1"></div><div class="sl-hp"><i data-hp="1"></i></div><div class="sl-skill" data-skill="1"></div></div>
      </div><canvas width="960" height="500" aria-label="Rzeczywista runda pokazowa BVB"></canvas></div>
    <footer class="sl-foot"><div class="sl-progress"><span data-status role="status">Inicjalizacja sektora</span><strong data-pct>0%</strong></div><progress max="4" value="0" aria-label="Etapy ładowania"></progress>
    <div data-error class="sl-error" role="alert" hidden></div><div class="sl-controls"><span class="sl-tip" data-tip>Runda pokazowa · bez wpływu na postęp gracza</span><button data-info>Informacje</button><button data-shuffle>Losuj rundę</button><button data-retry hidden>Ponów</button></div></footer>`;
    document.body.append(root);
    const a=active={id:++seq,root,canvas:root.querySelector('canvas'),focus,open,back,completed:0,frames:0,attempts:0,entered:false,busy:false,prev:0,details:false,switches:0,renderMs:0,cost:0,targetFPS:prefs.fps==='auto'?(Number(Visual60.prefs.fps)||60):Number(prefs.fps),inert:[],refreshSamples:0,frameCallbacks:0,skippedFrames:0};
    a.canvas.getContext('2d',{alpha:false,desynchronized:true});
    a.textures=window.NexusSectorLoadingTextures.install(a.canvas);
    for(const el of document.body.children){if(el===root||el.tagName==='SCRIPT'||el.tagName==='STYLE')continue;a.inert.push([el,el.inert,el.style.visibility]);el.inert=true;el.style.visibility='hidden';}
    if(!prefs.tips)root.querySelector('[data-tip]').hidden=true;
    if(!prefs.demo){const board=root.querySelector('.sl-battle');board.classList.add('sl-static');const img=document.createElement('img');img.alt='Planeta Graj';const original=document.querySelector('#orbit61 [data-planet=arena] img');if(original)img.src=original.src;board.append(img);root.querySelector('[data-shuffle]').hidden=true;root.querySelector('[data-info]').hidden=true;}
    root.querySelector('[data-shuffle]').onclick=()=>reroll(a);
    root.querySelector('[data-back]').onclick=()=>cleanup(a,'cancelled',true);
    root.querySelector('[data-info]').onclick=()=>{a.details=!a.details;root.querySelector('[data-info]').setAttribute('aria-pressed',String(a.details));root.querySelector('[data-tip]').hidden=!a.details&&!prefs.tips;if(a.details)info(a,a.demo?.snapshot());else root.querySelector('[data-tip]').textContent='Runda pokazowa · bez wpływu na postęp gracza';};
    root.querySelector('[data-retry]').onclick=()=>{a.attempts=0;prepare(a);};
    a.keys=e=>{if(active!==a)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cleanup(a,'cancelled',true)}else if(e.key==='Tab'){const buttons=[...root.querySelectorAll('button:not([hidden])')];let i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();}};
    document.addEventListener('keydown',a.keys,true);
    root.querySelector('[data-back]').focus({preventScroll:true});
    try{if(state.settings.volume>0&&(prefs.music||prefs.fx)){const C=window.AudioContext||window.webkitAudioContext;if(C){a.ac=new C();a.ac.resume().catch(()=>{})}}}catch{}
    prepare(a);
  }
  return Object.freeze({enterArena,get active(){return !!active},inspect:()=>active?{id:active.id,completed:active.completed,frames:active.frames,round:active.demo?.snapshot(),error:active.error||null,switches:active.switches,attempts:active.attempts,targetFPS:active.targetFPS,renderError:active.renderError||null,frameCallbacks:active.frameCallbacks,skippedFrames:active.skippedFrames,refreshMs:active.refreshMs,targetChanges:active.targetChanges||0,lowQuality:!!active.lowQuality,textures:active.textures?.stats()}:null,get settings(){return {...prefs}},get last(){return last?{...last}:null}});
})();
