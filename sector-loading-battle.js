
// Independent native-engine session for the Graj sector loader.
// Never enters the player's match lifecycle, grants rewards or writes saves.
window.NexusSectorLoadingBattle = (() => {
  'use strict';
  function create({random=Math.random}={}) {
    let world=null, round=0, simulated=0, accumulator=0, previous=null, ended=false, disposed=false;
    const choose=a=>a[Math.min(a.length-1,Math.max(0,Math.floor(random()*a.length)))];
    function available() {
      const solved=new Set(state.extras?.solved || []);
      return BVB.roster.filter(p=>p.rarity!=='Sekretna'||solved.has(p.id));
    }
    function availableMaps() {
      return Array.from(BVB.MAPS,(_,id)=>id).filter(id=>id<10 ||
        (typeof v34Unlocked==='function' && v34Unlocked(id)));
    }
    function newRound() {
      if(disposed) throw new Error('Loading round disposed');
      const pool=available(), maps=availableMaps();
      if(pool.length<2 || !maps.length) throw new Error('Native roster/arena unavailable');
      const a=choose(pool),b=choose(pool.filter(p=>p.id!==a.id));
      const version=p=>p.rarity==='Sekretna'?1:choose([1,2]);
      const profiles=[a,b].map(p=>combatProfile(p.id,version(p),false,false));
      const next=new BVB.World(Math.floor(random()*4294967296),{
        mapId:choose(maps),manual:false,profiles
      });
      next.start(0);
      world=next;round++;ended=false;accumulator=0;
      return snapshot();
    }
    function advance(seconds) {
      if(disposed||!world) throw new Error('Loading round unavailable');
      if(!Number.isFinite(seconds)||seconds<0) throw new RangeError('Invalid frame duration');
      accumulator+=Math.min(seconds,.25);
      while(accumulator+1e-10>=1/120) {
        if(world.status==='ended') { previous=snapshot();newRound();break; }
        if(world.status!=='fight') break;
        world.step(1/120);simulated+=1/120;
        accumulator-=1/120;
      }
      ended=world.status==='ended';
      return snapshot();
    }
    function snapshot() {
      if(!world)return null;
      return {round,t:world.t,simulationSeconds:simulated,status:world.status,result:world.result,mapId:world.mapId,
        map:world.map.name,hits:world.hits||0,skills:world.skills||0,ended,
        balls:world.balls.map(b=>({id:b.kind,name:b.name,version:b.version||1,
          hp:b.hp,maxHP:b.maxHP,skill:b.skill,activations:b.activations||0,
          cooldown:b.cooldown,cd:b.cd}))};
    }
    function render(canvas,{quality=null}={}) {
      if(disposed||!world||!canvas?.getContext) return false;
      // Use the full existing battle renderer, never a lookalike fallback.
      if(typeof window.NexusPaintBattle!=='function')return false;
      const priorCamera=state.settings.camera,priorQuality=state.settings.quality;
      try {state.settings.camera='top';if(quality)state.settings.quality=quality;return window.NexusPaintBattle(canvas,world)===true;}
      finally {state.settings.camera=priorCamera;state.settings.quality=priorQuality;}
    }
    function audio(ac){if(!world||disposed||!ac)return false;return !!window.NexusV59?.playAudio(world,ac,Math.min(1,1.25*(state.settings.volume||0)/100*(E03().fx??100)/100));}
    function dispose(){disposed=true;world=null;previous=null;accumulator=0;}
    return Object.freeze({newRound,advance,snapshot,render,audio,dispose,
      get previousRound(){return previous},get disposed(){return disposed}});
  }
  return Object.freeze({create});
})();
