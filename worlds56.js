
const World56=(()=>{
const TAU=Math.PI*2,W=512,H=256,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const spec={
lab:{name:'Laboratorium',note:'Bazalt, turkusowe żyły minerałów, atmosfera',seed:117,air:[51,210,229],speed:53,tilt:.16},
arcade:{name:'Arcade',note:'Gazowy olbrzym, różowe i fioletowe pasma, wielobarwne wiry',seed:281,air:[208,98,231],speed:35,tilt:-.27},
arena:{name:'Graj',note:'Ciemna skorupa, aktywne rzeki lawy',seed:409,air:[237,86,39],speed:61,tilt:.20},
collection:{name:'Kolekcja',note:'Ametystowe minerały, srebrne refleksy',seed:521,air:[171,139,249],speed:49,tilt:-.18},
puzzles:{name:'Zagadki',note:'Ciemna skorupa i świetliste nieregularne szczeliny',seed:691,air:[123,110,223],speed:74,tilt:.32},
profile:{name:'Profil',note:'Kontynenty, oceany, niezależne chmury',seed:863,air:[91,169,255],speed:57,tilt:-.23,cloud:true},
shop:{name:'Sklep',note:'Skalisty świat, złote złoża, pierścień',seed:983,air:[237,186,96],speed:68,tilt:.15,ring:true},
settings:{name:'Ustawienia',note:'Srebrno-błękitna powierzchnia i struktury technologiczne',seed:1201,air:[120,181,231],speed:81,tilt:.08},
event:{name:'Christmas Event',note:'Śnieg, lodowe oceany, zorza, świąteczne światła',seed:1427,air:[100,240,198],speed:64,tilt:-.19,cloud:true,ring:true},
sun:{name:'Słońce',note:'Złoto-pomarańczowa fotosfera, granulacja i korona',seed:1693,air:[255,156,55],speed:44,tilt:.06}
};
const ids=Object.keys(spec),maps={},meshes=new Map();
function hash(x,y,z,seed){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1442695041)^Math.imul(seed,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function noise(x,y,z,s){let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
return mix(mix(mix(hash(X,Y,Z,s),hash(X+1,Y,Z,s),u),mix(hash(X,Y+1,Z,s),hash(X+1,Y+1,Z,s),u),v),mix(mix(hash(X,Y,Z+1,s),hash(X+1,Y,Z+1,s),u),mix(hash(X,Y+1,Z+1,s),hash(X+1,Y+1,Z+1,s),u),v),w)}
function f(x,y,z,s,k=4){let a=0,v=.56,n=0;for(let i=0;i<k;i++){a+=v*noise(x,y,z,s+i*31);n+=v;x=x*2.03+7.13;y=y*2.03-3.29;z=z*2.03+5.17;v*=.48}return a/n}
function palette(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function multi(colors,t){let p=cl(t)*(colors.length-1),i=Math.min(colors.length-2,Math.floor(p));return palette(colors[i],colors[i+1],p-i)}
function material(id,x,y,z,lon,lat){
const s=spec[id].seed;
const n=(k,o=0)=>noise(x*k+13,y*k-9,z*k+4,s+o);
const fb=(k,o=0,l=4)=>f(x*k+8,y*k+17,z*k-5,s+o,l);
let broad=fb(3),detail=fb(12,61,3),grain=n(105,29),h=detail,em=0,water=0,cloud=0,c;
const warp=fb(5,91,3),ridge=Math.abs(f((x+(warp-.5)*.24)*8,(y+(detail-.5)*.15)*8,(z+(broad-.5)*.2)*8,s+167,4)-.5);
const line=1-sm(.008,.047,ridge);
switch(id){
case 'lab':{
let ore=line*sm(.36,.63,fb(4,193,3)),fine=1-sm(.004,.020,Math.abs(n(32,77)-.5));
c=multi([[19,29,39],[49,67,76],[105,129,137]],sm(.22,.78,broad)*.72+detail*.2);
c=palette(c,[36,222,210],cl(ore*.95+fine*.12));em=ore*.76;h=detail*.7+ore*.12;break;}
case 'arcade':{
let theta=Math.atan2(z,x),jet=y*16+warp*5+Math.sin(theta*3+y*5)*1.6;
let bands=.5+.5*Math.sin(jet),vortex=fb(7,109,4);
let hue=cl(bands*.45+vortex*.55);
c=multi([[49,24,103],[111,47,181],[231,84,163],[251,166,189],[97,177,221]],hue);
let fil=.5+.5*Math.sin(jet*3.1+detail*11);c=palette(c,[241,214,220],sm(.75,.99,fil)*.22);
let storm=sm(.62,.81,vortex);c=palette(c,[255,190,103],storm*.76);h=0;cloud=0;break;}
case 'arena':{
let cracks=1-sm(.004,.026,ridge);let secondary=1-sm(.003,.017,Math.abs(n(21,811)-.5));let lava=cl(cracks*sm(.30,.57,broad)+secondary*.24*sm(.46,.71,warp));
c=multi([[16,16,24],[39,31,34],[100,70,58]],cl(broad*.75+detail*.25));
c=palette(c,[160,42,18],line*.5);c=palette(c,palette([227,59,12],[255,227,114],sm(.46,.92,lava)),lava);em=lava;h=detail*.85-lava*.25;break;}
case 'collection':{
let facets=Math.floor(fb(9,201,3)*9)/9,cleave=Math.abs(Math.sin(21*x+13*y+8*z+warp*4))*Math.abs(Math.sin(7*x-24*y+16*z+detail*5));
let silver=sm(.67,.84,facets+cleave*.17)*(.5+.5*grain);
c=multi([[28,20,58],[67,40,118],[126,74,175],[199,145,235]],cl(facets*.8+cleave*.22));
c=palette(c,[220,232,247],silver*.8);em=sm(.78,.97,cleave)*.13;h=facets*.55+detail*.35;break;}
case 'puzzles':{
let r2=Math.abs(f(x*5+warp*3,y*5+detail*3,z*5+broad*3,s+901,4)-.5);
let fiss=1-sm(.006,.032,r2),shade=sm(.26,.64,broad);
c=multi([[10,13,31],[29,30,56],[68,65,99]],shade);
let hue=sm(.32,.68,detail);c=palette(c,palette([160,103,251],[87,214,248],hue),fiss*.83);
em=fiss*.86;h=detail*.5-fiss*.15;break;}
case 'profile':{
let cont=broad+(.5-warp)*.14;let land=sm(.475,.515,cont),coast=sm(.445,.50,cont);
let ocean=palette([8,31,78],[24,125,155],coast);
let landc=multi([[35,82,57],[72,132,71],[151,150,87],[173,131,84],[212,216,203]],sm(.39,.80,detail*.4+cont*.6));
let polar=sm(.77,.94,Math.abs(y)+detail*.12);c=palette(palette(ocean,landc,land),[223,239,244],polar);
water=(1-land)*(1-polar);h=detail*land*.65;cloud=sm(.47,.70,fb(7,451,4)+Math.sin(y*17+warp*4)*.06);break;}
case 'shop':{
let ore=sm(.55,.74,fb(5,41,4)),vein=1-sm(.003,.029,Math.abs(n(24,62)-.5));let gold=cl(ore*.86+vein*line*.75);
c=multi([[48,32,28],[102,77,53],[159,135,93]],cl(broad*.7+detail*.3));
c=palette(c,palette([153,97,30],[255,223,119],cl(grain*.46+detail*.54)),gold);em=gold*.06;h=detail*.6+gold*.13;break;}
case 'settings':{
let latgrid=1-sm(.014,.055,Math.abs(Math.sin(lat*18))),longrid=1-sm(.014,.055,Math.abs(Math.sin(lon*24)));
let circuit=cl((latgrid+longrid)*sm(.36,.56,broad)*sm(.2,.6,1-Math.abs(y)));
let plates=(Math.floor(detail*7)/7);
c=multi([[31,46,68],[105,133,156],[205,220,232]],cl(broad*.42+plates*.58));
c=palette(c,[68,182,222],circuit*.65);em=circuit*.38;h=plates*.38;break;}
case 'event':{
let land=sm(.43,.58,broad),ice=sm(.22,.75,detail),polar=sm(.6,.9,Math.abs(y));
let ocean=palette([18,81,117],[127,203,222],ice),snow=palette([111,167,184],[237,248,250],sm(.31,.67,detail));
c=palette(palette(ocean,snow,land),[230,248,250],polar*.7);
let aurora=Math.exp(-Math.pow((Math.abs(y)-.72-.07*Math.sin(lon*5+warp*6))/.035,2))*(.4+.6*n(19,3));
c=palette(c,[79,245,163],aurora*.72);em=aurora*.7;
let point=sm(.79,.92,n(90,63))*land*(1-polar);c=palette(c,grain>.52?[255,206,93]:[235,87,85],point);em=cl(em+point*.85);
water=(1-land)*.45;h=detail*.42;cloud=sm(.57,.76,fb(8,573,3));break;}
case 'sun':{
let cells=fb(28,38,3),gran=1-sm(.015,.07,Math.abs(n(66,411)-.5));
let active=sm(.52,.75,fb(5,227,4)),spot=sm(.77,.89,fb(6,333,3))*sm(.42,.64,detail);
c=multi([[157,43,9],[224,89,13],[255,153,39],[255,217,100],[255,247,189]],cl(cells*.55+gran*.21+active*.24));
c=palette(c,[105,35,12],spot*.8);em=1;h=0;break;}
}
let grit=(grain-.5)*(id==='arcade'?4:12);return [cl(c[0]+grit,0,255),cl(c[1]+grit,0,255),cl(c[2]+grit,0,255),cl(em)*255,cl(h)*255,cl(water)*255,cl(cloud)*255];
}
function map(id){if(maps[id])return maps[id];let data=new Uint8Array(W*H*7);
for(let j=0;j<H;j++){let lat=(.5-(j+.5)/H)*Math.PI,cy=Math.sin(lat),r=Math.cos(lat);
for(let i=0;i<W;i++){let lon=(i+.5)/W*TAU-Math.PI,x=r*Math.cos(lon),z=r*Math.sin(lon);
let p=material(id,x,cy,z,lon,lat);data.set(p,(j*W+i)*7)}}
return maps[id]=data}
function mesh(N,kind){let key=N+':'+kind;if(meshes.has(key))return meshes.get(key);
let R=N*(kind==='ring'?.320:kind==='sun'?.391:.432),a=new Float32Array(N*N*4);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){let nx=(x+.5-N/2)/R,ny=(N/2-y-.5)/R,rr=nx*nx+ny*ny,p=(y*N+x)*4;
a[p]=nx;a[p+1]=ny;a[p+2]=Math.sqrt(Math.max(0,1-rr));a[p+3]=cl((1-Math.sqrt(rr))*R+.5)}
let v={R,a};meshes.set(key,v);return v}
function sample(t,u,v,ch){let x=u*W-.5,y=cl(v*H-.5,0,H-1),ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
let x0=(ix%W+W)%W,x1=(x0+1)%W,y1=Math.min(H-1,iy+1),a=(iy*W+x0)*7+ch,b=(iy*W+x1)*7+ch,c=(y1*W+x0)*7+ch,d=(y1*W+x1)*7+ch;
return mix(mix(t[a],t[b],fx),mix(t[c],t[d],fx),fy)}
function rings(ctx,N,R,id,front){ctx.save();ctx.translate(N/2,N/2);ctx.rotate(id==='shop'?-.31:.26);
for(let i=0;i<22;i++){let r=R*(1.13+i*.0165);ctx.beginPath();ctx.ellipse(0,0,r,r*.29,0,front?0:Math.PI,front?Math.PI:TAU);
let a=.12+.48*(.5+.5*Math.sin(i*2.13));ctx.strokeStyle=id==='shop'?'rgba(234,197,124,'+a+')':'rgba(143,224,220,'+a+')';ctx.lineWidth=Math.max(.65,R*.024);ctx.stroke()}
ctx.restore()}
function render(canvas,id,angle=0,lx=-.55,ly=.45,cloudPhase=0){
let N=canvas.width,ctx=canvas.getContext('2d'),m=spec[id],t=map(id),{R,a}=mesh(N,m.ring?'ring':id==='sun'?'sun':'standard');angle=((angle%TAU)+TAU)%TAU;
ctx.clearRect(0,0,N,N);
let gr=ctx.createRadialGradient(N/2,N/2,R*.80,N/2,N/2,Math.min(N*.493,R*(id==='sun'?1.26:1.13)));let rgb=m.air.join(',');
gr.addColorStop(0,'rgba('+rgb+',0)');gr.addColorStop(.51,'rgba('+rgb+','+(id==='sun'?.51:.32)+')');gr.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=gr;ctx.fillRect(0,0,N,N);
if(m.ring)rings(ctx,N,R,id,false);
if(id==='sun'){ctx.save();ctx.translate(N/2,N/2);for(let i=0;i<42;i++){let a=i*TAU/42+angle*.38,amp=.5+.5*Math.sin(i*3.17+angle*5),r=R*(.96+.12*amp);ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.91,Math.sin(a)*R*.91);ctx.quadraticCurveTo(Math.cos(a+.045)*r*1.10,Math.sin(a+.045)*r*1.10,Math.cos(a+.09)*R*.97,Math.sin(a+.09)*R*.97);ctx.strokeStyle='rgba(255,154,53,'+(.10+amp*.34)+')';ctx.lineWidth=Math.max(.6,R*.018);ctx.stroke()}ctx.restore()}
let im=ctx.createImageData(N,N),d=im.data,ct=Math.cos(m.tilt),st=Math.sin(m.tilt),lz=.42,len=Math.hypot(lx,ly,lz)||1;lx/=len;ly/=len;lz/=len;
let hx=lx,hy=ly,hz=lz+1,hl=Math.hypot(hx,hy,hz);hx/=hl;hy/=hl;hz/=hl;
for(let p=0;p<a.length;p+=4){let alpha=a[p+3];if(!alpha)continue;let x=a[p],y=a[p+1],z=a[p+2],tx=x*ct+y*st,ty=-x*st+y*ct;
let u=(Math.atan2(tx,z)+angle)/TAU+.5,v=.5-Math.asin(cl(ty,-1,1))/Math.PI;u-=Math.floor(u);
let red=sample(t,u,v,0),green=sample(t,u,v,1),blue=sample(t,u,v,2),em=sample(t,u,v,3)/255,h=sample(t,u,v,4)/255,water=sample(t,u,v,5)/255;
let light=cl(x*lx+y*ly+z*lz),bump=(sample(t,u+1/W,v,4)-sample(t,u-1/W,v,4))/255;
let shade=id==='sun'?(.74+.26*z):(.24+.76*Math.pow(cl(light+bump*.32),.84));let rim=Math.pow(1-z,3)*(.16+.48*light),specular=Math.pow(cl(x*hx+y*hy+z*hz),24)*water*72;
let glow=id==='sun'?0:em*64;
if(m.cloud){let cloud=sample(t,u+cloudPhase/TAU,v,6)/255*.72;red=mix(red,233,cloud);green=mix(green,243,cloud);blue=mix(blue,250,cloud)}
d[p]=cl(red*shade+glow+m.air[0]*rim+specular,0,255);d[p+1]=cl(green*shade+glow*.52+m.air[1]*rim+specular,0,255);d[p+2]=cl(blue*shade+glow*.24+m.air[2]*rim+specular,0,255);d[p+3]=Math.round(alpha*255);
}
let surface=canvas._surface56;if(!surface||surface.width!==N){surface=document.createElement('canvas');surface.width=surface.height=N;canvas._surface56=surface}surface.getContext('2d').putImageData(im,0,0);ctx.drawImage(surface,0,0);
if(m.ring)rings(ctx,N,R,id,true);canvas.dataset.rendered='true';
}
function create(id,N=144){let c=document.createElement('canvas');c.width=c.height=N;c.dataset.world=id;c.setAttribute('aria-hidden','true');return c}
function still(id){let c=create(id,224);render(c,id,0,-.55,.45,0);return c.toDataURL('image/png')}
return {ids,spec,create,render,still,TAU};
})();
