/* Christmas 2.0 menu only. Existing season modules are retained. */
window.NexusChristmasOrbit=(()=>{
'use strict';
const sectors=Object.freeze([
 {id:'campaign',name:'Kampania',color:'#baddff',dark:'#203f71',light:'#e6f4ff',seed:71,theme:'ice'},
 {id:'modes',name:'Tryby',color:'#ffad9a',dark:'#6d253e',light:'#ffe3c3',seed:19,theme:'bands'},
 {id:'arcade',name:'Arcade',color:'#c7a6ff',dark:'#39255d',light:'#c3a5fa',seed:43,theme:'grid'},
 {id:'rewards',name:'Nagrody',color:'#ffdb93',dark:'#72502c',light:'#fff0c4',seed:89,theme:'gold',legacy:'path'},
 {id:'market',name:'Jarmark',color:'#a9e3c9',dark:'#194a47',light:'#ddf5da',seed:51,theme:'bands',legacy:'shop'},
 {id:'puzzles',name:'Zagadki',color:'#93e4eb',dark:'#254d61',light:'#e1fdff',seed:29,theme:'grid',legacy:'expedition'}
].map(Object.freeze));
const html=document.createElement('dialog');html.id='cxOrbit';html.setAttribute('aria-label','Świąteczna Orbita NEXUS');
const style=document.createElement('style');style.id='cxOrbitStyle';style.textContent=
'#cxOrbit{box-sizing:border-box;position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:#050d1b;color:#eff8ff;font-family:system-ui,sans-serif;isolation:isolate}#cxOrbit::backdrop{background:#050d1b}#cxOrbit *{box-sizing:border-box}#cxOrbit .xo-shell{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;position:relative}#cxOrbit .xo-top{z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:clamp(8px,2vw,24px) clamp(12px,3vw,42px);border-bottom:1px solid #aacbe022;background:linear-gradient(180deg,#071322ee,#07132252)}#cxOrbit .xo-brand{display:grid;gap:3px}#cxOrbit .xo-brand small{color:#c3dfec;letter-spacing:.22em;font-size:10px;font-weight:650}#cxOrbit h1{font-size:clamp(18px,3vw,36px);line-height:1;margin:0;font-weight:720;letter-spacing:.08em;color:#f5e1b5}#cxOrbit .xo-top button,#cxOrbit .xo-bottom button,#cxOrbit .xo-quick button,#cxOrbit .xo-inspect button{cursor:pointer;background:linear-gradient(155deg,#1c344b,#0c1929);border:1px solid #7d9bb46e;border-radius:8px;color:#e9f4fb;font:600 13px system-ui;padding:9px 14px;min-height:36px}#cxOrbit button:focus-visible{outline:2px solid #ffe3a0;outline-offset:3px}#cxOrbit button:hover{border-color:#f0d7a4}#cxOrbit .xo-stage{position:relative;min-height:0;isolation:isolate}#cxOrbit .xo-space{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}#cxOrbit .xo-planet,#cxOrbit .xo-star{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);border:0;background:transparent;color:#fff;cursor:pointer;padding:0;isolation:isolate;outline-offset:4px}#cxOrbit .xo-planet{width:var(--p);height:var(--p);border-radius:50%;z-index:2}#cxOrbit .xo-planet img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 12px color-mix(in srgb,var(--pc),transparent 74%));transition:filter .2s,transform .2s;pointer-events:none}#cxOrbit .xo-planet:hover img,#cxOrbit .xo-planet[aria-pressed=true] img{filter:drop-shadow(0 0 17px var(--pc));transform:scale(1.06)}#cxOrbit .xo-label{position:absolute;top:calc(100% - 5px);left:50%;transform:translateX(-50%);white-space:nowrap;border:1px solid #a2b9cb48;border-radius:6px;padding:4px 10px;background:linear-gradient(#142a40e8,#071320fa);box-shadow:0 4px 15px #0007;color:#eaf3f9;font-size:clamp(10px,1.3vw,14px);font-weight:750;letter-spacing:.08em;text-transform:uppercase}#cxOrbit .xo-label::before{content:"";display:inline-block;width:5px;height:5px;background:var(--pc);box-shadow:0 0 6px var(--pc);border-radius:50%;margin-right:5px;vertical-align:2px}#cxOrbit .xo-planet[aria-pressed=true] .xo-label{border-color:#f5d399;color:#ffe9b7}#cxOrbit .xo-star{width:var(--s);height:var(--s);z-index:3;border-radius:50%;--pc:#f4cd83}#cxOrbit .xo-star svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 11px #ffd78c70)}#cxOrbit .xo-star .xo-label{top:calc(50% + var(--s)*.405);font-size:11px;color:#fff1c8}#cxOrbit .xo-star:hover svg{filter:drop-shadow(0 0 20px #ffd78cbb)}#cxOrbit .xo-quick,#cxOrbit .xo-inspect{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,88%);max-height:92%;overflow:auto;background:linear-gradient(150deg,#18334bf9,#091625fa);border:1px solid #e6ca8b99;border-radius:14px;box-shadow:0 16px 70px #000c;padding:15px}#cxOrbit [hidden]{display:none!important}#cxOrbit .xo-quick h2,#cxOrbit .xo-inspect h2{margin:0 0 8px;font-size:18px;color:#ffe4ae}#cxOrbit .xo-quick .xo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}#cxOrbit .xo-quick button,#cxOrbit .xo-inspect button{width:100%}#cxOrbit .xo-inspect p{line-height:1.55;font-size:13px;color:#c3d6e5}#cxOrbit .xo-inspect small{color:#c4d6e2}#cxOrbit .xo-inspect .xo-actions{display:grid;gap:7px}#cxOrbit .xo-bottom{display:flex;z-index:3;justify-content:space-between;align-items:center;padding:9px clamp(12px,3vw,42px);gap:10px;border-top:1px solid #b4cbe02a;background:linear-gradient(180deg,#0d1e30,#07101c);font-size:11px;color:#a6bfd1}#cxOrbit .xo-bottom strong{color:#f2d89e;font-weight:650;letter-spacing:.12em}#cxOrbit .xo-bottom button{font-size:11px;padding:5px 10px;min-height:30px}@media(max-width:600px) and (orientation:portrait){#cxOrbit .xo-brand small{font-size:8px;letter-spacing:.12em}#cxOrbit .xo-top button{font-size:11px;padding:7px 8px}#cxOrbit .xo-label{font-size:9px;padding:3px 5px;letter-spacing:.025em}#cxOrbit .xo-label::before{display:none}#cxOrbit .xo-bottom span{max-width:48%}#cxOrbit .xo-star .xo-label{font-size:9px}}@media(max-height:500px) and (orientation:landscape){#cxOrbit .xo-top{padding:5px 14px}#cxOrbit .xo-brand small{font-size:8px}#cxOrbit h1{font-size:18px}#cxOrbit .xo-top button{min-height:28px;padding:5px 10px;font-size:10px}#cxOrbit .xo-bottom{padding:4px 14px}#cxOrbit .xo-label{font-size:9px;padding:2px 6px}#cxOrbit .xo-star .xo-label{font-size:9px}#cxOrbit .xo-quick,#cxOrbit .xo-inspect{padding:8px}#cxOrbit .xo-quick h2,#cxOrbit .xo-inspect h2{font-size:14px}#cxOrbit .xo-quick .xo-grid{margin:6px 0;gap:4px}#cxOrbit .xo-quick button,#cxOrbit .xo-inspect button{min-height:26px;padding:4px 8px;font-size:11px}}@media(prefers-reduced-motion:reduce){#cxOrbit .xo-planet img{transition:none!important}}';
document.head.append(style);
html.innerHTML='<div class="xo-shell"><header class="xo-top"><div class="xo-brand"><small>NEXUS / SEZON 2026</small><h1>CHRISTMAS EVENT</h1></div><button data-xo-back aria-label="Wróć na główną Orbitę">← Główna Orbita</button></header><main class="xo-stage"><canvas class="xo-space" aria-hidden="true"></canvas><button class="xo-star" data-xo-star aria-label="Gwiazda — szybka nawigacja" aria-expanded="false"></button><section class="xo-quick" hidden aria-label="Szybka nawigacja"><h2>Gwiazda · nawigacja</h2><div class="xo-grid"></div><button data-xo-close>Wróć do mapy</button></section><section class="xo-inspect" hidden aria-label="Wybrana planeta"><h2></h2><p></p><div class="xo-actions"><button data-xo-open>Otwórz poprzedni moduł</button><button data-xo-close>Wróć do mapy</button></div></section></main><footer class="xo-bottom"><strong>ŚWIĄTECZNA ORBITA</strong><span>6 planet · wybierz sektor</span><button data-xo-motion aria-pressed="true">Animacje: WŁ.</button></footer></div>';
document.body.append(html);
const $=s=>html.querySelector(s),stage=$('.xo-stage'),canvas=$('.xo-space'),g=canvas.getContext('2d',{alpha:false}),star=$('[data-xo-star]'),quick=$('.xo-quick'),inspector=$('.xo-inspect');
let api=null,selected=null,raf=0,frames=0,last=0,phase=0,motion=true,backdrop=null,bw=0,bh=0,layout=null,returning=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function rnd(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function circle(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
async function planetArt(s,alive){
 const N=256,c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N),d=im.data,R=N*.43,low=rgb(s.dark),hi=rgb(s.light),rim=rgb(s.color);
 function hash(x,y,z){let a=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1442695041)^s.seed;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295}
 function noise(x,y,z){let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);return mix(mix(mix(hash(X,Y,Z),hash(X+1,Y,Z),u),mix(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),mix(mix(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),mix(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w)}
 function fb(x,y,z){let a=0,k=.55;for(let i=0;i<4;i++){a+=noise(x,y,z)*k;x*=2.1;y*=2.1;z*=2.1;k*=.48}return a}
 for(let y=0;y<N;y++){if(y%16===0){await new Promise(r=>requestAnimationFrame(r));if(!alive())throw Error('Anulowano')}for(let x=0;x<N;x++){let nx=(x-N/2)/R,ny=(y-N/2)/R,r=nx*nx+ny*ny;if(r>1)continue;let nz=Math.sqrt(1-r),i=(y*N+x)*4,f=fb(nx*4+10,ny*4+17,nz*4+3),b=fb(nx*13,ny*13,nz*13+2),lat=Math.asin(ny),lon=Math.atan2(nx,nz),v=clamp((f-.25)*2),line=0;
 if(s.theme==='ice')v=clamp(v+Math.pow(Math.abs(ny),3)*.65+Math.pow(1-Math.abs(b-.48)*2,10)*.24);
 if(s.theme==='bands'){line=Math.pow(.5+.5*Math.sin(lat*16+f*7+lon*2),5);v=clamp(v*.63+line*.62)}
 if(s.theme==='gold'){line=Math.pow(1-Math.abs(Math.sin(lat*24+f*3)),10);v=clamp(v*.8+line*.45)}
 if(s.theme==='grid'){line=Math.max(Math.pow(1-Math.abs(Math.sin(lon*14+f*.7)),25),Math.pow(1-Math.abs(Math.sin(lat*13+f*.6)),25));v=clamp(v*.58+line*.5)}
 let lit=.13+.87*Math.pow(clamp(-nx*.52-ny*.44+nz*.73),.92),edge=Math.pow(1-nz,2)*.55,spark=Math.pow(clamp((b-.62)*5),4)*35,grain=(hash(x,y,7)-.5)*7;
 for(let k=0;k<3;k++)d[i+k]=clamp((mix(low[k],hi[k],v)+grain+spark)*lit+rim[k]*edge+line*rim[k]*.11,0,255);d[i+3]=255*clamp((1-Math.sqrt(r))*R);
 }}ctx.putImageData(im,0,0);
 // Snow cap sparkles and glassy atmospheric rim.
 ctx.save();ctx.translate(N/2,N/2);ctx.strokeStyle=s.color+'8a';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,R,-2.8,-.4);ctx.stroke();ctx.restore();
 return c.toDataURL('image/png');
}
function starSVG(){
 const points=Array.from({length:16},(_,i)=>{let a=i*Math.PI/8-Math.PI/2,r=i%2?34:i%4===0?94:60;return [120+Math.cos(a)*r,120+Math.sin(a)*r]});
 return '<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="xoGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffadf"/><stop offset=".35" stop-color="#f8d68b"/><stop offset=".72" stop-color="#bd8340"/><stop offset="1" stop-color="#71441f"/></linearGradient><radialGradient id="xoCore"><stop stop-color="#fffef0"/><stop offset=".45" stop-color="#ffe4a0"/><stop offset="1" stop-color="#aa6927"/></radialGradient></defs><g class="xo-starshape"><polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="url(#xoGold)" stroke="#ffe8aa" stroke-width="1.2"/>'+points.map((p,i)=>{const q=points[(i+1)%16];return '<path d="M120 120L'+p.join(' ')+'L'+q.join(' ')+'Z" fill="'+(i%4===0?'#fffbd8':i%4===1?'#57381b':i%4===2?'#fbdc9a':'#95571b')+'" opacity="'+(i%2?.54:.38)+'" stroke="#ffe9b2" stroke-opacity=".35" stroke-width=".7"/>'}).join('')+'<polygon points="120,96 137,103 144,120 137,137 120,144 103,137 96,120 103,103" fill="url(#xoCore)" stroke="#fff4cc"/><path d="M120 99L141 120L120 141L99 120Z" fill="#ffecc0" fill-opacity=".72" stroke="#fffbed"/><circle cx="120" cy="120" r="8" fill="#fffdf0"/></g></svg><span class="xo-label">Gwiazda</span>';
}
star.innerHTML=starSVG();
const buttons=sectors.map((s,i)=>{const b=document.createElement('button');b.className='xo-planet';b.dataset.xoPlanet=s.id;b.setAttribute('aria-label',s.name);b.setAttribute('aria-pressed','false');b.style.setProperty('--pc',s.color);b.innerHTML='<img alt="" draggable="false"><span class="xo-label">'+s.name+'</span>';b.onclick=()=>select(s.id);stage.append(b);const q=document.createElement('button');q.dataset.xoJump=s.id;q.textContent=s.name;q.onclick=()=>select(s.id);quick.querySelector('.xo-grid').append(q);return b});
function reduced(){return !motion||!state.settings.animations||Visual60.prefs.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches}
function buildBackdrop(w,h){
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const z=c.getContext('2d'),R=rnd(712026);z.fillStyle='#06101e';z.fillRect(0,0,w,h);
 function haze(x,y,r,col){const k=z.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));k.addColorStop(0,col);k.addColorStop(1,'#00000000');z.fillStyle=k;z.fillRect(0,0,w,h)}
 haze(.13,.25,.68,'#254e6e90');haze(.85,.76,.58,'#205b5270');haze(.65,.12,.52,'#4d315b48');haze(.52,.5,.5,'#82602f21');
 z.globalCompositeOperation='screen';for(let i=0;i<44;i++){const u=R();haze(u,.28+.44*u+(R()-.5)*.24,.035+R()*.12,i%3===0?'#4b7f9e13':i%3===1?'#73b5ac12':'#79668c0e')}z.globalCompositeOperation='source-over';
 for(let i=0;i<650;i++){const x=R()*w,y=R()*h,k=R();circle(z,x,y,.3+k*.8,'rgba(215,237,251,'+(.08+k*k*.57)+')');if(i%91===0){z.strokeStyle='#e2f5ff74';z.beginPath();z.moveTo(x-3,y);z.lineTo(x+3,y);z.moveTo(x,y-3);z.lineTo(x,y+3);z.stroke()}}
 for(let i=0;i<18;i++){const x=R()*w,y=R()*h,r=2+R()*3.5;z.save();z.translate(x,y);z.rotate(R()*Math.PI);z.strokeStyle=i%3===0?'#ead4a33b':'#c6f4f43b';z.lineWidth=.6;for(let j=0;j<6;j++){z.rotate(Math.PI/3);z.beginPath();z.moveTo(0,0);z.lineTo(0,-r);z.moveTo(0,-r*.55);z.lineTo(r*.23,-r*.76);z.moveTo(0,-r*.55);z.lineTo(-r*.23,-r*.76);z.stroke()}z.restore()}
 return c;
}
function geometry(w,h){const portrait=h>w*1.1,short=h<340,s=Math.min(w,h),cx=w*.5,cy=h*.47;return {w,h,cx,cy,rx:portrait?w*.33:Math.min(w*.35,h*.97),ry:portrait?h*.32:h*.335,p:portrait?clamp(w*.19,50,82):clamp(s*(short?.19:.20),38,116),ss:portrait?clamp(w*.39,100,168):clamp(s*(short?.37:.40),76,224)}}
function paint(now){
 if(!html.open||!stage.clientWidth||!stage.clientHeight)return;
 const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
 if(!layout||layout.w!==w||layout.h!==h||canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);layout=geometry(w,h);backdrop=buildBackdrop(w,h);bw=w;bh=h;
 }
 const {cx,cy,rx,ry,p,ss}=layout,dt=last?Math.min(.08,(now-last)/1000):0;last=now;
 if(!reduced()&&quick.hidden&&inspector.hidden)phase+=dt;
 // Fixed sector positions for reliable navigation. Ring motion is decorative.
 g.setTransform(dpr,0,0,dpr,0,0);g.drawImage(backdrop,0,0,w,h);
 const halo=g.createRadialGradient(cx,cy,0,cx,cy,ss*.95);halo.addColorStop(0,'#ffe5a244');halo.addColorStop(.33,'#f8ba5b20');halo.addColorStop(1,'#ffb85000');g.fillStyle=halo;g.fillRect(0,0,w,h);
 for(let j=0;j<3;j++){g.beginPath();g.ellipse(cx,cy,rx+(j-1)*7,ry+(j-1)*5,0,0,Math.PI*2);g.strokeStyle=j===1?'#b8e4ed75':'#abc8d425';g.lineWidth=j===1?1.2:.7;g.stroke()}
 for(let j=0;j<72;j++){const a=j*Math.PI/36,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a),l=j%6===0?5:2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));g.strokeStyle=j%6===0?'#f2ce9675':'#88bcc64b';g.lineWidth=.8;g.stroke()}
 for(let j=0;j<2;j++){g.beginPath();g.ellipse(cx,cy,ss*.56,ss*(.18+j*.07),(j?-.5:.5)+Math.sin(phase*.23+j)*.10,0,Math.PI*2);g.strokeStyle=j?'#8ae0e789':'#eec987b0';g.setLineDash(j?[7,7]:[]);g.lineDashOffset=-phase*9;g.lineWidth=1.3;g.stroke();g.setLineDash([])}
 for(let j=0;j<24;j++){const a=j*Math.PI/12+phase*.18,r=ss*(.52+.11*Math.sin(j*3.1+phase*.6));circle(g,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.65,.8+(j%3)*.4,j%3?'#e8c484b0':'#b0e9f5b0')}
 star.style.left=cx+'px';star.style.top=cy+'px';star.style.setProperty('--s',ss+'px');
 const shape=star.querySelector('.xo-starshape');shape.setAttribute('transform','rotate('+(Math.sin(phase*.38)*7)+' 120 120) scale(1)');
 star.querySelector('svg').style.opacity=String(.93+.07*Math.sin(phase*1.7));
 sectors.forEach((s,i)=>{const a=-Math.PI/2+i*Math.PI/3,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a),b=buttons[i];b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--p',p+'px');
  g.beginPath();g.ellipse(x,y,p*.63,p*.30,-.3,0,Math.PI*2);g.strokeStyle=s.color+'48';g.lineWidth=.8;g.stroke();const ma=phase*.55+i;circle(g,x+p*.63*Math.cos(ma),y+p*.3*Math.sin(ma),1.7,s.color);if(s.id===selected){g.beginPath();g.arc(x,y,p*.54,0,Math.PI*2);g.strokeStyle='#f9dd9ab0';g.lineWidth=1.2;g.stroke()}
 });
 frames++;
}
function loop(t){raf=0;if(!html.open||renderSuspended)return;paint(t);if(!reduced())raf=requestAnimationFrame(loop)}
let renderSuspended=false;
function setRenderSuspended(value){const next=!!value;if(next===renderSuspended)return;renderSuspended=next;if(next)stop();else wake()}
function wake(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(html.open&&!renderSuspended){paint(performance.now());if(!reduced())raf=requestAnimationFrame(loop)}}
function clearPanels(){quick.hidden=true;inspector.hidden=true;star.setAttribute('aria-expanded','false');selected=null;buttons.forEach(b=>b.setAttribute('aria-pressed','false'));wake()}
function select(id){const s=sectors.find(x=>x.id===id);if(!s)return false;quick.hidden=true;star.setAttribute('aria-expanded','false');selected=id;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.xoPlanet===id)));inspector.hidden=false;inspector.querySelector('h2').textContent=s.name;inspector.querySelector('p').textContent=s.legacy?'Zachowany moduł poprzedniego sezonu. Nowa zawartość tego sektora zostanie ustalona osobno.':'Ten etap obejmuje menu. Szczegóły i rozgrywka sektora zostaną ustalone osobno.';inspector.querySelector('[data-xo-open]').hidden=!s.legacy;wake();return true}
star.onclick=()=>{const show=quick.hidden;clearPanels();quick.hidden=!show;star.setAttribute('aria-expanded',String(show));wake()};
html.querySelectorAll('[data-xo-close]').forEach(b=>b.onclick=clearPanels);
$('[data-xo-open]').onclick=()=>{const s=sectors.find(x=>x.id===selected);if(s?.legacy&&api){clearPanels();api.openLegacy(s.legacy)}};
function depart(){if(!html.open||returning)return;returning=true;clearPanels();html.close();stop();window.NexusChristmasTransit.leave();returning=false}
$('[data-xo-back]').onclick=depart;
html.addEventListener('cancel',e=>{e.preventDefault();if(!quick.hidden||!inspector.hidden)clearPanels();else depart()});
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
html.addEventListener('close',stop);
$('[data-xo-motion]').onclick=()=>{motion=!motion;$('[data-xo-motion]').setAttribute('aria-pressed',String(motion));$('[data-xo-motion]').textContent='Animacje: '+(motion?'WŁ.':'WYŁ.');wake()};
new ResizeObserver(()=>{if(html.open)wake()}).observe(stage);
async function prepare(callbacks,{alive,report}){
 api=callbacks;
 const check=()=>{if(!alive())throw Error('Anulowano')};
 function limit(p,label){let id;return Promise.race([p,new Promise((_,reject)=>{id=setTimeout(()=>reject(Error(label)),12000)})]).finally(()=>clearTimeout(id))}
 check();if(buttons.length!==6||!star.querySelector('svg')||!quick.querySelector('[data-xo-jump]'))throw Error('Niekompletna nawigacja');
 report(1,1,'Interfejs i nawigacja gotowe');
 for(let i=0;i<buttons.length;i++){
  check();const im=buttons[i].querySelector('img');
  if(!im.getAttribute('src')||(im.complete&&im.naturalWidth!==256)){const art=await planetArt(sectors[i],alive);check();im.src=art}
  await limit(im.decode(),'Grafika: '+sectors[i].name);check();
  if(im.naturalWidth!==256)throw Error('Nieprawidłowa grafika: '+sectors[i].name);
  report(i+2,i===5?2:1,'Grafiki planet '+(i+1)+'/6 · '+sectors[i].name);
  await new Promise(r=>requestAnimationFrame(r));
 }
 check();if(document.fonts)await limit(document.fonts.ready,'Czcionki');check();report(8,3,'Grafiki i czcionki gotowe');
 return html
}
function show(){if(html.open)return;selected=null;quick.hidden=true;inspector.hidden=true;star.setAttribute('aria-expanded','false');buttons.forEach(b=>b.setAttribute('aria-pressed','false'));html.showModal();window.NexusChristmasSecrets.mount(stage,'orbit');if(!html.querySelector('[data-cw-count]')){const count=document.createElement('span');count.className='cw-secret-count';count.dataset.cwCount='';html.querySelector('.xo-bottom').prepend(count)}window.NexusChristmasSecrets.sync();frames=0;wake()}
// Produce a crop of the actual menu artwork and layout for the secret clue.
function clueScene(plan,mark){
 const old=html.getAttribute('style');
 if(!html.open){html.style.visibility='hidden';html.style.display='block'}
 const w=Math.max(320,stage.clientWidth||innerWidth),h=Math.max(220,stage.clientHeight||innerHeight-100),l=geometry(w,h);
 if(!html.open){if(old==null)html.removeAttribute('style');else html.setAttribute('style',old)}
 const x=plan.x*w/100,y=plan.y*h/100,cw=Math.min(w,Math.max(240,w*.43)),ch=Math.min(h,cw*330/660),left=clamp(x-cw/2,0,w-cw),top=clamp(y-ch/2,0,h-ch);
 const bg=buildBackdrop(w,h).toDataURL('image/png'),{cx,cy,rx,ry,p,ss}=l;
 let art='<svg viewBox="'+[left,top,cw,ch].join(' ')+'" aria-hidden="true"><image href="'+bg+'" width="'+w+'" height="'+h+'"/>';
 art+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="#b8e4ed75" stroke-width="1.2"/>';
 const starArt=star.querySelector('svg').outerHTML.replace('<svg ','<svg x="'+(cx-ss/2)+'" y="'+(cy-ss/2)+'" width="'+ss+'" height="'+ss+'" ');
 art+=starArt;
 sectors.forEach((s,i)=>{const a=-Math.PI/2+i*Math.PI/3,px=cx+rx*Math.cos(a),py=cy+ry*Math.sin(a),src=buttons[i].querySelector('img').getAttribute('src');if(src)art+='<image href="'+src+'" x="'+(px-p/2)+'" y="'+(py-p/2)+'" width="'+p+'" height="'+p+'"/>';art+='<text x="'+px+'" y="'+(py+p*.58)+'" font-size="12" font-weight="650" fill="#eaf3f9" text-anchor="middle">'+s.name+'</text>'});
 art+='<g transform="translate('+(x-17)+' '+(y-17)+')">'+mark.replace('viewBox="0 0 40 40"','width="34" height="34" viewBox="0 0 40 40"')+'</g><circle cx="'+x+'" cy="'+y+'" r="24" fill="none" stroke="#f6db9d" stroke-width="2" stroke-dasharray="4 3"/></svg>';
 return art
}
return Object.freeze({prepare,show,clueScene,setRenderSuspended,inspect:()=>({open:html.open,renderSuspended,selected,quick:!quick.hidden,frames,motion,layout:layout?{...layout}:null,planets:sectors.map(x=>x.id)})});
})();