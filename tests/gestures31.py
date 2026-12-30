"""Isolated local touch test. Checking script replaced before network access.
Chromium uses CDP touch. WebKit replays DOM touch events for swipes only.
"""
from concurrent.futures import ThreadPoolExecutor
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, Error as BrowserError

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:48431/'
BASE = urlsplit(URL)
assert BASE.scheme == "http" and BASE.hostname in ("127.0.0.1","localhost") and BASE.path == "/"
assert not (BASE.username or BASE.password or BASE.query or BASE.fragment)
FIXTURE = """const checkingSnapshot = {
  names: ['Demo1','Demo2','Demo3','Demo4','Demo5'], values: [111,222,333,444,555],
  rows: [[1,2,'01/02/2026','PURCHASE · SYNTHETIC',-333],[2,2,'01/01/2026','TRANSFER',111]]
};"""
ASSETS = set("""/ /index.html /manifest.webmanifest /finny-preview-180.png /finny-preview-192.png /finny-preview-512.png
/finny-preview-wordmark.svg /positions.js /positions.css /positions-data.js /overview.js /overview.css /breakdown.css /breakdown.js /fonts/wellsfargosans-lt.woff2 /subaccounts.css /landscape.svg /fonts/wellsfargosans-rg.woff2 /fonts/wellsfargosans-sbd.woff2 /fonts/wellsfargosans-bd.woff2
/app.css /app.js /icons.js /portfolio.css /menu.css /menu.js /deposit.js /deposit.css
/appearance.js /launch.css /explore.js /explore.css /market.js /market.css /motion.js
/support.css /support.js /broker.js /broker.css /security.js /security.css /worth.js
/worth.css /services.js /services.css /scenario.css /scenario.js /scenario-editor.js""".split())


