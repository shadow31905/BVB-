from pathlib import Path
import sys, json, hashlib

root = Path(__file__).resolve().parent
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
base = root / manifest["filename"]
out = root / "BVB_NEXUS_V61_WEB_P05_4_ORBIT_PREMIUM.html"
raw = base.read_bytes()
if hashlib.sha256(raw).hexdigest() != manifest["sha256"]:
    raise SystemExit("Incorrect base checksum")
source = raw.decode("utf-8")
start = source.index("const Orbit61=(()=>{")
end = source.index("window.NexusOrbit61=Orbit61;", start)
prefix, body, suffix = source[:start], source[start:end], source[end:]

def swap(old, new):
    global body
    if body.count(old) != 1:
        raise ValueError("Unexpected source anchor: " + old[:140])
    body = body.replace(old, new, 1)

# A unique, original frozen planet. Sphere normals are used for diffuse lighting,
# terrain, polar ice, cloud bands and atmospheric limb scattering.
art = r"""
 function winterPlanet(){
  const c=document.createElement('canvas'),N=384;c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N),d=im.data;
  const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a));
  function hash(x,y,z){let a=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1442695041)^0x4ab136; a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295}
  function noise(x,y,z){let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);let mix=(a,b,t)=>a+(b-a)*t;return mix(mix(mix(hash(X,Y,Z),hash(X+1,Y,Z),u),mix(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),mix(mix(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),mix(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w)}
  function fb(x,y,z){let a=0,k=.53;for(let i=0;i<5;i++){a+=noise(x,y,z)*k;x*=2.07;y*=2.07;z*=2.07;k*=.48}return a}
  const R=N*.437;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let nx=(x-N*.5)/R,ny=(y-N*.5)/R,rr=nx*nx+ny*ny;if(rr>1)continue;let nz=Math.sqrt(1-rr),p=(y*N+x)*4;
   let a=fb(nx*3.1+9,ny*3.1+8,nz*3.1+3),b=fb(nx*10+1,ny*10+13,nz*10+5),fine=noise(nx*90+6,ny*90+2,nz*90);
   let ice=clamp((a-.34)*4.7+Math.pow(Math.abs(ny*.96+nx*.22),3)*.65),cloud=clamp((fb(nx*6+31,ny*10+27,nz*6)-.48)*4),ridge=Math.pow(1-Math.abs(b-.48)*2,9),glow=clamp((.55-ice)*1.5)*Math.pow(clamp((b-.46)*4),2);
   let L=.13+.87*Math.pow(clamp(-nx*.53-ny*.44+nz*.71),.88),edge=Math.pow(1-nz,2.1)*.52;let grain=(fine-.5)*12;
   let r=(25+ice*184+cloud*32+ridge*17+glow*65+grain)*L+edge*71;
   let g=(87+ice*145+cloud*23+ridge*17+glow*62+grain)*L+edge*125;
   let bl=(106+ice*140+cloud*20+ridge*18+grain)*L+edge*164;
   d[p]=clamp(r,0,255);d[p+1]=clamp(g,0,255);d[p+2]=clamp(bl,0,255);d[p+3]=255*clamp((1-Math.sqrt(rr))*R);
  }ctx.putImageData(im,0,0);
  return c.toDataURL('image/png');
 }
 art.event=winterPlanet();
"""
swap(" const planets=[", art+" const planets=[")
swap("['settings','Ustawienia','Konfiguracja',198,'#c7dce9']];",
     "['settings','Ustawienia','Konfiguracja',198,'#c7dce9'],['event','Christmas Event','Sezon świąteczny',270,'#a8f3da']];")

