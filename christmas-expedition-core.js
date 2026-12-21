window.NexusChristmasExpeditionCore=(function ExpeditionCore(){
'use strict';
const freeze=x=>Object.freeze(x);
const puzzles=freeze([
{id:'bells',name:'Melodia świąt',missions:1,reward:40,clue:'Na dzwonnicy odczytaj osiem symboli od lewej do prawej.',hint:'Pierwszy symbol to płatek śniegu, a kolejność odczytaj z tablicy.'},
{id:'ornaments',name:'Zaginione ozdoby',missions:2,reward:55,clue:'Wzór dziesięciu ozdób ukryto w oknie pracowni.',hint:'Ustaw ozdoby zgodnie z kolejnością znaków na szybie.'},
{id:'star',name:'Tajemnica Gwiazdy',missions:3,reward:70,clue:'Na mapie obserwatorium znajdziesz kierunki i połączenia gwiazd.',hint:'Obróć każdy fragment do kierunku wskazanego przez jego promień.'},
{id:'letter',name:'List Mikołaja',missions:4,reward:85,clue:'Trzy fragmenty listu znajdują się przy poczcie, latarni i w lesie.',hint:'Cofnij każdą literę o trzy miejsca w alfabecie A–Z.'},
{id:'clock',name:'Magiczny zegar',missions:5,reward:100,clue:'Zbadaj tabliczkę przy wieży zegarowej.',hint:'Godzina jest o trzy wcześniejsza od północy, a minuty są w połowie drogi do pełnej godziny.'}
].map(freeze));
const gifts=freeze([
{id:'p1',zone:'planet',searchSteps:1,object:'Przęsło mostu',name:'Pod mostem',x:19,y:72,reward:20,clue:'Woda płynie pod drewnianą przeprawą.',effect:'rise'},
{id:'p2',zone:'planet',searchSteps:2,object:'Dzwon',requires:'bells',name:'Przy dzwonnicy',x:39,y:24,reward:25,clue:'Szukaj w cieniu dzwonnicy.',effect:'swing'},
{id:'p3',zone:'planet',searchSteps:3,object:'Zaspa śnieżna',name:'Pod świerkiem',x:76,y:70,reward:30,clue:'Najwyższy świerk skrywa paczkę.',effect:'spark'},
{id:'p4',zone:'planet',searchSteps:2,object:'Skrzynie pracowni',name:'W pracowni',x:57,y:42,reward:35,clue:'Zajrzyj za stos skrzynek.',effect:'unwrap'},
{id:'p5',zone:'planet',searchSteps:2,object:'Obiektyw teleskopu',requires:'star',name:'Przy obserwatorium',x:89,y:22,reward:40,clue:'Ślad prowadzi pod kopułę.',effect:'orbit'},
...Array.from({length:8},(_,i)=>({id:'a'+(i+1),zone:'arena',location:'winter-'+(Math.floor(i/2)+1),slot:i%2,reward:30+i*5,clue:'Szukaj w świątecznej arenie '+(Math.floor(i/2)+1)+', strefa '+(i%2+1)+'.',effect:['rise','swing','spark','unwrap'][i%4],...(i===7?{ball:'snowman'}:{})})),
...Array.from({length:2},(_,i)=>({id:'g'+(i+1),zone:'arcade',location:'winter-arcade-'+(i+1),reward:45+i*10,clue:'Zbadaj świąteczny wariant minigry '+(i+1)+'.',effect:i?'orbit':'spark'}))
].map(freeze));
const clues=freeze({bells:freeze([0,4,2,6,1,7,3,5]),ornaments:freeze([6,1,8,3,0,9,4,2,7,5]),star:freeze({turns:freeze([1,3,0,2,1]),links:freeze(['0-2','0-3','1-3','1-4','2-4'])}),letter:freeze(['JZLDC','GD SRO','QRFQD']),clock:freeze({hour:9,minute:30})});
const eq=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const has=(id,list)=>list.some(x=>x.id===id);
const cleanList=(raw,allow)=>Array.isArray(raw)?[...new Set(raw.filter(allow))]:[];
function clean(raw){
 raw=raw&&typeof raw==='object'?raw:{};
 const found=cleanList(raw.found,id=>has(id,gifts)),solved=cleanList(raw.solved,id=>has(id,puzzles));
 return {version:2,found,solved,searched:Object.fromEntries(gifts.filter(g=>g.zone==='planet').map(g=>[g.id,found.includes(g.id)?g.searchSteps:Math.max(0,Math.min(g.searchSteps,Number.isInteger(raw.searched?.[g.id])?raw.searched[g.id]:0))])),hints:cleanList(raw.hints,id=>has(id,puzzles)),
  clues:cleanList(raw.clues,id=>['bells','ornaments','star','letter-0','letter-1','letter-2','clock'].includes(id)),
  giftHints:Object.fromEntries(gifts.map(g=>[g.id,Math.max(0,Math.min(3,Number.isInteger(raw.giftHints?.[g.id])?raw.giftHints[g.id]:0))])),
  puzzleComplete:raw.puzzleComplete===true&&solved.length===5,
  giftComplete:raw.giftComplete===true&&found.length===15,
  pendingBalls:cleanList(raw.pendingBalls,id=>id==='snowman'&&found.includes('a8'))};
}
function unlocked(id,count){const p=puzzles.find(p=>p.id===id);return !!p&&Number.isInteger(count)&&count>=p.missions;}
function clueReady(d,id){return id==='letter'?['letter-0','letter-1','letter-2'].every(k=>d.clues.includes(k)):d.clues.includes(id)}
function discover(d,id){if(!['bells','ornaments','star','letter-0','letter-1','letter-2','clock'].includes(id)||d.clues.includes(id))return false;d.clues.push(id);return true;}
function validate(id,a){
 if(id==='bells'||id==='ornaments')return eq(a,clues[id]);
 if(id==='star')return !!a&&eq(a.turns,clues.star.turns)&&Array.isArray(a.links)&&eq([...a.links].sort(),clues.star.links);
 if(id==='letter')return typeof a==='string'&&a.trim().toUpperCase().replace(/\s+/g,'')==='GWIAZDAPOLNOCNA';
 if(id==='clock')return !!a&&a.hour===clues.clock.hour&&a.minute===clues.clock.minute;
 return false;
}
function solve(d,id,a,count){
 const p=puzzles.find(p=>p.id===id);if(!p||!unlocked(id,count)||!clueReady(d,id))return {ok:false,reason:'locked',reward:0};
 if(!validate(id,a))return {ok:false,reason:'incorrect',reward:0};
 if(d.solved.includes(id))return {ok:true,reason:'replay',reward:0};
 d.solved.push(id);let reward=p.reward,bonus=0;
 if(d.solved.length===5&&!d.puzzleComplete){d.puzzleComplete=true;bonus=250;}
 return {ok:true,reason:'first',reward:reward+bonus,bonus};
}
function hint(d,id,count){if(!unlocked(id,count)||d.hints.includes(id))return false;d.hints.push(id);return true}
function giftHint(d,id){if(!has(id,gifts)||d.found.includes(id))return 0;return d.giftHints[id]=Math.min(3,(d.giftHints[id]||0)+1)}
function inspect(d,id){const g=gifts.find(g=>g.id===id&&g.zone==='planet');if(!g||d.found.includes(id))return {ok:false,reason:'location'};if(g.requires&&!d.clues.includes(g.requires))return {ok:false,reason:'clue'};const n=Math.min(g.searchSteps,(d.searched[id]||0)+1);d.searched[id]=n;return {ok:true,reason:n===g.searchSteps?'revealed':'searching',steps:n,required:g.searchSteps};}
function collect(d,id,zone,location=null,slot=null){
 const g=gifts.find(g=>g.id===id);
 if(!g||g.zone!==zone||(zone!=='planet'&&g.location!==location)||(zone==='arena'&&slot!==g.slot))return {ok:false,reason:'location',reward:0};
 if(d.found.includes(id))return {ok:true,reason:'replay',reward:0};
 if(zone==='planet'&&d.searched[id]<g.searchSteps)return {ok:false,reason:'hidden',reward:0};
 d.found.push(id);if(g.ball&&!d.pendingBalls.includes(g.ball))d.pendingBalls.push(g.ball);
 let bonus=0;if(d.found.length===15&&!d.giftComplete){d.giftComplete=true;bonus=350;}
 return {ok:true,reason:'first',reward:g.reward+bonus,bonus,ball:g.ball||null};
}
return freeze({puzzles,gifts,clues,clean,unlocked,clueReady,discover,validate,solve,hint,giftHint,inspect,collect});
})();
