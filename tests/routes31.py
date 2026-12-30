"""Touch navigation in the public preview only. No captures or account data."""
from concurrent.futures import ThreadPoolExecutor
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

url = sys.argv[1]
base = urlsplit(url)
assert base.scheme in ("http", "https") and not base.username and not base.password
assert not base.fragment and base.query in ("", "portable=1")

def exercise(engine):
    with sync_playwright() as pw:
        b = getattr(pw, engine).launch()
        p = b.new_page(viewport={"width":430, "height":932}, is_mobile=True, has_touch=True,
                       device_scale_factor=3, reduced_motion="reduce")
        p.set_default_timeout(4000)
        errors = []
        p.on("pageerror", lambda _: errors.append("script"))
        p.on("response", lambda r: errors.append(r.status) if r.status >= 400 else None)
        p.on("request", lambda r: errors.append("external") if urlsplit(r.url)[:2] != base[:2] else None)
        p.goto(url)
        ev, loc = p.evaluate, p.locator
        ev("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        assert ev("""()=>{let s=getComputedStyle(document.documentElement);
          return [innerWidth,innerHeight,devicePixelRatio,s.getPropertyValue('--top'),s.getPropertyValue('--safe')]}""")==[430,932,3,"59px","34px"]

        def tap(target):
            el = loc(target) if isinstance(target,str) else target
            el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            el.tap()

        def route(key, dest=None, tab=False):
            tap(('nav' if tab else 'main')+' [data-go="'+key+'"]')
            assert ev("page")== (dest or key), (engine,key,dest)
            assert ev("document.querySelector('main').scrollWidth<=430"),(engine,key)

        tap(".primary")
        route("explore",tab=True)
        tiles=loc("main .exploreTile")
        assert tiles.count()==15
        for i in range(15):
            key=tiles.nth(i).get_attribute("data-go")
            assert key==("info30" if i==11 else "explore"+str(i)),(i,key)
            route(key)
            assert loc("main h1").is_visible()
            route("back","explore")
        print(engine, "Explore passed",flush=True)
        route("menu",tab=True)
        route("info37")
        assert loc("main .supportLink").count()==4
        for i in range(4):
            route("support"+str(i))
            assert ev("i=>document.querySelector('main h1').textContent===supportTopics[i][0] && document.querySelector('main p').textContent===supportTopics[i][1]",i)
            route("back","info37")
        route("back","menu")
        print(engine,"Help passed",flush=True)
        for close in ("button","escape","outside"):
            route("info39","menu")
            assert loc("#legalSheet[open]").is_visible()
            if close=="button":
                topics=loc(".legalList button")
                assert topics.count()==6
                for i in range(6):
                    tap(topics.nth(i))
                    assert loc(".legalDetail").is_visible()
                    assert ev("i=>document.querySelector('.legalDetail h3').textContent===legalTopics[i][0] && document.querySelector('.legalDetail p').textContent===legalTopics[i][1]",i)
                    tap(".legalDetail button")
                    assert topics.nth(i).is_visible()
                tap(".legalGrip button")
            elif close=="escape":
                p.keyboard.press("Escape")
            else:
                p.touchscreen.tap(205,190)
            loc("#legalSheet").wait_for(state="detached")
            assert ev("page==='menu'")
        print(engine,"Legal passed",flush=True)
        p.emulate_media(reduced_motion="no-preference")
        for key in ("info37","menu"):
            ev("""()=>{window.samples=[]; function sample(){
             const nav=document.querySelector('nav').getBoundingClientRect();
             samples.push([nav.x,nav.y,nav.width,nav.height,document.querySelector('main').getBoundingClientRect().x]);
             if(samples.length<100) window.raf=requestAnimationFrame(sample)
            }sample()}""")
            route(key,tab=key=="menu")
            p.wait_for_timeout(520)
            samples=ev("()=>{cancelAnimationFrame(window.raf);return samples}")
            assert len({tuple(s[:4]) for s in samples})==1,(engine,key,"nav moved")
            assert any(abs(s[4])>1 for s in samples) and abs(samples[-1][4])<1,(engine,key,"motion")
        assert not errors,errors
        print(engine,b.version,"stationary nav, Menu return passed",flush=True)
        b.close()

with ThreadPoolExecutor(2) as pool:
    list(pool.map(exercise, ("webkit","chromium")))
