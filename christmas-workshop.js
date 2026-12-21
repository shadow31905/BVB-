/* Original procedural isometric Christmas workshop. No external assets. */
(function(root){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const stages=Object.freeze(['Podawanie pudełka','Wkładanie przedmiotu','Wypełnienie','Zamknięcie','Papier prezentowy','Wstążka','Kokarda','Kontrola','Sortowanie','Wysyłka']);
const stations=Object.freeze([[0,0],[2.5,0],[5,0],[7.5,0],[7.5,2.7],[5,2.7],[2.5,2.7],[2.5,5.4],[5,5.4],[7.5,5.4]].map(Object.freeze));
const route=[[-1.8,0],...stations,[9.3,5.4]];
const destinations=Object.freeze(['Kampania','Zagadki','Jarmark']),destinationColors=Object.freeze(['#db8390','#8cd1df','#ebc885']);let sceneCache=null;
function sample(time,id=0){
 const t=clamp(Number.isFinite(time)?time:0,0,10),i=Math.min(9,Math.floor(t)),u=t-i;
 const a=route[i],b=route[i+1],d=route[i+2],start=a.map((v,k)=>(v+b[k])/2),end=i===9?[9.3,5.4+(id%3-1)*.8]:d.map((v,k)=>(v+b[k])/2);
 const from=u<.3?start:b,to=u<.3?b:u>.82?end:b,v=u<.3?ease(u/.3):u>.82?ease((u-.82)/.18):1;
 return {stage:i,local:u,done:i+(u>=.72?1:0),destination:id%3,x:mix(from[0],to[0],v),y:mix(from[1],to[1],v),operation:u>=.3&&u<=.82};
}
function parcels(t){return Array.from({length:8},(_,id)=>({id,...sample((Math.min(9.999,Math.max(0,t))+id*1.25)%10,id),tracked:id===0}));}
function layout(t){const p=sample(t);return {scale:30,originX:480-(p.x-p.y)*30,originY:270-(p.x+p.y)*15,tracked:p,parcels:parcels(t)}}
function paint(c,t,frame){
 const time=Math.min(10,t),L=layout(time),S=L.scale;
 const P=(x,y,z=0)=>[L.originX+(x-y)*S,L.originY+(x+y)*S*.5-z*S];
 const poly=(ps,f,s,w=1)=>{c.beginPath();ps.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
 const line=(ps,col,w=1)=>{c.beginPath();ps.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const ell=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const dot=(x,y,r,col)=>ell(x,y,r,r,col);
 const txt=(s,x,y,n,col='#f4e4c4',align='center')=>{c.font='600 '+n+'px system-ui';c.fillStyle=col;c.textAlign=align;c.fillText(s,x,y)};
 const quad=(x,y,w,d,z,col,s)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],col,s,.6);
 function box(x,y,z,w,d,h,cols){
  const a=P(x,y,z+h),b=P(x+w,y,z+h),k=P(x+w,y+d,z+h),e=P(x,y+d,z+h);
  poly([e,k,P(x+w,y+d,z),P(x,y+d,z)],cols[1],'#29343b',.7);poly([b,k,P(x+w,y+d,z),P(x+w,y,z)],cols[2],'#29343b',.7);poly([a,b,k,e],cols[0],'#75807b',.65)
 }
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 function crystal(x,y,z,col){const[a,b]=P(x,y,z);glow(a,b-9,24,col+'55');poly([[a,b-23],[a+9,b-7],[a,b+4],[a-9,b-7]],col,'#eaf6ed',.7);poly([[a,b-23],[a,b+4],[a-9,b-7]],'#eefbfa65')}
 const bg=c.createLinearGradient(0,0,0,500);bg.addColorStop(0,'#081625');bg.addColorStop(1,'#30424d');c.fillStyle=bg;c.fillRect(0,0,960,500);
 for(let i=0;i<96;i++)dot((i*173.19)%960,(i*89.71)%500,i%9===0?1.4:.6,'#a8cbd449');
 const wood=['#b38760','#79593f','#574137'],metal=['#8aa1a5','#47616b','#304853'],gold=['#e6c286','#aa7a43','#785133'];
 function scenery(){
 box(-3,-2,-.35,14.4,10,.35,['#745b4c','#3d3635','#2a2930']);
 for(let x=-3;x<11;x++)for(let y=-2;y<8;y++)quad(x,y,.99,.99,.006,(x+y)%2?'#92735a':'#86684f','#594c42');
 // Wooden window wall, snowy panes and hanging garlands.
 for(let x=-2.7;x<10.5;x+=2.2){
  box(x,-2.14,0,.15,.19,2.8,wood);
  const a=P(x+.22,-2.06,2.55),b=P(x+1.94,-2.06,2.55),d=P(x+1.94,-2.06,.48),e=P(x+.22,-2.06,.48);
  poly([a,b,d,e],'#31536c','#a87c55',3);
  const mid=P(x+1.08,-2.06,1.9);glow(...mid,25,'#b3d9ec44');dot(mid[0]+5,mid[1]-10,4,'#e9edd9');
  poly([P(x+.22,-2.06,.6),P(x+.66,-2.06,1.38),P(x+1.13,-2.06,.75),P(x+1.65,-2.06,1.3),d,e],'#b0cbd2');
  line([P(x+1.08,-2.06,.48),P(x+1.08,-2.06,2.55)],'#88684c',3);line([P(x+.22,-2.06,1.49),P(x+1.94,-2.06,1.49)],'#88684c',3);
  const bulbs=Array.from({length:7},(_,i)=>P(x+.08+i*.32,-1.92,2.91-.17*Math.sin(i*Math.PI/6)));line(bulbs,'#316853',3);bulbs.forEach((p,i)=>{glow(...p,13,'#ffd39740');dot(...p,2.2,i%2?'#ffe9b0':'#e58e80')});
 }
 // Physical S-shaped belts and individual rollers.
 for(let j=0;j<route.length-1;j++){
  const [x,y]=route[j],[a,b]=route[j+1],dx=a-x,dy=b-y,len=Math.hypot(dx,dy),nx=-dy/len*.52,ny=dx/len*.52;
  poly([P(x+nx,y+ny,.57),P(a+nx,b+ny,.57),P(a-nx,b-ny,.57),P(x-nx,y-ny,.57)],'#263d48','#a6b0a7',1.7);

  line([P(x+nx,y+ny,.64),P(a+nx,b+ny,.64)],'#cab28a',1.4);line([P(x-nx,y-ny,.64),P(a-nx,b-ny,.64)],'#cab28a',1.4);
  for(const f of [.18,.82]){const px=x+dx*f,py=y+dy*f;box(px-.14,py-.14,0,.28,.28,.55,metal)}
 }
 // Additional output conveyors and destination-specific dispatch bays.
 for(let k=0;k<3;k++){
  const y=5.4+(k-1)*.8;line([P(7.5,5.4,.60),P(8.15,5.4,.60),P(9.3,y,.60)],'#324b55',12);line([P(8.15,5.4,.625),P(9.3,y,.625)],destinationColors[k],2);
  box(9.0,y-.29,.06,.65,.58,.47,metal);quad(9.0,y-.28,.65,.56,.58,destinationColors[k]);const q=P(9.3,y,.57);dot(q[0]-10,q[1]+10,3,'#182733');dot(q[0]+10,q[1]+10,3,'#182733');
 }
 // Storage racks occupy unused floor rather than the production route.
 for(let j=0;j<3;j++){const y=-.2+j*1.8;box(10.3,y,0,.62,1.15,.42,wood);box(10.3,y,.90,.62,1.15,.10,wood);for(const off of [0,.9]){box(10.36,y+.10,.44+off*.52,.42,.42,.31,wood);box(10.36,y+.60,.44+off*.52,.42,.42,.28,gold)}}
 }
 // Cache geometry and static lighting once. Only camera offset and real
 // animated objects are recomputed each frame.
 if(typeof document!=='undefined'){
  if(!sceneCache){const cache=document.createElement('canvas');cache.width=1536;cache.height=900;const actual=c,ox=L.originX,oy=L.originY;try{c=cache.getContext('2d');L.originX=768;L.originY=360;scenery();sceneCache=cache}finally{c=actual;L.originX=ox;L.originY=oy}}
  c.drawImage(sceneCache,L.originX-768,L.originY-360)
 }else scenery();
 for(let j=0;j<route.length-1;j++){
  const [x,y]=route[j],[a,b]=route[j+1],dx=a-x,dy=b-y,len=Math.hypot(dx,dy),nx=-dy/len*.52,ny=dx/len*.52;
  for(let k=0;k<Math.ceil(len*8);k++){const f=(k/Math.ceil(len*8)+(time*.12)%(1/Math.ceil(len*8)))%1,px=x+dx*f,py=y+dy*f;line([P(px+nx*.8,py+ny*.8,.60),P(px-nx*.8,py-ny*.8,.60)],k%2?'#526e76':'#8fa2a2',2)}
 }
 // Material wagons run on a separate railway. They never cross the gift belt.
 for(let x=-2;x<10;x+=.5)quad(x,-1.37,.22,.85,.025,'#ac9478');for(const y of [-1.25,-.65])line([P(-2,y,.06),P(10,y,.06)],'#637780',2);
 for(let j=0;j<2;j++){const x=-1.9+((time*.67+j*5.5)%11.5);box(x,-1.27,.13,.8,.60,.17,metal);box(x+.09,-1.17,.30,.55,.42,.3,wood)}
 for(let j=0;j<3;j++){const y=[-.38,3.55,6.42][j],col=['#70cad2','#bea4eb','#e9c27f'][j];line([P(-2,y,.05),P(10,y,.05)],'#3e4d53',5);line([P(-2,y,.08),P(10,y,.08)],col,2);for(let n=0;n<6;n++){const p=P(-2+(time*1.6+n*2)%12,y,.1);dot(...p,1.7,'#f8ebca')}}
 const actors=[],gifts=L.parcels,colors=[['#d77680','#a8465c','#7d3649'],['#80c1b0','#488c80','#275c5b'],['#a6a6e5','#7768aa','#55416e'],gold];
 function toy(x,y,z,id){const [a,b]=P(x,y,z);if(id%3===0){dot(a,b-6,5,'#b8845b');dot(a-4,b-11,2.5,'#b8845b');dot(a+4,b-11,2.5,'#b8845b');dot(a,b,5,'#d7ad82');dot(a,b-6,1.2,'#3b2b29')}else if(id%3===1){const g=c.createRadialGradient(a-3,b-7,1,a,b-3,7);g.addColorStop(0,'#efffff');g.addColorStop(.4,'#59c9df');g.addColorStop(1,'#243e83');dot(a,b-3,7,g)}else{poly([[a,b-14],[a+6,b-4],[a,b+4],[a-6,b-4]],'#c5a6ed','#f3dffc',.7)}}
 function gift(p){
  const {x,y,done,id}=p,b=.68,w=.63,d=.63,h=.44,[a,v]=P(x,y,b);
  if(p.tracked){ell(a,v,17,8,'#ffe0a333');c.strokeStyle='#ffdc8a';c.lineWidth=1.5;c.beginPath();c.ellipse(a,v,17,8,0,0,Math.PI*2);c.stroke()}
  if(done<4){box(x-w/2,y-d/2,b,w,d,.10,wood);box(x-w/2,y-d/2,b+.09,.07,d,.33,wood);box(x+w/2-.07,y-d/2,b+.09,.07,d,.33,wood);if(done>=2)toy(x,y,b+.29,id);if(done>=3){for(let j=0;j<4;j++){const q=P(x-.22+j*.14,y+.13,b+.32);dot(...q,2,'#e9e1d0')}}box(x-w/2,y+d/2-.07,b+.09,w,.07,.33,wood)}
  else{box(x-w/2,y-d/2,b,w,d,h,done>=5?colors[id%4]:wood);
   if(done>=5)for(let j=0;j<3;j++){const q=P(x-.2+j*.2,y-.2,b+h+.01);dot(...q,1.3,'#eaddb4')}
   if(done>=6){quad(x-.055,y-d/2,.11,d,b+h+.016,'#f5d994');quad(x-w/2,y-.055,w,.11,b+h+.018,'#f5d994');line([P(x,y+d/2,b+h),P(x,y+d/2,b)],'#e4b46a',3);line([P(x+w/2,y,b+h),P(x+w/2,y,b)],'#f5d994',3)}
   if(done>=7){const q=P(x,y,b+h+.1);ell(q[0]-4,q[1],5,2.6,'#ffe7a7');ell(q[0]+4,q[1],5,2.6,'#ffcd76');dot(...q,2,'#fff0c1')}
   if(done>=8){const q=P(x+.15,y+.33,b+.23);dot(...q,4,'#a0e0b3');line([[q[0]-2,q[1]],[q[0],q[1]+2],[q[0]+3,q[1]-3]],'#255546',1.2)}
   if(done>=9){const q=P(x-.15,y+.33,b+.23);c.fillStyle=destinationColors[p.destination];c.fillRect(q[0]-3,q[1]-3,6,5)}
   if(done>=10){const q=P(x,y,b-.05);line([[q[0]-13,q[1]+3],[q[0]+13,q[1]+3]],'#9aaeb4',3)}
  }
 }
 for(const p of gifts)actors.push({depth:p.x+p.y+.12,draw:()=>gift(p)});
 const icons=['□','★','··','▣','▧','＋','∞','✓','↗','▰'];
 stations.forEach(([x,y],i)=>{
  const [dx,dy]=i===4?[.95,0]:i===6||i===7?[-.95,0]:[0,-.95],mx=x+dx,my=y+dy,ex=mx+dx*.42+.08,ey=my+dy*.42,p=gifts.find(g=>g.stage===i&&g.operation),a=p?Math.sin(Math.PI*clamp((p.local-.30)/.52)):0;
  actors.push({depth:mx+my-.1,draw:()=>{
   box(mx-.64,my-.35,0,1.24,.70,.68,wood);box(mx-.57,my-.29,.68,1.10,.60,.10,metal);box(mx+.37,my-.20,.78,.28,.30,.32,metal);crystal(mx+.51,my-.04,1.18,['#91e6ea','#c2a8eb','#f0c77e'][i%3]);
   const panel=P(mx-.39,my+.22,.95);poly([[panel[0]-9,panel[1]-5],[panel[0]+9,panel[1]-5],[panel[0]+9,panel[1]+5],[panel[0]-9,panel[1]+5]],'#0c2836','#a5d9d4',.8);txt(icons[i],panel[0],panel[1]+3,9,p?'#d9f9d1':'#a6c1ca');
   const pivot=P(mx+.48,my,1.10),end=P(mix(mx+.25,x,a),mix(my,y,a),mix(1.05,.99,a));line([pivot,[pivot[0]-6,pivot[1]-12],end],'#293942',7);line([pivot,[pivot[0]-6,pivot[1]-12],end],'#a6b0ad',3);dot(...pivot,4,'#d3b579');
   if(p&&i===7){const b=P(x,y,1.45),d=P(x,y,.70);poly([[b[0]-6,b[1]],[b[0]+6,b[1]],[d[0]+15,d[1]],[d[0]-15,d[1]]],'#75e4c244')}
   // Each station has its own materials and tooling, not just a label.
   const ax=mx-.43,ay=my-.06,top=.81;
   if(i===0){for(let k=0;k<3;k++)box(ax-.15,ay-.13,top+k*.14,.38,.35,.12,wood);line([P(mx-.64,my,.80),P(x-.64,y,.70)],'#b9aa89',2)}
   else if(i===1){toy(ax-.1,ay,top+.08,1);toy(ax+.22,ay,top+.08,0)}
   else if(i===2){box(ax-.18,ay-.19,top,.44,.40,.25,wood);for(let k=0;k<6;k++){const q=P(ax-.13+(k%3)*.14,ay-.10+Math.floor(k/3)*.18,top+.26);dot(...q,2.1,'#e9dfc7')}}
   else if(i===3){for(let k=0;k<3;k++)box(ax-.18,ay-.18,top+k*.055,.43,.43,.045,wood)}
   else if(i===4){for(let k=0;k<2;k++){const q=P(ax+.29*k,ay,top+.12);ell(q[0],q[1],6,9,k?'#7fb9b0':'#c96b7e');ell(q[0],q[1]-3,2,3,'#e8cdb2')}}
   else if(i===5){const q=P(ax,ay,top+.12);ell(q[0],q[1],9,6,'#e9bd73');ell(q[0],q[1],4,2.6,'#625442');line([q,P(mx,my,top+.08)],'#f1d78d',2)}
   else if(i===6){const q=P(ax,ay,top+.11);ell(q[0]-5,q[1],6,3,'#f0d496');ell(q[0]+5,q[1],6,3,'#e5af66');dot(...q,2,'#fff0c1')}
   else if(i===7){const q=P(ax,ay,top+.16);poly([[q[0]-8,q[1]-6],[q[0]+8,q[1]-6],[q[0]+8,q[1]+6],[q[0]-8,q[1]+6]],'#173b46','#9ee1d2');txt('OK',q[0],q[1]+3,8,p?'#b8e4ae':'#6e9a8b')}
   else if(i===8){for(let k=0;k<3;k++){const q=P(ax-.1+k*.19,ay,top+.08);dot(...q,p&&p.destination===k?5:3.3,destinationColors[k])}}
   else if(i===9){const q=P(mx-.15,my,top+.05);dot(...q,4,p?destinationColors[p.destination]:'#829a9e')}
  }});
  actors.push({depth:ex+ey+.05,draw:()=>{
   const [u,v]=P(ex,ey,0),bob=p?a*1.4:0;ell(u,v,10,5,'#141b2570');
   line([[u-4,v-11],[u-5,v-2]],'#263b2f',5);line([[u+4,v-11],[u+6,v-2]],'#263b2f',5);ell(u-6,v,5,2.5,'#352e2f');ell(u+6,v,5,2.5,'#352e2f');
   poly([[u-8,v-27+bob],[u+8,v-27+bob],[u+10,v-11],[u-10,v-11]],'#28764b','#164d3f',1);c.fillStyle='#d2b167';c.fillRect(u-7,v-16,14,2);c.fillStyle='#f8d08b';c.fillRect(u-2,v-17,4,4);
   const target=p?P(p.x,p.y,.97):[u+dx*9,v-21],h=[mix(u+9,target[0]+3,a*.68),mix(v-18,target[1],a*.68)];
   line([[u-7,v-24+bob],[u-11,v-16],[mix(u-9,target[0],a*.68),mix(v-18,target[1],a*.68)]],'#358d58',5);line([[u+7,v-24+bob],[u+11,v-17],h],'#358d58',5);dot(...h,2.8,'#e4b48b');
   // Visible task material travels from the worker/tool toward that exact package.
   if(p&&p.local<.72){const tx=p.x+dx*.35*(1-a),ty=p.y+dy*.35*(1-a),z=1.03+.12*(1-a),q=P(tx,ty,z);
    if(i===1)toy(tx,ty,z,p.id);
    else if(i===2){for(let k=0;k<4;k++)dot(q[0]-5+k*3,q[1]-5+(k%2)*3,1.8,'#ede5d0')}
    else if(i===3)box(tx-.30,ty-.30,z,.60,.60,.045,wood);
    else if(i===4)quad(tx-.36,ty-.36,.72,.72,z,'#d78996','#efd2a9');
    else if(i===5)line([h,[q[0]-6,q[1]-3],[q[0]+4,q[1]+3]],'#f6d68d',3);
    else if(i===6){ell(q[0]-4,q[1],5,2.8,'#ffe7a7');ell(q[0]+4,q[1],5,2.8,'#ffcd76');dot(...q,2,'#fff0c1')}
    else if(i===8){c.fillStyle=destinationColors[p.destination];c.fillRect(q[0]-3,q[1]-2,6,4)}
   }
   dot(u,v-33+bob,7.2,'#e7be98');poly([[u-6,v-34+bob],[u-14,v-38+bob],[u-8,v-29+bob]],'#d5a77e');poly([[u+6,v-34+bob],[u+14,v-38+bob],[u+8,v-29+bob]],'#d5a77e');dot(u-2.6,v-33+bob,1.05,'#293943');dot(u+2.6,v-33+bob,1.05,'#293943');
   poly([[u-9,v-38+bob],[u+9,v-38+bob],[u+3,v-52+bob],[u-3,v-49+bob]],'#b94651','#80333e',.7);line([[u-9,v-38+bob],[u+9,v-38+bob]],'#f6e8d2',3);dot(u+3,v-52+bob,2.7,'#f9df9e')
  }});
 });
 for(let j=0;j<8;j++){const x=-1.7+j*1.65,y=7.1,z=1.3+.10*Math.sin(time*1.8+j);actors.push({depth:x+y,draw:()=>{const p=P(x,y,0);ell(p[0],p[1],12,5,'#172a3170');box(x-.18,y-.18,0,.36,.36,.24,gold);crystal(x,y,z,['#86dfe4','#c8aeeb','#efc586'][j%3])}})}
 actors.sort((a,b)=>a.depth-b.depth);actors.forEach(a=>a.draw());
 const cur=L.tracked,point=P(cur.x,cur.y,.7),stage=cur.stage;
 c.fillStyle='#101d2de6';c.fillRect(16,16,300,52);txt(('0'+(stage+1)).slice(-2)+' / 10',29,35,12,'#e1c794','left');txt(stages[stage],29,57,20,'#fff0d6','left');if(stage>=8){c.fillStyle='#101d2de6';c.fillRect(16,68,300,22);txt('Cel: '+destinations[cur.destination],29,83,12,destinationColors[cur.destination],'left')}
 const [gx,gy]=P(cur.x,cur.y,1.52);line([[gx,gy-5],[gx,gy-18]],'#f5d88a',1.2);poly([[gx-4,gy-13],[gx,gy-5],[gx+4,gy-13]],'#f6dfa3');
 if(t>=10){const z=ease(clamp(t-10));c.fillStyle='rgba(6,15,28,'+(z*.85)+')';c.fillRect(0,0,960,500);const a=480+z*175,b=250-z*66;glow(a,b,70,'#e5c78366');poly([[a+33,b-20],[a-35,b-4],[a-12,b+18],[a+22,b+8]],'#c5e1e6','#f3edc9');poly([[a+33,b-20],[a-12,b+18],[a+22,b+8]],'#608e9e');line([[a-20,b+10],[a-80-z*45,b+24]],'#8ee6ef',5);txt('WYSYŁKA NA ŚWIĄTECZNĄ ORBITĘ',480,445,18,'#f8e6bd')}
 frame.tracked={...cur,screenX:point[0],screenY:point[1]};frame.parcels=gifts.map(p=>({id:p.id,stage:p.stage,done:p.done,x:p.x,y:p.y,visible:(()=>{const a=P(p.x,p.y,.9);return a[0]>=0&&a[0]<=960&&a[1]>=0&&a[1]<=500})()}));frame.elfCount=stations.length;
}
const api=Object.freeze({stages,stations,destinations,sample,parcels,layout,paint});if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusChristmasWorkshop=api;
})(typeof globalThis==='object'?globalThis:this);