#!/usr/bin/env python3
"""Exercise the staged tree at the Pages project path without external traffic."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class PreviewHandler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
        return None

    def log_message(self, format, *args):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            # The browser can abandon an asset when following a redirect.
            pass


def check(browser, base, width, additionally_absent):
    with browser.new_context(viewport={"width": width, "height": 900}, service_workers="block") as ctx:
        # Reject external requests and all methods that could write data.
        def loopback_only(route):
            if route.request.method in {"GET", "HEAD"} and route.request.url.startswith(base):
                route.continue_()
            else:
                route.abort()

        ctx.route("**/*", loopback_only)
        page = ctx.new_page()
        page.set_default_timeout(7500)
        missing = []
        page.on("response", lambda response: missing.append(response.url)
                if response.url.startswith(base) and response.status >= 400 else None)

        page.goto(base)
        expect(page).to_have_url(base + "portal/")
        expect(page.locator("#login-email")).to_be_visible()
        expect(page.locator(".official-banner")).to_have_js_property("complete", True)
        assert page.locator(".official-banner").evaluate("(image) => image.naturalWidth") > 0
        guide = page.locator('.welcome-panel a[href="../student-guide.html"]').evaluate("(link) => link.href")
        assert guide == base + "student-guide.html"
        assert page.goto(guide).ok
        expect(page).to_have_url(base + "student-guide.html")
        assert page.goto(base + "portal/index.html").ok
        assert page.goto(base + "vector-explorer.html").ok
        page.goto(base + "portal/unit-01.html")
        drawer = page.locator(".psn-nav-menu-button").first
        drawer.click()
        expect(drawer).to_have_attribute("aria-expanded", "true")
        page.keyboard.press("Escape")
        expect(drawer).to_have_attribute("aria-expanded", "false")
        page.locator("#unit1-assignments a").click()
        page.locator('a[href="#assignment-1-3"]').click()
        expect(page).to_have_url(re.compile(r"/portal/unit-01-assignments-v210\.html#assignment-1-3$"))
        expect(page.locator("#assignment-1-3")).to_be_visible()

        page.goto(base + "portal/textbook-exercise-status-v216.html?unit=1#unit-1")
        page.locator("#unit-filter").select_option("3")
        expect(page).to_have_url(base + "portal/textbook-exercise-status-v216.html?unit=3#unit-3")

        page.goto(base + "portal/unit-03.html")
        page.get_by_role("link", name="Launch Interactive Motion Lab").click()
        expect(page).to_have_url(base + "portal/unit-03-motion-lab.html")
        expect(page.locator("#motionV")).to_contain_text("20")
        page.locator("#uRange").press("ArrowRight")
        expect(page.locator("#motionV")).to_contain_text("21")
        assert page.locator("#velocityGraph").locator("*").count() > 0

        page.goto(base + "portal/simulations.html?unit=1")
        expect(page.locator("#unit1-next-steps")).to_be_visible()
        page.locator("#unit").select_option("")
        expect(page.locator("#cards a").first).to_be_visible()

        page.goto(base + "work-energy.html")
        expect(page.locator("#f0Val")).to_have_text("20 N")
        page.locator("#f0").press("ArrowRight")
        expect(page.locator("#f0Val")).to_have_text("21 N")
        expect(page.locator("#wg-net")).to_contain_text("123")

        page.goto(base + "portal/unit-01.html")
        page.get_by_role("link", name=re.compile("Open enrolled workshop")).click()
        expect(page).to_have_url(base + "portal/course-lesson.html?id=g11-u01-uncertainty-workshop-01")
        expect(page.locator("#login")).to_have_attribute("href", "./#learning-hub")
        assert page.goto(base + "portal/secure-lesson.html").ok
        expect(page.locator("#login-link")).to_have_attribute("href", "./#learning-hub")
        assert page.goto(base + "build-your-physics-test.html?units=7%2C8").ok
        expect(page.locator("#units input").first).to_be_attached()
        expect(page.locator("#unit10-live-status")).to_contain_text("78")
        expect(page.locator("#availabilityCount")).to_contain_text("567 eligible MCQ")
        expect(page.locator("#pilotAvailability")).to_contain_text("Unit 7, Unit 8")
        expect(page.locator('#units input[value="7"]')).to_be_checked()
        expect(page.locator('#units input[value="8"]')).to_be_checked()
        assert page.goto(base + "practice-engine/").ok
        expect(page.locator("body")).to_contain_text("Physics with Sir Najam")

        page.goto(base + "portal/unit-01-assignments-v210.html")
        watermark = page.locator(".psn-print-watermark")
        expect(watermark).to_have_count(1)
        expect(watermark).to_be_hidden()
        page.emulate_media(media="print")
        expect(watermark).to_be_visible()
        with TemporaryDirectory() as temporary:
            pdf = Path(temporary) / "print.pdf"
            page.pdf(path=pdf, format="A4", print_background=False, prefer_css_page_size=True)
            info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
            count = int(re.search(r"^Pages:\s+(\d+)", info, re.MULTILINE).group(1))
            extracted = subprocess.check_output(["pdftotext", "-raw", str(pdf), "-"], text=True)
            pages = [sheet.upper() for sheet in extracted.split("\f") if sheet.strip()]
            assert count > 0 and len(pages) == count
            for sheet in pages:
                assert len(re.findall(r"PHYSICS\s+WITH", sheet)) >= 4
                assert sheet.count("SIR") >= 4 and sheet.count("NAJAM") >= 4
        assert not missing, missing

        for path in (".nojekyll", "shared/navigation.js", "shared/print-watermark-v70.css",
                     "portal/firebase-config.js", "question-bank/manifest.json"):
            assert ctx.request.get(base + path, max_redirects=0).ok, path
        for path in ("local-dev/math-foundation/", "local-dev/math-foundation/index.html",
                     "local-dev/math-foundation/catalog.js", *additionally_absent):
            assert ctx.request.get(base + path, max_redirects=0).status == 404, path
        print(f"{width}px | project paths, navigation, simulations, portal shells, assets and {len(pages)} PDF pages passed")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path)
    parser.add_argument("--chromium", help="path to system Chromium, if needed")
    parser.add_argument("--expect-absent", action="append", default=[], metavar="PATH",
                        help="verify another repository-relative URL returns 404")
    args = parser.parse_args()
    with TemporaryDirectory() as temporary:
        prefix = "physics-vector-explorer"
        (Path(temporary) / prefix).symlink_to(args.site.resolve(strict=True), target_is_directory=True)
        handler = partial(PreviewHandler, directory=temporary)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                base = f"http://127.0.0.1:{server.server_port}/{prefix}/"
                with sync_playwright() as playwright:
                    browser = playwright.chromium.launch(executable_path=args.chromium)
                    try:
                        for width in (1280, 390):
                            check(browser, base, width, args.expect_absent)
                    finally:
                        browser.close()
            finally:
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    main()
