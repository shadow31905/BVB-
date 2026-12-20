from pathlib import Path
import base64,re,hashlib
root=Path(__file__).resolve().parent
src=root/'BVB_NEXUS_V61_WEB_P06_3_SNAKE_CANDIDATE.html'
out=root/'BVB_NEXUS_V61_WEB_P06_3_MAZE_CANDIDATE.html'
s=src.read_bytes().decode('utf-8')
m=re.search(r"const NEXUS_ARCADE585_SOURCE='([A-Za-z0-9+/=]+)'",s)
assert m
a=base64.b64decode(m[1]).decode('utf-8')
def replace(old,new):
 global a
 assert a.count(old)==1,(old[:90],a.count(old))
 a=a.replace(old,new,1)
replace('function thumb(c,id){',(root/'pacman061-art.js').read_text(encoding='utf-8')+'\nfunction thumb(c,id){')
replace('else if(id===\'pacman\'){pmThumb(c)}','else if(id===\'pacman\'){MazeChase61.thumbnail(c)}')
replace("cvs.width=id==='snake'?W*2:W;cvs.height=id==='snake'?H*2:H;","cvs.width=['snake','pacman'].includes(id)?W*2:W;cvs.height=['snake','pacman'].includes(id)?H*2:H;")
replace("if(next>score&&current!=='snake')sound54(false);","if(next>score&&!['snake','pacman'].includes(current))sound54(false);")
# The native screen fit from Snake also applies to the wider 28-cell maze.
css="""<style>
body.playing[data-game=pacman]{overflow:hidden}
body.playing[data-game=pacman] .wrap{padding:8px;max-width:none;height:100dvh}
body.playing[data-game=pacman] #play{display:grid!important;grid-template-rows:auto minmax(0,1fr) auto auto auto auto;gap:3px;height:calc(100dvh - 16px);min-height:0}
body.playing[data-game=pacman] .stage{position:relative;display:block;min-height:0;min-width:0;max-height:none;overflow:hidden;background:#101a29;container-type:size}
body.playing[data-game=pacman] #game{aspect-ratio:20/11;image-rendering:auto;position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:min(100cqw,181.81818cqh)!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important}
body.playing[data-game=pacman] .hud{border-color:#5b7290;margin:0}
body.playing[data-game=pacman] .control{padding:2px!important;margin:0!important}
body.playing[data-game=pacman] .hint{margin:0;font-size:10px;line-height:1.3}
@media(max-width:700px) and (orientation:portrait){
 body.playing[data-game=pacman] #game{width:min(178.57142cqw,181.81818cqh)!important}
 body.playing[data-game=pacman] .mobile-summary:not([data-empty=true]){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0}
}
@media(max-height:500px) and (orientation:landscape){
 body.playing[data-game=pacman] #play{grid-template-columns:minmax(0,1fr) 150px;grid-template-rows:auto minmax(0,1fr);height:calc(100dvh - 16px)}
 body.playing[data-game=pacman] .hud{grid-column:1/-1;grid-row:1}
 body.playing[data-game=pacman] .stage{grid-column:1;grid-row:2}
 body.playing[data-game=pacman] .control{grid-column:2;grid-row:2;align-content:center;justify-content:center;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}
 body.playing[data-game=pacman] .hint,body.playing[data-game=pacman] #detail,body.playing[data-game=pacman] .mobile-summary{display:none!important}
 body.playing[data-game=pacman].hide-touch #play{grid-template-columns:1fr}
}
</style>"""
replace('</body></html>',css+'</body></html>')
enc=base64.b64encode(a.encode()).decode('ascii')
s=s[:m.start(1)]+enc+s[m.end(1):]
out.write_bytes(s.encode('utf-8'))
print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
