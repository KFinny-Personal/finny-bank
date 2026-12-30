"""Check the incoming local account animation with and without motion."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for engine in (pw.webkit, pw.chromium):
        browser = engine.launch()
        p = browser.new_page(viewport={"width":430,"height":932}, device_scale_factor=3,
                             has_touch=True, is_mobile=True)
        p.goto("http://127.0.0.1:48345/")
        p.evaluate("""() => {
            document.documentElement.style.cssText='--top:59px;--safe:34px';
            document.querySelector('.splash')?.click();
            go('home')
        }""")
        assert p.title() == "Finny Bank"
        for account in ('acct0','acct2'):
            state = p.evaluate("""key => {
                go(key);
                const el = document.querySelector('.revealRows');
                const anim = el.getAnimations().find(a=>a.animationName==='rowsIn');
                const start = el.getBoundingClientRect().top;
                const edge = document.querySelector('.segments').getBoundingClientRect().bottom;
                return [anim.effect.getTiming().duration, getComputedStyle(el).pointerEvents,
                        Math.round(start-edge),el.getAttribute('aria-hidden')]
            }""", account)
            assert state == [340,'none',0,'true'], state
            p.wait_for_selector('.revealRows',state='detached',timeout=1100)
            assert p.locator('.tag').inner_text().lower() == 'fictional'
            assert 'demo' not in p.locator('body').inner_text().lower()
            p.evaluate("go('back')")
        p.emulate_media(reduced_motion='reduce')
        p.evaluate("go('acct0')")
        assert not p.locator('.revealRows').count()
        print(engine.name, 'matched segment edges, 340 ms, detached, reduced motion skipped')
        browser.close()
