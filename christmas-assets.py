from pathlib import Path
import json
root=Path(__file__).resolve().parent
cfg=json.loads((root/'current.json').read_text(encoding='utf-8'))
p=root/cfg['entry']
s=p.read_text(encoding='utf-8')
def swap(a,b):
 global s
 if s.count(a)!=1: raise ValueError('Unexpected integration anchor: '+a[:120]+' '+str(s.count(a)))
 s=s.replace(a,b,1)
a=(root/'christmas-assets.js').read_text(encoding='utf-8')
b=(root/'christmas-assets-binding.js').read_text(encoding='utf-8')
assert '</script' not in (a+b).lower()
# The native startup sanitizes saved ball IDs before the collection is initialized.
# Register the real event catalog first so the same sanitizer preserves all valid rewards.
anchor='state.balls=[...new Set(state.balls.filter(id=>BVB.roster.some(p=>p.id===id)))];levelUnlocks();'
swap(anchor,a+'\nNexusChristmasAssets70.installBalls(BVB.roster,BALL_SPRITES);\n'+anchor)
# Native skins are initialized later, but before any profile/collection controls.
skin_anchor="let extras={dupes:{},upgrades:{},evolved:[],skins:[],equipped:{},puzzle:null,solved:[]};"
swap(skin_anchor,'NexusChristmasAssets70.installSkins(SKINS);\n'+skin_anchor)
swap('const Collection06=(()=>{',b+'\nconst Collection06=(()=>{')
# Do not offer the event-exclusive skins in the standard shop.
# Keep original SKINS indices while hiding all event-only entries from the ordinary shop.
swap("SKINS.map((k,i)=>`<button class=\"action\" data-skin03=", "SKINS.map((k,i)=>NexusChristmasAssets70.skinByName(k[0])?'':`<button class=\"action\" data-skin03=")
swap("if(!k||state.gems<15||state.extras.skins.includes(k[0]))return;", "if(!k||NexusChristmasAssets70.skinByName(k[0])||state.gems<15||state.extras.skins.includes(k[0]))return;")
# Collection lists existing owned skins and supports equipping them.
# Event forms are V1 only, as only the approved event design is supplied.
swap("function version52(id,v){return BVB.roster.find(p=>p.id===id)?.rarity==='Sekretna'?1:(+v===2?2:1)}","function version52(id,v){return ['Sekretna','Eventowa'].includes(BVB.roster.find(p=>p.id===id)?.rarity)?1:(+v===2?2:1)}")
# Match-local renderer: preserve native boss, camouflage and legacy drawing.
swap("let r=b.r,c=b.fusionAppearance04?.color||b.color;ctx.save();", "if(window.ChristmasCombatArt70.drawEventBall(ctx,b,world,spriteImages,textAt))return;let r=b.r,c=b.fusionAppearance04?.color||b.color;ctx.save();")
swap("ctx.restore();textAt(b.id===0?'A':'B',b.x,b.y-r-12,13,c);if(b.kind==='paper')", "ctx.restore();if(b.cx70Skin)NexusChristmasAssets70.skinOverlay(ctx,b.x,b.y,b.r,world.t,b.cx70Skin,state.settings.quality==='low');textAt(b.id===0?'A':'B',b.x,b.y-r-12,13,c);if(b.kind==='paper')")
swap("function abilityPaint(){if(v481IceOn())", "function abilityPaint(){NexusChristmasAssets70.paintEffects(ctx,world);if(v481IceOn())")
# Export the existing native map renderer from its own scope, not a substitute.
swap("function renderMap(c,id,poly,t=0,fields=[],blocks=[],w=null){", "function renderMap(c,id,poly,t=0,fields=[],blocks=[],w=null){")
tmp=p.with_suffix('.assets70.tmp')
try:
 tmp.write_text(s,encoding='utf-8')
 tmp.replace(p)
finally: tmp.unlink(missing_ok=True)
print('P07.0: event reward art and mechanics added to native roster and collection.')
