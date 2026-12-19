import json, sys, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

old, new = map(lambda x: str(Path(x).resolve()), sys.argv[1:3])
active = [old]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=active[0], **kwargs)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, *_):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%s/" % server.server_port
key = "bvb.qa.remaster.v35.nexus-test"
event_key = key + ".christmas.2026"
profile = {
 "version":1,"name":"QA NEXUS","level":21,"xp":4321,"coins":123456,"gems":789,"arcadePoints":654,
 "balls":["fire","ice","electric","stone","poison","charge","mirror","range"],
 "progress":{"matches":42,"wins":25,"losses":17,"roundWins":68,"streak":3,"bestStreak":7,
 "maps":[0,2,6],"earned":["qa-save"],"history":[{"label":"QA","coins":150,"gems":2,"xp":50}]},
 "favorites":["collection","lab"],
 "settings":{"theme":"neon","quality":"high","camera":"top","volume":41,"animations":True,"arenaSize":55},
 "extras":{"testV8Initialized":True,"dupes":{"fire":7},"upgrades":{"fire":3},"evolved":["fire"],"skins":["Lazur"],
 "equipped":{"fire":"Lazur"},"puzzle":None,"solved":[],"puzzleStep":2},
 "upgrade":{"ballStats":{"fire":{"rounds":24,"wins":15,"losses":9,"draws":0,"damage":1500,"seconds":720,"skills":11}}},
 "ext03":{"history":[],"music":35,"fx":80,"fusions":[{"a":"fire","b":"ice","va":1,"vb":1}]},
 "v53":{"v":1,"points":{"fire":12},"totals":{"wins":14},"ach":{},"cosmetics":[],
 "audio":{"music":35,"dynamic":100,"enabled":False}}
}
event={"version":1,"xp":2100,"coins":840,
 "totals":{"matches":13,"wins":8,"rounds":32,"roundWins":18,"damage":1800,"skills":28,"seconds":600,"closeWins":2},
 "maps":[0,2,6],"balls":["fire","ice","charge"],"claimed":["m1-1"],"levels":[1,2,10],"owned":["s1"],"equipped":"s1","title":1}
def wait_game(page):
    page.locator(".nxintro").wait_for(state="hidden",timeout=60000)
    page.locator("#orbit61 .o61-stage").wait_for(state="visible",timeout=90000)
    page.wait_for_function("window.NexusChristmas59 && window.NexusOrbit61",timeout=30000)
def snap(page):
    return page.evaluate("""() => ({state:JSON.parse(JSON.stringify(state)),event:window.NexusChristmas59.snapshot()})""")
def same(a,b,path=""):
    if isinstance(a,dict):
        assert isinstance(b,dict),path
        for k,v in a.items():
            assert k in b,(path,k,"missing")
            same(v,b[k],path+"."+k)
    elif isinstance(a,list):
        assert a==b,(path,a,b)
    else:
        assert a==b,(path,a,b)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(args=["--no-sandbox"])
        ctx=browser.new_context(viewport={"width":1280,"height":720},locale="pl-PL")
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(url,wait_until="load",timeout=180000)
        wait_game(page)
        page.evaluate("""([k,e,p,v])=>{localStorage.setItem(k,JSON.stringify(p));localStorage.setItem(e,JSON.stringify(v))}""",
                      [key,event_key,profile,event])
        page.reload(wait_until="load",timeout=180000)
        wait_game(page)
        initial=snap(page)
        for k in ["level","coins","gems","arcadePoints","balls"]:
            same(profile[k],initial["state"][k],k)
        same(event["coins"],initial["event"]["coins"],"event.coins")
        same(event["owned"],initial["event"]["owned"],"event.owned")
        page.locator("#orbit61 [data-planet=profile]").click()
        page.locator("#playerName").fill("QA zachowany")
        page.locator("#playerName").press("Tab")
        before=snap(page)
        assert before["state"]["name"]=="QA zachowany"
        assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).name",key)=="QA zachowany"
        active[0]=new
        page.goto(url,wait_until="load",timeout=180000)
        wait_game(page)
        after=snap(page)
        for k in ["name","level","xp","coins","gems","arcadePoints","balls","progress",
                  "favorites","settings","extras","upgrade","ext03","v53"]:
            if k in before["state"]:
                same(before["state"][k],after["state"][k],"profile."+k)
        same(before["event"],after["event"],"Christmas Event")
        page.locator("#orbit61 [data-planet=profile]").click()
        assert page.locator("#playerName").input_value()=="QA zachowany"
        page.locator("#playerName").fill("QA po aktualizacji")
        page.locator("#playerName").press("Tab")
        page.reload(wait_until="load",timeout=180000)
        wait_game(page)
        final=snap(page)
        assert final["state"]["name"]=="QA po aktualizacji"
        for k in ["coins","gems","arcadePoints","balls","progress","extras","v53"]:
            if k in before["state"]:
                same(before["state"][k],final["state"][k],"second reload."+k)
        same(before["event"],final["event"],"second reload Christmas Event")
        page.locator("#orbit61 [data-room=training]").click()
        page.locator("#trainingStart").click()
        page.wait_for_function("document.body.classList.contains('match-active')&&window.Nexus60?.session?.world",timeout=30000)
        page.locator("#fightStart").click()
        page.wait_for_function("window.Nexus60.session?.world?.status==='fight'",timeout=30000)
        page.wait_for_timeout(1500)
        assert page.evaluate("window.Nexus60.session.world.t")>0
        assert not errors,errors
        print("PASS: same-origin upgrade, currencies, unlocks, cosmetics, V53, Christmas Event, re-save, reload, training.")
        ctx.close()
        browser.close()
finally:
    server.shutdown()
