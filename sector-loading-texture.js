// Loader-only cache for immutable, oversized arena images. Keeps full output
// resolution and dynamic fields/particles. Never touches the player's canvas.
window.NexusSectorLoadingTextures=(()=>{
  'use strict';
  const MAX_ENTRIES=12, MAX_BYTES=24*1024*1024;
  function install(canvas){
    const c=canvas.getContext('2d'),native=c.drawImage;
    let entries=[],bytes=0,hits=0,misses=0,evictions=0,closed=false;
    const trim=()=>{while(entries.length>MAX_ENTRIES||bytes>MAX_BYTES){
      const e=entries.shift();bytes-=e.bytes;evictions++;e.surface.width=0;e.surface.height=0;
    }};
    function draw(source,x,y,w,h){
      // Only a whole, immutable image at integer coordinates and unit-scale
      // transform can use the pre-scaled copy. Keep all other native draws.
      if(arguments.length!==5||!(source instanceof HTMLImageElement)||!source.complete||
          !source.naturalWidth||!source.naturalHeight||!Number.isInteger(w)||!Number.isInteger(h)||
          w<=0||h<=0||w*h<64000||w*h*4>MAX_BYTES||
          source.naturalWidth<w||source.naturalHeight<h||
          source.naturalWidth*source.naturalHeight<w*h*1.35||!c.imageSmoothingEnabled||
          c.globalAlpha!==1||c.globalCompositeOperation!=='source-over'||c.filter!=='none'||
          c.shadowBlur!==0||c.shadowOffsetX!==0||c.shadowOffsetY!==0){
        return native.apply(c,arguments);
      }
      const m=c.getTransform();
      if(m.a!==1||m.d!==1||m.b!==0||m.c!==0||!Number.isInteger(x+m.e)||!Number.isInteger(y+m.f)){
        return native.apply(c,arguments);
      }
      const src=source.currentSrc||source.src,quality=c.imageSmoothingQuality;
      let i=entries.findIndex(e=>e.source===source&&e.src===src&&e.w===w&&e.h===h&&e.quality===quality);
      let e;
      if(i>=0){e=entries.splice(i,1)[0];entries.push(e);hits++;}
      else{
        const surface=document.createElement('canvas');surface.width=w;surface.height=h;
        const scaled=surface.getContext('2d');scaled.imageSmoothingEnabled=true;scaled.imageSmoothingQuality=quality;
        native.call(scaled,source,0,0,w,h);
        e={source,src,w,h,quality,surface,bytes:w*h*4};entries.push(e);bytes+=e.bytes;misses++;trim();
      }
      return native.call(c,e.surface,x,y);
    }
    c.drawImage=draw;
    return Object.freeze({stats:()=>({entries:entries.length,bytes,hits,misses,evictions,closed}),
      dispose(){if(closed)return;closed=true;if(c.drawImage===draw)c.drawImage=native;
        for(const e of entries){e.surface.width=0;e.surface.height=0;}entries=[];bytes=0;}});
  }
  return Object.freeze({install,MAX_ENTRIES,MAX_BYTES});
})();
