from pathlib import Path
import base64,hashlib,re,json
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P06_1_PROFILE.html'
out=root/'BVB_NEXUS_V61_WEB_P06_3_SNAKE_CANDIDATE.html'
s=src.read_bytes().decode('utf-8')
m=re.search(r"const NEXUS_ARCADE585_SOURCE='([A-Za-z0-9+/=]+)'",s)
assert m
a=base64.b64decode(m[1]).decode('utf-8')
def replace(old,new):
 global a
 assert a.count(old)==1,(old[:90],a.count(old))
 a=a.replace(old,new,1)
# Install render and effects before the original cards/thumbnail setup.
anchor='function thumb(c,id){'
replace(anchor,(root/'snake061-art.js').read_text(encoding='utf-8')+'\n'+anchor)
replace('function thumb(c,id){let w=320,h=138;', 'function thumb(c,id){if(id===\'snake\'){SnakeArt61.thumbnail(c);return}let w=320,h=138;')
# Restore original resolution for every other minigame; leave logic and coordinate conversion intact.
replace("current=id;session57=0;paused=ended=false;", "current=id;cvs.width=id==='snake'?W*2:W;cvs.height=id==='snake'?H*2:H;session57=0;paused=ended=false;")
# Original score/record handling remains; avoid playing its generic beep over Snake's custom cue.
replace("if(next>score)sound54(false);","if(next>score&&current!=='snake')sound54(false);")
# Clarify the actual catalogue count. Preserve all original games.
replace('15 minigier • indywidualne rekordy • niezależne próby','19 minigier • indywidualne rekordy • niezależne próby')
# Fit the logical play area to the actual iframe viewport, without scrolling or clipping.
css="""<style>
body.playing[data-game=snake]{overflow:hidden}
body.playing[data-game=snake] .wrap{padding:8px;max-width:none;height:100dvh}
body.playing[data-game=snake] #play{display:grid!important;grid-template-rows:auto minmax(0,1fr) auto auto auto auto;gap:3px;height:calc(100dvh - 16px);min-height:0}
body.playing[data-game=snake] .stage{position:relative;display:block;min-height:0;min-width:0;max-height:none;overflow:hidden;background:#10231f;container-type:size}
body.playing[data-game=snake] #game{aspect-ratio:20/11;image-rendering:auto;position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:min(100cqw,181.81818cqh)!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important}
body.playing[data-game=snake] .hud{border-color:#567a69;margin:0}
body.playing[data-game=snake] .hud .num{color:#d8f6c3}
body.playing[data-game=snake] .control{padding:2px!important;margin:0!important}
body.playing[data-game=snake] .control button{border-color:#5a8576;background:linear-gradient(180deg,#244c43,#142b28)}
body.playing[data-game=snake] .hint{margin:0;font-size:10px;line-height:1.3}
@media(max-width:700px) and (orientation:portrait){
 body.playing[data-game=snake] #game{width:min(181.81818cqw,181.81818cqh)!important}
 body.playing[data-game=snake] .mobile-summary:not([data-empty=true]){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0}
}
@media(max-height:500px) and (orientation:landscape){
 body.playing[data-game=snake] #play{grid-template-columns:minmax(0,1fr) 150px;grid-template-rows:auto minmax(0,1fr);height:calc(100dvh - 16px)}
 body.playing[data-game=snake] .hud{grid-column:1/-1;grid-row:1}
 body.playing[data-game=snake] .stage{grid-column:1;grid-row:2}
 body.playing[data-game=snake] .control{grid-column:2;grid-row:2;align-content:center;justify-content:center;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}
 body.playing[data-game=snake] .hint,body.playing[data-game=snake] #detail,body.playing[data-game=snake] .mobile-summary{display:none!important}
 body.playing[data-game=snake].hide-touch #play{grid-template-columns:1fr}
}
</style>"""
replace('</style></body></html>','</style>'+css+'</body></html>')
enc=base64.b64encode(a.encode()).decode('ascii')
s=s[:m.start(1)]+enc+s[m.end(1):]
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
