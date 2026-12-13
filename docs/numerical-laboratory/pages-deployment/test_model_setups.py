"""Mandatory exact-artifact browser gate. Run in authorized private runner.

Usage: python test_model_setups.py STAGED_SITE
No network calls outside the loopback server; no held data in this script.
"""
import functools
import hashlib
import http.server
import json
from pathlib import Path
import shutil
import sys
import threading
from playwright.sync_api import sync_playwright

root=Path(sys.argv[1]).resolve()
captures=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else None
if captures: captures.mkdir(parents=True,exist_ok=True)
raw=(root/"numerical-laboratory/interface/approved-activities.js").read_text()
records,_=json.JSONDecoder().raw_decode(raw.removeprefix("globalThis.PSNApprovedActivities = "))
assert records and len({r["id"] for r in records})==len(records)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f"http://127.0.0.1:{server.server_port}"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    page=browser.new_page(viewport={"width":390,"height":844})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",lambda route:route.continue_() if route.request.url.startswith(origin+"/") else route.abort())
    def setup(item):
        diagram=page.locator("#diagram")
        assert diagram.is_visible(),item["id"]
        kind=diagram.get_attribute("data-setup-kind")
        assert kind in ("custom","legacy"),(item["id"],kind)
        svg=page.locator("#physical-setup" if kind=="custom" else "#staircase")
        assert svg.is_visible() and svg.locator("path,rect,circle,line,polygon,text").count()>=3,item["id"]
        assert not page.locator("#diagram .schematic").is_visible(),item["id"]
        assert svg.get_attribute("role")=="img"
        assert not any(x in svg.inner_html() for x in ("NaN","Infinity")),(item["id"],"nonfinite geometry")
        if kind=="custom":
            assert svg.get_attribute("data-activity-id")==item["id"]
            assert svg.get_attribute("data-setup-model")==item["model"],(item["id"],"stale setup model")
            assert svg.locator("title").text_content().strip() and svg.locator("desc").text_content().strip()
            assert svg.evaluate("""g=>[...g.querySelectorAll('text')].every(e=>{const b=e.getBBox(),v=g.viewBox.baseVal;return b.x>=-1&&b.y>=-1&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1})"""),(item["id"],"setup label clipped")
        else:
            assert svg.get_attribute("aria-label")
            assert svg.evaluate("""g=>[...g.querySelectorAll(\'text\')].every(e=>{const b=e.getBBox(),v=g.viewBox.baseVal;return b.x>=-1&&b.y>=-1&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1})"""),(item["id"],"legacy setup label clipped")
        assert page.locator("#diagram-caption").inner_text().strip()
        assert not errors,errors
        return svg.inner_html(),page.locator("#diagram-caption").inner_text()
    for item in records:
        page.set_viewport_size({"width":390,"height":844})
        page.goto(origin+"/numerical-laboratory/interface/?unit="+item["unit"].split()[-1]+"#"+item["id"],wait_until="domcontentloaded")
        assert page.locator("#activity-title").inner_text()==item["title"],item["id"]
        original=setup(item)
        if captures: page.locator("#diagram").screenshot(path=str(captures/(item["id"]+".png")))
        result=page.locator("#result").inner_text()
        assert result and "NaN" not in result and "Unavailable" not in result
        assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth+2"),item["id"]
        page.locator("#modes [data-mode=explore]").click()
        # Original Learn formatting can differ from Explore rounding. Reset must
        # return the exact Explore baseline, including its diagram and formatting.
        original=setup(item)
        result=page.locator("#result").inner_text()
        for inp in item["inputs"]:
            field=page.locator("#inputs input[type=number]#"+inp["id"])
            for value in (inp["min"],inp["max"]):
                field.fill(str(value))
                if page.locator("#result").inner_text()=="Unavailable":
                    assert not page.locator("#diagram").is_visible() and page.locator("#print").is_disabled()
                else: setup(item)
                page.locator("#reset").click()
                assert page.locator("#result").inner_text()==result,(item["id"],inp["id"],value,result,page.locator("#result").inner_text())
                assert setup(item)==original,(item["id"],"reset setup")
        inp=item["inputs"][0]
        page.locator("#inputs input[type=number]#"+inp["id"]).fill(str(inp["max"]+max(1,inp["step"])))
        assert not page.locator("#diagram").is_visible() and page.locator("#print").is_disabled(),item["id"]
        page.locator("#reset").click()
        setup(item)
        page.locator("#text-mode").check()
        setup(item)
        page.locator("#text-mode").uncheck()
        page.set_viewport_size({"width":1440,"height":900})
        setup(item)
        page.locator("#presentation").click()
        setup(item)
        assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth+2"),(item["id"],"projector overflow")
        page.locator("#presentation").click()
        page.emulate_media(media="print")
        setup(item)
        page.emulate_media(media="screen")
        print("PASS setup, bounds, reset, invalid state, accessible screen and print:",item["id"],flush=True)
    # Same-document switch, not just reload. Verify no prior drawing survives.
    for unit in sorted({r["unit"] for r in records}):
        group=[r for r in records if r["unit"]==unit]
        if len(group)<2: continue
        first,last=group[0],group[-1]
        page.goto(origin+"/numerical-laboratory/interface/?unit="+unit.split()[-1]+"#"+first["id"],wait_until="domcontentloaded")
        setup(first)
        page.evaluate("id=>{location.hash=id}",last["id"])
        page.wait_for_function("title=>document.getElementById('activity-title').textContent===title",arg=last["title"])
        setup(last)
    browser.close()
server.shutdown()
print("PASS all",len(records),"exact released activity routes. Catalogue SHA-256",hashlib.sha256(raw.encode()).hexdigest())
