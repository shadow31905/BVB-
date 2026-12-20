'use strict';
(function(root){
const raw=[
 // id, Polish name, group, color, visual silhouette, description
 ['dust','Pył kosmiczny','Materia','#b1a28f','cloud','Drobiny dryfujące w przestrzeni.'],
 ['stone','Skała','Materia','#9b8d82','rock','Zalążek skalistych struktur.'],
 ['ice','Lód','Materia','#9fe8ff','crystal','Zimna, krystaliczna bryła.'],
 ['gas','Gaz','Materia','#a9b5e0','cloud','Rozproszony obłok materii.'],
 ['metal','Metal','Materia','#c1ccdc','rock','Zwarta, przewodząca materia.'],
 ['light','Światło','Energia','#fff1ac','star','Promienisty składnik laboratorium.'],
 ['heat','Ciepło','Energia','#ffae79','flare','Abstrakcyjny impuls cieplny.'],
 ['cold','Chłód','Energia','#79bbff','wave','Abstrakcyjny impuls chłodzenia.'],
 ['gravity','Grawitacja','Pole','#c7a6ff','orbit','Pole przyciągania w regułach gry.'],
 ['plasma','Plazma','Energia','#ed9df7','flare','Świecąca materia w katalogu gry.'],
 ['water','Woda','Materia','#5abcf0','drop','Kropla wody.'],
 ['crystal','Kryształ','Materia','#b6f3dd','crystal','Uporządkowana bryła.'],
 ['motion','Ruch','Pole','#8de7cf','wave','Impuls ruchu.'],
 ['magnetism','Magnetyzm','Pole','#f49cc9','orbit','Abstrakcyjne pole magnetyczne.'],
 ['shadow','Cień','Pole','#9d9cc5','moon','Obszar osłonięty od światła.'],
 ['time','Czas','Pole','#e1b5ed','orbit','Symbol ewolucji obiektów w grze.'],
 ['regolith','Regolit','Materia','#b8a18e','rock','Luźna warstwa pokrywająca skałę.'],
 ['dustyrock','Skalny agregat','Materia','#a68b73','rock','Drobiny złączone ze skalnym jądrem.'],
 ['comet','Kometa','Obiekt','#a4def6','comet','Lodowe jądro z ogonem pyłu.'],
 ['icygrain','Lodowy pył','Materia','#c4eafb','cloud','Drobiny otoczone lodową powłoką.'],
 ['mantle','Lodowa skorupa','Materia','#86d3ec','rock','Skaliste wnętrze pokryte lodem.'],
 ['icecore','Lodowy rdzeń','Obiekt','#c9edff','planet','Lód w otoczeniu skalistej materii.'],
 ['asteroid','Asteroida','Obiekt','#b2a292','rock','Niewielkie skaliste ciało.'],
 ['dustcloud','Obłok pyłowy','Obiekt','#cead8e','cloud','Rozległe skupisko drobin.'],
 ['nebula','Mgławica','Obiekt','#a98bea','cloud','Kolorowy obłok gazu i pyłu.'],
 ['gascore','Gęsty obłok','Obiekt','#9fb5e3','cloud','Gaz skupiony w centrum pola.'],
 ['proto','Protoplaneta','Obiekt','#c6a188','planet','Zalążek większego ciała.'],
 ['rockplanet','Planeta skalista','Obiekt','#b78e71','planet','Uformowany skalisty glob.'],
 ['atmosphere','Planeta z atmosferą','Obiekt','#93d0cf','planet','Glob z gazową otoczką.'],
 ['envelope','Gazowa otoczka','Obiekt','#b6b8eb','cloud','Obłok z niewielkim skalistym jądrem.'],
 ['iceworld','Planeta lodowa','Obiekt','#a8e6ff','planet','Glob z jasną lodową powierzchnią.'],
 ['oceanworld','Planeta oceaniczna','Obiekt','#51b6ef','planet','Glob pokryty wodą.'],
 ['watercloud','Obłok kropelek','Materia','#a8d7f4','cloud','Rozproszone krople w obłoku.'],
 ['frost','Szron','Materia','#cbf5ff','crystal','Delikatna warstwa kryształków lodu.'],
 ['snow','Śnieżny agregat','Materia','#e1f3ff','rock','Lekki zbiór lodowych ziaren.'],
 ['glow','Poświata','Zjawisko','#ffe2a0','flare','Miękkie, rozproszone światło.'],
 ['prism','Pryzmat','Materia','#c0f1f1','crystal','Bryła rozszczepiająca światło w grze.'],
 ['spectrum','Widmo','Zjawisko','#b9a2ff','wave','Wielobarwny ślad światła.'],
 ['mirage','Miraż orbitalny','Zjawisko','#f2b9ae','wave','Falujący obraz w laboratorium.'],
 ['eclipse','Zaćmienie','Zjawisko','#aaadc7','moon','Jasna korona wokół cienia.'],
 ['umbra','Stożek cienia','Zjawisko','#929bc8','wave','Wydłużona strefa cienia.'],
 ['halo','Halo świetlne','Zjawisko','#ffe4b9','orbit','Pierścień świetlny.'],
 ['aurora','Zorza','Zjawisko','#72ead0','wave','Pasma kolorowej poświaty.'],
 ['field','Pole osłonowe','Pole','#88b5ff','orbit','Widoczna osłona magnetyczna w grze.'],
 ['magcore','Magnetyczny rdzeń','Obiekt','#e4a8d5','planet','Zwarta bryła z własnym polem.'],
 ['ironworld','Metaliczna planeta','Obiekt','#bfc9e3','planet','Glob z metalicznym wnętrzem.'],
 ['meteoroid','Meteoroid','Obiekt','#ba9983','comet','Małe ciało przemieszczające się w kosmosie.'],
 ['meteor','Ślad meteoru','Zjawisko','#ffd08e','comet','Jasny ślad przejścia w atmosferze.'],
 ['meteorstorm','Deszcz meteorów','Zjawisko','#f3ab8b','comet','Wiele świetlnych śladów.'],
 ['belt','Pas asteroid','Obiekt','#d1bca6','orbit','Orbitalny pas skalistych ciał.'],
 ['ring','Pierścień pyłowy','Obiekt','#b6c4df','orbit','Pierścień drobin.'],
 ['ringworld','Planeta pierścieniowa','Obiekt','#d8c6b3','ringplanet','Glob otoczony pierścieniem.'],
 ['moon','Księżyc','Obiekt','#c3c6d6','moon','Naturalny satelita w katalogu gry.'],
 ['moonworld','Układ planeta–księżyc','Obiekt','#b2ceec','ringplanet','Planeta z satelitą.'],
 ['orbit','Orbita','Pole','#a9c5ff','orbit','Zamknięta ścieżka w regułach laboratorium.'],
 ['stream','Strumień cząstek','Zjawisko','#c6b6ff','wave','Ukierunkowany strumień.'],
 ['vortex','Wir kosmiczny','Zjawisko','#c4a4ef','orbit','Wirująca struktura pola.'],
 ['disk','Dysk materii','Obiekt','#cbb3ef','orbit','Spłaszczony wirujący obłok.'],
 ['protostar','Protogwiazda','Obiekt','#f7b19c','star','Młody świecący obiekt.'],
 ['star','Gwiazda','Obiekt','#ffe0a2','star','Jasny obiekt katalogu.'],
 ['redstar','Czerwona gwiazda','Obiekt','#ff9e92','star','Ciepła barwa gwiazdy w grze.'],
 ['bluestar','Błękitna gwiazda','Obiekt','#9fcaff','star','Błękitny wariant gwiazdy w grze.'],
 ['binary','Układ podwójny','Obiekt','#f9d1c5','binary','Dwie gwiazdy połączone wspólną orbitą.'],
 ['cluster','Gromada gwiazd','Obiekt','#d2bcff','cluster','Skupisko świetlistych obiektów.'],
 ['stellarwind','Wiatr gwiazdowy','Zjawisko','#f7b4a1','wave','Strumień cząstek od gwiazdy.'],
 ['magnetosphere','Magnetosfera','Pole','#85e5e6','orbit','Osłona planety z liniami pola.'],
 ['gasgiant','Gazowy olbrzym','Obiekt','#dfbd9c','ringplanet','Wielki gazowy glob.'],
 ['cloudbands','Pasma chmur','Zjawisko','#e4cbaa','wave','Warstwowe pasma w atmosferze.'],
 ['storm','Burza planetarna','Zjawisko','#e8a4c4','orbit','Wir w gazowej otoczce.'],
 ['glacier','Lodowiec','Materia','#b5e7fb','rock','Masywna warstwa lodu.'],
 ['island','Wyspa skalista','Obiekt','#95bd9d','rock','Skalista wyspa na wodnym globie.'],
 ['tidal','Pływy','Zjawisko','#82c7ed','wave','Okresowe przemieszczenie wody.'],
 ['tidalworld','Świat pływów','Obiekt','#79b8da','planet','Wodny glob z rytmicznymi pływami.'],
 ['agedstar','Dojrzała gwiazda','Obiekt','#ffbf9b','star','Kolejny etap gwiazdy w mechanice gry.'],
 ['remnant','Pozostałość gwiezdna','Obiekt','#d9bce9','cloud','Rozproszona pozostałość świetlistego obiektu.'],
 ['dwarflight','Biały karzeł','Obiekt','#e1f5ff','star','Niewielki jasny obiekt katalogu.'],
 ['pulsar','Pulsar','Obiekt','#b4c6ff','star','Obiekt emitujący rytmiczne impulsy.'],
 ['spiral','Mgławica spiralna','Obiekt','#d2a7f3','orbit','Wirujące pasma materii.'],
 ['galaxy','Galaktyka','Obiekt','#c6b2ed','cluster','Rozległe skupisko gwiazd.'],
 ['galaxypair','Para galaktyk','Obiekt','#e2b9f1','binary','Dwie galaktyczne struktury.'],
 ['cosmicweb','Kosmiczna sieć','Obiekt','#b5c7f5','cluster','Połączenia odległych skupisk.'],
 ['crystalworld','Kryształowy świat','Obiekt','#9ae7d7','planet','Autorski glob o kryształowej powierzchni.'],
 ['luminousworld','Świetlisty świat','Obiekt','#e5c4ff','planet','Autorski glob otoczony poświatą.'],
 ['polarworld','Świat zorzy','Obiekt','#78e5c7','ringplanet','Autorski glob z barwnymi pasmami.'],
 ['chronoring','Pierścień czasu','Pole','#e2b5f2','orbit','Fantastyczna struktura laboratorium.'],
 ['echo','Echo świetlne','Zjawisko','#f1cbe8','wave','Fantastyczne powtórzenie poświaty.'],
 ['archive','Archiwum kosmosu','Obiekt','#c8c0ff','crystal','Fantastyczny finał ścieżki odkryć.']
];
const STARTERS=Object.freeze(raw.slice(0,16).map(x=>x[0]));
const ELEMENTS=Object.freeze(raw.map(([id,name,group,color,shape,description])=>Object.freeze({id,name,group,color,shape,description,starter:STARTERS.includes(id)})));
const BY_ID=Object.freeze(Object.fromEntries(ELEMENTS.map(e=>[e.id,e])));
// a + b -> result, where a is base and b is added. Only explicitly authored
// pairs exist. A symmetric row with "=" is deliberately valid in both orders.
const lines=[
 'stone dust regolith','dust stone dustyrock',
 'ice dust comet','dust ice icygrain',
 'stone ice mantle','ice stone icecore',
 'stone gravity asteroid','gravity dust dustcloud',
 'gas dust nebula','dust gas dustcloud',
 'gas gravity gascore','gravity gas gascore',
 'asteroid gravity proto','dustyrock gravity proto',
 'proto stone rockplanet','stone proto regolith',
 'rockplanet gas atmosphere','gas rockplanet envelope',
 'rockplanet ice iceworld','icecore gravity iceworld',
 'rockplanet water oceanworld','water rockplanet watercloud',
 'gas water watercloud','water cold frost =',
 'ice dust comet','ice cold snow =',
 'icygrain cold snow','stone cold frost',
 'light dust glow','dust light glow',
 'crystal light prism','light crystal spectrum',
 'prism light spectrum','spectrum motion mirage',
 'light shadow eclipse','shadow light umbra',
 'light ice halo','ice light prism',
 'glow gravity halo','plasma magnetism aurora','magnetism plasma field',
 'metal magnetism magcore','magnetism metal field',
 'proto metal ironworld','metal gravity magcore',
 'asteroid motion meteoroid','meteoroid atmosphere meteor',
 'meteor motion meteorstorm','meteoroid meteoroid belt',
 'asteroid asteroid belt','dust motion ring','motion dust stream',
 'ring rockplanet ringworld','rockplanet ring ringworld',
 'proto ice iceworld','asteroid orbit moon',
 'rockplanet moon moonworld','moon rockplanet orbit',
 'gravity motion orbit','motion gravity vortex',
 'plasma motion stream','gas motion vortex','vortex gas disk',
 'nebula gravity disk','gascore heat protostar','disk heat protostar',
 'protostar time star','star heat bluestar','star cold redstar',
 'heat star stellarwind','cold star glow',
 'star star binary','star binary cluster','binary star cluster',
 'star motion stellarwind','stellarwind magnetism aurora',
 'atmosphere magnetism magnetosphere','field rockplanet magnetosphere',
 'gascore gas gasgiant','gasgiant motion cloudbands',
 'cloudbands motion storm','gasgiant plasma storm',
 'iceworld water glacier','water iceworld snow',
 'oceanworld stone island','stone oceanworld mantle',
 'oceanworld moon tidalworld','moon oceanworld tidal',
 'water gravity tidal','tidal oceanworld tidalworld',
 'star time agedstar','agedstar time remnant',
 'remnant gravity dwarflight','dwarflight motion pulsar',
 'nebula motion spiral','spiral cluster galaxy',
 'cluster gravity galaxy','galaxy galaxy galaxypair',
 'galaxypair time cosmicweb','galaxy cluster cosmicweb',
 'rockplanet crystal crystalworld','crystal rockplanet prism',
 'crystalworld light luminousworld','luminousworld shadow eclipse',
 'magnetosphere stellarwind aurora','atmosphere aurora polarworld',
 'ring time chronoring','time ring chronoring',
 'glow time echo','time glow echo',
 'chronoring echo archive','archive light spectrum',
 'frost gravity glacier','glacier gravity iceworld',
 'envelope gravity gasgiant','dustcloud gravity disk',
 'regolith gravity asteroid','mantle gravity proto',
 'ironworld magnetism magnetosphere','magcore gravity ironworld',
 'oceanworld cold iceworld','iceworld heat oceanworld',
 'comet light halo','comet motion stream','meteorstorm gravity belt',
 'moon gravity orbit','orbit dust ring','orbit star binary',
 'tidalworld crystal crystalworld','polarworld light luminousworld',
 'storm cold cloudbands','cloudbands heat stellarwind',
 'pulsar light echo','echo crystal archive','cosmicweb light archive',
 'shadow crystal prism','water light halo','crystal gravity crystalworld',
 'snow gravity glacier','watercloud cold snow','watercloud gravity oceanworld',
 'mirage light spectrum','umbra motion shadow','eclipse motion halo',
 'stream gravity vortex','disk gravity protostar',
 'redstar redstar binary','bluestar redstar binary =',
 'ring gasgiant ringworld','moon gasgiant moonworld'
];
const table=new Map();
for(const line of lines){let [a,b,out,sym]=line.split(' ');if(![a,b,out].every(k=>Object.hasOwn(BY_ID,k)))throw Error('unknown element '+line);for(const [x,y] of sym==='='&&a!==b?[[a,b],[b,a]]:[[a,b]]){const key=x+'+'+y;if(table.has(key)&&table.get(key).out!==out)throw Error('conflicting recipe '+key);table.set(key,Object.freeze({id:key,a:x,b:y,out,style:BY_ID[out].shape}))}}
const RECIPES=Object.freeze([...table.values()]);
function resolve(a,b){return table.get(a+'+'+b)||null}
// Explicit multi-contact patterns: only authored sequences succeed, not every permutation.
// All first pairs are intentionally absent from the binary table.
const MULTI=Object.freeze([
 ['dust water stone gravity','rockplanet'],
 ['dust water gravity stone','regolith'],
 ['gravity water dust stone','oceanworld'],
 ['gas light plasma gravity','protostar'],
 ['gravity light gas plasma','nebula'],
 ['gas light gravity plasma','aurora'],
 ['water stone cold','glacier'],
 ['cold stone water','frost'],
 ['metal light gas motion magnetism','magnetosphere'],
 ['gas metal magnetism motion light','aurora'],
 ['light gas motion metal magnetism','stellarwind'],
 ['crystal gas light cold','halo'],
 ['gas crystal cold light','prism'],
 ['time gravity light shadow crystal','archive'],
 ['shadow gravity time crystal light','chronoring'],
 ['metal water gravity','ironworld']
].map(([seq,out])=>Object.freeze({id:seq.replaceAll(' ','+'),inputs:Object.freeze(seq.split(' ')),out,style:BY_ID[out].shape})));
const multiTable=new Map(MULTI.map(r=>[r.id,r]));
for(const r of MULTI){if(![...r.inputs,r.out].every(k=>Object.hasOwn(BY_ID,k))||resolve(r.inputs[0],r.inputs[1]))throw Error('invalid multi '+r.id)}
function sequenceStatus(inputs){const key=inputs.join('+'),r=multiTable.get(key);if(r)return {status:'success',recipe:r};return MULTI.some(r=>r.inputs.length>inputs.length&&inputs.every((v,i)=>r.inputs[i]===v))?{status:'pending'}:{status:'none'}}

function reachability(){let known=new Set(STARTERS),depth=Object.fromEntries(STARTERS.map(x=>[x,0])),parents={};let change=true;while(change){change=false;for(const r of RECIPES)if(known.has(r.a)&&known.has(r.b)){let d=1+Math.max(depth[r.a],depth[r.b]);if(!known.has(r.out)||d<depth[r.out]){known.add(r.out);depth[r.out]=d;parents[r.out]=r.id;change=true}}}return {known:[...known],depth,parents}}
class Lab{
 constructor(raw){this.known=new Set(STARTERS);this.discovered=new Set();this.history=[];this.multiHistory=[];this.timeline=[];this.attempts=0;this.slots=[null,null];if(raw)this.restore(raw)}
 has(id){return this.known.has(id)}
 select(slot,id){if(![0,1].includes(slot)||id!==null&&!this.has(id))return false;this.slots[slot]=id;return true}
 swap(){this.slots.reverse()}
 combine(a=this.slots[0],b=this.slots[1]){
  if(!this.has(a)||!this.has(b))return {status:'invalid'};
  this.attempts++;const r=resolve(a,b);
  if(!r)return {status:'none',a,b};
  const fresh=!this.has(r.out),newRecipe=!this.discovered.has(r.id);this.known.add(r.out);this.discovered.add(r.id);
  if(newRecipe){this.history.push(r.id);this.timeline.push(r.id)}
  return {status:'success',...r,fresh,newRecipe}
 }
 combineSequence(inputs){if(!Array.isArray(inputs)||inputs.length<3||!inputs.every(id=>this.has(id)))return {status:'invalid'};const v=sequenceStatus(inputs);if(v.status==='pending')return v;this.attempts++;if(v.status!=='success')return v;const r=v.recipe,fresh=!this.has(r.out),newRecipe=!this.multiHistory.includes(r.id);this.known.add(r.out);if(newRecipe){this.multiHistory.push(r.id);this.timeline.push(r.id)}return {status:'success',...r,fresh,newRecipe}}
 get recipes(){return this.history.map(id=>table.get(id))}
 get multiRecipes(){return this.multiHistory.map(id=>multiTable.get(id))}
 get count(){return this.known.size}
 snapshot(){return {version:1,history:this.history.slice(),multiHistory:this.multiHistory.slice(),timeline:this.timeline.slice(),attempts:this.attempts,slots:this.slots.slice()}}
 restore(raw){if(raw?.version!==1||!Array.isArray(raw.history))return false;
  this.known=new Set(STARTERS);this.discovered=new Set();this.history=[];this.multiHistory=[];this.timeline=[];
  // Replay only reachable discoveries. A corrupted save cannot unlock a
  // result just by listing an arbitrary identifier or impossible recipe.
  for(const key of (Array.isArray(raw.timeline)?raw.timeline:raw.history).slice(0,RECIPES.length+MULTI.length)){const r=table.get(key),m=multiTable.get(key);if(r&&!this.discovered.has(key)&&this.has(r.a)&&this.has(r.b)){this.known.add(r.out);this.discovered.add(key);this.history.push(key);this.timeline.push(key)}else if(m&&!this.multiHistory.includes(key)&&m.inputs.every(id=>this.has(id))){this.known.add(m.out);this.multiHistory.push(key);this.timeline.push(key)}}
  this.attempts=Number.isSafeInteger(raw.attempts)&&raw.attempts>=this.timeline.length?raw.attempts:this.timeline.length;
  this.slots=[0,1].map(i=>this.has(raw.slots?.[i])?raw.slots[i]:null);return true
 }
}
const api={ELEMENTS,STARTERS,BY_ID,RECIPES,MULTI,sequenceStatus,resolve,reachability,Lab};
if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusReactions=api;
})(typeof window==='object'?window:globalThis);
