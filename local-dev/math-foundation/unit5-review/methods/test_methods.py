"""Check the held records, learner entry route, independent results and graph coordinates."""
import json
import math
from pathlib import Path
import re
import shutil
import subprocess

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
CASES = {
    "coast": [{"height":0}, {"start":0,"height":0}, {"speed":7,"height":6.5}, {"speed":7,"height":5}],
    "sled": [{"angle":90}, {"angle":180}, {"pad":0,"distance":0}, {"pull":0}],
    "incline": [{"angle":0}, {"angle":90}, {"distance":0}],
    "descent": [{"load":0}, {"load":29.4,"distance":0}, {"load":29.3}],
    "catch": [{"distance":0.05}, {"distance":2,"mass":4,"speed":10}],
    "dose": [{"target":0}, {"eff":100}, {"eff":1,"time":1}],
}


def oracle(name,p):
    if name=="coast":
        m,u,h,y=(p[k] for k in ["mass","speed","start","height"])
        # Kinematic trajectory including upward launch and subsequent descent.
        turn=h+u*u/19.6
        v=math.sqrt(max(0,19.6*(turn-y)))
        return [m*u*u/2,m*9.8*h,m*v*v/2,m*9.8*y,m*9.8*turn,v,turn]
    if name=="sled":
        dx=p["distance"]
        fx=p["pull"]*math.sin(math.radians(90-p["angle"]))
        return [fx,-p["pad"],fx*dx,-p["pad"]*dx,(fx-p["pad"])*dx]
    if name=="incline":
        weight=p["mass"]*9.8
        force=weight*math.cos(math.radians(90-p["angle"]))
        w=force*p["distance"]
        return [w/weight,force,w,-w,w,0]
    if name=="descent":
        m,d=p["mass"],p["distance"]
        a=max(0,9.8-p["load"]/m)
        v=math.sqrt(2*a*d)
        return [m*9.8,m*9.8*d,-p["load"]*d,m*v*v/2,v]
    if name=="catch":
        t=2*p["distance"]/p["speed"]
        # Equivalent uniform deceleration gives the same distance-averaged work.
        f=-p["mass"]*p["speed"]/t
        return [p["mass"]*p["speed"]**2/2,f*p["distance"],f]
    useful_power=p["target"]/p["time"]
    supply_power=useful_power*100/p["eff"]
    return [supply_power*p["time"],p["target"],(supply_power-useful_power)*p["time"],supply_power]


def check(page,name,p):
    values=oracle(name,p)
    cells=page.locator("#rows tr td:nth-child(2)").all_text_contents()
    assert len(cells)==len(values)
    for cell,expected in zip(cells,values):
        assert math.isclose(float(cell.split()[0]),expected,abs_tol=.000051),(name,cell,expected)
    assert page.locator("#symbol math").count()==1
    assert page.locator("#physical-setup desc").text_content()
    assert page.locator("#chart-summary").text_content()
    assert page.locator("#graph path,#graph circle").count()>0
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    clipped=page.locator("#graph text,#physical-setup text").evaluate_all("""nodes=>nodes.filter(n=>{
        const b=n.getBBox(),v=n.ownerSVGElement.viewBox.baseVal;
        return b.x < 0 || b.y < 0 || b.x+b.width > v.width || b.y+b.height > v.height;
    }).map(n=>n.textContent)""")
    assert not clipped,(name,clipped)
    if name=="coast":
        E,turn=values[4],values[6]
        paths=page.locator("#graph path")
        assert paths.count()==(3 if turn else 0)
        if turn:
            for path,(start,end) in zip(paths.all(),[(E,0),(0,E),(E,E)]):
                coords=list(map(float,re.findall(r"-?\d+(?:\.\d+)?",path.get_attribute("d"))))
                ymax=max(1,E)*1.1
                assert all(math.isclose(a,b,abs_tol=1e-8) for a,b in zip(coords,[72,175-150*start/ymax,417,175-150*end/ymax]))
            marker=page.locator("#graph circle")
            assert math.isclose(float(marker.get_attribute("cx")),72+(417-72)*p["height"]/turn,abs_tol=1e-8)

    else:
        if name=="sled":
            a,b=values[:2]
            ymin,ymax=min(-1,a,b)*1.1,max(1,a)*1.1
            curves=[(0,0),(a,a),(b,b)] if p["distance"] else []
        elif name=="incline":
            w=values[2]
            ymax=max(1,w)*1.1
            ymin=-ymax
            curves=[(0,w),(0,-w)] if p["distance"] else []
        elif name=="descent":
            ymin,ymax=0,max(1,values[1])*1.1
            curves=[(0,values[1]),(0,values[3])] if p["distance"] else []
        elif name=="catch":
            ymin,ymax=values[2]*1.12,0
            curves=[(values[2],values[2])]
        else:
            ymin,ymax=0,max(1,values[0])*1.1
            curves=[(0,values[0]),(0,values[1])]
        paths=page.locator("#graph path")
        assert paths.count()==len(curves)
        for path,(initial,final) in zip(paths.all(),curves):
            got=list(map(float,re.findall(r"-?\d+(?:\.\d+)?",path.get_attribute("d"))))
            want=[72,175-150*(initial-ymin)/(ymax-ymin),417,175-150*(final-ymin)/(ymax-ymin)]
            assert len(got)==4 and all(math.isclose(a,b,abs_tol=1e-8) for a,b in zip(got,want))


