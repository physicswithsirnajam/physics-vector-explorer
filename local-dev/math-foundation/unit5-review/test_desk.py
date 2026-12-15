"""Navigate the review desk with the keyboard, then check calculated and plotted states."""
import json
import math
import re
import subprocess
import sys
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
NAMES = ["guide-cycle", "tow-survey", "kinetic-derivation", "lamp-budget"]


def expected(name, p):
    if name == "guide-cycle":
        weight, distance, pad = p["mass"] * 9.8, p["height"], p["friction"]
        return [-2*distance*pad, 0, -weight*distance, weight*distance, -pad*distance, -pad*distance]
    if name == "tow-survey":
        # Midpoint quadrature is exact for the measured linear resistance profile.
        drag = lambda x: p["startDrag"]+(p["endDrag"]-p["startDrag"])*x/p["distance"]
        water = -sum(drag((i+0.5)*p["distance"]/16)*p["distance"]/16 for i in range(16))
        gain = p["mass"]*p["speed"]**2/2
        return [water, gain, gain-water, (gain-water)/p["distance"]]
    if name == "kinetic-derivation":
        # Recover duration, then integrate force times velocity over that interval.
        u, a, d, m = (p[k] for k in ("initial", "acceleration", "distance", "mass"))
        t = (math.sqrt(u*u+2*a*d)-u)/a
        v = u+a*t
        work = m*a*(u+v)*t/2
        return [work, m*u*u/2, m*u*u/2+work, work, v, m*a]
    lost = (p["inputPower"]-p["lightPower"])*p["time"]
    useful = p["lightPower"]*p["time"]
    return [useful+lost, useful, lost, 100*useful/(useful+lost)]


def check_state(page, name, p):
    numbers = expected(name, p)
    rows = page.locator("#rows tr")
    assert rows.count() == len(numbers)
    for row, number in zip(rows.all(), numbers):
        value = row.locator("td").nth(1).text_content()
        assert math.isclose(float(value.split()[0]), number, abs_tol=0.000051), (name, p, value, number)
    assert page.locator("#physical-setup desc").text_content()
    assert page.locator("#chart-summary").text_content()
    clipped = page.locator("#physical-setup text,#graph text").evaluate_all("""nodes => nodes.flatMap(n => {
        const b = n.getBBox(), v = n.ownerSVGElement.viewBox.baseVal;
        return b.x >= 0 && b.y >= 0 && b.x+b.width <= v.width && b.y+b.height <= v.height
            ? [] : [[n.textContent,b.x,b.y,b.width,b.height]];
    })""")
    assert not clipped, (name,clipped)
    if name == "guide-cycle":
        h = p["height"]
        paths = page.locator("#graph path")
        if h == 0:
            assert paths.count() == 0 and page.locator("#graph circle").count() == 1
            assert "origin" in page.locator("#chart-summary").text_content()
            return
        low = min(-1, numbers[0], numbers[2])*1.1
        for idx, values in enumerate([[0, numbers[2], numbers[1]], [0, numbers[4], numbers[0]]]):
            coords = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", paths.nth(idx).get_attribute("d"))]
            for i, work in enumerate(values):
                assert math.isclose(coords[i*2], 67+i*(417-67)/2, abs_tol=1e-8)
                assert math.isclose(coords[i*2+1], 175-(work-low)*150/(-low), abs_tol=1e-8)
        assert "At turnaround" in page.locator("#chart-summary").text_content()
    else:
        if name == "tow-survey":
            series = [(p["startDrag"], p["endDrag"])]
            ymax = 1.12*max(1, *series[0])
        elif name == "lamp-budget":
            series = [(0, numbers[0]), (0, numbers[1])]
            ymax = 1.12*numbers[0]
        else:
            series = [(numbers[1],numbers[2]), (0,numbers[0])] if p["distance"] else []
            ymax = 1.12*max(1,numbers[2])
            assert page.locator("#graph circle,#graph rect.reference-marker").count() == 2
        paths = page.locator("#graph path")
        assert paths.count() == len(series)
        for path, (y0, y1) in zip(paths.all(), series):
            coords = list(map(float,re.findall(r"-?\d+(?:\.\d+)?",path.get_attribute("d"))))
            want = [72,175-150*y0/ymax,417,175-150*y1/ymax]
            assert len(coords) == 4
            assert all(math.isclose(x,y,abs_tol=1e-8) for x,y in zip(coords,want))


