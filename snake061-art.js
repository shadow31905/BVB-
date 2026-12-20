/* Snake rework — render the native Snake instance, preserve its simulation and records. */
const SnakeArt61=(()=>{
 const themes=[
 {name:'Ogród o świcie',sub:'LIŚCIE I KAMIENIE',sky:'#142b25',edge:'#6d8d62',tile:['#244b34','#2a553b'],body:'#83bf48',dark:'#294f29',accent:'#d9ed9b',kind:'garden'},
 {name:'Bambusowa dolina',sub:'BAMBUS I TRAWY',sky:'#122a31',edge:'#73a293',tile:['#1b4545','#215052'],body:'#6cd4a5',dark:'#23635e',accent:'#b6f3d9',kind:'bamboo'},
 {name:'Pustynny kanion',sub:'PIASKOWIEC',sky:'#392923',edge:'#af825a',tile:['#795034','#825b3c'],body:'#e9ae4b',dark:'#78402e',accent:'#ffe6b5',kind:'desert'},
 {name:'Ogród nocny',sub:'KWIATY I LATARNIE',sky:'#211d37',edge:'#7776a0',tile:['#302e49','#373653'],body:'#ae9ce8',dark:'#524477',accent:'#ebddff',kind:'night'},
 {name:'Krystaliczna grota',sub:'MINERAŁY I LÓD',sky:'#16283c',edge:'#6ca0bc',tile:['#22405a','#294960'],body:'#72d9ed',dark:'#265a7a',accent:'#c9f8ff',kind:'crystal'},
 {name:'Jesienny las',sub:'LIŚCIE I KORZENIE',sky:'#332a24',edge:'#b29570',tile:['#594532','#63503a'],body:'#c9d46b',dark:'#4e6334',accent:'#f2e7ac',kind:'autumn'}
 ];
 const cache=new Map(), board={x:205,y:25,size:390};
 const grad=(c,x,y,x2,y2,stops)=>{const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([i,k])=>g.addColorStop(i,k));return g};
 const ellipse=(c,x,y,rx,ry,col,ang=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,ang,0,Math.PI*2);c.fillStyle=col;c.fill()};
 function poly(c,points,fill,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.8;c.stroke()}}
 function leaf(c,x,y,len,ang,col){c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-len*.48,-len*.3,-len*.28,-len*.72,0,-len);c.bezierCurveTo(len*.45,-len*.65,len*.52,-len*.3,0,0);c.fillStyle=col;c.fill();line(c,0,0,0,-len*.82,'#e1e9b33a',.6);c.restore()}
 function plant(c,x,y,scale,t,r){
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(t.kind==='bamboo'){for(let i=0;i<5;i++){let xx=i*7-14,h=38+r()*30;rounded(c,xx,-h,5,h,2,i%2?'#436e50':'#7d9b61');for(let j=12;j<h;j+=12)line(c,xx,-j,xx+5,-j,'#273b35',1);leaf(c,xx,-h*.55,18,-.9,'#94bf78');leaf(c,xx,-h*.75,20,1,'#577f61')}}
  else if(t.kind==='desert'){for(let i=0;i<4;i++){let xx=i*13-20,h=8+r()*18;poly(c,[[xx-8,0],[xx-11,-h*.55],[xx-1,-h],[xx+12,-h*.4],[xx+9,0]],'#805743','#c49468');line(c,xx-7,-h*.53,xx+6,-h*.38,'#d7ad784f',1)}}
  else if(t.kind==='crystal'){for(let i=0;i<5;i++){let xx=i*11-22,h=18+r()*35;poly(c,[[xx-6,0],[xx-7,-h*.7],[xx,-h],[xx+8,-h*.72],[xx+7,0]],i%2?'#376688':'#579ab6','#91d6e6');poly(c,[[xx,-h],[xx+8,-h*.72],[xx+7,0],[xx,0]],'#28536a');line(c,xx-4,-h*.7,xx-2,-h*.18,'#d2f9fb90',1)}}
  else {for(let i=0;i<9;i++)leaf(c,(r()-.5)*15,0,17+r()*27,(r()-.5)*2.8,t.kind==='autumn'?['#b68745','#935d3d','#d5aa5b'][i%3]:t.kind==='night'?['#4d597c','#867caa','#626d96'][i%3]:['#346e43','#719458','#4d8751'][i%3]);if(t.kind==='garden'||t.kind==='night'){let col=t.kind==='night'?'#d6a5e8':'#e6d9a8';for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ellipse(c,Math.cos(a)*4,-22+Math.sin(a)*4,4,2.4,col,a)}circle(c,0,-22,2.6,'#e4b65b')}}
  c.restore()
 }
 function field(n,theme){
  let key=n+'-'+theme,got=cache.get(key);if(got)return got;
  let t=themes[theme],v=document.createElement('canvas');v.width=W*2;v.height=H*2;let c=v.getContext('2d');c.scale(2,2);
  const r=rng54(1412+theme*1403+n),{x,y,size}=board,u=size/n;
  c.fillStyle=grad(c,0,0,W,H,[[0,t.sky],[.5,'#152622'],[1,'#0c1419']]);c.fillRect(0,0,W,H);
  for(let i=0;i<185;i++){let xx=r()*W,yy=r()*H;if(xx>x-18&&xx<x+size+18)continue;ellipse(c,xx,yy,2+r()*13,1+r()*4,t.kind==='desert'?'#c99d7040':'#b8d5a719',r()*Math.PI)}
  for(let i=0;i<13;i++){let xx=i%2?614+r()*170:r()*187,yy=40+Math.floor(i/2)*61;plant(c,xx,yy,.65+r()*.6,t,r)}
  c.shadowColor='#03090c';c.shadowBlur=15;c.shadowOffsetY=6;rounded(c,x-13,y-13,size+26,size+26,15,'#0c1918');c.shadowBlur=0;c.shadowOffsetY=0;
  rounded(c,x-11,y-11,size+22,size+22,13,grad(c,x,y,x+size,y+size,[[0,t.edge],[.36,'#303a37'],[1,t.edge]]));
  rounded(c,x-5,y-5,size+10,size+10,5,'#0a1718',t.edge);
  c.save();c.beginPath();c.rect(x,y,size,size);c.clip();
  for(let yy=0;yy<n;yy++)for(let xx=0;xx<n;xx++){
   let px=x+xx*u,py=y+yy*u;c.fillStyle=t.tile[(xx+yy)%2];c.fillRect(px,py,u,u);
   c.fillStyle='#f0e2b50c';c.fillRect(px,py,u,.65);c.fillRect(px,py,.65,u);
   for(let j=0;j<2;j++){let cx=px+r()*u,cy=py+r()*u;if(t.kind==='desert'){line(c,cx,cy,cx+3+r()*3,cy+.6,'#e3b98524',.8)}else if(t.kind==='crystal'){poly(c,[[cx,cy-2],[cx+2,cy],[cx,cy+2],[cx-2,cy]],'#bfefff22')}else{ellipse(c,cx,cy,1+r()*1.5,.65,'#bfdb9b20',r()*Math.PI)}} 
  }
  let shade=c.createRadialGradient(x+size*.5,y+size*.5,size*.18,x+size*.5,y+size*.5,size*.72);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#09120e6b');c.fillStyle=shade;c.fillRect(x,y,size,size);c.restore();
  for(let xx=0;xx<=n;xx++){let px=x+xx*u;line(c,px,y-10,px,y-6,'#d0d5b970',.8);line(c,px,y+size+6,px,y+size+10,'#d0d5b970',.8)}
  for(let yy=0;yy<=n;yy++){let py=y+yy*u;line(c,x-10,py,x-6,py,'#d0d5b970',.8);line(c,x+size+6,py,x+size+10,py,'#d0d5b970',.8)}
  for(let px of [x-7,x+size+7])for(let py of [y-7,y+size+7]){circle(c,px,py,3,'#1c2928','#d0d5b9');line(c,px-1.6,py,px+1.6,py,'#d0d5b9',.7)}
  cache.set(key,v);if(cache.size>12)cache.delete(cache.keys().next().value);return v
 }
 function fruit(c,x,y,u,type,time){
  let a=['#e85345','#9cc34e','#e7b448','#b18ce2'][type],b=['#7b261c','#426b28','#a06022','#593576'][type],size=u*.36,pulse=1+.045*Math.sin(time*5);
  c.save();c.translate(x,y);c.scale(pulse,pulse);
  ellipse(c,0,size*.68,size*.92,size*.28,'#0815127a');
  let g=c.createRadialGradient(-size*.38,-size*.42,0,0,0,size*1.1);g.addColorStop(0,'#ffeac9');g.addColorStop(.24,a);g.addColorStop(1,b);
  c.beginPath();c.moveTo(0,-size*.65);c.bezierCurveTo(-size*1.27,-size*1.35,-size*1.27,size*.73,-size*.24,size*.95);c.bezierCurveTo(0,size*.83,size*.18,size*.83,size*.27,size*.95);c.bezierCurveTo(size*1.25,size*.72,size*1.22,-size*1.25,0,-size*.65);c.fillStyle=g;c.fill();c.strokeStyle=b;c.lineWidth=.7;c.stroke();
  line(c,0,-size*.65,size*.09,-size*1.13,'#6b4c29',Math.max(1,size*.19));leaf(c,size*.1,-size*.9,size*.72,1.05,'#8bd465');ellipse(c,-size*.44,-size*.34,size*.14,size*.3,'#fff5d18c',-.4);c.restore()
 }
 function delta(a,b,n,wrap){let d=b-a;if(wrap&&d>n/2)d-=n;if(wrap&&d< -n/2)d+=n;return d}
 function render(g,c,preview=false){
  const n=g.n,t=themes[(g.theme61??(v54opts.level-1))%6],theme=themes.indexOf(t),{x,y,size}=board,u=size/n,wrap=g.mode61==='endless',phase=preview?0:(ended?1:clamp(g.acc*g.rate,0,1)),clock=g.clock61||0;
  c.save();c.drawImage(field(n,theme),0,0,W,H);c.save();c.beginPath();c.rect(x,y,size,size);c.clip();
  if(g.food)fruit(c,x+(g.food.p[0]+.5)*u,y+(g.food.p[1]+.5)*u,u,g.food.type,clock);
  const pts=g.body.map((p,i)=>{const q=g.prev[Math.min(i,g.prev.length-1)]||p;return [q[0]+delta(q[0],p[0],n,wrap)*phase,q[1]+delta(q[1],p[1],n,wrap)*phase]});
  const center=p=>[x+(p[0]+.5)*u,y+(p[1]+.5)*u];
  const copies=(px,py,fn)=>{for(let a of (wrap?[-size,0,size]:[0]))for(let b of (wrap?[-size,0,size]:[0]))if(px+a>=x-u*2&&px+a<=x+size+u*2&&py+b>=y-u*2&&py+b<=y+size+u*2)fn(px+a,py+b)};
  for(let i=pts.length-1;i>=0;i--){
   let p=pts[i],q=pts[i+1],rad=u*(i===0?.43:Math.max(.22,.37-(i/(Math.max(pts.length-1,1)))*.12)),[px,py]=center(p);
   if(q){let dx=delta(p[0],q[0],n,wrap),dy=delta(p[1],q[1],n,wrap);if(Math.hypot(dx,dy)<1.6)copies(px,py,(xx,yy)=>{c.lineCap='round';line(c,xx,yy+u*.14,xx+dx*u,yy+dy*u+u*.14,'#07130c8c',rad*2.15);line(c,xx,yy,xx+dx*u,yy+dy*u,t.dark,rad*2);line(c,xx,yy-u*.07,xx+dx*u,yy+dy*u-u*.07,t.body,rad*1.55);c.lineCap='butt'})}
   copies(px,py,(xx,yy)=>{
    const g0=c.createRadialGradient(xx-rad*.33,yy-rad*.43,0,xx,yy,rad*1.13);g0.addColorStop(0,t.accent);g0.addColorStop(.43,t.body);g0.addColorStop(1,t.dark);
    ellipse(c,xx,yy+rad*.28,rad*1.04,rad*.8,'#07110d80');circle(c,xx,yy,rad,g0,t.dark,.7);
    if(i>0){for(let j=-1;j<=1;j++){let sy=yy+j*rad*.28;c.beginPath();c.moveTo(xx-rad*.65,sy);c.quadraticCurveTo(xx,sy-rad*.35,xx+rad*.65,sy);c.strokeStyle='#203a3538';c.lineWidth=.6;c.stroke()}}
    else{c.save();c.translate(xx,yy);c.rotate(Math.atan2(g.dir[1],g.dir[0]));ellipse(c,rad*.28,0,rad*.78,rad*.78,g0);for(let side of [-1,1]){ellipse(c,rad*.19,side*rad*.42,rad*.23,rad*.28,'#fff4d8');ellipse(c,rad*.28,side*rad*.42,rad*.12,rad*.18,'#14231e');circle(c,rad*.29,side*rad*.47,rad*.046,'#fff');circle(c,rad*.93,side*rad*.17,rad*.065,t.dark)}if(Math.sin(clock*4)>.93){c.lineCap='round';line(c,rad*.97,0,rad*1.32,0,'#e5a19c',.9);line(c,rad*1.22,0,rad*1.43,-rad*.12,'#e5a19c',.7);line(c,rad*1.22,0,rad*1.43,rad*.12,'#e5a19c',.7)}c.restore()}
   })
  }
  for(const p of g.effects61||[]){const alpha=clamp(p.life/.55,0,1);c.globalAlpha=alpha;circle(c,p.x,p.y,p.r,p.color);c.globalAlpha=1}
  c.restore();
  const panel=(xx,yy,w,h)=>rounded(c,xx,yy,w,h,9,'#0b171bdd','#78918875');
  panel(15,27,176,386);panel(609,27,176,386);
  txt(c,'S N A K E',28,49,22,t.accent,'left',true);txt(c,'ARCADE / 01',28,68,10,'#9bbab0');
  line(c,28,83,178,83,'#68897b',.8);
  const stats=[['DŁUGOŚĆ',g.body.length],['ZEBRANO',g.eaten],['KRATKI / SEKUNDĘ',g.rate.toFixed(1)]];
  stats.forEach(([label,value],i)=>{let yy=103+i*72;txt(c,label,28,yy,10,'#afc1b6');txt(c,String(value),28,yy+23,27,t.accent,'left',true);line(c,28,yy+47,177,yy+47,'#446358',.7)});
  txt(c,'ROZMIAR PLANSZY',28,338,10,'#a5b7a9');txt(c,n+' × '+n,28,359,20,'#e8ebd9','left',true);
  txt(c,'ŚRODOWISKO',622,49,10,'#a8b9af');txt(c,t.name,622,71,15,t.accent,'left',true);txt(c,t.sub,622,89,9,'#9aada0');line(c,622,103,772,103,'#68897b',.8);
  txt(c,'TRYB',622,123,10,'#afc1b6');txt(c,wrap?'Nieskończony':g.mode61==='sprint'?'Sprint · 60 s':'Klasyczny',622,144,14,'#e8ebd9','left',true);
  txt(c,wrap?'Przejście przez ściany':'Kolizja ze ścianą',622,164,10,'#a8b9af');
  line(c,622,181,772,181,'#446358',.7);
  txt(c,'POŻYWIENIE',622,202,10,'#afc1b6');let max=wrap?Math.min(3,g.d):0;for(let i=0;i<=max;i++){fruit(c,637,231+i*31,24,i,0);txt(c,'+'+[10,20,50,100][i]+' pkt',656,231+i*31,12,'#dfe8df')}
  txt(c,'STEROWANIE',622,373,10,'#afc1b6');txt(c,'Strzałki / WASD',622,394,12,'#dfe8df');c.restore()
 }
 function sound(kind){
  if(preferences.audio===false||!ac54||ac54.state!=='running')return;
  try{const t=ac54.currentTime,notes=kind==='eat'?[440,660,880]:[170,110];notes.forEach((f,i)=>{let o=ac54.createOscillator(),gain=ac54.createGain(),start=t+i*.047;o.type=kind==='eat'?'sine':'triangle';o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(f*(kind==='eat'?1.09:.66),start+.09);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.035,start+.014);gain.gain.exponentialRampToValueAtTime(.0001,start+.13);o.connect(gain).connect(ac54.destination);o.start(start);o.stop(start+.14)})}catch{}
 }
 const tick=Snake.prototype.tick,update=Snake.prototype.update;
 Snake.prototype.tick=function(){const old=this.eaten,food=this.food?.p?.slice();tick.call(this);if(this.eaten>old&&food){const u=board.size/this.n;this.effects61??=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;this.effects61.push({x:board.x+(food[0]+.5)*u,y:board.y+(food[1]+.5)*u,vx:Math.cos(a)*u*2.4,vy:Math.sin(a)*u*2.4,life:.55,r:Math.max(1.2,u*.065),color:i%2?'#f8df99':'#b9ed9e'})}sound('eat')}if(ended&&this.eaten===old)sound('end')};
 Snake.prototype.update=function(dt){this.clock61=(this.clock61||0)+dt;this.effects61=(this.effects61||[]).filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0});update.call(this,dt)};
 Snake.prototype.draw=function(c){this.theme61??=v54opts.level-1;this.mode61??=v54opts.mode;let scale=c.canvas===cvs?2:1;if(c.canvas===cvs&&cvs.width!==W*scale){cvs.width=W*scale;cvs.height=H*scale}c.save();c.setTransform(scale,0,0,scale,0,0);render(this,c);c.restore()};
 function thumbnail(c){const n=14,b=[[9,4],[8,4],[7,4],[6,4],[6,5],[6,6],[5,6],[4,6],[3,6]];const fake={n,d:1,body:b,prev:b,dir:[1,0],food:{p:[11,4],type:0},eaten:6,rate:6,acc:0,theme61:0,mode61:'classic'};c.save();c.scale(320/W,138/H);render(fake,c,true);c.restore()}
 return {thumbnail}
})();