def press(page,selector):
    node=page.locator(selector)
    node.focus()
    node.press("Enter")


def run():
    with subprocess.Popen(["node",str(HERE.parent/"preview.cjs"),"0","--methods"],stdout=subprocess.PIPE,text=True) as server:
        try:
            url=server.stdout.readline().strip()
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
                for width,height in [(320,700),(390,844),(1440,900),(1280,720)]:
                    page=browser.new_page(viewport={"width":width,"height":height})
                    errors=[]
                    page.on("pageerror",lambda exc: errors.append(str(exc)))
                    page.goto(url)
                    press(page,"[data-lab-unit='5']")
                    page.wait_for_selector("#physical-setup:not([hidden])")
                    assert page.locator("#activities button").count()==10
                    for name,variants in CASES.items():
                        record=json.loads((HERE/(name+".json")).read_text())
                        page.locator("#catalogue-panel").evaluate("el=>el.open=true")
                        press(page,"[data-activity='"+record["id"]+"']")
                        baseline={i["id"]:i["original"] for i in record["inputs"]}
                        assert record["question"]==page.locator("#original-question").inner_text()
                        check(page,name,baseline)
                        press(page,"#modes [data-mode=explore]")
                        for case in variants:
                            press(page,"#reset")
                            for key,v in case.items():
                                page.locator("#"+key).fill(str(v))
                            check(page,name,{**baseline,**case})
                        for i in record["inputs"]:
                            press(page,"#reset")
                            page.locator("#"+i["id"]).fill(str(i["max"]+1))
                            assert page.locator("#result").inner_text()=="Unavailable"
                            assert not page.locator("#physical-setup").is_visible()
                            assert not page.locator("#graph").is_visible()
                        if name in {"coast","descent"}:
                            press(page,"#reset")
                            for value in ([5] if name=="coast" else [29.4,35]):
                                page.locator("#height" if name=="coast" else "#load").fill(str(value))
                                assert page.locator("#result").inner_text()=="Unavailable"
                        press(page,"#reset")
                        press(page,"#modes [data-mode=learn]")
                        check(page,name,baseline)
                        page.emulate_media(media="print")
                        assert page.locator("#physical-setup").is_visible()
                        page.emulate_media(media="screen")
                    assert not errors,errors
                    page.close()
                    print(f"{width}px PASS: six methods, independent results, limits, invalidation, graph, keyboard and print",flush=True)
                browser.close()
        finally:
            server.terminate()


if __name__=="__main__":
    run()