def press(page, selector):
    button = page.locator(selector)
    button.focus()
    button.press("Enter")


def run(approved=None):
    command = ["node", str(HERE/"preview.cjs"), "0"] + ([approved] if approved else [])
    with subprocess.Popen(command, stdout=subprocess.PIPE, text=True) as server:
        try:
            url = server.stdout.readline().strip()
            assert url.startswith("http://127.0.0.1:") and url.endswith("/portal/unit-05.html")
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
                for width, height in [(320,700), (390,844), (1440,900), (1280,720)]:
                    page = browser.new_page(viewport={"width":width, "height":height})
                    errors = []
                    page.on("pageerror", lambda exc: errors.append(str(exc)))
                    page.goto(url)
                    links = page.locator('section[aria-label="Numerical Laboratory review"] li a')
                    assert links.count() == 2
                    for n, link in enumerate(links.all(), 1):
                        assert link.get_attribute("href").endswith(f"?unit=5#lab-phys11-u05-original-alt0{n}")
                    press(page, "[data-lab-unit='5']")
                    page.wait_for_selector("#physical-setup:not([hidden])")
                    assert page.locator("#activities button").count() == (6 if approved else 4)
                    if approved:
                        for n in (1,2):
                            page.goto(url)
                            links.nth(n-1).click()
                            assert page.locator("#physical-setup").is_visible()
                            assert page.locator("#activity-title").inner_text()
                    for name in NAMES:
                        record = json.loads((HERE/(name+".json")).read_text())
                        page.locator("#catalogue-panel").evaluate("d => d.open = true")
                        press(page, "[data-activity='"+record["id"]+"']")
                        assert page.locator("#activity-title").inner_text() == record["title"]
                        assert page.locator("#modes [data-mode=learn]").get_attribute("aria-pressed") == "true"
                        baseline = {i["id"]:i["original"] for i in record["inputs"]}
                        check_state(page, name, baseline)
                        press(page, "#modes [data-mode=explore]")
                        for bound in ["min","max"]:
                            values = {i["id"]:i[bound] for i in record["inputs"]}
                            for field,val in values.items():
                                page.locator("#"+field).fill(str(val))
                            check_state(page, name, values)
                        if name == "guide-cycle":
                            page.locator("#friction").fill("0")
                            check_state(page, name, {**values,"friction":0})
                        if name == "lamp-budget":
                            page.locator("#inputPower").fill("1")
                            assert page.locator("#result").inner_text() == "Unavailable"
                        for field in record["inputs"]:
                            press(page, "#reset")
                            page.locator("#"+field["id"]).fill(str(field["max"]+1))
                            assert page.locator("#result").inner_text() == "Unavailable"
                            assert not page.locator("#physical-setup").is_visible()
                            assert not page.locator("#graph").is_visible()
                        press(page, "#reset")
                        check_state(page,name,baseline)
                        press(page,"#modes [data-mode=learn]")
                        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name, width, page.evaluate("[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>[e.tagName,e.id,e.className?.baseVal || String(e.className),Math.round(e.getBoundingClientRect().right)])"))
                        page.emulate_media(media="print")
                        assert page.locator("#physical-setup").is_visible()
                        page.emulate_media(media="screen")
                    assert not errors, errors
                    page.close()
                browser.close()
        finally:
            server.terminate()


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv)>1 else None)
    print("PASS Unit 5 desk, keyboard, four review candidates, independent numerical and graph checks at four viewports.")
