/* Pac-Man / maze chase: high-resolution native renderer. Simulation and record keys remain unchanged. */
const MazeChase61=(()=>{
 const T=16,OX=176,OY=20,BW=28*T,BH=25*T;
 const themes=[
 {name:'Stacja orbitalna',a:'#0e2037',b:'#11131e',wall:'#264c73',rim:'#75c7ee',metal:'#192d46',floor:'#0e1828',hot:'#f8d77e'},
 {name:'Miasto neonów',a:'#2a163e',b:'#100f22',wall:'#643d72',rim:'#d399f5',metal:'#36213f',floor:'#1c152d',hot:'#ffd1a0'},
 {name:'Archiwum kryształów',a:'#102e33',b:'#0e1a24',wall:'#316965',rim:'#86e5ce',metal:'#234342',floor:'#101f28',hot:'#ffe0a6'},
 {name:'Komora słoneczna',a:'#352518',b:'#1e1520',wall:'#785131',rim:'#ffd188',metal:'#483629',floor:'#251b1e',hot:'#fff0af'},
 {name:'Rdzeń głębinowy',a:'#13293f',b:'#101526',wall:'#345685',rim:'#83b8ff',metal:'#23364e',floor:'#101d30',hot:'#e4eea2'}
 ];
 const cache=new Map(),pal=['#f36866','#f0a8d1','#7de0e0','#f4ac58'],dark=['#713038','#743e6a','#285d70','#78532a'];
 const grad=(c,x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);for(let [n,v] of stops)g.addColorStop(n,v);return g};
 const radial=(c,x,y,r,stops)=>{let g=c.createRadialGradient(x-r*.28,y-r*.38,0,x,y,r);for(let [n,v] of stops)g.addColorStop(n,v);return g};
 function ellipse(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function poly(c,p,fill,stroke=null){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.6;c.stroke()}}
 function label(c,s,x,y,color='#adbed5',size=10){txt(c,s,x,y,size,color,'left',true)}
 function wallMap(rows,round){
  let key=rows.join('|')+':'+round; if(cache.has(key))return cache.get(key);
  let t=themes[Math.floor((round-1)/3)%themes.length],v=document.createElement('canvas');v.width=W*2;v.height=H*2;let c=v.getContext('2d');c.scale(2,2);
  c.fillStyle=grad(c,0,0,W,H,[[0,t.a],[.55,t.b],[1,t.a]]);c.fillRect(0,0,W,H);
  let rand=rng54(round*331+71);
  for(let i=0;i<115;i++){let x=rand()*W,y=rand()*H;if(x>OX-16&&x<OX+BW+16)continue;let w=8+rand()*42;line(c,x,y,x+w,y,t.rim+'20',.6);if(i%3===0)line(c,x+w,y,x+w,y+8+rand()*22,t.rim+'18',.6);circle(c,x,y,.7,t.rim+'55')}
  rounded(c,OX-10,OY-9,BW+20,BH+18,11,'#08101b',t.rim+'aa');rounded(c,OX-5,OY-4,BW+10,BH+8,6,t.metal);
  c.save();c.beginPath();c.rect(OX,OY,BW,BH);c.clip();c.fillStyle=t.floor;c.fillRect(OX,OY,BW,BH);
  const wall=(x,y)=>rows[y]?.[x]==='#';
  for(let y=0;y<PM_H;y++)for(let x=0;x<PM_N;x++){
   let px=OX+x*T,py=OY+y*T,k=rows[y][x];
   if(k==='X'){c.fillStyle='#070d16';c.fillRect(px,py,T,T);continue}
   if(!wall(x,y)){if((x+y)%2===0){c.fillStyle='#ffffff03';c.fillRect(px,py,T,T)}line(c,px,py,px+T,py,'#b5c8e20c',.5);line(c,px,py,px,py+T,'#b5c8e20c',.5);continue}
   c.fillStyle=grad(c,px,py,px,py+T,[[0,t.wall],[.65,t.metal],[1,'#0e1928']]);c.fillRect(px,py,T,T);
   if(x%2===0&&y%2===0){c.fillStyle='#d2e6ff10';c.fillRect(px+4,py+4,8,2);c.fillStyle='#09101a55';c.fillRect(px+4,py+8,8,3)}
   for(let [dx,dy,x1,y1,x2,y2] of [[0,-1,px,py,px+T,py],[0,1,px,py+T,px+T,py+T],[-1,0,px,py,px,py+T],[1,0,px+T,py,px+T,py+T]])if(!wall(x+dx,y+dy)){
    line(c,x1-dx*.4,y1-dy*.4,x2-dx*.4,y2-dy*.4,'#050a12',2.4);
    line(c,x1-dx*1.35,y1-dy*1.35,x2-dx*1.35,y2-dy*1.35,t.rim,1.3);
    line(c,x1-dx*3.1,y1-dy*3.1,x2-dx*3.1,y2-dy*3.1,'#dae9fa30',.65);
   }
   if(!wall(x-1,y)&&!wall(x,y-1))circle(c,px+2,py+2,1.4,t.rim);
   if(!wall(x+1,y)&&!wall(x,y+1))circle(c,px+T-2,py+T-2,1.2,t.rim);
  }
  // House gate and the two tunnel thresholds correspond to native traversable cells.
  for(let x=13;x<15;x++){let px=OX+x*T;rounded(c,px+1,OY+10*T+6,T-2,4,1,'#c89cf1','#e9cfff');line(c,px+4,OY+10*T+4,px+4,OY+10*T+12,'#e1c8ff',.7)}
  for(let x of [OX+1,OX+BW-7]){for(let i=0;i<3;i++)line(c,x+i*2,OY+12*T+2,x+i*2,OY+13*T-2,t.rim,.7)}
  c.restore();for(let x of [OX-7,OX+BW+7])for(let y of [OY-6,OY+BH+6]){circle(c,x,y,2.1,'#0b1524',t.rim,.8);line(c,x-1,y,x+1,y,t.rim,.6)}
  cache.set(key,v);if(cache.size>15)cache.delete(cache.keys().next().value);return v;
 }
 function player(c,x,y,r,dir,time,death=0){
  c.save();c.translate(x,y);c.rotate(PM_ANGLE[dir]||0);
  let mouth=death>0?Math.min(Math.PI-.02,Math.PI*(1-death/1.2)):.09+.57*Math.abs(Math.sin(time*10));
  ellipse(c,0,r*.31,r*.91,r*.72,'#02050a88');
  let g=radial(c,0,0,r,[[0,'#fffbd3'],[.32,'#ffe57d'],[.7,'#eab443'],[1,'#a86d20']]);
  c.beginPath();c.moveTo(-r*.12,0);c.arc(0,0,r,mouth,Math.PI*2-mouth);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#ffecac';c.lineWidth=.65;c.stroke();
  if(death<=0){ellipse(c,-r*.22,-r*.48,r*.12,r*.18,'#38241b');circle(c,-r*.25,-r*.54,r*.045,'#fff4d1');c.beginPath();c.arc(-r*.08,-r*.04,r*.77,Math.PI*.75,Math.PI*1.35);c.strokeStyle='#fff9ce88';c.lineWidth=.8;c.stroke()}
  c.restore()
 }
 function ghost(c,x,y,r,g,time,fright){
  let eye=g.status==='eyes',fr=fright>0&&g.status==='active',flash=fr&&fright<1.6&&Math.floor(time*6)%2===0;
  let col=fr?(flash?'#e1e9fa':'#7588f5'):pal[g.i],shade=fr?'#283c82':dark[g.i],d=PM_DIR[g.dir]||[0,0],w=Math.sin(time*10+g.i*.7);
  c.save();c.translate(x,y);if(!eye){
   ellipse(c,0,r*.7,r*.93,r*.35,'#05091699');
   c.beginPath();c.moveTo(-r,r*.75);c.lineTo(-r,-r*.03);c.bezierCurveTo(-r,-r*1.1,r,-r*1.1,r,-r*.03);c.lineTo(r,r*.75);
   for(let i=0;i<6;i++)c.quadraticCurveTo(r-(i+.5)*r/3,r*(.42+.19*Math.sin(i*2.7+time*11)),r-(i+1)*r/3,r*.78);
   c.closePath();c.fillStyle=radial(c,0,-r*.25,r*1.15,[[0,'#fff8ed'],[.38,col],[1,shade]]);c.fill();c.strokeStyle=col;c.lineWidth=.65;c.stroke();
   c.beginPath();c.ellipse(0,-r*.26,r*.75,r*.46,0,Math.PI*1.07,Math.PI*1.93);c.strokeStyle='#fff9';c.lineWidth=.6;c.stroke();
   if(g.status==='house'||g.status==='leaving'){rounded(c,-r*.18,r*.56,r*.36,r*.2,.7,'#f1e7a5')}
  }
  for(let i of [-1,1]){let ex=i*r*.32;ellipse(c,ex,-r*.03,r*.28,r*.34,'#f7faff');ellipse(c,ex+d[0]*r*.12,-r*.03+d[1]*r*.12,r*.13,r*.18,fr?'#222b63':'#183849');circle(c,ex+d[0]*r*.12-r*.045,-r*.11+d[1]*r*.12,r*.046,'#d7faff')}
  if(fr&&!eye){c.beginPath();for(let j=0;j<5;j++){let px=(-.4+j*.2)*r,py=r*(.45+(j%2?.1:-.1));if(!j)c.moveTo(px,py);else c.lineTo(px,py)}c.strokeStyle='#eef5ff';c.lineWidth=.85;c.stroke()}
  c.restore()
 }
 function bonus(c,x,y,r,type,time){
  c.save();c.translate(x,y);c.rotate(.06*Math.sin(time*4));
  let col=['#e97071','#a5d672','#eebc5e'][type],dark=['#8b3843','#456b36','#95642b'][type];ellipse(c,0,r*.65,r,r*.3,'#05091399');
  if(type===0){for(let i of [-1,1])circle(c,i*r*.35,r*.22,r*.56,radial(c,i*r*.35,0,r*.65,[[0,'#ffd9a1'],[.3,col],[1,dark]]),dark,.4);line(c,-r*.35,0,0,-r*.9,'#94bf77',.9);line(c,r*.35,0,0,-r*.9,'#94bf77',.9)}
  else{ellipse(c,0,0,r*.82,r*.81,radial(c,0,0,r,[[0,'#fff1c8'],[.33,col],[1,dark]]));line(c,0,-r*.5,0,-r,'#8eb771',1)}
  poly(c,[[0,-r*.82],[r*.64,-r],[r*.45,-r*.58]],'#93c976','#477950');c.restore()
 }
 function particle(c,p){let a=clamp(p.life/.46,0,1);c.globalAlpha=a;circle(c,p.x,p.y,p.r,p.col);c.globalAlpha=1}
 function render(g,c,preview=false){
  let theme=themes[Math.floor((g.round-1)/3)%5],xx=x=>OX+(x+.5)*T,yy=y=>OY+(y+.5)*T;
  c.save();c.drawImage(wallMap(PM_ROWS,g.round),0,0,W,H);
  const panel=(x)=>rounded(c,x,20,155,400,9,'#0d1626e8',theme.rim+'70');panel(10);panel(635);
  label(c,'ARCADE / 02',22,37,theme.rim,9);label(c,'PAC-MAN',22,63,'#ffe39a',22);
  line(c,22,82,153,82,theme.rim+'60',.8);
  label(c,'WYNIK',22,101);txt(c,String(g.points),22,125,26,'#fff2c6','left',true);
  label(c,'REKORD',22,158);txt(c,String(record||0),22,179,20,'#d0e0ed','left',true);
  line(c,22,197,153,197,theme.rim+'50',.8);label(c,'ŻYCIA',22,216);
  for(let i=0;i<Math.min(g.lives,8);i++)player(c,33+i%4*30,241+Math.floor(i/4)*24,10,3,1);
  label(c,'ZEBRANO',22,300);txt(c,g.eaten+' / '+g.total,22,322,19,'#e7edf5','left',true);
  rounded(c,22,340,131,5,2,'#263448');rounded(c,22,340,Math.max(1,131*g.eaten/Math.max(1,g.total)),5,2,theme.rim);
  label(c,'RUNDA '+String(g.round).padStart(2,'0'),22,366,theme.rim,12);txt(c,theme.name,22,390,11,'#c1d0df');
  label(c,'DUCHY',647,42,theme.rim,10);
  for(let i=0;i<4;i++){ghost(c,661,75+i*39,11,{i,dir:1,status:'active'},g.time,0);txt(c,['Łowca','Zwiadowca','Taktyk','Wędrowiec'][i],678,71+i*39,11,pal[i],'left',true);txt(c,['Podąża za graczem','Wyprzedza ruch','Przewiduje trasę','Zmienia strategię'][i],678,84+i*39,8,'#a7bacb')}
  line(c,647,232,778,232,theme.rim+'55',.8);
  label(c,'FAZA',647,250);
  txt(c,g.fright>0?'WZMOCNIENIE':g.mode==='scatter'?'ROZPROSZENIE':'POŚCIG',647,270,11,g.fright>0?'#abbeff':'#e5e9f1','left',true);
  if(g.fright>0){rounded(c,647,285,130,5,2,'#2b3650');rounded(c,647,285,130*Math.min(1,g.fright/[8,6,4,2.7,1.8][g.d]),5,2,'#9bafff')}
  label(c,'BONUS',647,315);bonus(c,660,342,11,g.fruitType,g.time);txt(c,'+'+[100,300,500][g.fruitType]+' pkt',680,342,12,'#f2dfaf');
  label(c,'STRZAŁKI / WASD',647,393,'#b5c7d9',9);
  c.save();c.beginPath();c.rect(OX,OY,BW,BH);c.clip();
  for(let [k,v] of g.dots){let x=xx(k%PM_N),y=yy(Math.floor(k/PM_N));if(v==='o'){let r=3.7+.6*Math.sin(g.time*6);circle(c,x,y,r+2,'#ffe7a022');circle(c,x,y,r,'#ffe5aa','#fff4d4',.7)}else{circle(c,x,y,1.6,'#efc998');circle(c,x-.4,y-.55,.5,'#fff1d2')}}
  if(g.fruitTime>0)bonus(c,xx(13),yy(14),7.2,g.fruitType,g.time);
  let sprites=(a,fn)=>{let [x,y]=pmPos(a);for(let d of [-PM_N,0,PM_N])if(x+d>=-1&&x+d<=PM_N+1)fn(xx(x+d),yy(y))};
  sprites(g.p,(x,y)=>player(c,x,y,8.4,g.p.dir,g.time,g.death));
  if(!g.death&&!g.clear)for(let a of g.ghosts)sprites(a,(x,y)=>ghost(c,x,y,8.6,a,g.time,g.fright));
  for(let p of g.visual61||[])particle(c,p);
  for(let p of g.popups){c.globalAlpha=Math.min(1,p.t*2);txt(c,'+'+p.v,xx(p.x),yy(p.y)-12*(1-p.t),10,'#c3f5ff','center',true);c.globalAlpha=1}
  if(g.ready>0||g.clear>0){let s=g.clear>0?'LABIRYNT UKOŃCZONY':'GOTOWY?';rounded(c,xx(13.5)-85,yy(14)-12,170,24,5,'#111a2deb',theme.rim);txt(c,s,xx(13.5),yy(14),12,'#ffe4a3','center',true)}
  c.restore();c.restore();
 }
 const nativeConsume=PacMan.prototype.consume,nativeTick=PacMan.prototype.tick;
 PacMan.prototype.consume=function(){
  let k=this.p.y*PM_N+this.p.x,val=this.dots.get(k);nativeConsume.call(this);
  if(val){this.visual61??=[];let count=val==='o'?10:3;for(let i=0;i<count;i++){let a=i/count*Math.PI*2;this.visual61.push({x:OX+(this.p.x+.5)*T,y:OY+(this.p.y+.5)*T,vx:Math.cos(a)*25,vy:Math.sin(a)*25,life:val==='o'?.46:.22,r:val==='o'?1.5:1,col:val==='o'?'#fce5a2':'#f1d29a'})}}
 };
 PacMan.prototype.tick=function(dt){nativeTick.call(this,dt);this.visual61=(this.visual61||[]).filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0})};
 PacMan.prototype.draw=function(c){let scale=c.canvas===cvs?2:1;if(c.canvas===cvs&&(cvs.width!==W*2||cvs.height!==H*2)){cvs.width=W*2;cvs.height=H*2}c.save();c.setTransform(scale,0,0,scale,0,0);render(this,c);c.restore()};
 // Soft layered synthesis with short envelopes, respecting the native audio toggle.
 PacMan.prototype.beep=function(f=440,len=.055,type='square'){
  if(!this.sound||!this.audio||this.audio.state!=='running')return;
  try{const a=this.audio,t=a.currentTime,d=Math.max(.045,Math.min(.5,len)),osc=a.createOscillator(),gain=a.createGain(),o2=a.createOscillator(),g2=a.createGain();
   osc.type=type==='sawtooth'?'triangle':'sine';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(Math.max(60,f*(type==='sawtooth'?.43:1.16)),t+d);
   o2.type='triangle';o2.frequency.setValueAtTime(f*1.5,t);o2.frequency.exponentialRampToValueAtTime(Math.max(90,f*1.32),t+d);
   for(let [o,g,vol] of [[osc,gain,.032],[o2,g2,.009]]){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.01)}
  }catch{}
 };
 function thumbnail(c){let old=PM_ROWS;PM_ROWS=PM_BASE.slice();try{c.save();c.scale(320/W,138/H);const dots=new Map();for(let y=0;y<PM_H;y++)for(let x=0;x<PM_N;x++)if('.o'.includes(PM_ROWS[y][x]))dots.set(y*PM_N+x,PM_ROWS[y][x]);render({round:1,d:1,time:0,points:0,total:dots.size,eaten:0,lives:3,fruitType:0,fruitTime:0,mode:'scatter',fright:0,dots,p:{...PM_CENTER(13,19),dir:3},ghosts:[PM_CENTER(13,9),PM_CENTER(6,5),PM_CENTER(21,17),PM_CENTER(1,23)].map((g,i)=>({...g,i,dir:1,status:'active'})),popups:[],ready:0,clear:0,death:0},c,true);c.restore()}finally{PM_ROWS=old}}
 return {thumbnail};
})();
