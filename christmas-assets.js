/* P07.0 — Christmas rewards: nine native roster entries, original vector art,
   eight universal material overlays and a bounded simulation extension. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusChristmasAssets70=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rows=[
 ['cx70_guard','Lodowy Strażnik','#73d8ed',112,6,6.2,'Tarcza lodowa','Absorbuje do 24 obrażeń przez 4 s; przy zniszczeniu pancerz rozpada się na kryształy.','guard'],
 ['cx70_amethyst','Ametyst Świąteczny','#ae72e6',98,6,5.4,'Rezonans ametystu','Trzy rozszerzające się fale kryształu, po 6 obrażeń przy kontakcie.','amethyst'],
 ['cx70_king','Świąteczny Władca','#edb56b',108,7,7.2,'Królewska domena','Pole trwa 3,5 s; wzmacnia własne obrażenia o 25% i pulsuje co 0,7 s.','king'],
 ['cx70_polar','Gwiazda Polarna','#e0e6ff',102,6,6.5,'Polarna konstelacja','Trzy orbitujące gwiazdy tworzą ruchome połączenia energetyczne przez 3,8 s.','polar'],
 ['cx70_bell','Świąteczny Dzwon','#e8b960',104,6,5.8,'Rezonans dzwonu','Dwie fale dźwiękowe odpychają przeciwnika i zadają po 9 obrażeń przy kontakcie.','bell'],
 ['cx70_ghost','Śnieżny Duch','#abdeef',96,6,6.4,'Zimowe widmo','Przez 2,8 s zmniejsza otrzymywane obrażenia o 45%; zostawia lodowe echa.','ghost'],
 ['cx70_comet','Zimowa Kometa','#8ad4ff',100,7,5.9,'Przelot komety','Przez 2,5 s porusza się o 30% szybciej i pozostawia energetyczną smugę.','comet'],
 ['cx70_vortex','Lodowy Wir','#70bbdb',108,6,6.3,'Wir polarny','Przez 3,2 s pole o promieniu 150 zmienia ruch przeciwnika i zadaje okresowe obrażenia.','vortex'],
 ['snowman','Bałwan','#d8ebef',108,5,6.0,'Śnieżna salwa','Trzy pociski śnieżne oraz tymczasowa osłona absorbująca 12 obrażeń.','snowman']
];
const balls=Object.freeze(rows.map(([id,name,color,hp,damage,cooldown,skill,desc,model])=>Object.freeze({id,name,color,hp,damage,cooldown,skill,desc,model,rarity:'Eventowa',power:18,trigger:'Odnowienie',event70:true})));
const skins=Object.freeze([
 ['Lodowa Krystalizacja','#7ee6ff','crystal'],['Złota Zorza','#e8c568','aurora'],['Wieczna Zima','#d3efff','winter'],['Szron','#c5e2e8','frost'],['Polarna Noc','#7493ef','night'],['Kryształowy Szron','#a4d6ff','facets'],['Świąteczna Girlanda','#83d99c','garland'],['Neonowe Święta','#ef7c91','neon']
].map(([name,color,pattern])=>Object.freeze({name,color,pattern})));
const byId=id=>balls.find(x=>x.id===id);
const byName=n=>balls.find(x=>x.name===n);
const skinByName=n=>skins.find(x=>x.name===n);
const point=(r,a)=>[128+r*Math.cos(a),128+r*Math.sin(a)];
const poly=(n,r,start=-Math.PI/2)=>Array.from({length:n},(_,i)=>point(r,start+TAU*i/n).map(v=>v.toFixed(2)).join(',')).join(' ');
const star=(r=22,r2=r*.39)=>Array.from({length:10},(_,i)=>point(i%2?r2:r,-Math.PI/2+i*Math.PI/5).map(v=>v.toFixed(2)).join(',')).join(' ');
const ring=(r,col,w=2,extra='')=>'<circle cx="128" cy="128" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" '+extra+'/>';
const facet=(r,a,fill)=>{const a1=point(r,a-.22),a2=point(r,a+.22),b1=point(r*.58,a+.15),b2=point(r*.58,a-.15);return '<path d="M'+a1+'L'+a2+'L'+b1+'L'+b2+'Z" fill="'+fill+'" stroke="#e8faff" stroke-width="1.1"/><path d="M'+a1+'L'+b1+'" stroke="#244a83" stroke-width="1.2"/>'};
const snow=(x,y,r,c='#dff7ff')=>'<g transform="translate('+x+' '+y+')">'+[0,60,120].map(a=>'<path transform="rotate('+a+')" d="M0 -'+r+'V'+r+' M-'+(r*.24)+' -'+(r*.72)+'L0 -'+(r*.48)+' '+(r*.24)+' -'+(r*.72)+' M-'+(r*.24)+' '+(r*.72)+'L0 '+(r*.48)+' '+(r*.24)+' '+(r*.72)+'" stroke="'+c+'" stroke-width="1.7" fill="none" stroke-linecap="round"/>').join('')+'</g>';
function ballSvg(id){
 const b=byId(id);if(!b)throw RangeError('Nieznana kulka eventowa');
 const defs='<defs><radialGradient id="body" cx=".28" cy=".2" r=".85"><stop stop-color="#f8ffff"/><stop offset=".18" stop-color="'+b.color+'"/><stop offset=".63" stop-color="'+b.color+'"/><stop offset="1" stop-color="#122344"/></radialGradient><linearGradient id="metal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff5c8"/><stop offset=".28" stop-color="#ddb766"/><stop offset=".57" stop-color="#5a382c"/><stop offset=".8" stop-color="#efc775"/><stop offset="1" stop-color="#a86639"/></linearGradient><radialGradient id="core"><stop stop-color="#fff"/><stop offset=".3" stop-color="'+b.color+'"/><stop offset="1" stop-color="#1b284d"/></radialGradient><linearGradient id="ice"><stop stop-color="#f2ffff"/><stop offset=".48" stop-color="#8de1ff"/><stop offset="1" stop-color="#2f579e"/></linearGradient><clipPath id="clip"><circle cx="128" cy="128" r="92"/></clipPath></defs>';
 let art='<circle cx="128" cy="128" r="100" fill="'+b.color+'" opacity=".10"/><circle cx="128" cy="128" r="92" fill="url(#body)" stroke="#d7efff" stroke-opacity=".55" stroke-width="2.2"/>';
 const rays=(n,r,c)=>Array.from({length:n},(_,i)=>{let a=point(r,i*TAU/n),z=point(r*.91,i*TAU/n);return '<path d="M'+a+'L'+z+'" stroke="'+c+'" stroke-width="2" stroke-linecap="round"/>'}).join('');
 switch(b.model){
 case 'guard':art+=ring(78,'#315a82',5)+ring(61,'#defaff',1.8)+Array.from({length:6},(_,i)=>facet(89,i*TAU/6,'url(#ice)')).join('')+'<polygon points="'+poly(6,54)+'" fill="#204975" stroke="#beefff" stroke-width="3"/><polygon points="'+poly(6,41,Math.PI/6)+'" fill="url(#core)" stroke="#79d3f0"/>'+snow(128,128,24)+rays(36,95,'#b3ecff');break;
 case 'amethyst':art+='<g clip-path="url(#clip)"><circle cx="128" cy="128" r="79" fill="#4a246d"/>'+Array.from({length:9},(_,i)=>facet(95,i*TAU/9,i%2?'#b780ea':'#6e3ba0')).join('')+'<polygon points="'+poly(6,59)+'" fill="#55287e" stroke="url(#metal)" stroke-width="6"/><polygon points="'+poly(6,46,.3)+'" fill="url(#core)" stroke="#edc4ff" stroke-width="2"/></g>'+ring(88,'url(#metal)',4)+rays(24,92,'#ffdea4');break;
 case 'king':art+='<circle cx="128" cy="128" r="80" fill="#702b3d" stroke="url(#metal)" stroke-width="7"/>'+Array.from({length:8},(_,i)=>facet(86,i*TAU/8,'#a33f4a')).join('')+'<path d="M78 129L63 70L99 97L128 52L157 97L193 70L178 129Z" fill="url(#metal)" stroke="#fff1ba" stroke-width="3"/><rect x="76" y="126" width="104" height="19" rx="8" fill="url(#metal)" stroke="#fff0b0"/><polygon points="'+poly(4,26)+'" transform="translate(0 39)" fill="#b32647" stroke="#ffdf92" stroke-width="3"/>'+ring(94,'#eec577',2,'stroke-dasharray="3 7"')+rays(16,87,'#f9d99d');break;
 case 'polar':art+='<circle cx="128" cy="128" r="82" fill="#142958"/>'+[[-26,'#84e3cf'],[26,'#b2a1ff'],[90,'#eed0a3']].map(([a,c])=>'<ellipse cx="128" cy="128" rx="88" ry="33" transform="rotate('+a+' 128 128)" fill="none" stroke="'+c+'" stroke-width="9" stroke-opacity=".55"/>').join('')+'<polygon points="'+star(64,27)+'" fill="url(#metal)" stroke="#fff9de" stroke-width="3"/><polygon points="'+star(40,18)+'" fill="#ffffec"/>'+Array.from({length:7},(_,i)=>{const [x,y]=point(76,i*TAU/7);return snow(x,y,5,'#fff6d8')}).join('');break;
 case 'bell':art+='<circle cx="128" cy="128" r="82" fill="#623f31" stroke="#f6cf83" stroke-width="4"/><path d="M83 146Q95 124 98 99Q102 68 128 66Q154 68 158 99Q161 124 173 146L184 159Q128 177 72 159Z" fill="url(#metal)" stroke="#fff1ba" stroke-width="3"/><path d="M82 153Q128 167 174 153" fill="none" stroke="#80512d" stroke-width="6"/><circle cx="128" cy="171" r="12" fill="url(#metal)" stroke="#ffe0a2"/><path d="M105 63Q60 40 77 84Q103 96 128 69Q153 96 179 84Q196 40 151 63Z" fill="#c64550" stroke="#fcaeaa" stroke-width="2"/><circle cx="128" cy="65" r="10" fill="#da5961"/>'+ring(94,'#e4b970',2,'stroke-dasharray="8 5"');break;
 case 'ghost':art+='<circle cx="128" cy="128" r="82" fill="#244465" opacity=".8"/><path d="M70 160Q80 125 82 100Q87 58 128 57Q169 58 174 100L186 170Q164 159 154 182Q136 164 128 183Q117 163 99 180Q89 158 70 160Z" fill="url(#ice)" opacity=".78" stroke="#dcfaff" stroke-width="2"/><ellipse cx="111" cy="115" rx="6" ry="13" fill="#163456"/><ellipse cx="145" cy="115" rx="6" ry="13" fill="#163456"/><circle cx="128" cy="144" r="12" fill="#f3ffff" opacity=".78"/>'+Array.from({length:12},(_,i)=>{const [x,y]=point(78,i*TAU/12);return snow(x,y,5)}).join('');break;
 case 'comet':art+='<g clip-path="url(#clip)"><circle cx="128" cy="128" r="88" fill="#162b55"/><path d="M14 207Q62 122 150 81Q70 115 108 31Q127 56 164 67Q208 80 201 120Q185 162 150 170Q95 167 14 207Z" fill="#387dc2"/><path d="M34 186Q81 109 155 79Q110 117 117 141Q104 154 34 186Z" fill="#9befff"/><polygon points="132,74 175,79 195,115 172,151 132,160 104,123" fill="url(#ice)" stroke="#e8faff" stroke-width="3"/><path d="M132 74L148 117 195 115M104 123L148 117 172 151M148 117L132 160" fill="none" stroke="#3b75b3" stroke-width="2"/></g>'+ring(91,'#bdeaff',2);break;
 case 'vortex':art+='<circle cx="128" cy="128" r="83" fill="#17375c"/>'+Array.from({length:5},(_,i)=>{const a=i*72;return '<path transform="rotate('+a+' 128 128)" d="M128 128Q159 92 190 96Q216 106 208 141Q202 112 173 113Q150 112 128 128Z" fill="url(#ice)" stroke="#d1f6ff" stroke-width="1.6"/><path transform="rotate('+a+' 128 128)" d="M128 128Q149 154 177 159Q203 160 204 181" fill="none" stroke="#73b9ee" stroke-width="4" stroke-linecap="round"/>'}).join('')+'<circle cx="128" cy="128" r="20" fill="url(#core)" stroke="#c5f7ff" stroke-width="2"/>'+ring(93,'#c7e9f4',2,'stroke-dasharray="4 7"');break;
 case 'snowman':art+='<circle cx="128" cy="128" r="88" fill="url(#ice)" stroke="#faffff" stroke-width="3"/><circle cx="128" cy="128" r="67" fill="#ecf8fb"/><path d="M82 76L88 39L156 37L169 75Z" fill="#183044" stroke="#73899a" stroke-width="3"/><path d="M74 77L179 77" stroke="#192c40" stroke-width="16" stroke-linecap="round"/><path d="M85 65L165 65" stroke="#b53f50" stroke-width="10"/><circle cx="106" cy="111" r="8" fill="#17283c"/><circle cx="151" cy="111" r="8" fill="#17283c"/><path d="M126 123L170 140L124 147Z" fill="#eb994a" stroke="#b45a30" stroke-width="2"/><path d="M102 154Q128 178 153 154" fill="none" stroke="#274255" stroke-width="5" stroke-dasharray="3 8" stroke-linecap="round"/><path d="M66 180Q128 194 190 178L180 199Q124 215 76 196Z" fill="#b94350" stroke="#ed9b91" stroke-width="2"/><path d="M159 198L180 229L198 219L177 191" fill="#bd4b55" stroke="#f0a29b" stroke-width="2"/>';break;
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">'+defs+art+'<path d="M66 88Q91 47 142 44" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></svg>';
}
function ballUri(id){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ballSvg(id))}
function skinOverlay(g,x,y,r,t,name,low=false){
 const s=skinByName(name);if(!s||!(r>0))return false;
 const a=t*.8,c=s.color;g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.lineWidth=Math.max(.7,r*.045);g.strokeStyle=c;
 const line=(points,col=c,w=r*.045)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=w;g.stroke()};
 const circle=(x,y,z,fill)=>{g.beginPath();g.arc(x,y,z,0,TAU);g.fillStyle=fill;g.fill()};
 const radial=(n,f)=>{for(let i=0;i<n;i++)f(i,i*TAU/n+a)};
 if(s.pattern==='night'){g.fillStyle='#102448';g.globalAlpha=.52;g.fillRect(-r,-r,r*2,r*2);g.globalAlpha=.9;radial(12,(i,z)=>circle(Math.cos(z*2.7)*r*.77,Math.sin(z*1.9)*r*.8,r*(i%3===0?.045:.023),'#e6f4ff'))}
 if(s.pattern==='aurora'||s.pattern==='night'){for(let j=0;j<3;j++){g.globalAlpha=.55;let p=[];for(let i=0;i<=24;i++){let x=r*(i/12-1);p.push([x,Math.sin(x/r*3+a+j)*r*.28+(j-1)*r*.26])}line(p,['#e2d38a','#71e5cb','#8bb7ff'][j],r*.08)}}
 if(['crystal','facets','winter','frost'].includes(s.pattern)){g.globalAlpha=.8;radial(s.pattern==='winter'?8:6,(i,z)=>{let p=[Math.cos(z)*r*.9,Math.sin(z)*r*.9],q=[Math.cos(z+.3)*r*.36,Math.sin(z+.3)*r*.36];line([[0,0],q,p],c,r*.045);if(s.pattern==='frost'){for(let f of [-1,1])line([q,[q[0]+Math.cos(z+f*1.1)*r*.32,q[1]+Math.sin(z+f*1.1)*r*.32]],'#e5fbff',r*.035)}else{g.fillStyle=i%2?'#e4faff':'#57a5db';g.globalAlpha=.24;g.beginPath();g.moveTo(0,0);g.lineTo(...p);g.lineTo(Math.cos(z+.45)*r*.76,Math.sin(z+.45)*r*.76);g.closePath();g.fill();g.globalAlpha=.8}})}
 if(s.pattern==='garland'){g.globalAlpha=.86;let p=[];for(let i=0;i<32;i++){let z=i*TAU/31;p.push([Math.cos(z)*r*.72,Math.sin(z)*r*.4+Math.sin(z*3+a)*r*.09])}line(p,'#338e62',r*.13);radial(10,(i,z)=>{let x=Math.cos(z)*r*.72,y=Math.sin(z)*r*.4+Math.sin(z*3+a)*r*.09;circle(x,y,r*.09,['#ffbd6d','#f07180','#b4f9e3'][i%3])})}
 if(s.pattern==='neon'){g.globalAlpha=.8;radial(6,(i,z)=>{let x=Math.cos(z)*r*.85,y=Math.sin(z)*r*.85;line([[x,y],[x*.5,y*.5],[x*.5-y*.25,y*.5+x*.25]],['#f27083','#74efab','#ffd47d'][i%3],r*.06);circle(x*.5-y*.25,y*.5+x*.25,r*.06,'#efffff')})}
 g.restore();
 if(s.pattern==='winter'||s.pattern==='crystal'){g.save();g.globalAlpha=.85;radial(low?4:8,(i,z)=>{let x1=x+Math.cos(z)*r*1.12,y1=y+Math.sin(z)*r*1.12;g.beginPath();g.moveTo(x1,y1-r*.14);g.lineTo(x1+r*.075,y1);g.lineTo(x1,y1+r*.14);g.lineTo(x1-r*.075,y1);g.closePath();g.fillStyle=c;g.fill();});g.restore()}
 return true;
}
function installBalls(roster,sprites){
 if(!Array.isArray(roster)||!sprites)throw TypeError('Brak katalogu kulek NEXUS');
 for(const b of balls){
  let existing=roster.find(p=>p.id===b.id||p.name===b.name);
  if(existing){if(b.model!=='snowman'&&!existing.event70)throw Error('Kolizja identyfikatora '+b.id);if(b.model==='snowman'&&!existing.event70){existing.rarity='Eventowa';continue}}
  else roster.push({...b});
  sprites[b.id+'1']=ballUri(b.id);
 }
 return roster.filter(p=>p.rarity==='Eventowa').length;
}
function installSkins(skinList){
 if(!Array.isArray(skinList))throw TypeError('Brak katalogu skinów NEXUS');
 for(const s of skins)if(!skinList.some(k=>k[0]===s.name))skinList.push([s.name,s.color]);
}
function installRoster(roster,sprites,skinList){
 if(!Array.isArray(skinList))throw TypeError('Brak katalogu skinów NEXUS');
 const count=installBalls(roster,sprites);installSkins(skinList);return count;
}
const nearest=(w,b)=>w.balls.filter(q=>q!==b&&q.hp>0&&(b.team==null||q.team==null||b.team!==q.team)).sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y))[0];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const segmentDistance=(x,y,ax,ay,bx,by)=>{let dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?clamp(((x-ax)*dx+(y-ay)*dy)/d,0,1):0;return Math.hypot(x-ax-dx*t,y-ay-dy*t)};
function installCombat(P){
 if(P.cx70Installed)return;Object.defineProperty(P,'cx70Installed',{value:true});
 const old={skill:P.skill,tick:P.abilityTick,damage:P.damage};
 if(Object.values(old).some(f=>typeof f!=='function'))throw Error('Brak metod silnika');
 const list=w=>w.cx70Effects??(w.cx70Effects=[]);
 function add(w,e){let l=list(w);if(l.length>=96)l.shift();l.push(e)}
 function wave(w,b,delay,power,max,knock=0){add(w,{kind:'wave',owner:b,x:b.x,y:b.y,start:w.t+delay,end:w.t+delay+.95,max,power,knock,hits:new Set()})}
 function field(w,b,kind,duration){add(w,{kind,owner:b,start:w.t,end:w.t+duration,next:w.t})}
 P.skill=function(b,echo=false){
  const cfg=byId(b.kind);if(!cfg||!b.event70||this._fusionShadow)return old.skill.call(this,b,echo);
  if(b.hp<=0||b.cooldown<=0)return;if(b.blockSkillUntil>this.t){if(!echo)b.cd=.1;return}
  const q=nearest(this,b);if(!q)return;const f=echo?.55:1;
  if(!echo){b.cd=b.cooldown;if(typeof this.noteSkill==='function')this.noteSkill(b);else{this.skills=(this.skills||0)+1;b.activations=(b.activations||0)+1}if(this.has?.(28))this.echo.push({id:b.id,t:this.t+.65})}
  switch(cfg.model){
  case 'guard':b.shield=Math.max(b.shield||0,24*f);b.shieldUntil=Math.max(b.shieldUntil||0,this.t+4);b.cx70Guard=true;break;
  case 'amethyst':for(let j=0;j<3;j++)wave(this,b,j*.22,6*f,235);break;
  case 'king':b.cx70Domain=this.t+3.5;field(this,b,'domain',3.5);break;
  case 'polar':field(this,b,'stars',3.8);break;
  case 'bell':wave(this,b,0,9*f,250,100);wave(this,b,.32,9*f,250,100);break;
  case 'ghost':b.cx70Ghost=this.t+2.8;field(this,b,'echo',2.8);break;
  case 'comet':if(!b.cx70BaseSpeed)b.cx70BaseSpeed=b.speed;b.cx70Comet=this.t+2.5;b.speed=b.cx70BaseSpeed*1.3;{let d=Math.hypot(b.vx,b.vy);if(d>0){b.vx*=1.3;b.vy*=1.3}}field(this,b,'trail',2.5);break;
  case 'vortex':field(this,b,'vortex',3.2);break;
  case 'snowman':b.shield=Math.max(b.shield||0,12*f);b.shieldUntil=Math.max(b.shieldUntil||0,this.t+2.6);{const a=Math.atan2(q.y-b.y,q.x-b.x);for(let j=-1;j<=1;j++){let z=a+j*.17;add(this,{kind:'snow',owner:b,x:b.x,y:b.y,vx:Math.cos(z)*410,vy:Math.sin(z)*410,start:this.t,end:this.t+1.5,power:7*f})}}break;
  }
  this.ring?.(b.x,b.y,40,b.color);
 };
 P.damage=function(b,amount,source=null,environment=false){
  if(b?.cx70Ghost>this.t)amount*=.55;
  if(source?.cx70Domain>this.t)amount*=1.25;
  const before=b?.shield||0,out=old.damage.call(this,b,amount,source,environment);
  if(b?.cx70Guard&&before>0&&!(b.shield>0)){b.cx70Guard=false;this.ring?.(b.x,b.y,85,b.color);add(this,{kind:'shatter',owner:b,x:b.x,y:b.y,start:this.t,end:this.t+.55})}
  return out;
 };
 P.abilityTick=function(dt){
  const result=old.tick.call(this,dt);if(this.status!=='fight'||!this.cx70Effects)return result;
  const t=this.t;
  for(const b of this.balls){if(b.cx70BaseSpeed&&!(b.cx70Comet>t)){b.speed=b.cx70BaseSpeed;delete b.cx70BaseSpeed}if(b.cx70Guard&&!(b.shieldUntil>t)){b.cx70Guard=false}}
  const hit=(e,q,p)=>{if(q&&q.hp>0)this.damage(q,p,e.owner)};
  for(const e of [...list(this)]){
   if(t<e.start||t>=e.end||e.owner.hp<=0){if(e.owner.hp<=0)e.end=t;continue}
   const b=e.owner,q=nearest(this,b);if(!q)continue;
   if(e.kind==='wave'){const r=e.max*clamp((t-e.start)/(e.end-e.start),0,1),prev=e.max*clamp((t-e.start-dt)/(e.end-e.start),0,1);const d=Math.hypot(q.x-e.x,q.y-e.y);if(!e.hits.has(q.id)&&d+q.r>=prev&&d-q.r<=r){e.hits.add(q.id);hit(e,q,e.power);if(e.knock){const n=Math.max(1,d);q.vx+=(q.x-e.x)/n*e.knock;q.vy+=(q.y-e.y)/n*e.knock}}}
   else if(e.kind==='domain'&&t>=e.next){e.next=t+.7;if(dist(b,q)<145)hit(e,q,3.8)}
   else if(e.kind==='stars'){let a=(t-e.start)*2.8,pts=Array.from({length:3},(_,i)=>({x:b.x+Math.cos(a+i*TAU/3)*86,y:b.y+Math.sin(a+i*TAU/3)*86}));if(t>=e.next&&pts.some((p,i)=>segmentDistance(q.x,q.y,p.x,p.y,pts[(i+1)%3].x,pts[(i+1)%3].y)<q.r+5)){hit(e,q,5.5);e.next=t+.65}}
   else if((e.kind==='echo'||e.kind==='trail')&&t>=e.next){e.next=t+.19;add(this,{kind:'trace',owner:b,x:b.x,y:b.y,start:t,end:t+1.1,power:e.kind==='echo'?3:4,hit:false})}
   else if(e.kind==='trace'&&!e.hit&&Math.hypot(q.x-e.x,q.y-e.y)<q.r+13){e.hit=true;hit(e,q,e.power)}
   else if(e.kind==='vortex'){const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy);if(d<150&&d>1){let f=95*(1-d/150)*dt;q.vx+=dx/d*f;q.vy+=dy/d*f;if(t>=e.next){hit(e,q,4);e.next=t+.65}}}
   else if(e.kind==='snow'){let x=e.x,y=e.y;e.x+=e.vx*dt;e.y+=e.vy*dt;if(segmentDistance(q.x,q.y,x,y,e.x,e.y)<q.r+9){hit(e,q,e.power);e.end=t}}
  }
  this.cx70Effects=list(this).filter(e=>e.end>t&&e.owner.hp>0);return result;
 };
}
function paintEffects(g,w){const t=w.t;for(const e of w.cx70Effects||[]){if(t<e.start||t>=e.end)continue;const b=e.owner,a=clamp((t-e.start)/(e.end-e.start),0,1);g.save();g.strokeStyle=b.color;g.fillStyle=b.color;g.lineWidth=2;g.globalAlpha=.75;
 const circle=(x,y,r,fill=false)=>{g.beginPath();g.arc(x,y,r,0,TAU);fill?g.fill():g.stroke()};
 if(e.kind==='wave'){g.globalAlpha=(1-a)*.8;g.lineWidth=3+3*(1-a);circle(e.x,e.y,Math.max(1,e.max*a));g.globalAlpha*=.5;circle(e.x,e.y,Math.max(1,e.max*a-8))}
 else if(e.kind==='domain'||e.kind==='vortex'){g.globalAlpha=.22;circle(b.x,b.y,e.kind==='domain'?145:150,true);g.globalAlpha=.7;for(let i=0;i<6;i++){g.beginPath();g.arc(b.x,b.y,128+i%2*14,t+i*TAU/6,t+i*TAU/6+.65);g.stroke()}}
 else if(e.kind==='stars'){let pts=Array.from({length:3},(_,i)=>[b.x+Math.cos((t-e.start)*2.8+i*TAU/3)*86,b.y+Math.sin((t-e.start)*2.8+i*TAU/3)*86]);g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke();for(const [x,y] of pts){g.fillStyle='#fff5c4';circle(x,y,7,true)}}
 else if(e.kind==='trace'){g.globalAlpha=(1-a)*.42;circle(e.x,e.y,14,true)}
 else if(e.kind==='snow'){g.fillStyle='#e7faff';circle(e.x,e.y,8,true)}
 else if(e.kind==='shatter'){g.globalAlpha=1-a;for(let i=0;i<8;i++){let z=i*TAU/8,x=e.x+Math.cos(z)*(24+a*58),y=e.y+Math.sin(z)*(24+a*58);g.beginPath();g.moveTo(x,y-7);g.lineTo(x+4,y);g.lineTo(x,y+7);g.lineTo(x-4,y);g.closePath();g.fill()}}
 g.restore()}}
return Object.freeze({balls,skins,byId,byName,skinByName,ballSvg,ballUri,skinOverlay,installBalls,installSkins,installRoster,installCombat,paintEffects,segmentDistance});
});
