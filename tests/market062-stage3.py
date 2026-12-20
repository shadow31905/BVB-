from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
url=sys.argv[1]
out=Path('market062-stage3-review');out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':1440,'height':900},locale='pl-PL')
 pg=ctx.new_page()
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 def ready():
  pg.goto(url,wait_until='load',timeout=180000)
  pg.locator('.nxintro').wait_for(state='hidden',timeout=30000)
  pg.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
  pg.wait_for_function('window.NexusMarket062')
  if pg.evaluate('window.NexusOrbit61.motion'):pg.locator('#orbit61 [data-motion]').click()
 def enter(id):
  pg.locator('#orbit61 [data-planet="'+id+'"]').click()
  pg.locator('#page .p55hero').wait_for()
 def check(label,fn):
  try:
   fn()
   pg.screenshot(path=str(out/(label+'.png')),full_page=True)
   results.append({'test':label,'result':'PASS'});print('PASS',label,flush=True)
  except Exception as e:
   results.append({'test':label,'result':'FAIL','error':str(e)});pg.screenshot(path=str(out/(label+'-failed.png')),full_page=True);raise
  finally:(out/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
 ready()
 # Isolated fixture. Native settlement, campaign and claim functions; not a replay of a played match.
 pg.evaluate("""()=>{state.coins=12000;state.extras.testV8Initialized=true;state.progress.matches=0;state.progress.wins=0;state.progress.losses=0;state.progress.earned=[];delete state.extras.market062;state.extras.journey60={unlocked:0,wins:[],record:0};save()}""")
 def matches():
  a=pg.evaluate("""()=>{const r={roundWins:1,maps:[0],lostHearts:0,closeWins:0,hardWins:0,details:[],v53Mode:'classic',multiplier:1};settleEconomy('win',r);r.v53Mode='tournament';settleEconomy('win',r);return NexusMarket062.snapshot}""")
  assert len([c for c in a['chests'] if c['source']=='Ukończony mecz' and c['type']=='c0'])==1
  assert len([c for c in a['chests'] if c['source']=='Wygrany turniej' and c['type']=='c1'])==1
  assert any(c['source'].startswith('Osiągnięcie:') for c in a['chests'])
  assert len(a['awarded'])==len(set(a['awarded']))
 check('01-settlement-hooks',matches)
 def campaign():
  a=pg.evaluate("""()=>{const c={mode:0,i:0};Studio60.settle(c,{winner:1,hpRatio:1},{t:10});const a=NexusMarket062.snapshot.chests.length;Studio60.settle(c,{winner:0,hpRatio:1},{t:10});Studio60.settle(c,{winner:0,hpRatio:1},{t:10});return {a,b:NexusMarket062.snapshot.chests}}""")
  assert len(a['b'])==a['a']+1 and a['b'][-1]['source'].startswith('Kampania:') and a['b'][-1]['type']=='c2'
 check('02-campaign-first-clear',campaign)
 def mission():
  pg.evaluate("""()=>{const m=missionsDef[0];U().missions[missionKey(m)]={n:m[3],claimed:false};save()}""")
  enter('profile')
  pg.locator('[data-p61-tab="missions"],[data-tab="missions"]').first.count()
  # Profile tabs differ by version; open the native Missions panel via its visible button.
  btn=pg.get_by_role('button',name='Misje',exact=True)
  if btn.count():btn.first.click()
  else:
   tab=pg.locator('button').filter(has_text='Misje').first
   if tab.count():tab.click()
  n=pg.evaluate('NexusMarket062.snapshot.chests.length')
  pg.locator('[data-mission="0"]').click()
  assert pg.evaluate('NexusMarket062.snapshot.chests.length')==n+1
  assert pg.evaluate('NexusMarket062.snapshot.chests.at(-1).source').startswith('Misja:')
  assert pg.locator('[data-mission="0"]').is_disabled()
 check('03-native-mission-claim',mission)
 def tree():
  pg.evaluate('goHome()')
  enter('shop')
  pg.locator('[data-market="tab:upgrade"]').click()
  pg.locator('[data-market="tree"]').click()
  pg.locator('.v53dlg[open] [data-graph]').wait_for()
  assert pg.locator('.v53dlg[open] [data-node]').count()==100
  pg.locator('.v53dlg[open] [data-ball]').select_option('fire')
  a=pg.evaluate("""()=>({coins:state.coins,tree:V53.data.trees.fire?.owned?.slice()||[],pr:V53.data.points.fire||0})""")
  # Choose available root. Preserve the existing prerequisites and native click path.
  for i in range(100):
   pg.locator('.v53dlg[open] [data-node="'+str(i)+'"]').dispatch_event('click')
   btn=pg.locator('.v53dlg[open] [data-id="purchase"]')
   if btn.is_enabled():break
  else:raise AssertionError('No available node')
  cost=int(pg.locator('.v53dlg[open] [data-detail] p').filter(has_text='Koszt').inner_text().split()[1])
  btn.click()
  if btn.inner_text()=='Potwierdź zakup':btn.click()
  b=pg.evaluate("""()=>({coins:state.coins,tree:V53.data.trees.fire.owned.slice(),pr:V53.data.points.fire||0,history:NexusMarket062.snapshot.history})""")
  assert b['coins']==a['coins']-cost and len(b['tree'])==len(a['tree'])+1 and b['pr']==a['pr']
  assert b['history'][0]['kind']=='upgrade' and b['history'][0]['cost']==cost
  assert pg.locator('.v53dlg[open] [data-id="purchase"]').is_disabled()
  pg.locator('.v53dlg[open] [data-close]').click()
 check('04-native-tree-coins',tree)
 def reload():
  a=pg.evaluate("""()=>({coins:state.coins,market:NexusMarket062.snapshot,tree:V53.data.trees.fire.owned.slice(),pr:V53.data.points.fire||0})""")
  ready()
  b=pg.evaluate("""()=>({coins:state.coins,market:NexusMarket062.snapshot,tree:V53.data.trees.fire.owned.slice(),pr:V53.data.points.fire||0})""")
  assert a==b
  v=pg.evaluate("""()=>{const a=JSON.parse(JSON.stringify(state));return validateImport(a).extras.market062}""")
  assert v==a['market']
 check('05-reload-import-preserves-ledger',reload)
 assert not errors,errors
 ctx.close()
