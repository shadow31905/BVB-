/* P07.0 — twenty unique parcel designs and scene ornaments. */
window.NexusChristmasGiftArt70=(()=>{
'use strict';
const colors=[
 ['#285b8f','#c6f4ff','#98c6e7'],['#285e65','#e6c27a','#f7eed8'],['#553880','#f0cd83','#bda0ed'],['#4885a5','#f2fdff','#9be6f8'],['#9b682b','#f4e3a8','#d3c27b'],
 ['#f3eddf','#dcb96e','#b1e9fa'],['#754b40','#d5ba7e','#ead8be'],['#723543','#f1c670','#ef9d88'],['#266153','#c7efe0','#83bca8'],['#674967','#e9c98b','#cdb0df'],
 ['#283957','#bde3fc','#e4c9ff'],['#3c6b8f','#b4f7ed','#e6e2d0'],['#465d85','#f3d09a','#9dd6e8'],['#30685b','#e2f1e4','#92ddaf'],['#8c394e','#e8d080','#ffadb3'],
 ['#254d6e','#d1bcf8','#8cdce4'],['#515071','#d1d9e8','#e6b987'],['#407c92','#f4e2ad','#c4f1ff'],['#4d2e69','#83f7d8','#ff8baf'],['#263d5f','#ffd5a1','#b0c9ff']
];
const locations={
 1:[8,25,'orbit','o1','lampion'],2:[153/8,204/5,'expedition','e1','lantern'],3:[92,30,'orbit','o2','crystal'],4:[480/8,365/5,'expedition','e2','ice'],5:[9,79,'orbit','o3','star'],6:[748/8,443/5,'expedition','e3','gold'],
 7:[160/8,355/5,'expedition',null,'bridge'],8:[307/8,139/5,'expedition',null,'bell'],9:[607/8,365/5,'expedition',null,'tree'],10:[477/8,268/5,'expedition',null,'crates'],11:[723/8,121/5,'expedition',null,'telescope'],
 12:[15,80,'arena-1',null,'edge'],13:[86,24,'arena-1',null,'rune'],14:[18,24,'arena-2',null,'ornament'],15:[82,79,'arena-2',null,'ornaments'],16:[15,25,'arena-3',null,'rune'],17:[84,77,'arena-3',null,'cipher'],18:[84,24,'arena-4',null,'halves'],19:[94,8,'arcade-1',null,'symbol'],20:[91,9,'arcade-2',null,'symbol']
};
const snow=(x,y,r,col='#ddf7ff')=>'<g transform="translate('+x+' '+y+')">'+[0,60,120].map(a=>'<path transform="rotate('+a+')" d="M0 -'+r+'V'+r+' M-'+r*.3+' -'+r*.7+'L0 -'+r*.4+' '+r*.3+' -'+r*.7+' M-'+r*.3+' '+r*.7+'L0 '+r*.4+' '+r*.3+' '+r*.7+'" stroke="'+col+'" stroke-width="1.5" fill="none" stroke-linecap="round"/>').join('')+'</g>';
function ornament(id){const k=locations[id][4],[a,b,c]=colors[id-1];let art='<ellipse cx="20" cy="33" rx="14" ry="5" fill="#0716248a"/>';
 if(['lampion','lantern','gold'].includes(k))art+='<path d="M12 7Q20 -1 28 7L32 12H8Z" fill="#bd9865" stroke="#f4e1b9"/><rect x="10" y="12" width="20" height="19" rx="3" fill="#142e44" stroke="'+b+'" stroke-width="1.7"/><rect x="14" y="15" width="12" height="13" rx="2" fill="'+c+'"/><path d="M20 12V31M9 31H31" stroke="#a57b55" stroke-width="2"/>';
 else if(k==='crystal'||k==='ice')art+='<path d="M20 2L33 18L20 34L7 18Z" fill="'+c+'" stroke="#f1f8ff"/><path d="M20 2L20 34 7 18Z" fill="'+a+'" opacity=".65"/><path d="M20 2L20 18 33 18" fill="none" stroke="'+b+'" stroke-width="1.8"/>';
 else if(k==='star')art+='<path d="M20 2L24 15L37 20L24 24L20 37L15 24L3 20L15 15Z" fill="'+b+'" stroke="#fff1cd"/><circle cx="20" cy="20" r="6" fill="#fff3cd"/>';
 else if(k==='bridge')art+='<path d="M5 11L31 7L35 25L9 30Z" fill="#845f45" stroke="#d7c4a0" stroke-width="2"/><path d="M12 11L16 29M20 9L24 27M28 8L32 25" stroke="#e0b988" stroke-width="2"/>';
 else if(k==='bell')art+='<path d="M10 26Q14 20 14 13Q14 6 20 6Q26 6 26 13Q26 20 30 26L33 29H7Z" fill="'+b+'" stroke="#fff0bd"/><circle cx="20" cy="32" r="3" fill="#ddad67"/>';
 else if(k==='tree')art+='<path d="M20 1L8 16H13L4 29H36L27 16H32Z" fill="#32645d" stroke="#d6edf0"/><path d="M20 1L14 12H25L20 18H33L27 16L32 16Z" fill="#e1f4f7"/><path d="M15 29H25V35H15Z" fill="#795743"/>';
 else if(k==='crates')art+='<path d="M5 13L20 6L35 13V30L20 36L5 30Z" fill="#916f54" stroke="#d7ba94"/><path d="M5 13L20 20L35 13M20 20V36M8 16L17 29M23 22L32 15" stroke="#e2c29e" stroke-width="2"/>';
 else if(k==='telescope')art+='<path d="M9 13L28 5L34 16L15 23Z" fill="#689eb3" stroke="#def3f7" stroke-width="2"/><path d="M21 19V26M21 26L10 36M21 26L32 36" stroke="#bfa88a" stroke-width="3"/><path d="M28 5L34 16" stroke="#f0d09a" stroke-width="4"/>';
 else art+='<polygon points="20,3 34,12 34,28 20,37 6,28 6,12" fill="'+a+'" stroke="'+b+'" stroke-width="1.5"/>'+snow(20,20,10,c);
 return '<svg viewBox="0 0 40 40" aria-hidden="true">'+art+'</svg>';
}
function gift(id){
 const [a,b,c]=colors[id-1],w=82+(id%4)*8,h=60+(id%5)*6,x=128-w/2,y=90,dx=30+(id%3)*6;const defs='<defs><linearGradient id="boxA'+id+'" x1="0" x2="1" y1="0" y2="1"><stop stop-color="'+c+'"/><stop offset=".18" stop-color="'+a+'"/><stop offset="1" stop-color="#122235"/></linearGradient><linearGradient id="ribbon'+id+'"><stop stop-color="#fff5ce"/><stop offset=".5" stop-color="'+b+'"/><stop offset="1" stop-color="#967a46"/></linearGradient><radialGradient id="light'+id+'"><stop stop-color="#fff7d1"/><stop offset=".35" stop-color="'+c+'" stop-opacity=".85"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs>';
 let pattern='';for(let i=0;i<5;i++){const px=x+12+(w-24)*i/4,py=y+29+(i%2)*18;if(id%3===0)pattern+=snow(px,py,6,b);else if(id%3===1)pattern+='<path d="M'+px+' '+(py-6)+'l4 6-4 6-4-6Z" fill="'+c+'" opacity=".7"/>';else pattern+='<circle cx="'+px+'" cy="'+py+'" r="3" fill="'+b+'" opacity=".8"/>'}
 if(id===6)pattern+=Array.from({length:5},(_,i)=>'<path d="M'+(x+10+i*18)+' '+(y+48)+'v14l5 8 5-8V'+(y+48)+'" fill="'+c+'" stroke="#fff6d8" stroke-width="1"/>').join('');
 const box='<g><path d="M'+x+' '+y+'L'+(x+w)+' '+y+'L'+(x+w)+' '+(y+h)+'L'+x+' '+(y+h)+'Z" fill="url(#boxA'+id+')" stroke="'+b+'" stroke-width="1.6"/><path d="M'+(x+w)+' '+y+'l'+dx+' -22v'+h+'l-'+dx+' 22Z" fill="'+a+'" stroke="'+b+'" stroke-width="1.3"/><rect x="'+(128-8)+'" y="'+y+'" width="16" height="'+h+'" fill="url(#ribbon'+id+')"/><path d="M'+x+' '+(y+h*.55)+'H'+(x+w)+'l'+dx+' -22v12l-'+dx+' 22H'+x+'Z" fill="'+b+'" opacity=".8"/>'+pattern+'</g>';
 const lid='<g class="cx70-lid"><path d="M'+(x-5)+' '+(y-3)+'l'+dx+' -22h'+(w+10)+'l-'+dx+' 22Z" fill="'+c+'" stroke="'+b+'" stroke-width="1.4"/><path d="M'+(x-5)+' '+(y-3)+'h'+(w+10)+'v16h-'+(w+10)+'Z" fill="'+a+'" stroke="'+b+'" stroke-width="1.5"/><path d="M'+(x+w+5)+' '+(y-3)+'l'+dx+' -22v16l-'+dx+' 22Z" fill="'+a+'" stroke="'+b+'"/><path d="M120 '+(y-3)+'l'+dx+' -22h16l-'+dx+' 22v16h-16Z" fill="url(#ribbon'+id+')"/></g>';
 const bow='<g class="cx70-bow"><path d="M128 '+(y-6)+'Q'+(x-6)+' '+(y-63)+' '+(x+12)+' '+(y-25)+'Q'+(x+30)+' '+(y-6)+' 128 '+(y-6)+'Q'+(x+w+38)+' '+(y-58)+' '+(x+w+23)+' '+(y-24)+'Q'+(x+w+8)+' '+(y-6)+' 128 '+(y-6)+'Z" fill="url(#ribbon'+id+')" stroke="#fff2cf" stroke-width="2"/><circle cx="128" cy="'+(y-7)+'" r="8" fill="'+b+'" stroke="#fff6dc"/><path d="M128 '+(y-3)+'l-25 34 18-7 11 8 4-36M136 '+(y-3)+'l28 30-19-4-9 10-5-36" fill="'+b+'" stroke="#fff2cf"/></g>';
 return '<svg viewBox="0 0 280 210" role="img" aria-label="Prezent '+id+'">'+defs+'<ellipse cx="142" cy="'+(y+h+8)+'" rx="90" ry="14" fill="#050c16" opacity=".6"/><ellipse class="cx70-light" cx="140" cy="65" rx="110" ry="80" fill="url(#light'+id+')" opacity="0"/>'+box+lid+bow+'</svg>';
}
return Object.freeze({locations,colors,snow,ornament,gift});
})();
