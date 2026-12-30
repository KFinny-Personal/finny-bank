"""Check shared screen geometry in CSS pixels without storing private references."""
import struct
import sys
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

url = sys.argv[1]
assert urlsplit(url).hostname in ("127.0.0.1", "kfinny-personal.github.io")


def exercise(engine):
    browser = engine.launch()
    page = browser.new_page(viewport={"width": 430, "height": 932}, device_scale_factor=3,
                            is_mobile=True, has_touch=True, service_workers="block",
                            reduced_motion="reduce")
    page.set_default_timeout(10000)
    page.clock.set_fixed_time("2026-12-29T19:20:00")
    page.goto(url, timeout=30000)
    page.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("[innerWidth,innerHeight,devicePixelRatio]") == [430, 932, 3]

    def edge(selector, top):
        box = page.locator(selector).first.bounding_box()
        assert box and abs(box["y"] - top) <= 2, (selector, top, box)

    def tap(action):
        control = page.locator('[data-go="' + action + '"]').first
        control.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        control.tap()

    def check_frame():
        assert page.evaluate("document.querySelector('main').scrollWidth <= innerWidth")
        assert struct.unpack(">II", page.screenshot()[16:24]) == (1290, 2796)

    def check_tabs():
        edge("nav.bottom-nav", 849)
        assert page.locator("nav button").count() == 5
        assert page.locator("nav button").evaluate_all("""items => items.every(el => {
            const r = el.getBoundingClientRect();
            return r.width >= 44 && r.height >= 44 &&
              el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
        })""")

    edge(".localPanel", 433)
    edge(".localShortcuts", 766)
    assert not page.locator("main input, main form").count()
    check_frame()
    tap("home")
    edge(".dashboard .group", 281)
    check_tabs()
    check_frame()
    tap("group0")
    page.evaluate("document.querySelector('main').scrollTop=68")
    page.wait_for_function("document.querySelector('main').scrollTop === 68")
    edge(".dashboard .group", 213)
    edge(".accountCluster", 310)
    check_tabs()
    check_frame()
    tap("group0")
    tap("group1")
    tap("acct3")
    edge(".ivSheet", 271)
    edge(".ivPerformance .ivCard", 454)
    check_tabs()
    check_frame()
    browser.close()
    print(engine.name, "welcome, dashboard, expanded cash, brokerage and tabs passed")


with sync_playwright() as pw:
    for browser_engine in (pw.webkit, pw.chromium):
        exercise(browser_engine)