premium_css = r"""
#orbit61{border:1px solid #53677d;border-radius:20px;box-shadow:0 20px 70px #000b,inset 0 0 0 1px #b4c7da12;background:#070c16}
#orbit61 .o61-stage{background:#050a14}
#orbit61 .o61-brand{top:18px;bottom:auto;left:22px;border:0;padding:0;gap:6px;z-index:5}
#orbit61 .o61-brand b{font-size:clamp(23px,3vw,42px);font-weight:780;letter-spacing:.24em;background:linear-gradient(180deg,#fff,#b6cadd);-webkit-background-clip:text;background-clip:text;color:transparent}
#orbit61 .o61-brand small{color:#d5b883;font-size:10px;font-weight:650;letter-spacing:.25em}
#orbit61 .o61-tag{top:22px;left:auto;right:22px;color:#afc0d0;font-size:10px;letter-spacing:.13em;text-align:right}
#orbit61 .o61-hint{max-width:none;bottom:15px;right:22px;color:#899aaf;font-size:11px;letter-spacing:.07em}
#orbit61 .o61-planet{width:var(--p);height:var(--p);transition:opacity .2s}
#orbit61 .o61-planet::before{content:'';position:absolute;inset:1%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--pc) 16%,transparent) 34%,transparent 72%);box-shadow:0 0 23px -6px color-mix(in srgb,var(--pc) 52%,transparent);pointer-events:none;z-index:-1}
#orbit61 .o61-planet img{filter:saturate(1.11) contrast(1.08) drop-shadow(0 2px 6px #0009) drop-shadow(0 0 6px color-mix(in srgb,var(--pc),transparent 65%));transition:filter .25s,scale .25s}
#orbit61 .o61-planet .o61-name{top:calc(50% + var(--p)*.43 + 4px);border:1px solid #8da3b838;background:linear-gradient(180deg,#142030f4,#080e19f5);border-radius:5px;padding:4px 8px;color:#edf2f7;font-size:clamp(10px,1vw,13px);font-weight:700;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 4px 12px #0007}
#orbit61 .o61-planet .o61-name::before{content:'';display:inline-block;width:4px;height:4px;vertical-align:2px;background:var(--pc);border-radius:50%;margin-right:5px;box-shadow:0 0 7px var(--pc)}
#orbit61 .o61-planet:is(:hover,:focus-visible) img{filter:saturate(1.16) contrast(1.1) drop-shadow(0 0 14px var(--pc));scale:1.08}
#orbit61 .o61-planet.o61-current .o61-name{background:#2b2630;border-color:#e4c891!important;color:#fff4d5!important}
#orbit61 .o61-sun::before{inset:-10%;background:radial-gradient(circle,#ffbc6230 40%,#d78b3014 56%,transparent 72%);box-shadow:none}
#orbit61 .o61-sun img{filter:drop-shadow(0 0 30px #efa64d90)}
#orbit61 .o61-sun .o61-name{top:50%;transform:translateY(-50%);background:linear-gradient(180deg,#241a0bea,#120e0de8);border:1px solid #e3b976b5;border-radius:7px;font-size:clamp(13px,1.8vw,22px);padding:8px 13px;color:#ffedc8;letter-spacing:.09em}
#orbit61 .o61-sun .o61-name::before{display:none}
#orbit61 [data-planet=event]{z-index:3}
#orbit61 [data-planet=event] img{filter:saturate(1.1) drop-shadow(0 0 12px #81e8d099)}
#orbit61 [data-planet=event] .o61-name{border-color:#9bdec99c;color:#e2fff4;background:linear-gradient(180deg,#163a36,#101d24);box-shadow:0 0 14px #7fefc627}
#orbit61 .o61-season{position:absolute;bottom:15px;left:22px;font-size:10px;color:#adddca;letter-spacing:.12em;display:flex;align-items:center;gap:7px;pointer-events:none}
#orbit61 .o61-season::before{content:'';width:7px;height:7px;border-radius:50%;background:#a2e8c8;box-shadow:0 0 9px #a2e8c8}
#orbit61 .o61-bar{background:linear-gradient(180deg,#172231,#0a101d);border-top:1px solid #798b9c38;padding:10px 16px;justify-content:center;gap:8px}
#orbit61 .o61-bar button,#o61-updates button{background:linear-gradient(180deg,#263449,#131f30);color:#e6edf6;border:1px solid #60758d66;border-radius:7px;padding:9px 16px;font-weight:650;letter-spacing:.025em}
#orbit61 .o61-bar button:hover,#orbit61 .o61-bar button:focus-visible,#o61-updates button:hover{background:#304458;border-color:#e5c28a}
#orbit61 .o61-bar [data-event]{border-color:#82c3af80;color:#b9f4d8}
#orbit61 .o61-bar [data-motion]{margin-left:auto;font-size:11px}
#o61-updates{border:1px solid #ad8b59;background:linear-gradient(145deg,#1d2b3c,#101724);border-radius:20px;box-shadow:0 24px 80px #000c;padding:25px}
#o61-updates h2{color:#ffe2ae;letter-spacing:.03em}
@media(max-width:600px) and (orientation:portrait){
 #orbit61{border-radius:13px;height:clamp(465px,calc(100dvh - 112px),820px)}
 #orbit61 .o61-brand{top:10px;left:12px;gap:3px}#orbit61 .o61-brand b{font-size:21px}#orbit61 .o61-brand small{font-size:8px;letter-spacing:.14em}
 #orbit61 .o61-tag{top:12px;right:10px;font-size:8px;max-width:39%}
 #orbit61 .o61-season{bottom:8px;left:12px;font-size:8px;letter-spacing:.08em}
 #orbit61 .o61-planet .o61-name{font-size:9px!important;padding:3px 4px!important;letter-spacing:.025em}#orbit61 .o61-planet .o61-name::before{display:none}
 #orbit61 .o61-sun .o61-name{font-size:13px!important;padding:6px!important}
 #orbit61 .o61-bar{padding:7px;gap:5px}#orbit61 .o61-bar button{padding:7px 9px;font-size:10px}#orbit61 .o61-bar [data-motion]{margin-left:0;font-size:10px}
}
@media(max-height:500px) and (orientation:landscape){
 #orbit61{border-radius:10px;height:clamp(245px,calc(100dvh - 53px),440px)}
 #orbit61 .o61-brand{top:8px;left:11px;gap:2px}#orbit61 .o61-brand b{font-size:19px}#orbit61 .o61-brand small{font-size:7px}
 #orbit61 .o61-tag{top:9px;right:10px;font-size:8px}
 #orbit61 .o61-season{bottom:5px;left:10px;font-size:8px}
 #orbit61 .o61-planet .o61-name{font-size:9px;padding:2px 4px;top:calc(50% + var(--p)*.42 + 2px)}
 #orbit61 .o61-sun .o61-name{top:50%;font-size:13px;padding:4px 7px}
 #orbit61 .o61-bar{padding:4px 7px;gap:5px}#orbit61 .o61-bar button{font-size:10px;padding:5px 8px}
}
@media(prefers-reduced-motion:reduce){#orbit61 .o61-planet,#orbit61 .o61-planet img,#orbit61 .o61-name{transition:none!important}}
"""
swap(" const update=document.createElement('dialog');", " css.textContent += "+json.dumps(premium_css)+";\n const season=document.createElement('span');season.className='o61-season';season.textContent=Christmas59.status()+' / 2026';stage.append(season);\n const update=document.createElement('dialog');")
swap("SYSTEM ORBITALNY</small>", "ORBITAL PREMIUM / V61</small>")
swap("NEXUS / V61 P05.3</span>", "SYSTEM NAWIGACJI / P05.4</span>")
swap("V61 P05.3 — przywrócenie systemu orbitalnego z teasera.", "V61 P05.4 — NEXUS Premium. Nowa oprawa systemu orbitalnego.")
swap("Osiem planet nawigacyjnych oraz centralne Słońce aktualizacji.", "Dziewięć planet nawigacyjnych, w tym osobna planeta Christmas Event, oraz centralne Słońce aktualizacji.")
swap("Christmas Event — dostęp do istniejącej zawartości; dalsza rozbudowa pozostaje w planie.", "Christmas Event — bezpośrednie wejście do istniejącego sezonu z nowej lodowej planety. Postęp sezonu pozostaje zachowany.")
swap("for(const [id,name,desc,angle,color] of planets){let b=button(id,name,desc,color);b.onclick=()=>openRoom(id);controls.push({b,id,angle:angle*Math.PI/180})}",
"for(const [id,name,desc,angle,color] of planets){let b=button(id,name,desc,color);b.onclick=()=>id==='event'?openEvent():openRoom(id);controls.push({b,id,angle:angle*Math.PI/180})}")
swap("panel.querySelector('[data-event]').onclick=()=>Christmas59.open();", "function openEvent(){rememberPlanet('event');Christmas59.open()}\n panel.querySelector('[data-event]').onclick=openEvent;")
swap("document.title='NEXUS V61 P05.3 · System orbitalny'", "document.title='NEXUS V61 P05.4 · Orbita Premium'")

