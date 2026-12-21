
window.NexusSectorLoading=(()=>{
  'use strict';
  let active=null,last=null,seq=0;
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
#nxSectorLoading .sl-error{color:#ffd2d2;font-size:13px;margin:6px 0}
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
  function info(a,s){
    if(!s)return;
    const root=a.root;
    s.balls.forEach((b,i)=>{
      root.querySelector('[data-name="'+i+'"]').textContent=b.name+' V'+b.version;
      root.querySelector('[data-hp="'+i+'"]').style.width=Math.max(0,Math.min(100,100*b.hp/b.maxHP))+'%';
      root.querySelector('[data-skill="'+i+'"]').textContent=b.skill+' · '+Math.ceil(Math.max(0,b.hp))+'/'+b.maxHP+' HP';
    });
    root.querySelector('[data-meta]').textContent=s.map+' · R'+s.round+' · '+s.t.toFixed(1)+' s';
    if(a.details)root.querySelector('[data-tip]').textContent='Umiejętności: '+s.skills+' · Trafienia: '+s.hits;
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
    if(a.ac)a.ac.close().catch(()=>{});
    document.removeEventListener('keydown',a.keys,true);
    last={status,completed:a.completed,frames:a.frames,session:a.id,rounds:a.rounds||0,error:a.error||null};
    a.root.remove();
    if(back&&a.entered)a.back();
    else if(back&&a.focus?.isConnected)a.focus.focus({preventScroll:true});
  }
  function frame(a,now){
    if(active!==a)return;
    try{
      const dt=a.prev?Math.min(.1,(now-a.prev)/1000):0;
      a.prev=now;
      const s=a.demo.advance(dt);
      a.rounds=s.round;
      if(a.entered&&typeof window.NexusPaintBattle==='function'){
        // Keep simulation at 120 Hz; render at the device's actual refresh rate.
        const interval=Visual60.prefs.fps===30?32:Visual60.prefs.fps===60?15.5:0;
        if(!a.lastRender||now-a.lastRender>=interval){
          if(a.demo.render(a.canvas)){a.frames++;a.lastRender=now}
        }
        if(a.ac)a.demo.audio(a.ac);
      }
      info(a,s);
    }catch(e){a.renderError=String(e)}
    a.raf=requestAnimationFrame(t=>frame(a,t));
  }
  async function prepare(a){
    if(active!==a||a.busy)return;
    a.busy=true;a.error=null;a.renderError=null;
    const err=a.root.querySelector('[data-error]'),retry=a.root.querySelector('[data-retry]');
    err.hidden=true;retry.hidden=true;
    try{
      if(!a.demo){a.demo=NexusSectorLoadingBattle.create();a.demo.newRound();info(a,a.demo.snapshot());}
      phase(a,1,'Uruchomiono silnik rundy pokazowej');
      if(!a.raf)a.raf=requestAnimationFrame(t=>frame(a,t));
      await nextFrame();
      if(active!==a)return;
      if(!a.entered){a.open();a.entered=true;}
      if(!document.querySelector('#matchLobby')||typeof window.NexusPaintBattle!=='function')throw Error('Sektor Graj nie zainicjalizował interfejsu');
      phase(a,2,'Wczytano interfejs trybów gry');
      const current=a.demo.snapshot();
      await assets(current);
      if(active!==a)return;
      phase(a,3,'Zdekodowano zasoby areny i zawodników');
      // A native rendered frame is a real completion criterion.
      if(!a.demo.render(a.canvas))throw Error('Nie można wyrenderować rundy BVB');
      a.frames++;
      if(active!==a)return;
      phase(a,4,'Sektor Graj gotowy');
      await nextFrame();
      if(active!==a)return;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||Visual60.prefs.reduce||!state.settings.animations;
      if(!reduced){a.root.classList.add('sl-out');await new Promise(r=>setTimeout(r,160))}
      cleanup(a,'ready');
    }catch(e){
      if(active!==a)return;
      a.error=String(e);a.busy=false;
      if(a.attempts++===0){await nextFrame();if(active===a)prepare(a);return;}
      err.textContent='Błąd ładowania: '+a.error;err.hidden=false;retry.hidden=false;
      a.root.querySelector('[data-status]').textContent='Ładowanie przerwane';
    }finally{if(active===a)a.busy=false}
  }
  function enterArena(open,back){
    if(active||document.body.classList.contains('match-active'))return;
    if(!state.settings.animations||matchMedia('(prefers-reduced-motion: reduce)').matches||Visual60.prefs.reduce){open();return;}
    const focus=document.activeElement,root=document.createElement('section');
    root.id='nxSectorLoading';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Ładowanie sektora Graj');
    root.innerHTML=`<header class="sl-head"><div><div class="sl-kicker">NEXUS / SECTOR TRANSIT</div><h2>GRAJ</h2></div><button data-back>Wróć do Orbity</button></header>
    <div class="sl-battle"><div class="sl-board">
      <div class="sl-side"><div class="sl-name" data-name="0"></div><div class="sl-hp"><i data-hp="0"></i></div><div class="sl-skill" data-skill="0"></div></div>
      <div class="sl-meta" data-meta></div>
      <div class="sl-side"><div class="sl-name" data-name="1"></div><div class="sl-hp"><i data-hp="1"></i></div><div class="sl-skill" data-skill="1"></div></div>
      </div><canvas width="960" height="500" aria-label="Rzeczywista runda pokazowa BVB"></canvas></div>
    <footer class="sl-foot"><div class="sl-progress"><span data-status role="status">Inicjalizacja sektora</span><strong data-pct>0%</strong></div><progress max="4" value="0" aria-label="Etapy ładowania"></progress>
    <div data-error class="sl-error" role="alert" hidden></div><div class="sl-controls"><span class="sl-tip" data-tip>Runda pokazowa · bez wpływu na postęp gracza</span><button data-info>Informacje</button><button data-retry hidden>Ponów</button></div></footer>`;
    document.body.append(root);
    const a=active={id:++seq,root,canvas:root.querySelector('canvas'),focus,open,back,completed:0,frames:0,attempts:0,entered:false,busy:false,prev:0,details:false};
    root.querySelector('[data-back]').onclick=()=>cleanup(a,'cancelled',true);
    root.querySelector('[data-info]').onclick=()=>{a.details=!a.details;root.querySelector('[data-info]').setAttribute('aria-pressed',String(a.details));if(!a.details)root.querySelector('[data-tip]').textContent='Runda pokazowa · bez wpływu na postęp gracza';};
    root.querySelector('[data-retry]').onclick=()=>{a.attempts=0;prepare(a);};
    a.keys=e=>{if(active!==a)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cleanup(a,'cancelled',true)}else if(e.key==='Tab'){const buttons=[...root.querySelectorAll('button:not([hidden])')];let i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();}};
    document.addEventListener('keydown',a.keys,true);
    root.querySelector('[data-back]').focus({preventScroll:true});
    try{if(state.settings.volume>0){const C=window.AudioContext||window.webkitAudioContext;if(C){a.ac=new C();a.ac.resume().catch(()=>{})}}}catch{}
    prepare(a);
  }
  return Object.freeze({enterArena,get active(){return !!active},inspect:()=>active?{id:active.id,completed:active.completed,frames:active.frames,round:active.demo?.snapshot(),error:active.error||null}:null,get last(){return last?{...last}:null}});
})();
