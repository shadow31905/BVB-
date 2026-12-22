/* P07.4: landscape geometry and inspection regions share the same coordinates.
 * The environment remains identical whether a parcel is delivered, locked or collected. */
(function(root){
'use strict';
const sites=Object.freeze({
 2:{x:153,y:204,w:47,h:69,label:'Latarnia przy ścieżce',hint:'Jedna z latarni ma asymetryczną przesłonę. Zbadaj jej cień.'},
 4:{x:480,y:365,w:65,h:44,label:'Zamarznięty brzeg',hint:'Na brzegu rzeki szukaj kamienia o nałożonych warstwach szronu.'},
 6:{x:748,y:443,w:61,h:44,label:'Korzenie i śnieg',hint:'Pięć fragmentów wskazówki. Miejsce pozostaje tajemnicą.'},
 7:{x:160,y:355,w:83,h:58,label:'Przęsło mostu',hint:'Drewniany most: jedna deska ma przesunięte mocowanie.'},
 8:{x:307,y:139,w:50,h:60,label:'Otwór dzwonnicy',hint:'Posłuchaj dzwonów. Zbadaj otwór z ruchomym językiem dzwonu.'},
 9:{x:607,y:365,w:68,h:49,label:'Zaspa przy świerku',hint:'Przy korzeniach najwyższego świerku śnieg układa się inaczej.'},
 10:{x:477,y:268,w:68,h:53,label:'Skrzynie przed pracownią',hint:'Przy pracowni jedna ze skrzyń ma odwróconą etykietę.'},
 11:{x:723,y:121,w:48,h:63,label:'Mocowanie obserwatorium',hint:'Sprawdź uchwyt teleskopu i znaki na jego mocowaniu.'}
});
Object.values(sites).forEach(Object.freeze);
const at=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
const feature=(id,body)=>'<g data-cx74-feature="'+id+'">'+body+'</g>';
const shadow=(x,y,rx,ry)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#284c62" opacity=".23"/>';
function lamp(x,y,s,odd=false){
 return at(x,y,s,'<ellipse cy="28" rx="14" ry="5" fill="#36536a" opacity=".24"/><path d="M-5 25H5L3 28H-3Z" fill="#52646b"/><path d="M0 26V-19" stroke="#424c51" stroke-width="4"/><path d="M-9 -18Q0 -29 9 -18L11 -14H-11Z" fill="#6c777b" stroke="#354d5c"/><path d="M-8 -14H8L6 3H-6Z" fill="#d3bb81" stroke="#405966" stroke-width="2"/><path d="M0 -14V3M-7 -6H7" stroke="#60675f" stroke-width="1"/><path d="M-10 -18Q-1 -22 8 -18" stroke="#dce8e7" stroke-width="2" fill="none"/>'+(odd?'<path d="M0 -13L5 2H0Z" fill="#435560" opacity=".75"/>':'')+'<path d="M-4 9H4" stroke="#a2b3b8" stroke-width="1"/>');
}
function frost(x,y,s,odd=false){
 return at(x,y,s,'<ellipse cy="10" rx="28" ry="8" fill="#486b81" opacity=".25"/><path d="M-27 8L-19 -5 -7 -12 7 -10 17 -16 25 -4 28 9 10 14 -14 13Z" fill="#7397a7" stroke="#64889a"/><path d="M-27 8L-19 -5 -7 -12 7 -10 17 -16 25 -4 14 2 4 -3 -12 3 -19 11Z" fill="#d1e4e9"/><path d="M-20 9L-4 4 9 7 22 2M-7 -10L-1 -4 7 -10" fill="none" stroke="#a2c6d3" stroke-width="1.2"/>'+(odd?'<path d="M-15 4L-6 0 2 4 9 1M-12 8L-3 5 6 9 13 5" stroke="#bdd5e0" fill="none" stroke-width="1.6"/>':''));
}
function drift(x,y,s,odd=false){
 return at(x,y,s,'<ellipse cy="9" rx="32" ry="8" fill="#51788b" opacity=".22"/><path d="M-32 10Q-29 -2 -17 -5Q-10 -23 4 -13Q18 -17 24 -5L32 10Q0 21 -32 10Z" fill="#c2dae3" stroke="#91b3c3" stroke-width=".8"/><path d="M-28 7Q-9 -5 -5 -13Q3 -15 12 -7Q22 -7 28 7Q0 9 -28 7Z" fill="#e1ecef"/><path d="M-18 10Q-4 7 14 9" stroke="#9ebbc9" stroke-width="1.2" fill="none"/>'+(odd?'<path d="M-6 0L-2 -3 2 0 0 3Z" stroke="#96b6c8" stroke-width="1.1" fill="none"/>':''));
}
function crate(x,y,s,odd=false){
 return at(x,y,s,'<ellipse cy="17" rx="23" ry="5" fill="#35536a" opacity=".22"/><path d="M-19 -12L-7 -19 19 -13 7 -5Z" fill="#a88a72" stroke="#705a4c"/><path d="M-19 -12L7 -5V19L-19 12Z" fill="#917461" stroke="#65564d"/><path d="M7 -5L19 -13V11L7 19Z" fill="#775f51" stroke="#65564d"/><path d="M-17 -5L5 1M-17 3L5 9M-15 -9L3 14M-15 10L3 -3" stroke="#b79b7e" stroke-width="1.4"/><path d="M-17 -13L-7 -19 19 -13 7 -9Z" fill="#d0e0e1" opacity=".8"/><path d="M-12 -1L0 2V8L-12 5Z" fill="#c0b49a"/><path d="'+(odd?'M-9 3L-2 5M-9 1L-2 3':'M-9 1L-2 3M-9 3L-5 4')+'" stroke="#615e57" stroke-width=".9"/>');
}
function pineDetail(x,y,s){
 return at(x,y,s,'<path d="M0 0V22M0 10L-13 16M0 13L12 20" fill="none" stroke="#647879" stroke-width="3"/><path d="M-20 -9L-4 -15M8 -24L24 -16M-12 -35L-25 -22" stroke="#e0e9e9" stroke-width="2" opacity=".8"/>');
}
function fence(x,y,n,s){
 return at(x,y,s,'<path d="M0 0L'+(n*14)+' 4M0 9L'+(n*14)+' 13" stroke="#6c8792" stroke-width="3" opacity=".75"/>'+Array.from({length:n+1},(_,i)=>'<path d="M'+(i*14)+' '+(-6+i*.4)+'v23" stroke="#7d8f93" stroke-width="3"/><path d="M'+(i*14-2)+' '+(-6+i*.4)+'h4" stroke="#d6e5e8" stroke-width="2"/>').join(''));
}
function art(){
 let out='<g data-cx74-landscape="expedition" stroke-linejoin="round" stroke-linecap="round">';
 // Continuous paths, fences, window mullions, snow banks and small ordinary features.
 out+='<path d="M117 203Q156 235 220 279T409 267Q500 242 533 258" stroke="#94b3c0" stroke-width="22" opacity=".32" fill="none"/><path d="M117 203Q156 235 220 279T409 267Q500 242 533 258" stroke="#e3e9e8" stroke-width="14" opacity=".76" fill="none"/>';
 out+=fence(180,198,7,.82)+fence(365,213,3,.8)+fence(546,294,6,.86);
 for(const [x,y] of [[91,143],[121,143],[291,110],[321,110],[426,190],[478,190],[211,244],[241,244]]){
  out+='<path d="M'+(x+2)+' '+(y-5)+'v12M'+(x-3)+' '+(y+1)+'h10" stroke="#536b7d" stroke-width="1.1" opacity=".7"/>';
 }
 out+=lamp(222,306,.9)+lamp(362,241,.92)+lamp(549,278,.96)+feature(2,lamp(153,204,1,true));
 // Existing bridge: the adjusted board is part of the continuous deck, not an overlay icon.
 out+=feature(7,'<g><path d="M111 357L195 388M125 325L207 352" stroke="#695b55" stroke-width="5"/><path d="M111 354L195 385M125 322L207 349" stroke="#e0dad2" stroke-width="2"/>'+Array.from({length:7},(_,i)=>{const x=120+i*12,y=331+i*4;return '<path d="M'+x+' '+y+'l-10 27" stroke="'+(i===3?'#ac8f77':'#a78d78')+'" stroke-width="3"/><circle cx="'+(x-1)+'" cy="'+(y+4)+'" r="1.3" fill="#5c5552"/><circle cx="'+(x-9+(i===3?3:0))+'" cy="'+(y+23)+'" r="1.2" fill="#5c5552"/>'}).join('')+'</g>');
 // A real bell housed in the tower arch, with surrounding masonry.
 out+=feature(8,at(307,139,1,'<path d="M-19 23V-12Q0 -32 19 -12V23Z" fill="#435666" stroke="#c3cfd0" stroke-width="2"/><path d="M-14 20V-10Q0 -26 14 -10V20Z" fill="#304652"/><path d="M-11 7Q-6 1 -6 -6Q0 -14 6 -6Q6 1 11 7L13 10H-13Z" fill="#ac9871" stroke="#cbbd99" stroke-width="1"/><path d="M2 9L4 14" stroke="#d6c6a5" stroke-width="2"/><circle cx="4" cy="14" r="2" fill="#ad9a77"/><path d="M-21 24H21M-17 -17L-23 -22M17 -17L23 -22" stroke="#c8d6d9" stroke-width="2"/>'));
 // River banks, repeated rocks, frosted textures and traces of ice.
 for(const a of [[76,414,.55],[224,354,.72],[354,369,.67],[560,367,.7],[646,420,.66],[786,325,.72]])out+=frost(...a);
 out+=feature(4,frost(480,365,1,true));
 for(let i=0;i<34;i++){const x=14+(i*113)%766,y=272+(i*83)%210;out+='<path d="M'+x+' '+y+'l'+(3+i%5)+' -1" stroke="#a1bdc8" opacity=".5" stroke-width=".9"/>'}
 out+=crate(424,260,.92)+crate(444,282,.72)+feature(10,crate(477,268,1,true))+crate(507,278,.82);
 // The telescope is mounted beside the existing dome, not hovering in space.
 out+=feature(11,at(723,121,.96,'<path d="M-18 21H18L13 25H-13Z" fill="#526e82"/><path d="M0 2V20M0 11L-12 21M0 11L12 21" stroke="#697f89" stroke-width="3"/><path d="M-19 -3L13 -20 20 -10 -12 8Z" fill="#6f9eae" stroke="#c0d8dd" stroke-width="1.6"/><path d="M13 -20L20 -10" stroke="#9f9b85" stroke-width="3.2"/><path d="M-16 -2L-10 6" stroke="#d0dcde" stroke-width="1.7"/><path d="M-3 -8L1 -2" stroke="#577682" stroke-width="1.2"/><circle cy="10" r="4" fill="#a6b6b9" stroke="#576d7a"/>'));
 // The forest floor is populated throughout, including the final unmarked site.
 for(const a of [[29,300,.65],[155,278,.7],[360,280,.75],[609,347,1.1],[652,380,.76],[724,409,.85],[760,346,1],[775,240,.7],[470,465,.65]])out+=pineDetail(...a);
 for(const a of [[45,326,.65],[178,304,.72],[580,347,.7],[650,398,.85],[708,428,.68],[768,376,.8],[458,480,.66],[705,464,.64]])out+=drift(...a);
 out+=feature(9,drift(607,365,1,true));
 out+=feature(6,drift(748,443,.95,false)+'<path d="M724 447Q744 440 758 445L767 449" fill="none" stroke="#809eaa" stroke-width="2" opacity=".48"/><path d="M725 446Q733 443 741 446" stroke="#d6e6e9" stroke-width="2" fill="none"/>');
 return out+'</g>';
}
const position=id=>{const p=sites[id];return p?{x:p.x/8,y:p.y/5,w:p.w/8,h:p.h/5}:null};
const api=Object.freeze({sites,position,art});
if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusChristmasHiding74=api;
})(typeof globalThis==='object'?globalThis:this);
