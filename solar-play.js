'use strict';
(function(root){
const R=typeof module==='object'&&module.exports?require('./solar-reactions.js'):root.NexusReactions;
const TOOLS=Object.freeze([
 {id:'heat',label:'Ciepło',icon:'☀',color:'#ffad72',hint:'Dodaj impuls ciepła do wybranego obiektu.'},
 {id:'cold',label:'Chłód',icon:'❄',color:'#9bdbff',hint:'Dodaj impuls chłodu do wybranego obiektu.'},
 {id:'gravity',label:'Grawitacja',icon:'◎',color:'#c6a9ff',hint:'Dołącz pole grawitacyjne do obiektu.'},
 {id:'magnetism',label:'Magnetyzm',icon:'∿',color:'#f8a9db',hint:'Dołącz pole magnetyczne do obiektu.'},
 {id:'light',label:'Światło',icon:'✧',color:'#ffebaf',hint:'Oświetl obiekt i sprawdź jego reakcję.'},
 {id:'attract',label:'Przyciągnij',icon:'↘',color:'#a2e8d9',hint:'Przesuń pobliskie obiekty w kierunku punktu.'},
 {id:'repel',label:'Rozsuń',icon:'↗',color:'#a2e8d9',hint:'Rozsuń pobliskie obiekty od wskazanego punktu.'},
 {id:'stop',label:'Zatrzymaj',icon:'Ⅱ',color:'#e4e9f4',hint:'Zatrzymaj ruch wskazanego obiektu.'}
].map(Object.freeze));
const MISSIONS=Object.freeze([
 {id:'first-world',name:'Narodziny planety',goals:['stone+dust','regolith+gravity','asteroid+gravity','proto+metal'],hint:'Skała → pył; regolit → grawitacja; asteroida → grawitacja; protoplaneta → metal.'},
 {id:'reverse',name:'Ta sama materia, dwa światy',goals:['dust+water+stone+gravity','gravity+water+dust+stone'],hint:'Pył → woda → skała → grawitacja. Następnie grawitacja → woda → pył → skała.'},
 {id:'frost',name:'Kraina lodu',goals:['water+stone+cold','glacier+gravity'],hint:'Woda → skała → chłód, następnie lodowiec → grawitacja.'},
 {id:'star',name:'Zapłon gwiazdy',goals:['gas+gravity','gascore+heat','protostar+time'],hint:'Gaz → grawitacja, gęsty obłok → ciepło, protogwiazda → czas.'},
 {id:'aurora',name:'Świetlne niebo',goals:['plasma+magnetism','magnetism+plasma'],hint:'Plazma → magnetyzm; następnie odwróć kierunek reakcji.'},
 {id:'cycle',name:'Obieg temperatury',goals:['oceanworld+cold','iceworld+heat'],hint:'Schłodź planetę oceaniczną, potem ogrzej powstałą planetę lodową.'}
].map(m=>Object.freeze({...m,goals:Object.freeze(m.goals)})));
const GUIDE=Object.freeze([
 {title:'Umieść pierwszy obiekt',text:'Wybierz Skałę w katalogu po lewej i kliknij w wolne miejsce mapy.',element:'stone'},
 {title:'Dodaj drugi składnik',text:'Wybierz Pył kosmiczny i umieść go obok skały, bez dotykania jej.',element:'dust'},
 {title:'Połącz obiekty',text:'Wybierz Przesuń, a następnie przeciągnij pył na skałę. Powstanie regolit.',control:'rf-hand'},
 {title:'Wypróbuj narzędzie',text:'Wybierz Grawitację z paska narzędzi i kliknij regolit. Powstanie asteroida.',control:'rf-tool-gravity'},
 {title:'Obejrzyj rezultat',text:'Wybierz asteroidę i naciśnij Zbliżenie w inspektorze.',control:'rf-focus'},
 {title:'Przejdź do powierzchni',text:'Wybierz Powierzchnia na pasku nad mapą. To nadal ten sam obiekt.',control:'rf-surface'},
 {title:'Eksperyment na globie',text:'Wybierz Światło i dotknij globu. Przeciągnięcie obraca powierzchnię, a przycisk Mapa wraca do sandboxa.',control:'rf-tool-light'}
].map(Object.freeze));
class Play{
 constructor(raw){this.stage=0;this.guideDone=false;this.mission=null;this.completed=[];this.seen=[];this.stone=null;this.dust=null;this.result=null;if(raw)this.restore(raw)}
 snapshot(){return {version:1,stage:this.stage,guideDone:this.guideDone,mission:this.mission,completed:[...this.completed],seen:[...this.seen],stone:this.stone,dust:this.dust,result:this.result}}
 restore(raw){if(raw?.version!==1)return;this.stage=Number.isInteger(raw.stage)?Math.max(0,Math.min(GUIDE.length,raw.stage)):0;this.guideDone=!!raw.guideDone||this.stage>=GUIDE.length;this.mission=MISSIONS.some(x=>x.id===raw.mission)?raw.mission:null;this.completed=Array.isArray(raw.completed)?MISSIONS.filter(m=>raw.completed.includes(m.id)).map(m=>m.id):[];this.seen=Array.isArray(raw.seen)?(MISSIONS.find(m=>m.id===this.mission)?.goals||[]).filter(g=>raw.seen.includes(g)):[];for(let k of ['stone','dust','result'])this[k]=Number.isSafeInteger(raw[k])?raw[k]:null}
 restart(){this.stage=0;this.guideDone=false;this.stone=this.dust=this.result=null}
 skip(){this.guideDone=true}
 advance(){if(++this.stage>=GUIDE.length)this.guideDone=true}
 placed(b,field){if(this.guideDone||!b||!field.get(b.id)||b.parent!==null)return false;if(this.stage===0&&b.type==='stone'){this.stone=b.id;this.advance();return true}if(this.stage===1&&b.type==='dust'){const a=field.get(this.stone);if(a&&a.type==='stone'&&Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r+8){this.dust=b.id;this.advance();return true}}return false}
 event(e){let changed=false;if(e?.status!=='success')return changed;const m=MISSIONS.find(m=>m.id===this.mission);if(m&&m.goals.includes(e.id)&&!this.seen.includes(e.id)){this.seen.push(e.id);changed=true;if(m.goals.every(g=>this.seen.includes(g))&&!this.completed.includes(m.id))this.completed.push(m.id)}
 if(!this.guideDone&&this.stage===2&&e.id==='stone+dust'&&e.base===this.stone){this.result=e.base;this.advance();changed=true}
 if(!this.guideDone&&this.stage===3&&e.id==='regolith+gravity'&&e.base===this.result&&e.tool==='gravity'){this.advance();changed=true}return changed}
 focus(id){if(!this.guideDone&&this.stage===4&&id===this.result){this.advance();return true}return false}
 start(id){if(!MISSIONS.some(m=>m.id===id))return false;this.mission=id;this.seen=[];return true}
 openSurface(id){if(!this.guideDone&&this.stage===5&&id===this.result){this.advance();return true}return false}
 surfaceAction(id,tool){if(!this.guideDone&&this.stage===6&&id===this.result&&tool==='light'){this.advance();return true}return false}
 get active(){return MISSIONS.find(m=>m.id===this.mission)||null}
 get finished(){return !!this.active&&this.active.goals.every(g=>this.seen.includes(g))}
}
function apply(field,id,x,y,target=null){const tool=TOOLS.find(t=>t.id===id);if(!tool||![x,y].every(Number.isFinite))return null;
 if(id==='attract'||id==='repel'){let n=0;for(let b of field.roots()){if(b.id===field.held)continue;let dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d<1||d>580)continue;let speed=240*(1-d/750)*(id==='attract'?1:-1);b.vx=Math.max(-520,Math.min(520,b.vx+dx/d*speed));b.vy=Math.max(-520,Math.min(520,b.vy+dy/d*speed));n++}return {status:'tool',id,affected:n,x,y}}
 let a=field.get(target);if(!a)return null;if(a.parent!==null)a=field.get(a.parent);if(!a)return null;
 if(id==='stop'){a.vx=a.vy=0;return {status:'tool',id,affected:1,x:a.x,y:a.y}}
 if(!R.STARTERS.includes(id))return null;let b=field.add(id,a.x,a.y);if(!b)return null;let e=field.contact(a,b);if(e)e.tool=id;return e
}
const api={TOOLS,MISSIONS,GUIDE,Play,apply};if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusSolarPlay=api
})(typeof window==='object'?window:globalThis);
