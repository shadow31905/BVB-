/* NEXUS — Winter Valley. Deterministic, layered game-environment illustration.
   Geometry uses the existing 800 x 500 exploration coordinate system.
   No reward state is used in the renderer; no image requests or per-frame work. */
(function(root){
'use strict';
const colors={pine:['#153a3e','#214b4c','#2b5857','#3a6864'],snow:['#e4f0ef','#bed7db','#a1bfc9','#799da9']};
const n=v=>Number(v.toFixed(2)),pt=(x,y)=>n(x)+' '+n(y);
function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const transform=(x,y,s,art)=>'<g transform="translate('+pt(x,y)+') scale('+n(s)+')">'+art+'</g>';
const ellipse=(x,y,rx,ry,fill,opacity=1)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" fill="'+fill+'" opacity="'+n(opacity)+'"/>';
const path=(d,fill='none',stroke='none',width=1,opacity=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+n(width)+'" opacity="'+n(opacity)+'"/>';
const feature=(id,art)=>'<g data-cx74-feature="'+id+'">'+art+'</g>';
const grad=(id,stops,x1=0,y1=0,x2=0,y2=1)=>'<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'+stops.map(([offset,col,op])=>'<stop offset="'+offset+'" stop-color="'+col+'"'+(op===undefined?'':' stop-opacity="'+op+'"')+'/>').join('')+'</linearGradient>';
function defs(){
 return '<defs>'+[
 grad('wvSky',[[0,'#071b36'],[.46,'#304d70'],[.82,'#a8a6ac'],[1,'#c7c4c0']]),
 grad('wvFar',[[0,'#5e829e'],[1,'#3f5d79']]),
 grad('wvRock',[[0,'#8095a5'],[.35,'#4e687c'],[1,'#2b455b']],0,0,1,1),
 grad('wvSnow',[[0,'#e1e9e9'],[.42,'#9fbac8'],[.85,'#d7e5e9'],[1,'#68899d']],0,0,.65,1),
 grad('wvGround',[[0,'#b0c6ce'],[.38,'#9ab6c5'],[.7,'#c3d6dc'],[1,'#7494a7']],0,0,.15,1),
 grad('wvRiver',[[0,'#123c53'],[.35,'#446f88'],[.6,'#244d65'],[1,'#102d44']],0,0,.85,1),
 grad('wvIce',[[0,'#cce2e7'],[.24,'#759dad'],[.72,'#3b657f'],[1,'#91b6c8']],0,0,1,1),
 grad('wvWood',[[0,'#ae9983'],[.27,'#856854'],[.68,'#58433d'],[1,'#a18a77']],0,0,1,.65),
 grad('wvWall',[[0,'#a8acac'],[.3,'#828f94'],[1,'#4c6575']],0,0,1,1),
 grad('wvRoof',[[0,'#6e899b'],[.45,'#4b626f'],[1,'#273d51']],0,0,.8,1),
 grad('wvSlateSnow',[[0,'#f1f3ea'],[.4,'#c6d9df'],[1,'#829fac']],0,0,.5,1),
 grad('wvGold',[[0,'#4a3e35'],[.21,'#c0a472'],[.46,'#ebd3a0'],[.67,'#a48355'],[1,'#55483b']],0,0,1,.45),
 grad('wvGlass',[[0,'#fdf1bd'],[.28,'#ffcb78'],[.68,'#b46c3a'],[1,'#655040']]),
 grad('wvTrunk',[[0,'#655d55'],[.35,'#968271'],[1,'#403e3d']],0,0,1,0),
 grad('wvDrift',[[0,'#edf2f0'],[.45,'#c4d9df'],[1,'#839fac']],0,0,.3,1),
 grad('wvDome',[[0,'#d0e5e7'],[.23,'#7fa6b6'],[.56,'#486f88'],[.9,'#354f67'],[1,'#7796a8']],0,0,1,.5),
 grad('wvPath',[[0,'#d7e0e0'],[.5,'#91aab8'],[1,'#c0d0d5']],0,0,.5,1),
 grad('wvCurtain',[[0,'#f7d197'],[.8,'#b36e48'],[1,'#724837']],0,0,1,1)
 ].join('')+'<radialGradient id="wvMoon"><stop stop-color="#f9f0cf" stop-opacity=".42"/><stop offset="1" stop-color="#e6d9c4" stop-opacity="0"/></radialGradient><radialGradient id="wvLight"><stop stop-color="#ffce79" stop-opacity=".48"/><stop offset=".42" stop-color="#ffc16c" stop-opacity=".16"/><stop offset="1" stop-color="#ffcf82" stop-opacity="0"/></radialGradient><radialGradient id="wvVignette"><stop offset=".53" stop-color="#092238" stop-opacity="0"/><stop offset="1" stop-color="#071725" stop-opacity=".38"/></radialGradient><pattern id="wvMasonry" width="13" height="8" patternUnits="userSpaceOnUse"><rect width="13" height="8" fill="#72818a"/><path d="M0 0H13M0 4H13M5 0V4M10 4V8" stroke="#394f5d" opacity=".36" stroke-width=".6"/><path d="M0 1H13M0 5H13" stroke="#c1c6c3" opacity=".28" stroke-width=".6"/></pattern><pattern id="wvRoofTile" width="9" height="6" patternUnits="userSpaceOnUse"><rect width="9" height="6" fill="#455b6c"/><path d="M0 1Q4.5 4 9 1M4.5 1V6" fill="none" stroke="#97a5ab" opacity=".45" stroke-width=".7"/></pattern><pattern id="wvWoodgrain" width="27" height="9" patternUnits="userSpaceOnUse"><rect width="27" height="9" fill="#826c5a"/><path d="M0 0H27M1 3Q9 1 18 4T27 3M5 6Q14 8 24 6" fill="none" stroke="#493f39" opacity=".43" stroke-width=".7"/></pattern><filter id="wvSoft" x="-35%" y="-50%" width="170%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="wvGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".47" numOctaves="3" seed="41" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><clipPath id="wvBounds"><rect width="800" height="500"/></clipPath></defs>';
}
function mountains(){
 let out='',r=rng(509);
 const bands=[{base:164,amp:61,c:'url(#wvFar)',seed:9},{base:177,amp:110,c:'url(#wvRock)',seed:31}];
 for(let k=0;k<bands.length;k++){
  const b=bands[k],a=rng(b.seed),points=[];
  for(let x=-30;x<=830;x+=12){let p=(Math.abs(Math.sin(x*.014+1.4*k))*.72+Math.abs(Math.sin(x*.031+1))*.28);points.push([x,b.base-b.amp*p-a()*8])}
  out+=path('M'+points.map(p=>pt(...p)).join('L')+'L830 250H-30Z',b.c);
  if(k===1){
   for(let j=1;j<points.length-2;j++){
    const [x,y]=points[j],q=points[j+1],depth=14+r()*38;
    out+=path('M'+pt(x,y)+'L'+pt(q[0],q[1])+'L'+pt(q[0]+12+r()*24,q[1]+depth)+'L'+pt(x+6,y+depth*.5)+'Z',j%3===0?'#344d62':'#8ba0ae','none',1,.34);
    if(y<115)out+=path('M'+pt(x,y)+'L'+pt(q[0],q[1])+'L'+pt(q[0]+7,q[1]+14+r()*15)+'L'+pt(x+2,y+5)+'L'+pt(x-4,y+12)+'Z','#cedde1','none',1,.83);
   }
  }
 }
 return out;
}
function pine(x,y,s,seed,far=false){
 const r=rng(seed),h=104,base=35;
 let out=ellipse(8,3,33,8,'#203c53',far?.14:.24);
 out+=path('M-3 -92Q2 -55 3 8L-5 8Q0 -53 -3 -92Z','url(#wvTrunk)');
 for(let level=0;level<9;level++){
  const yy=-94+level*10.4,spread=5+level*3.4+r()*5;
  for(let side of [-1,1]){
   const endX=side*spread,endY=yy+8+r()*5;
   out+=path('M0 '+n(yy-12)+'Q'+pt(endX*.36,yy+1)+' '+pt(endX,endY)+'Q'+pt(endX*.62,endY-1)+' '+pt(endX*.37,endY+5)+'L'+pt(0,yy+2)+'Z',colors.pine[(level+side+5)%4]);
   for(let i=0;i<5;i++){
    const t=.28+i*.15,xx=endX*t,yp=yy+(endY-yy)*t;
    out+=path('M'+pt(xx-side*3,yp-3)+'Q'+pt(xx+side*2,yp-1)+' '+pt(xx+side*6,yp+4+r()*3),'none',colors.pine[(i+level)%4],.9,.85);
   }
   if((level+side+seed)%4!==0){
    out+=path('M0 '+n(yy-10)+'Q'+pt(endX*.42,yy+1)+' '+pt(endX,endY)+'Q'+pt(endX*.72,endY-4)+' '+pt(endX*.48,endY-2)+'Q'+pt(endX*.23,yy-3)+' 0 '+n(yy-13)+'Z',colors.snow[(level+seed)%3],'none',1,far?.7:.94);
    out+=path('M'+pt(endX*.1,yy-6)+'Q'+pt(endX*.45,yy)+' '+pt(endX*.86,endY-2),'none','#eff1ea',.8,.74);
   }
  }
 }
 return transform(x,y,s,out);
}
function windowArt(x,y,w,h,lit=true){
 let out='<rect x="'+(x-2)+'" y="'+(y-2)+'" width="'+(w+4)+'" height="'+(h+4)+'" rx="1" fill="#394c57"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(lit?'url(#wvGlass)':'#243d50')+'"/>';
 if(lit)out+=path('M'+pt(x,y)+'L'+pt(x+w*.33,y+h)+'H'+n(x)+'Z','url(#wvCurtain)','none',1,.75);
 out+=path('M'+pt(x+w/2,y)+'v'+h+'M'+pt(x,y+h*.45)+'h'+w,'none','#4b4d48',1.8);
 return out+path('M'+pt(x-3,y+h+2)+'h'+(w+6),'none','#cedcde',2.2);
}
function building(x,y,w,h,kind){
 const r=rng(271+kind),d=w*.23,roofH=27+w*.1;
 let out=ellipse(w*.55,h+7,w*.87,13,'#36596d',.32)+path('M'+pt(w,h)+'l'+pt(d,-12)+'V'+n(-4)+'L'+pt(w,-3)+'Z','#475b66');
 out+=path('M0 0H'+w+'V'+h+'H0Z','url(#wvWall)');
 out+=path('M0 0H'+w+'V'+h+'H0Z',kind===2?'url(#wvWoodgrain)':'url(#wvMasonry)','none',1,.63);
 out+=path('M0 0L'+pt(w*.48,-roofH)+'L'+pt(w+d,-3)+'L'+pt(w,-3)+'L'+pt(w*.48,-roofH+7)+'Z','url(#wvRoof)');
 out+=path('M-8 3L'+pt(w*.48,-roofH)+'L'+pt(w+8,3)+'L'+pt(w,5)+'L'+pt(w*.48,-roofH+8)+'L0 5Z','url(#wvRoofTile)');
 out+=path('M-9 0L'+pt(w*.48,-roofH-4)+'L'+pt(w+d+2,-5)+'L'+pt(w+5,3)+'L'+pt(w*.48,-roofH+4)+'Q'+pt(w*.21,-12)+' -7 5Z','url(#wvSlateSnow)');
 out+=path('M-7 5L'+pt(w*.48,-roofH+5)+'L'+pt(w+6,5),'none','#d5e5e8',2);
 for(let i=0;i<10;i++){let xx=3+i*(w-6)/9;out+=path('M'+pt(xx,4)+'l'+pt(r()*1.5,2+r()*4),'none','#b8d3df',1,.8)}
 out+=path('M'+pt(0,h-12)+'H'+w+'V'+h+'H0Z','#52636a');
 out+=path('M'+pt(w*.42,h)+'V'+n(h-28)+'Q'+pt(w*.5,h-36)+' '+pt(w*.58,h-28)+'V'+h+'Z','#453d39','#7a7973',1.4);
 out+=path('M'+pt(w*.5,h-25)+'V'+h,'none','#a38b73',.9);
 out+=ellipse(w*.54,h-13,1.3,1.3,'#c7b184');
 out+=windowArt(10,18,14,18)+windowArt(w-24,18,14,18);
 if(kind===1){out+=windowArt(12,h-52,14,18,false)+windowArt(w-26,h-52,14,18,false);out+=path('M'+pt(w*.48,-roofH-3)+'v-25M'+pt(w*.48-7,-roofH-22)+'h14','none','url(#wvGold)',2.6);}
 if(kind===2){out+=path('M0 9H'+w+'M0 '+n(h*.57)+'H'+w+'M0 9L'+pt(w*.35,h*.57)+'M'+pt(w,h*.57)+'L'+pt(w*.66,9),'none','#594941',3);}
 for(let i=0;i<5;i++)out+=path('M'+pt(w+3,8+i*(h-15)/5)+'l'+pt(d-5,-3),'none','#788a92',.8,.6);
 out+=ellipse(w*.51,h+5,w*.34,5,'#dae5e7',.85);
 return transform(x,y,1,out);
}
function lamp(x,y,scale,odd=false){
 let out=ellipse(1,29,25,7,'url(#wvLight)')+ellipse(4,27,12,4,'#395263',.29)+path('M-7 27H7L5 23H-5Z','#4a5b63')+path('M-2 23V-18H2V23Z','url(#wvGold)')+path('M-9 -18Q0 -29 9 -18L12 -14H-12Z','url(#wvGold)','#4e5960',.7)+ellipse(0,-6,32,28,'url(#wvLight)')+path('M-8 -14H8L6 3H-6Z','url(#wvGlass)','#4c5050',1.3)+path('M0 -14V3M-7 -6H7','none','#695b49',.9);
 if(odd)out+=path('M0 -13L5 2H0Z','#4b5051','none',1,.82);
 out+=path('M-10 -18Q0 -23 10 -18','none','#d8e5e6',1.7)+path('M-8 4H8','none','#4e5960',2);
 return transform(x,y,scale,out);
}
function rock(x,y,s,odd=false){
 let out=ellipse(3,10,31,7,'#3d5d71',.25)+path('M-28 8L-21 -5 -8 -12 7 -10 17 -16 26 -4 30 9 9 15 -14 14Z','url(#wvIce)','#57778b',.8)+path('M-26 7L-18 -6 -8 -12 7 -10 17 -16 25 -4 12 1 3 -3 -12 3 -19 11Z','url(#wvSlateSnow)')+path('M-20 10L-5 4 8 7 22 2M-8 -9L0 -4 7 -10','none','#a9c8d4',.85,.85);
 if(odd)out+=path('M-15 4L-6 0 2 4 9 1M-12 8L-3 5 6 9 13 5','none','#d0e2e8',1.5,.87);
 return transform(x,y,s,out);
}
function drift(x,y,s,odd=false){
 return transform(x,y,s,ellipse(3,10,35,7,'#3b5a6e',.24)+path('M-34 11Q-29 -2 -17 -5Q-10 -23 4 -13Q18 -17 24 -5L34 11Q2 21 -34 11Z','url(#wvDrift)','#b4cbd3',.5)+path('M-29 8Q-12 3 -8 -9Q0 -17 11 -7Q22 -7 28 7Q0 9 -29 8Z','#e7eff0','none',1,.72)+path('M-19 10Q-3 7 15 9','none','#91b1c1',.8)+(odd?path('M-7 0L-2 -3 2 0 0 3Z','none','#829fac',1.1):''));
}
function crate(x,y,s,odd=false){
 let out=ellipse(3,18,24,5,'#304e63',.3)+path('M-20 -12L-7 -20 20 -13 7 -5Z','url(#wvWood)','#4c4540',.7)+path('M-20 -12L7 -5V19L-20 12Z','url(#wvWoodgrain)','#4f4641',.9)+path('M7 -5L20 -13V11L7 19Z','#68584e','#4e4541',.8)+path('M-18 -11L5 15M-18 10L5 -4','none','#b49a7e',2.4)+path('M-17 -5L5 1M-17 3L5 9','none','#53473f',.7)+path('M-19 -13L-7 -20 20 -13 7 -9Z','url(#wvSlateSnow)')+path('M-12 -1L0 2V8L-12 5Z','#c6bdab')+path(odd?'M-9 3L-2 5M-9 1L-2 3':'M-9 1L-2 3M-9 3L-5 4','none','#6f6455',.75);
 return transform(x,y,s,out);
}
function bridge(){
 let out=path('M108 356L194 389 210 353 125 320Z','#253b49','none',1,.54)+path('M112 360L194 391V397L112 366Z','#473f3c')+path('M113 357L195 389 208 351 125 322Z','url(#wvWood)','#5c5148',1.2);
 for(let i=0;i<9;i++){
  const x=125+i*9.3,y=325+i*3.4;
  out+=path('M'+pt(x,y)+'L'+pt(x-12,y+31)+'L'+pt(x-5,y+34)+'L'+pt(x+7,y+3)+'Z',i%2?'#8a725f':'#a48b73','#62564c',.75);
  for(let j=0;j<3;j++)out+=path('M'+pt(x+j*1.6,y+5)+'l'+pt(-8,23),'none','#504940',.55,.65);
  out+=ellipse(x-1,y+4,1.1,1.1,'#433e3b')+ellipse(x-10+(i===4?3:0),y+27,1.15,1.15,'#433e3b');
 }
 for(const [x,y] of [[115,356],[143,366],[170,376],[195,386],[126,322],[154,332],[181,342],[207,351]])out+=path('M'+pt(x,y)+'v-15','none','#675d51',3.3)+path('M'+pt(x-1,y-15)+'h3','none','#d7e4e6',1.7);
 out+=path('M115 341L195 371M126 307L207 336','none','url(#wvWood)',3.2)+path('M115 339L195 369M126 305L207 334','none','#c4d6db',1.1);
 return out;
}
function bell(){return transform(307,139,1,path('M-21 25V-13Q0 -34 21 -13V25Z','url(#wvMasonry)','#b1bec2',1.5)+path('M-16 21V-11Q0 -28 16 -11V21Z','#233b4d')+path('M-14 19V-10Q0 -24 14 -10V19Z','#152b3c')+path('M-11 7Q-6 1 -6 -6Q0 -14 6 -6Q6 1 11 7L13 10H-13Z','url(#wvGold)','#c7ae7e',.7)+path('M-13 10H13M2 9L4 14','none','#d3c199',1.6)+ellipse(4,14,2,2,'#b6a078')+path('M-22 25H22','none','#c4d8de',2.5))}
function observatory(){
 let out=ellipse(696,151,63,12,'#315269',.3)+path('M647 101H737V150L647 155Z','url(#wvMasonry)','#647b89',1)+path('M647 101A45 45 0 0 1 737 101Z','url(#wvDome)','#a8c0cb',1.3);
 for(let i=0;i<7;i++){const x=650+i*14;out+=path('M692 57Q'+pt(x,75)+' '+pt(x,101),'none','#c9dce1',.9,.73)}
 out+=path('M648 100H736M648 105H736','none','#d7e5e8',1.7)+path('M688 57V51H696V57','none','#b9ced7',2)+windowArt(656,116,14,18)+path('M684 150V125Q692 119 700 125V150Z','#3b505c','#9bacb2',1);
 out+=path('M711 69L722 75 731 101H719Z','#293e53')+path('M710 68L722 75','none','#c2d7de',1.2);
 return out;
}
function telescope(){return transform(723,121,.96,ellipse(1,23,21,5,'#2b4c62',.3)+path('M-18 21H18L13 25H-13Z','url(#wvMasonry)')+path('M0 2V20M0 11L-12 21M0 11L12 21','none','url(#wvGold)',3)+path('M-19 -3L13 -20 20 -10 -12 8Z','url(#wvDome)','#b8d3dc',1.3)+path('M13 -20L20 -10','none','url(#wvGold)',3.5)+path('M-16 -2L-10 6','none','#d4e4e9',1.5)+path('M-3 -8L1 -2','none','#4b6779',1.2)+ellipse(0,10,3.8,3.8,'url(#wvGold)'))}
function fence(x,y,scale,count){
 let out=path('M0 0L'+pt(count*13,4)+'M0 8L'+pt(count*13,12),'none','#667d85',2.4);
 for(let i=0;i<=count;i++)out+=path('M'+pt(i*13,-5+i*.4)+'v20','none','url(#wvWood)',3)+path('M'+pt(i*13-2,-6+i*.4)+'h4','none','#d1e1e4',1.8);
 return transform(x,y,scale,out);
}
function scene(){
 const r=rng(7502026);const forest='<defs>'+Array.from({length:9},(_,i)=>'<g id="wvPine'+i+'">'+pine(0,0,1,1000+i,true)+'</g>').join('')+'</defs>';let s='<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-cx75-art="winter-valley">'+defs()+forest+'<g clip-path="url(#wvBounds)" stroke-linejoin="round" stroke-linecap="round">';
 s+='<rect width="800" height="500" fill="url(#wvSky)"/>';
 s+=ellipse(650,48,98,87,'url(#wvMoon)')+ellipse(650,48,20,20,'#ede6d3',.96)+ellipse(656,45,4,3,'#b6b7b9',.15)+ellipse(642,53,5,4,'#b6b7b9',.16);
 for(let i=0;i<150;i++){let x=r()*800,y=r()*112;s+=ellipse(x,y,.2+r()*.65,.2+r()*.55,'#f4e8d2',.13+r()*.47)}
 for(let i=0;i<6;i++)s+=path('M'+pt(-40,48+i*14)+'Q'+pt(210,14+i*18)+' '+pt(430,54+i*14)+'T840 '+n(51+i*13),'none','#b9c9cc',4+i*3,.055);
 s+=mountains();
 s+=path('M0 165Q132 126 237 169T475 158T800 160V500H0Z','url(#wvGround)');
 for(let i=0;i<105;i++){
  let x=-12+i*8,y=155+r()*30;
  const size=.15+r()*.18;s+='<use href="#wvPine'+(i%9)+'" transform="translate('+pt(x,y)+') scale('+n(size)+')"/>';
 }
 s+=path('M0 188Q154 171 284 205T566 204T800 172V500H0Z','url(#wvGround)');
 for(let i=0;i<18;i++){
  let x=r()*800,y=195+r()*295,rx=35+r()*90;
  s+=ellipse(x,y,rx,7+r()*19,i%2?'#dce8e8':'#6d8fa4',.09+r()*.09);
 }
 const river='M-40 445Q152 300 257 422T532 405T840 363';
 s+=path(river,'none','#678b9c',98,.65)+path(river,'none','#cfdee2',91)+path(river,'none','url(#wvRiver)',68)+path(river,'none','#91c1ce',2,.4);
 for(let i=0;i<28;i++){
  const x=i*31-25,y=408+28*Math.sin(i*.47);
  s+=path('M'+pt(x,y)+'q'+pt(9,-2)+' '+pt(24,-1),'none',i%3?'#7ea6b8':'#c3d7dd',.8,.28);
 }
 s+=path('M0 474Q130 460 197 435T381 457T612 446T800 464V500H0Z','url(#wvDrift)','none',1,.82);
 s+=path('M116 203Q156 235 220 279T409 267Q500 242 533 258','none','#7995a6',23,.47)+path('M116 201Q156 233 220 277T409 265Q500 240 533 256','none','url(#wvPath)',16);
 s+=path('M207 296Q174 310 167 327M506 263Q550 291 608 340','none','url(#wvPath)',9,.73);
 for(let i=0;i<200;i++){
  let x=r()*800,y=202+r()*288;
  s+=path('M'+pt(x,y)+'l'+pt(1+r()*5,-.35-r()*1.1),'none',i%2?'#cddde2':'#7699aa',.4+r()*.65,.1+r()*.19);
 }
 s+=building(73,119,70,88,0)+building(275,83,65,112,1)+building(410,164,92,86,2)+building(194,220,70,70,3);
 s+=transform(108,145,1,ellipse(0,0,20,20,'#3b505c')+ellipse(0,0,17,17,'#d8d8c6')+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M0 -14V-11" stroke="#53606a" stroke-width="1"/>').join('')+path('M0 -11V0H10','none','#354956',1.8)+ellipse(0,0,1.7,1.7,'#52636d'));
 s+=observatory();
 s+='<g data-cx74-landscape="expedition">';
 s+=feature(8,bell())+feature(11,telescope())+feature(7,bridge());
 s+=fence(180,198,.82,7)+fence(365,213,.8,3)+fence(546,294,.86,6);
 s+=lamp(222,306,.9)+lamp(362,241,.92)+lamp(549,278,.96)+lamp(528,222,.95)+feature(2,lamp(153,204,1,true));
 for(const a of [[76,414,.55],[224,354,.72],[354,369,.67],[560,367,.7],[646,420,.66],[786,325,.72]])s+=rock(...a);
 s+=feature(4,rock(480,365,1,true));
 s+=crate(424,260,.92)+crate(444,282,.72)+feature(10,crate(477,268,1,true))+crate(507,278,.82);
 const trees=[[20,302,.79],[53,314,.57],[155,278,.7],[360,280,.75],[565,335,.74],[609,347,1.23],[652,380,.76],[724,409,.85],[760,346,1],[775,240,.7],[793,400,1.02],[470,465,.65]];
 trees.forEach(([x,y,z],i)=>{s+=pine(x,y,z,800+i)});
 for(const a of [[45,326,.65],[178,304,.72],[580,347,.7],[650,398,.85],[708,428,.68],[768,376,.8],[458,480,.66],[705,464,.64]])s+=drift(...a);
 s+=feature(9,drift(607,365,1,true))+feature(6,drift(748,443,.95,false)+path('M724 447Q744 440 758 445L767 449','none','#829fad',1.6,.5));
 // Ordinary environmental signboards coincide with legacy clue targets.
 for(const [x,y] of [[304,85],[440,165],[696,65],[224,220],[528,255],[664,395],[112,150]]){
  s+=path('M'+pt(x-6,y-3)+'h12v7h-12Z','url(#wvWood)','#5e554d',.65)+path('M'+pt(x-3,y)+'h6m-6 2h4','none','#c6bdab',.6);
 }
 s+='</g>';
 // Frosted grass and tracks in the foreground; the lighting treatment affects all objects equally.
 for(let i=0;i<65;i++){const x=r()*800,y=445+r()*58;s+=path('M'+pt(x,y)+'q'+pt(1,-5-r()*5)+' '+pt(3+r()*3,-7-r()*7),'none',i%2?'#6c8c95':'#cfdee0',.7,.34)}
 s+='<rect width="800" height="500" filter="url(#wvGrain)" opacity=".035" style="mix-blend-mode:soft-light"/><rect width="800" height="500" fill="url(#wvVignette)"/>';
 return s+'</g></svg>';
}
let cached=null;
function render(){return cached??(cached=scene())}
const api=Object.freeze({render,scene});
if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusWinterValley75=api;
})(typeof globalThis==='object'?globalThis:this);
