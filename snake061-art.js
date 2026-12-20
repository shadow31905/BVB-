/* Classic LCD Snake. Original pixel geometry, native simulation and records. */
const SnakeArt61=(()=>{
 const board={x:205,y:25,size:390},LCD='#a8b77c',INK='#25351f',FAINT='#94a36b',OUT='#111b12';
 function mono(c,s,x,y,align='left',size=13){
  c.font='bold '+size+'px monospace';c.textAlign=align;c.textBaseline='middle';c.fillStyle=INK;c.fillText(s,x,y)
 }
 function pixel(c,x,y,w,h,col=INK){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(x+w)-Math.round(x)),Math.max(1,Math.round(y+h)-Math.round(y)))}
 function delta(a,b,n,wrap){let d=b-a;if(wrap&&d>n/2)d-=n;if(wrap&&d<-n/2)d+=n;return d}
 function render(g,c,preview=false){
  const n=g.n,{x,y,size}=board,u=size/n,wrap=g.mode61==='endless',phase=preview||ended?1:clamp(g.acc*g.rate,0,1);
  c.save();c.fillStyle=OUT;c.fillRect(0,0,W,H);c.fillStyle=LCD;c.fillRect(195,0,410,H);
  mono(c,'WYNIK '+String(preview?60:score).padStart(4,'0'),205,11);mono(c,'REK. '+String(preview?120:record).padStart(4,'0'),595,11,'right');
  c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(x-2,y-2,size+4,size+4);
  c.save();c.beginPath();c.rect(x,y,size,size);c.clip();c.fillStyle=LCD;c.fillRect(x,y,size,size);
  // Very faint LCD pixel grid, with no textures, scene or changing themes.
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)pixel(c,x+i*u+u*.48,y+j*u+u*.48,1,1,FAINT);
  if(g.food){
   const [fx,fy]=g.food.p,p=u/9,ox=x+(fx+.5)*u-2.5*p,oy=y+(fy+.5)*u-2.5*p;
   // Own 5x5 pixel food symbol.
   const rows=['00100','01110','11111','11111','01110'];
   for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(rows[j][i]==='1')pixel(c,ox+i*p,oy+j*p,p,p);
   if(g.food.type>0)pixel(c,ox+2*p,oy+2*p,p,p,LCD)
  }
  const pts=g.body.map((p,i)=>{const q=g.prev[Math.min(i,g.prev.length-1)]||p;return [q[0]+delta(q[0],p[0],n,wrap)*phase,q[1]+delta(q[1],p[1],n,wrap)*phase]});
  const center=p=>[x+(p[0]+.5)*u,y+(p[1]+.5)*u],side=Math.floor(u*.73);
  function copies(px,py,fn){for(let dx of (wrap?[-size,0,size]:[0]))for(let dy of (wrap?[-size,0,size]:[0]))if(px+dx>=x-u&&px+dx<=x+size+u&&py+dy>=y-u&&py+dy<=y+size+u)fn(px+dx,py+dy)}
  // Square cells linked into one body. A square corner follows the actual movement path.
  for(let i=pts.length-1;i>=0;i--){
   let [px,py]=center(pts[i]);let q=pts[i+1];
   if(q){let dx=delta(pts[i][0],q[0],n,wrap)*u,dy=delta(pts[i][1],q[1],n,wrap)*u;if(Math.hypot(dx,dy)<u*1.6)copies(px,py,(xx,yy)=>{pixel(c,Math.min(xx,xx+dx)-side/2,yy-side/2,Math.abs(dx)+side,side);pixel(c,xx+dx-side/2,Math.min(yy,yy+dy)-side/2,side,Math.abs(dy)+side)})}
   copies(px,py,(xx,yy)=>{pixel(c,xx-side/2,yy-side/2,side,side);if(i===0){const eye=Math.max(2,Math.floor(u*.09)),[dx,dy]=g.dir;for(let s of [-1,1])pixel(c,xx+dx*side*.23-dy*s*side*.23-eye/2,yy+dy*side*.23+dx*s*side*.23-eye/2,eye,eye,LCD)}})
  }
  // Brief pixel acknowledgement, not decorative particle effects.
  for(const p of (g.effects61||[]).slice(0,4))if(p.life>.34)pixel(c,p.x,p.y,2,2,INK);
  c.restore();mono(c,wrap?'BEZ KOŃCA':g.mode61==='sprint'?'SPRINT':'SNAKE',205,428,'left',12);mono(c,n+'×'+n+'  DŁ. '+g.body.length,595,428,'right',12);c.restore();
 }
 function sound(kind){
  if(preferences.audio===false||!ac54||ac54.state!=='running')return;
  try{const t=ac54.currentTime,notes=kind==='eat'?[440,660,880]:[170,110];notes.forEach((f,i)=>{let o=ac54.createOscillator(),gain=ac54.createGain(),start=t+i*.047;o.type=kind==='eat'?'sine':'triangle';o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(f*(kind==='eat'?1.09:.66),start+.09);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.035,start+.014);gain.gain.exponentialRampToValueAtTime(.0001,start+.13);o.connect(gain).connect(ac54.destination);o.start(start);o.stop(start+.14)})}catch{}
 }
 const tick=Snake.prototype.tick,update=Snake.prototype.update;
 Snake.prototype.tick=function(){const old=this.eaten,food=this.food?.p?.slice();tick.call(this);if(this.eaten>old&&food){const u=board.size/this.n;this.effects61??=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;this.effects61.push({x:board.x+(food[0]+.5)*u,y:board.y+(food[1]+.5)*u,vx:Math.cos(a)*u*2.4,vy:Math.sin(a)*u*2.4,life:.55,r:Math.max(1.2,u*.065),color:INK})}sound('eat')}if(ended&&this.eaten===old)sound('end')};
 Snake.prototype.update=function(dt){this.clock61=(this.clock61||0)+dt;this.effects61=(this.effects61||[]).filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0});update.call(this,dt)};
 Snake.prototype.draw=function(c){this.theme61??=v54opts.level-1;this.mode61??=v54opts.mode;let scale=c.canvas===cvs?2:1;if(c.canvas===cvs&&cvs.width!==W*scale){cvs.width=W*scale;cvs.height=H*scale}c.save();c.setTransform(scale,0,0,scale,0,0);render(this,c);c.restore()};
 function thumbnail(c){const n=14,b=[[9,4],[8,4],[7,4],[6,4],[6,5],[6,6],[5,6],[4,6],[3,6]];const fake={n,d:1,body:b,prev:b,dir:[1,0],food:{p:[11,4],type:0},eaten:6,rate:6,acc:0,theme61:0,mode61:'classic'};c.save();c.scale(320/W,138/H);render(fake,c,true);c.restore()}
 return {thumbnail}
})();
