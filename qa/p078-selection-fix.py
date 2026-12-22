from pathlib import Path
p=Path('christmas-orbit-inspection78.css')
s=p.read_text()
anchor='/* P07.8 isolated inspection chrome: existing menu/sector buttons retain identity. */\n'
assert s.count(anchor)==1
addition='''/* P07.8 selection regression: game chrome is interactive, not a document.
   Keep native text editing available; do not affect other game screens. */
#cxOrbit,#cxOrbit *{-webkit-user-select:none;user-select:none}
#cxOrbit :is(input,textarea,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]),#cxOrbit :is([contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]) *{-webkit-user-select:text;user-select:text}
'''
assert addition not in s
p.write_text(s.replace(anchor,anchor+addition,1))
t=Path('tests/christmas-orbit-p078-browser.py')
s=t.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
replace("def snap(p,name):p.screenshot(path=str(out/(name+'.png')))","""def snap(p,name):p.screenshot(path=str(out/(name+'.png')))
def selection_free(p):
 selected=p.evaluate("getSelection().toString()")
 assert selected=='',repr(selected)
def selection_check(p):
 p.keyboard.press('Control+a');selection_free(p)
""")
replace("snap(p,'01-map');passed('T03'","selection_check(p);passed('S01-map','Ctrl+A does not select map');snap(p,'01-map');passed('T03'")
replace("p.wait_for_function(\"NexusChristmasOrbit.inspect().inspection.textures.includes('campaign')\",timeout=15000);snap(p,'02-ice')","""p.wait_for_function("NexusChristmasOrbit.inspect().inspection.textures.includes('campaign')",timeout=15000);snap(p,'02-ice')
  selection_check(p);passed('S02-inspection','Ctrl+A does not select inspection')
  label=p.locator('#cxOrbit .xo-inspect p').bounding_box();head=p.locator('#cxOrbit .xo-inspect h2').bounding_box()
  p.mouse.move(label['x']+16,label['y']+18);p.mouse.down();p.mouse.move(head['x']+4,head['y']+9,steps=12);p.mouse.up()
  selection_free(p);snap(p,'selection-fixed');passed('S03-text-drag','drag does not select menu labels')
""")
replace("c=camera(p)['target'];assert abs(c['x'])+abs(c['y'])>20;back(p)","c=camera(p)['target'];assert abs(c['x'])+abs(c['y'])>20;selection_free(p);passed('S04-camera-drag','camera still moves without selection');back(p)")
t.write_text(s)
print('Selection CSS and full-game regression checks installed.')
