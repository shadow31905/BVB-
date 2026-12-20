// Same field object, alternate spherical camera. No separate game state.
const U=NexusSurface,UK='bvbArcade:nexus:solar:surface:v1',globe=$('rf-globe'),gx=globe.getContext('2d',{alpha:false});
let surface=new U.Surface(),surfaceId=null,surfaceYaw=0,surfacePitch=0,surfacePointer=null,surfaceDirty=true,surfaceFlash=null,surfaceRasterKey='',surfaceRaster=null,surfaceDrawAt=0,surfaceW=1,surfaceH=1,surfaceR=1,surfaceCX=0,surfaceCY=0;
const surfaceTextures=new Map(),surfaceBake={key:'',texture:null},surfaceBuffer=document.createElement('canvas'),surfaceSize=288;
surfaceBuffer.width=surfaceBuffer.height=surfaceSize;
const sbx=surfaceBuffer.getContext('2d'),surfacePixels=sbx.createImageData(surfaceSize,surfaceSize),geometry=[];
for(let j=0;j<surfaceSize;j++)for(let i=0;i<surfaceSize;i++){let x=(i+.5-surfaceSize/2)/(surfaceSize/2),y=(j+.5-surfaceSize/2)/(surfaceSize/2),d=x*x+y*y;if(d<=1)geometry.push({p:(j*surfaceSize+i)*4,x,y,z:Math.sqrt(1-d)})}
function surfaceLoad(){surfaceClose(false);try{surface=new U.Surface(JSON.parse(localStorage.getItem(UK)||'null'))}catch{surface=new U.Surface()}surface.prune(field.objects.map(b=>b.id))}
function surfaceSave(){surface.prune(field.objects.map(b=>b.id));localStorage.setItem(UK,JSON.stringify(surface.snapshot()))}
function surfaceSelected(){return field.get(surfaceId)}
function surfaceHUD(){let a=field.get(fieldSelected),b=surfaceSelected();$('rf-surface').disabled=!allowed()||(!b&&(!a||!U.eligible(a.type)));$('rf-surface').setAttribute('aria-pressed',String(!!b));if(b){$('rf-surface-name').textContent=name(b.type);let tip=toolMode&&U.TYPES.includes(toolMode)?P.TOOLS.find(t=>t.id===toolMode).label+' · dotknij powierzchni':'Przeciągnij, aby obracać glob';$('rf-surface-info').textContent=tip+' · strefy: '+surface.get(b.id).length;globe.style.cursor=toolMode&&U.TYPES.includes(toolMode)?'crosshair':'grab'}}
function surfaceOpen(){let b=field.get(fieldSelected);if(!allowed()||!b||!U.eligible(b.type))return false;surfaceId=b.id;surfaceDrawAt=0;surfaceYaw=0;surfacePitch=.12;surfaceDirty=true;surfaceFlash=null;fieldTool=null;toolMode=null;fieldPan=false;fieldPointer=null;$('rx-field').classList.add('rf-surface-mode');globe.hidden=false;$('rf-surface-bar').hidden=false;toolHUD();surfaceHUD();surfaceResize();if(play.openSurface(b.id)){playHUD();fieldSave()}return true}
function surfaceClose(redraw=true){surfaceId=null;surfacePointer=null;surfaceFlash=null;surfaceDirty=true;$('rx-field').classList.remove('rf-surface-mode');globe.hidden=true;$('rf-surface-bar').hidden=true;if(redraw){fieldResize();fieldInspector();toolHUD()}}
$('rf-surface').onclick=()=>{if(surfaceId!==null)surfaceClose();else surfaceOpen()};
$('rf-surface-back').onclick=()=>surfaceClose();
function surfaceResize(){if(surfaceId===null)return;let r=globe.getBoundingClientRect();if(r.width<2||r.height<2)return;let d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(globe.width!==w||globe.height!==h){globe.width=w;globe.height=h}surfaceW=w;surfaceH=h;surfaceCX=w*.50;surfaceCY=h*.53;surfaceR=Math.min(w*.38,h*.44);surfaceDirty=true}
new ResizeObserver(surfaceResize).observe(globe);
function surfaceTex(b){let key=b.type+':'+JSON.stringify(surface.get(b.id));if(surfaceBake.key===key)return surfaceBake.texture;let base=surfaceTextures.get(b.type);if(!base){base=U.texture(b.type);surfaceTextures.set(b.type,base)}let t={...base,data:new Uint8ClampedArray(base.data)},marks=surface.get(b.id);
 for(let m of marks){let color=U.COLORS[m.tool],limit=Math.cos(m.r),mlat=Math.sin(m.lat),mcos=Math.cos(m.lat);
  for(let j=0;j<t.h;j++){let lat=(j/(t.h-1)-.5)*Math.PI;if(Math.abs(lat-m.lat)>m.r)continue;let a=Math.sin(lat)*mlat,c=Math.cos(lat)*mcos;
   for(let i=0;i<t.w;i++){let lon=(i/t.w-.5)*Math.PI*2,d=a+c*Math.cos(lon-m.lon);if(d<=limit)continue;let v=Math.min(1,(d-limit)/(1-limit)),n=.85+.15*Math.sin(i*1.41+j*.73),strength=(.22+.16*m.strength)*v*n,p=(j*t.w+i)*3;for(let k=0;k<3;k++)t.data[p+k]=t.data[p+k]*(1-strength)+color[k]*strength}
  }
 }
 surfaceBake.key=key;surfaceBake.texture=t;return t
}
function surfaceImage(b){let key=b.type+':'+JSON.stringify(surface.get(b.id))+':'+surfaceYaw.toFixed(5)+':'+surfacePitch.toFixed(5);if(surfaceRasterKey===key)return;let t=surfaceTex(b),im=surfacePixels.data,c=Math.cos(surfacePitch),s=Math.sin(surfacePitch),star=R.BY_ID[b.type].shape==='star';
 for(let q of geometry){let x=q.x,y=q.y,z=q.z,Y=-y*c+z*s,Z=z*c+y*s,lon=Math.atan2(x,Z)+surfaceYaw,lat=Math.asin(Math.max(-1,Math.min(1,Y))),u=((lon/(Math.PI*2)+.5)%1+1)%1,v=Math.max(0,Math.min(1,lat/Math.PI+.5)),i=Math.min(t.w-1,Math.floor(u*t.w)),j=Math.min(t.h-1,Math.round(v*(t.h-1))),p=(j*t.w+i)*3,L=star?.87+.13*z:.20+.80*Math.max(0,-x*.48-y*.40+z*.78),rim=star?0:Math.pow(1-z,3)*10;
  im[q.p]=t.data[p]*L+rim*.45;im[q.p+1]=t.data[p+1]*L+rim*.75;im[q.p+2]=t.data[p+2]*L+rim;im[q.p+3]=255
 }
 sbx.putImageData(surfacePixels,0,0);surfaceRasterKey=key
}
function surfaceFrame(t,dt,ok){let b=surfaceSelected();if(!b||!U.eligible(b.type)){surfaceClose();return false}if(surfaceW<2||surfaceH<2)surfaceResize();if(!ok)surfacePointer=null;if(ok&&surfaceFlash){surfaceFlash.t-=dt;if(surfaceFlash.t<=0){surfaceFlash=null;surfaceDirty=true}}
 if(!surfaceDirty&&!surfaceFlash&&surfaceRasterKey.startsWith(b.type+':')&&t-surfaceDrawAt<260)return true;
 if(t-surfaceDrawAt<32&&!surfaceDirty)return true;surfaceDrawAt=t;surfaceDirty=false;surfaceImage(b);surfaceHUD();let w=surfaceW,h=surfaceH,x=surfaceCX,y=surfaceCY,r=surfaceR,e=R.BY_ID[b.type];
 gx.fillStyle='#060a10';gx.fillRect(0,0,w,h);let bg=gx.createRadialGradient(x,y,r*.2,x,y,Math.max(w,h)*.8);bg.addColorStop(0,'#1b2b3c');bg.addColorStop(.52,'#0e1621');bg.addColorStop(1,'#05080d');gx.fillStyle=bg;gx.fillRect(0,0,w,h);
 for(let i=0;i<190;i++){gx.fillStyle=i%11?'#b8cfe05c':'#f0f8ffb0';let k=i%11===0?2:1;gx.fillRect(i*173.713%w,i*213.177%h,k,k)}
 let atmosphere=gx.createRadialGradient(x,y,r*.90,x,y,r*1.14);atmosphere.addColorStop(0,e.color+'00');atmosphere.addColorStop(.52,e.color+'75');atmosphere.addColorStop(1,e.color+'00');gx.fillStyle=atmosphere;gx.beginPath();gx.arc(x,y,r*1.15,0,Math.PI*2);gx.fill();
 if(e.shape==='ringplanet'){gx.save();gx.translate(x,y);gx.rotate(-.30);gx.strokeStyle=e.color+'8c';gx.lineWidth=r*.11;gx.beginPath();gx.ellipse(0,0,r*1.53,r*.35,0,Math.PI,Math.PI*2);gx.stroke();gx.restore()}
 gx.imageSmoothingEnabled=true;gx.imageSmoothingQuality='high';gx.drawImage(surfaceBuffer,x-r,y-r,r*2,r*2);
 if(e.shape==='ringplanet'){gx.save();gx.translate(x,y);gx.rotate(-.30);gx.strokeStyle=e.color+'bd';gx.lineWidth=r*.11;gx.beginPath();gx.ellipse(0,0,r*1.53,r*.35,0,0,Math.PI);gx.stroke();gx.restore()}
 for(let m of surface.get(b.id)){let q=U.project(m.lon,m.lat,surfaceYaw,surfacePitch);if(q.z<.08)continue;let px=x+q.u*r,py=y+q.v*r,rr=Math.max(3,r*m.r*Math.sqrt(q.z)*.46);gx.strokeStyle='rgba('+U.COLORS[m.tool].join(',')+',0.72)';gx.lineWidth=Math.max(1,r*.006);gx.beginPath();gx.ellipse(px,py,rr,rr*Math.max(.35,q.z),0,0,Math.PI*2);gx.stroke()}
 if(surfaceFlash){let q=U.project(surfaceFlash.lon,surfaceFlash.lat,surfaceYaw,surfacePitch);if(q.z>0){gx.save();gx.globalAlpha=Math.max(0,surfaceFlash.t/.55);gx.strokeStyle=surfaceFlash.color;gx.lineWidth=2;gx.beginPath();gx.arc(x+q.u*r,y+q.v*r,5+(1-surfaceFlash.t/.55)*r*.35,0,Math.PI*2);gx.stroke();gx.restore()}}
 if(!ok){gx.fillStyle='#080e1970';gx.fillRect(0,0,w,h);gx.fillStyle='#f0f5ff';gx.font='600 14px system-ui';gx.textAlign='center';gx.fillText('PAUZA MECZU',w/2,h-15)}
 return true
}
function surfacePoint(e){let r=globe.getBoundingClientRect(),x=(e.clientX-r.left)*surfaceW/r.width,y=(e.clientY-r.top)*surfaceH/r.height;return {u:(x-surfaceCX)/surfaceR,v:(y-surfaceCY)/surfaceR}}
function surfaceApply(p){let b=surfaceSelected();if(!allowed()||!b||!toolMode)return;let q=U.unproject(p.u,p.v,surfaceYaw,surfacePitch);
 if(!q||!U.TYPES.includes(toolMode))return;let tool=toolMode,m=surface.mark(b.id,tool,q);if(!m)return;if(play.surfaceAction(b.id,tool))playHUD();
 // A localized change never fabricates a new recipe. An actual compatible
 // contact uses the same ordered reaction engine as map mode.
 let inputs=[b.type,...b.pending.map(id=>field.get(id)?.type).filter(Boolean),tool],status=R.sequenceStatus(inputs);
 let compatible=(inputs.length===2&&!!R.resolve(...inputs))||status.status==='pending'||status.status==='success';
 let ev=compatible?P.apply(field,tool,b.x,b.y,b.id):null;
 if(ev)fieldConsume();
 else $('rf-status').textContent=P.TOOLS.find(t=>t.id===tool).label+' · lokalna strefa na powierzchni; typ obiektu pozostaje bez zmian.';
 surfaceFlash={...q,color:P.TOOLS.find(t=>t.id===tool).color,t:.55};surfaceDirty=true;surfaceHUD();fieldSave();
}
globe.onpointerdown=e=>{if(!allowed()||surfacePointer)return;e.preventDefault();surfacePointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};try{globe.setPointerCapture(e.pointerId)}catch{}};
globe.onpointermove=e=>{let p=surfacePointer;if(!p||p.id!==e.pointerId||!allowed())return;let dx=e.clientX-p.lastX,dy=e.clientY-p.lastY;p.lastX=e.clientX;p.lastY=e.clientY;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>7)p.moved=true;if(p.moved){surfaceYaw-=dx*.009;surfacePitch=Math.max(-1.25,Math.min(1.25,surfacePitch+dy*.009));surfaceDirty=true}};
globe.onpointerup=e=>{let p=surfacePointer;if(!p||p.id!==e.pointerId)return;surfacePointer=null;if(!p.moved)surfaceApply(surfacePoint(e));try{globe.releasePointerCapture(e.pointerId)}catch{}};
globe.onpointercancel=()=>{surfacePointer=null};globe.onlostpointercapture=()=>{surfacePointer=null};
globe.addEventListener('keydown',e=>{if(e.key==='Escape'){surfaceClose();return}if(!allowed())return;let d=.18;if(e.key==='ArrowLeft')surfaceYaw-=d;else if(e.key==='ArrowRight')surfaceYaw+=d;else if(e.key==='ArrowUp')surfacePitch=Math.max(-1.25,surfacePitch-d);else if(e.key==='ArrowDown')surfacePitch=Math.min(1.25,surfacePitch+d);else return;e.preventDefault();surfaceDirty=true});
function surfaceSnapshot(){return {...surface.snapshot(),selected:surfaceId,yaw:surfaceYaw,pitch:surfacePitch}}