# Cached procedural nebula, a physically lit background, and a new responsive
# nine-body layout. Navigation remains the existing game implementation.
paint = r"""
 let backdrop=null,bw=0,bh=0;
 function buildBackdrop(w,h){
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));let z=c.getContext('2d');
  z.fillStyle='#050914';z.fillRect(0,0,w,h);
  function glow(x,y,r,stops){let a=z.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));stops.forEach(([n,color])=>a.addColorStop(n,color));z.fillStyle=a;z.fillRect(0,0,w,h)}
  glow(.12,.25,.68,[[0,'#1c35575f'],[.4,'#102b4b37'],[1,'#00000000']]);
  glow(.88,.7,.59,[[0,'#48315a64'],[.43,'#251f4330'],[1,'#00000000']]);
  glow(.52,.38,.31,[[0,'#61513a16'],[1,'#00000000']]);
  let v=170281;const rnd=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296};
  z.globalCompositeOperation='screen';
  for(let i=0;i<58;i++){let p=rnd(),x=p*w,y=(.21+.53*p+(rnd()-.5)*.24)*h,r=(.035+rnd()*.14)*Math.max(w,h),a=z.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,i%3===0?'#36466b12':i%3===1?'#6753750e':'#254a6b10');a.addColorStop(1,'#00000000');z.fillStyle=a;z.fillRect(x-r,y-r,r*2,r*2)}
  z.globalCompositeOperation='source-over';
  for(let i=0;i<540;i++){let x=rnd()*w,y=rnd()*h,a=rnd(),r=.25+rnd()*.55;z.fillStyle='rgba(201,218,244,'+(.065+a*a*.52)+')';z.beginPath();z.arc(x,y,r,0,Math.PI*2);z.fill()}
  let edge=z.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.15,w*.5,h*.5,Math.max(w,h)*.65);edge.addColorStop(0,'#00000000');edge.addColorStop(1,'#02050d9c');z.fillStyle=edge;z.fillRect(0,0,w,h);return c
 }
 function paint(now){
  if(panel.hidden||hub.hidden||!stage.clientWidth||!g)return;
  const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  g.setTransform(dpr,0,0,dpr,0,0);if(!backdrop||bw!==w||bh!==h){backdrop=buildBackdrop(w,h);bw=w;bh=h}g.drawImage(backdrop,0,0,w,h);
  const portrait=h>w*1.04,short=h<340,cx=w*.5,cy=h*.50,scale=Math.min(w,h);
  const rx=portrait?w*.34:Math.min(w*.37,h*1.12),ry=portrait?h*.345:h*(short?.315:.32);
  const ps=portrait?Math.max(33,Math.min(63,w*.154)):Math.max(30,Math.min(104,scale*(short?.16:.17)));
  const ss=Math.max(74,Math.min(218,scale*(short?.30:.34)));
  const dt=last?Math.max(0,Math.min(.08,(now-last)/1000)):0;last=now;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||root.dataset.anim==='off'||ng64Prefs.reduce||Visual60.prefs.reduce;
  if(motion&&!reduced&&!hover&&!stage.querySelector(':focus-visible'))phase+=dt*.04;
  const shift=Math.sin(phase)*.032;
  for(let j=0;j<stars.length;j+=5){const [x,y,a,z]=stars[j],tw=(!motion||reduced)?1:.74+.26*Math.sin(phase*30+z*33);g.fillStyle='rgba(214,231,249,'+((.10+a*.42)*tw)+')';g.beginPath();g.arc(x*w,y*h,.5+a*.55,0,Math.PI*2);g.fill()}
  const halo=g.createRadialGradient(cx,cy,ss*.21,cx,cy,ss*1.45);halo.addColorStop(0,'#efb85b4c');halo.addColorStop(.38,'#af713320');halo.addColorStop(1,'#b5762300');g.fillStyle=halo;g.fillRect(0,0,w,h);
  for(let j=0;j<3;j++){g.beginPath();g.ellipse(cx,cy,rx+(j-1)*9,ry+(j-1)*6,0,0,Math.PI*2);g.lineWidth=j===1?1.1:.6;g.strokeStyle=j===1?'#aabacf6b':'#8fa6c327';g.stroke()}
  // Delicate ticks distinguish the orbital path from the star field.
  for(let j=0;j<72;j++){let a=j*Math.PI/36,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a),l=j%4===0?5:2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));g.strokeStyle=j%4===0?'#dfc99a58':'#93aac23d';g.lineWidth=.75;g.stroke()}
  // Animated stellar corona; the sun is still the actual updates button.
  for(let j=0;j<4;j++){g.beginPath();g.ellipse(cx,cy,ss*(.53+j*.025),ss*(.50+j*.023),j*.63+phase*.18,0,Math.PI*2);g.lineWidth=.75;g.strokeStyle=['#ffd38b51','#ffd38b28','#f8b96b20','#f8b96b12'][j];g.stroke()}
  for(let j=0;j<28;j++){let a=j*Math.PI/14+phase*.4,k=1+.09*Math.sin(j*3.7+phase*12);g.beginPath();g.arc(cx,cy,ss*.60*k,a,a+.036);g.strokeStyle='#e6ac6449';g.lineWidth=1;g.stroke()}
  sun.style.left=cx+'px';sun.style.top=cy+'px';sun.style.setProperty('--p',ss+'px');
  // Event at the top. The eight original module destinations retain their order.
  for(let i=0;i<controls.length;i++){const {b,id}=controls[i];let a=(id==='event'?-90:-50+i*40)*Math.PI/180+shift,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);
   let s=ps*({lab:1.03,arcade:.92,arena:1.10,collection:1.01,puzzles:1.08,profile:.92,shop:1.14,settings:.92,event:1.13}[id]||1);
   b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--p',s+'px');
   const color=b.style.getPropertyValue('--pc')||'#a3bdd0';
   let radial=g.createRadialGradient(x,y,s*.24,x,y,s*.78);radial.addColorStop(0,color+'1c');radial.addColorStop(1,color+'00');g.fillStyle=radial;g.fillRect(x-s,y-s,s*2,s*2);
   g.beginPath();g.arc(x,y,s*.55,a+.2,a+1.6);g.lineWidth=1;g.strokeStyle=color+'65';g.stroke();g.beginPath();g.arc(x,y,s*.55,a+Math.PI+.2,a+Math.PI+1.6);g.strokeStyle=color+'25';g.stroke();
   if(['lab','collection','profile','event'].includes(id)){let q=s*.67,ma=a*.43+phase*.22,xx=x+q*Math.cos(ma),yy=y+q*.38*Math.sin(ma);g.beginPath();g.ellipse(x,y,q,q*.38,-.2,0,Math.PI*2);g.strokeStyle=color+'37';g.lineWidth=.6;g.stroke();g.beginPath();g.arc(xx,yy,Math.max(1.6,s*.036),0,Math.PI*2);g.fillStyle='#d5e5ea';g.fill()}
   if(id==='event'){g.beginPath();g.ellipse(x,y,s*.71,s*.27,-.32,0,Math.PI*2);g.strokeStyle='#e9cf926e';g.lineWidth=1.3;g.stroke();for(let j=0;j<8;j++){let k=j*Math.PI/4+phase*.8;g.beginPath();g.arc(x+Math.cos(k)*s*.68,y+Math.sin(k)*s*.62,1.1,0,Math.PI*2);g.fillStyle=j%2?'#a8f3da':'#f3d9a1';g.fill()}}
  }
 }
"""
a=body.index(" function paint(now)")
b=body.index(" function loop(t)",a)
body=body[:a]+paint+body[b:]
source=prefix+body+suffix
source=source.replace("<title>NEXUS V61 P05.3 · System orbitalny</title>","<title>NEXUS V61 P05.4 · Orbita Premium</title>",1)
out.write_bytes(source.encode("utf-8"))
print(out.name, out.stat().st_size, hashlib.sha256(out.read_bytes()).hexdigest())
