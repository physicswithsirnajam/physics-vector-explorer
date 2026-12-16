"""Exercise the original candidate through the Laboratory's local review interface."""
import functools
import json
import math
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BASE = "/local-dev/math-foundation/"
RECORD = json.loads((HERE / "guide-cycle.json").read_text())


class ReviewServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run():
    framework = json.loads((ROOT / "portal/unit-05-slo-audit.json").read_text())
    assert RECORD["source"]["slo"] == ["P-11-B-31"]
    outcome = next(row for row in framework["summativeTheorySLOs"] if row["code"] == "P-11-B-31")
    assert outcome["sourceOutcome"] == "Differentiate between conservative and non-conservative forces."
    assert RECORD["source"]["frameworkCognitiveLevels"][outcome["code"]] == outcome["cognitiveLevel"]
    assert RECORD["source"]["assessment"] == outcome["formOfAssessment"]
    handler = functools.partial(ReviewServer, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
        url = f"http://127.0.0.1:{server.server_port}{BASE}interface/"
        # Review fixture admission only. The candidate stays outside the release catalogue.
        fixture = {**RECORD, "source": {**RECORD["source"], "type": "development_fixture"}}
        for width, height in [(390, 844), (1440, 900), (1280, 720)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))

            def preview(route):
                response = route.fetch()
                html = response.text().replace('src="../math.js"', 'src="../motion-formulas.js" defer></script><script src="../math.js"')
                engines = ["../../../portal/unit-03-motion-engine.js", "../../../portal/unit-03-collision-engine.js", "../motion-review.js"]
                html = html.replace('<script src="catalogue.js"', "".join(f'<script src="{name}" defer></script>' for name in engines) + '<script src="catalogue.js"')
                route.fulfill(response=response, body=html)

            page.route(url, preview)
            page.add_init_script("globalThis.PSNPrivateActivities = " + json.dumps([fixture]))
            page.goto(url + "#" + RECORD["id"])
            page.wait_for_selector("#physical-setup[data-setup-model='work-guide-cycle']")
            assert RECORD["title"] == page.locator("#activity-title").inner_text()
            assert "Pad round trip -16 J" in page.locator("#result").inner_text()
            page.get_by_role("button", name="Explore", exact=True).click()
            for mass, travel, pad in [(0.5, 0, 12), (10, 6, 0), (3, 4, 5), (10, 6, 12)]:
                for field, value in [("mass", mass), ("height", travel), ("friction", pad)]:
                    page.locator("#" + field).fill(str(value))
                # Integrate the signed vertical force over the displacement on each leg.
                expected = [-pad*travel - pad*travel, 0, -9.8*mass*travel, 9.8*mass*travel, -pad*travel, -pad*travel]
                rows = page.locator("#data tbody tr")
                assert rows.count() == len(expected)
                for row, want in zip(rows.all(), expected):
                    assert math.isclose(float(row.locator("td").all_text_contents()[-2].split()[0]), want, abs_tol=1e-8)
                assert f"Travel per leg {travel} m" in page.locator("#physical-setup").text_content()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.locator("#height").fill("-1")
            assert page.locator("#result").inner_text() == "Unavailable"
            assert not page.locator("#physical-setup").is_visible()
            page.locator("#reset").click()
            assert page.locator("#height").input_value() == "2"
            page.get_by_role("button", name="Learn", exact=True).click()
            assert "Pad round trip -16 J" in page.locator("#result").inner_text()
            bounds_ok = page.locator("#physical-setup").evaluate("""svg => {
                const box = svg.viewBox.baseVal;
                return [...svg.querySelectorAll('text')].every(label => {
                    const rect = label.getBBox();
                    return rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= box.width
                        && rect.y + rect.height <= box.height;
                });
            }""")
            assert bounds_ok
            page.locator("#text-mode").check()
            assert "minus two" in page.locator("#symbol").inner_text()
            page.emulate_media(media="print")
            assert page.locator("#physical-setup").is_visible()
            assert not errors, errors
            page.close()
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    run()
    print("Guide cycle: three viewports, signed work, zero cases, invalid state, reset and print passed.")