def exercise(name, extended=False):
    errors, replaced = [], []
    fixture = FIXTURE
    if extended:
        # Separate stress case. Preserve the base fixture, extending only its
        # synthetic debit rows to give the ledger a nonzero scroll range.
        fixture += """
        for(let i=0; i<5; i++){
          const row = checkingSnapshot.rows[0].slice();
          row[1] = i+3;
          checkingSnapshot.rows.push(row);
        }"""

    def intercept(route):
        u = urlsplit(route.request.url)
        if u[:2] == BASE[:2] and route.request.method == "GET":
            if u.path == "/positions-data.js":
                return route.fulfill(status=200, content_type="application/javascript", body="const portfolioSeed=[];")
            if u.path == "/checking.js":
                replaced.append(True)
                return route.fulfill(status=200, content_type="application/javascript; charset=utf-8", body=fixture)
            if u.path in ASSETS:
                response = route.fetch(max_redirects=0)
                if response.status == 200:
                    return route.fulfill(response=response)
        errors.append("unexpected request")
        route.abort()

    with sync_playwright() as pw:
        browser = getattr(pw, name).launch()
        context = browser.new_context(viewport=dict(width=430,height=932), is_mobile=True,
            has_touch=True,device_scale_factor=3,service_workers="block",reduced_motion="reduce")
        context.route("**/*", intercept)
        p = context.new_page()
        p.set_default_timeout(3500)
        p.on("pageerror", lambda _: errors.append("script error"))
        p.goto(URL)
        assert replaced and not errors, errors
        e, l = p.evaluate, p.locator
        e("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        assert e("""()=>{let s=getComputedStyle(document.documentElement);return [innerWidth,innerHeight,
          devicePixelRatio,s.getPropertyValue('--top'),s.getPropertyValue('--safe')]}""")==[430,932,3,"59px","34px"]
        assert e("checkingSnapshot.names.join()==='Demo1,Demo2,Demo3,Demo4,Demo5'")
        assert e("checkingSnapshot.rows.length")== (7 if extended else 2)
        main = l("#app > main")

        def tap(selector):
            el = l(selector)
            el.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            el.tap()
            l(".marketOutgoing").wait_for(state="detached")

        def go(key, dest=None, nav=False):
            tap(('nav' if nav else '#app > main')+' [data-go="'+key+'"]')
            assert e("page")== (dest or key), (name,key,"route")
            assert main.evaluate("m=>m.scrollWidth<=430"),(name,key,"overflow")

        def idle():
            p.wait_for_timeout(90)
            p.wait_for_function("""() => !document.querySelector('#app > [inert]') &&
              !document.querySelector('#app > main').getAnimations().some(a=>a.playState==='running')""")

        tap(".primary")
        p.emulate_media(reduced_motion="no-preference")
        if not extended:
            go("menu",nav=True)
            go("info34")
            idle()
            assert l(".brokerBar [data-go=home]").is_visible()
            assert l(".brokerNav button:disabled").count()==2
            tap(".brokerBalance summary")
            assert e("document.querySelector('.brokerBalance').open")
            go("home")
            idle()
            assert e("page==='home' && tab==='home' && !stack.length")
            print(name, "brokerage to Accounts passed",flush=True)
            go("menu",nav=True)
            idle()
            go("info36")
            idle()
            for i in range(3):
                tap(f'[data-market="index"][data-id="{i}"]')
                assert l(f'[data-market="index"][data-id="{i}"][aria-pressed=true]').count()
                assert l(".marketChart").is_visible()
                tap(".marketToggle")
                assert l(".marketTable").is_visible() and l(".marketTable tr").count() == 4
                tap(".marketToggle")
                assert l(".marketChart").is_visible() and not l(".marketTable").count()
            for i in (1,2,3,0):
                tap(f'[data-market="tab"][data-id="{i}"]')
                assert l(f'[data-market="tab"][data-id="{i}"][aria-pressed=true]').count()
                assert l(".marketPanel h2").first.is_visible()
            tap(".marketClose [data-go=back]")
            idle()
            assert e("page==='menu'")
            print(name,"market tabs, charts, tables and X passed",flush=True)
            go("home",nav=True)
            idle()
        go("group0","home")
        p.wait_for_timeout(590)
        tap("#app > main .balanceRow[data-go=acct1]")
        assert e("page==='acct1'")
        home_scroll = e("stack.at(-1).scroll")
        assert home_scroll > 0, (name, "expected dashboard to be scrolled")
        idle()
        # Keep the screen's natural scroll range and tap the visible row in place.
        row = main.locator('[data-go=tx0]')
        row.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        before = main.evaluate("m=>m.scrollTop")
        if not before:
            before = main.evaluate("m=>{m.scrollTop=64; return m.scrollTop}")
        if extended:
            assert before>0, (name,"missing long-list scroll")
        print(name,"dashboard and account scroll offsets",home_scroll,before,flush=True)
        row.tap()
        assert e("page==='tx0'")
        idle()
        assert e("stack.at(-1).scroll") == before
        cdp = context.new_cdp_session(p) if name=="chromium" else None

        def touch(kind, dx):
            if cdp:
                points=[] if kind in ("End","Cancel") else [dict(x=21+dx,y=467,id=1)]
                cdp.send("Input.dispatchTouchEvent",dict(type="touch"+kind,touchPoints=points))
            else:
                main.evaluate("""(m,[type,dx])=>{
                  const t={clientX:21+dx,clientY:467,identifier:1,target:m};
                  const event=new Event(type,{bubbles:true,cancelable:true});
                  event.touches=type==='touchend'||type==='touchcancel'?[]:[t];
                  event.changedTouches=[t]; m.dispatchEvent(event)
                }""",["touch"+kind.lower(),dx])

        def swipe(distance, cancel=False, reduced=False):
            touch("Start",0)
            for i in range(1,6):
                touch("Move",round(distance*i/5))
            p.wait_for_timeout(60)
            x = main.bounding_box()["x"]
            under = l(".swipeUnder")
            if reduced:
                assert not under.count() and abs(x)<1
            else:
                assert abs(x-distance)<2, (name,"finger tracking",x,distance)
                assert under.count()==1 and under.evaluate("el=>el.inert && el.getAttribute('aria-hidden')==='true'")
                assert under.locator("main.checking [data-go=tx0]").count()==1
                assert under.locator("main").evaluate("m=>m.scrollTop")==before
                assert abs(under.bounding_box()["x"]-(distance-430)/4)<1
            touch("Cancel" if cancel else "End",distance)
            if reduced:
                assert not main.evaluate("m=>m.getAnimations().length")
            p.wait_for_timeout(330)
            assert not under.count() and abs(main.bounding_box()["x"])<1
            if cancel or distance<60:
                assert e("page==='tx0'")
            else:
                assert e("page==='acct1'") and main.evaluate("m=>m.scrollTop")==before
                assert row.is_visible()
        swipe(48)
        swipe(168,cancel=True)
        swipe(168)
        p.emulate_media(reduced_motion="reduce")
        row.tap()
        assert e("page==='tx0'")
        swipe(168,reduced=True)
        go("back","home")
        assert main.evaluate("m=>m.scrollTop")==home_scroll
        assert not errors, errors
        print(name,browser.version,"charge partial, cancel, complete, scroll restore, reduced motion passed",flush=True)
        context.close()
        browser.close()

def run(name):
    try:
        exercise(name)
        exercise(name, extended=True)
    except BrowserError as exc:
        # Playwright exceptions can include DOM contents. Suppress the call log.
        raise RuntimeError(name+" browser action failed ("+type(exc).__name__+")") from None


if __name__=="__main__":
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(run, ("webkit","chromium")))
