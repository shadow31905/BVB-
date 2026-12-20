/* Classic maze chase: black field, blue outline walls, original procedural pixel sprites.
   Keep the existing 28x25 collision grid, levels, actors and records. */
const MazeChase61=(()=>{
 const T=16,OX=176,OY=20,BW=28*T,BH=25*T;
 const BLACK='#000000',BLUE='#2549ed',YELLOW='#ffdf00',DOT='#ffcc9c',pal=['#ed252c','#ffa2c9','#30dbe4','#ff9e38'];
 const cache=new Map();
 function pixel(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(x+w)-Math.round(x)),Math.max(1,Math.round(y+h)-Math.round(y)))}
 function label(c,s,x,y,align='left',color='#ffffff',size=12){c.font='bold '+size+'px monospace';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)}
 function wallMap(rows){
  const key=rows.join('|');if(cache.has(key))return cache.get(key);
  const v=document.createElement('canvas');v.width=W*2;v.height=H*2;const c=v.getContext('2d');c.scale(2,2);c.fillStyle=BLACK;c.fillRect(0,0,W,H);
  const wall=(x,y)=>rows[y]?.[x]==='#',edges=[],next=new Map();
  function add(x,y,a,b){let e={x,y,a,b,used:false};edges.push(e);let k=x+','+y;if(!next.has(k))next.set(k,[]);next.get(k).push(e)}
  for(let y=0;y<PM_H;y++)for(let x=0;x<PM_N;x++)if(wall(x,y)){
   if(!wall(x,y-1))add(x,y,x+1,y);
   if(!wall(x+1,y))add(x+1,y,x+1,y+1);
   if(!wall(x,y+1))add(x+1,y+1,x,y+1);
   if(!wall(x-1,y))add(x,y+1,x,y)
  }
  c.save();c.beginPath();c.rect(OX,OY,BW,BH);c.clip();
  // Trace the true solid-cell perimeter. No filled metal blocks and no glow.
  const path=new Path2D();
  for(let e of edges){if(e.used)continue;let cur=e,limit=edges.length+1;path.moveTo(OX+e.x*T,OY+e.y*T);
   while(cur&&!cur.used&&limit--){cur.used=true;path.lineTo(OX+cur.a*T,OY+cur.b*T);
    if(cur.a===e.x&&cur.b===e.y){path.closePath();break}
    const opts=(next.get(cur.a+','+cur.b)||[]).filter(q=>!q.used);let dx=cur.a-cur.x,dy=cur.b-cur.y;
    opts.sort((a,b)=>{const val=q=>{const ax=q.a-q.x,ay=q.b-q.y;return dx*ay-dy*ax===1?0:dx*ax+dy*ay===1?1:2};return val(a)-val(b)});cur=opts[0]
   }
  }
  c.lineJoin='round';c.lineCap='round';c.strokeStyle=BLUE;c.lineWidth=3.8;c.stroke(path);c.strokeStyle=BLACK;c.lineWidth=1.25;c.stroke(path);
  // Gate and tunnel remain aligned to the native map.
  pixel(c,OX+13*T,OY+10*T+7,2*T,2,'#ffb2da');c.restore();
  cache.set(key,v);if(cache.size>15)cache.delete(cache.keys().next().value);return v;
 }
 function player(c,x,y,r,dir,time,death=0){
  let cell=r/7,ang=PM_ANGLE[dir]||0,mouth=death>0?Math.min(Math.PI-.02,Math.PI*(1-death/1.2)):[.02,.29,.62,.29][Math.floor(time*12)%4];
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){if(i*i+j*j>49)continue;let a=Math.atan2(j,i)-ang;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;if(Math.abs(a)<mouth&&(i||j))continue;pixel(c,x+(i-.5)*cell,y+(j-.5)*cell,cell,cell,YELLOW)}
 }
 function ghost(c,x,y,r,g,time,fright){
  let cell=r/7,eye=g.status==='eyes',fr=fright>0&&g.status==='active',flash=fr&&fright<1.6&&Math.floor(time*6)%2===0,col=fr?(flash?'#ededed':'#2637d6'):pal[g.i],d=PM_DIR[g.dir]||[0,0],phase=Math.floor(time*9)%2;
  const px=(i,j,k)=>pixel(c,x+(i-.5)*cell,y+(j-.5)*cell,cell,cell,k);
  if(!eye){
   for(let j=-7;j<=6;j++)for(let i=-7;i<=7;i++){const top=j<0&&i*i+(j+1)*(j+1)>47,skirt=j>=5&&((i+7+phase*2)%5>=3);if(top||skirt)continue;px(i,j,col)}
  }
  if(fr&&!eye){for(let i of [-3,3]){px(i,-2,'#ffffff');px(i+1,-2,'#ffffff');px(i,-1,'#ffffff');px(i+1,-1,'#ffffff')}for(let i=-4;i<=4;i++)px(i,2+(i%2===0?0:1),'#ffffff')}
  else{for(let ex of [-3,3]){for(let j=-3;j<=1;j++)for(let i=-2;i<=2;i++)if(!(Math.abs(i)===2&&(j===-3||j===1)))px(ex+i,j,'#ffffff');for(let j=-1;j<=0;j++)for(let i=0;i<=1;i++)px(ex+i-1+d[0],j+d[1],'#1736c3')}}
 }
 function bonus(c,x,y,r,type,time){
  const p=r/5,px=(i,j,w,h,col)=>pixel(c,x+i*p,y+j*p,w*p,h*p,col);
  if(type===0){for(let dx of [-3,1]){px(dx,0,3,3,'#e92839');px(dx+1,-1,1,1,'#ff727b')}px(-1,-3,1,3,'#5baf39');px(0,-3,3,1,'#5baf39');px(2,-2,1,2,'#5baf39')}
  else{px(-3,-2,6,5,type===1?'#e64035':'#ff9b35');px(-2,-3,4,1,type===1?'#e64035':'#ff9b35');px(-2,3,4,1,'#cc302b');px(0,-4,2,1,'#6ab74a')}
 }
 function render(g,c,preview=false){
  const xx=x=>OX+(x+.5)*T,yy=y=>OY+(y+.5)*T;
  c.save();c.imageSmoothingEnabled=false;c.drawImage(wallMap(PM_ROWS),0,0,W,H);
  label(c,'WYNIK '+String(g.points).padStart(5,'0'),OX,9);label(c,'REKORD '+String(preview?0:record||0).padStart(5,'0'),OX+BW,9,'right');
  c.save();c.beginPath();c.rect(OX,OY,BW,BH);c.clip();
  for(let [k,v] of g.dots){let x=xx(k%PM_N),y=yy(Math.floor(k/PM_N));if(v==='o'){if(preview||Math.floor(g.time*5)%2===0){pixel(c,x-3,y-2,6,4,DOT);pixel(c,x-2,y-3,4,6,DOT)}}else pixel(c,x-1,y-1,2,2,DOT)}
  if(g.fruitTime>0)bonus(c,xx(13),yy(14),7.2,g.fruitType,g.time);
  let sprites=(a,fn)=>{let [x,y]=pmPos(a);for(let d of [-PM_N,0,PM_N])if(x+d>=-1&&x+d<=PM_N+1)fn(xx(x+d),yy(y))};
  sprites(g.p,(x,y)=>player(c,x,y,7.7,g.p.dir,g.time,g.death));
  if(!g.death&&!g.clear)for(let a of g.ghosts)sprites(a,(x,y)=>ghost(c,x,y,7.8,a,g.time,g.fright));
  for(let p of g.popups){c.globalAlpha=Math.min(1,p.t*2);label(c,String(p.v),xx(p.x),yy(p.y)-10,'center','#78e7ff',10);c.globalAlpha=1}
  if(g.ready>0||g.clear>0){const s=g.clear>0?'UKOŃCZONO':'GOTOWY?';pixel(c,xx(13.5)-64,yy(14)-9,128,18,BLACK);label(c,s,xx(13.5),yy(14),'center',YELLOW,12)}
  c.restore();
  for(let i=0;i<Math.min(g.lives,8);i++)player(c,OX+9+i*19,430,6.6,1,.1);
  label(c,'RUNDA '+g.round,OX+BW,430,'right','#ffffff',11);
  c.restore()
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
