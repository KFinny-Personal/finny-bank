"""QA_ROOT=/absolute/app/path python3 tests/qa.py [chromium|webkit].
Requires Python Playwright and its browser binaries. Uses only loopback servers.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from datetime import datetime
from hashlib import sha256
import sys, json, os, subprocess

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent if (HERE.parent / 'index.html').exists() else HERE.parent / 'outputs/Finny-Bank'
ROOT = Path(os.getenv('QA_ROOT',DEFAULT)).resolve()
FIXED = '2026-12-29T09:41:00-08:00'

def identity():
    def git(*args):
        return subprocess.run(['git','-C',str(ROOT),*args],capture_output=True,text=True)
    rev = git('rev-parse','--verify','HEAD')
    digest = sha256()
    for f in sorted(ROOT.iterdir()):
        if f.is_file() and not f.name.startswith("local-") and f.suffix in ('.html','.css','.js','.png','.webmanifest','.svg','.woff2'):
            digest.update(f.name.encode()+b'\0'+sha256(f.read_bytes()).digest())
    return dict(commit=rev.stdout.strip() or None, dirty=bool(git('status','--porcelain').stdout) if not rev.returncode else None,
                assets_sha256=digest.hexdigest(), harness_sha256=sha256(Path(__file__).read_bytes()).hexdigest())

class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def run(browser, width, height):
    engine = browser.browser_type.name
    scale = 3 if width == 430 else 2
    result = dict(target=f'{engine}-{width}x{height}',dpr=scale,fixed=FIXED,
                  version=browser.version, screens=[], errors=[])
    errors = result['errors']
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(QuietServer,directory=ROOT))
    Thread(target=server.serve_forever,daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    ctx = browser.new_context(viewport=dict(width=width,height=height), has_touch=True, locale='en-US',
                              timezone_id='America/Los_Angeles',is_mobile=True, device_scale_factor=scale)
    def network(request):
        url = request.url
        if url.startswith(('http:', 'https:')) and not url.startswith(base):
            errors.append('External request '+str(urlsplit(url).hostname))
    ctx.on('request',network)
    p = ctx.new_page()
    p.clock.set_fixed_time(datetime.fromisoformat(FIXED))
    p.set_default_timeout(4500)
    p.on('pageerror', lambda e: errors.append(str(e)[:160]))
    p.on('console', lambda m: errors.append('Console '+m.text[:180]) if m.type=='error' else None)
    p.on('response', lambda r: errors.append(f'HTTP {r.status} {urlsplit(r.url).path}') if r.status >= 400 else None)
    main = p.locator('main')
    row = main.locator('.transaction').first
    back = p.locator('[aria-label="Back"]').first
    search = p.get_by_role('searchbox')
    def tab(name):
        p.locator('nav').get_by_text(name,exact=True).tap()
    def text(s):
        return p.get_by_text(s,exact=True).filter(visible=True).first
    def verify(condition,reason):
        if not condition:
            errors.append(reason)
    def check(screen,key):
        key.wait_for(state='visible')
        p.wait_for_timeout(340)
        dims = main.evaluate('m=>[innerWidth,document.documentElement.scrollWidth,document.body.scrollWidth,m.scrollWidth]')
        verify(max(dims)<=width+1 and dims[0]==width,f'{screen} overflow {dims}')
        verify(not p.locator('input[type=password],input[autocomplete=current-password]').count(),f'{screen} credential field')
        if width==430:
            metrics=p.evaluate('''()=>{const s=getComputedStyle(document.documentElement);return [innerWidth,innerHeight,devicePixelRatio,s.getPropertyValue('--top').trim(),s.getPropertyValue('--safe').trim()]}''')
            verify(metrics==[430,932,3,'59px','34px'],'Wrong viewport '+str(metrics))
            result['profile']=metrics
            if engine=='chromium':
                from struct import unpack
                size=unpack('>II',p.screenshot(caret='initial')[16:24])
                verify(size==(1290,2796),'Unexpected PNG dimensions')
                result['pixels']=size
        result['screens'].append(screen)
    def offset():
        return main.evaluate('m=>[m.scrollTop,m.scrollHeight-m.clientHeight]')
    def no_motion():
        verify(main.evaluate("m=>getComputedStyle(m).animationName==='none'"),'Page animation enabled under reduced motion')
    try:
        p.goto(base,timeout=9500)
        if width==430:
            p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        check('welcome',text('Continue'))
        verify('Finny Bank' in p.title() and 'Finny Bank' in main.inner_text(), 'Brand missing')
        verify(p.evaluate('devicePixelRatio')==scale, 'DPR changed')
        verify(p.evaluate('new Date().toISOString()')=='2026-12-29T17:41:00.000Z','Clock not fixed')
        text('Continue').tap()
        check('home',text('Cash accounts'))
        text('Cash accounts').tap()
        check('expanded',text('Everyday Checking'))
        text('Everyday Checking').tap()
        check('list',row)
        row.tap()
        check('detail',text('Transaction details'))
        if engine=='chromium':
            dev = ctx.new_cdp_session(p)
            def swipe(distance, cancel=False, reduced=False):
                def touch(event,dx=0):
                    points=[] if event in ('touchCancel','touchEnd') else [dict(x=22+dx,y=height//2,id=1)]
                    dev.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
                touch('touchStart')
                for i in range(1,6):
                    touch('touchMove',round(i*distance/5))
                p.wait_for_timeout(50)
                x = main.evaluate('m=>m.getBoundingClientRect().left')
                verify(abs(x)<1 if reduced else x>10,f'Unexpected live drag at {x}px reduced={reduced}')
                touch('touchCancel' if cancel else 'touchEnd')
                p.wait_for_timeout(320)
                verify(abs(main.evaluate('m=>m.getBoundingClientRect().left'))<1,'Stale swipe offset')
            swipe(45)
            check('short-drag',text('Transaction details'))
            swipe(168, cancel=True)
            check('touch-cancel',text('Transaction details'))
            swipe(168)
            check('swipe-back',row)
            row.tap()
            check('reopen',text('Transaction details'))
        back.tap()
        check('return-list',row)
        back.tap()
        check('return-home',text('Cash accounts'))
        main.locator('button.search').tap()
        check('search',search)
        search.fill('zz-no-match')
        check('empty-results',p.get_by_text('No matches',exact=False))
        search.fill('coffee')
        check('results',row)
        row.tap()
        check('search-detail',text('Transaction details'))
        back.tap()
        check('search-back',row)
        verify(search.input_value()=='coffee' and 'Juniper Coffee' in row.inner_text(),'Query or result lost')
        back.tap()
        check('search-home',text('Cash accounts'))
        tab('Activity')
        check('activity',row)
        # Scroll the real viewport without assigning app state via JavaScript.
        main.evaluate('m=>m.scrollTo(0,Math.floor((m.scrollHeight-m.clientHeight)/2))')
        p.wait_for_timeout(300)
        pos,maximum=offset()
        result['scroll']=[pos,maximum]
        verify(0<pos<maximum,'Activity not mid-scroll')
        tab('Explore')
        check('explore',text('Explore Finny Bank'))
        tab('Activity')
        check('restore-scroll',row)
        verify(abs(offset()[0]-pos)<3,'Scroll lost on tab return')
        # Tap a row safely inside the viewport, away from sticky controls.
        visible = main.locator('.transaction').evaluate_all('(rows)=>rows.findIndex(r=>{const q=r.getBoundingClientRect();return q.top>140&&q.bottom<innerHeight-130})')
        if visible<0:
            raise ValueError('No activity rows in viewport')
        target = main.locator('.transaction').nth(visible)
        merchant = target.locator('span').first.inner_text().splitlines()[0]
        target.tap()
        check('activity-detail',text('Transaction details'))
        tab('Menu')
        check('menu',text('Settings'))
        tab('Activity')
        check('restore-detail',text('Transaction details'))
        verify(merchant in main.inner_text(),'Wrong detail on tab return')
        back.tap()
        check('restore-stack',row)
        verify(abs(offset()[0]-pos)<3,'Scroll lost on stack pop')
        tab('Menu')
        text('Settings').tap()
        check('settings',text('Hide amounts'))
        for label_text in ('Hide amounts','Reduce motion'):
            switch = p.get_by_role('switch',name=label_text)
            switch.tap()
            verify(switch.get_attribute('aria-checked')=='true',label_text+' not enabled')
        back.tap()
        no_motion()
        check('return-menu',text('Settings'))
        tab('Accounts')
        check('masked',text('Cash accounts'))
        verify('$' not in main.inner_text(),'Amounts still visible after masking')
        text('Exit').tap()
        check('exit',text('Continue'))
        p.emulate_media(reduced_motion='reduce')
        text('Continue').tap()
        no_motion()
        check('reset',text('Cash accounts'))
        verify('$' in main.inner_text(),'Amounts still masked after exit and re-entry')
        main.locator('button.search').tap()
        check('system-reduced',search)
        no_motion()
        if engine=='chromium':
            swipe(160,reduced=True)
            check('reduced-back',text('Cash accounts'))
        else:
            back.tap()
        p.wait_for_function('() => !!navigator.serviceWorker?.controller',timeout=6500)
        server.shutdown()
        server.server_close()
        result['origin_stopped']=True
        if engine=='chromium':
            ctx.set_offline(True)
        response=p.reload(wait_until='domcontentloaded')
        if width==430:
            p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        check('offline',text('Continue'))
        result['sw_response']=response.from_service_worker
        result['browser_offline_emulation']=p.evaluate('!navigator.onLine')
        verify(p.evaluate('!!navigator.serviceWorker?.controller'),'Missing service worker controller on reload')
        verify(result['sw_response'] and (engine=='webkit' or result['browser_offline_emulation']),'Offline response proof incomplete')
        text('Continue').tap()
        check('offline-home',text('Cash accounts'))
    except Exception as e:
        errors.append(str(e)[:500])
    finally:
        ctx.close()
        if not result.get('origin_stopped'):
            server.shutdown()
            server.server_close()
    print(json.dumps(result),flush=True)
    return not errors

if __name__=='__main__':
    start = identity()
    print(json.dumps(start),flush=True)
    with sync_playwright() as pw:
        ok = []
        for name in (sys.argv[1:] or ['chromium','webkit']):
            browser = getattr(pw,name).launch()
            for width,height in ([(430,932)] if os.getenv('PRIMARY_ONLY') else [(375,667),(430,932)]):
                ok.append(run(browser,width,height))
            browser.close()
        same = start==identity()
        print(json.dumps(dict(unchanged=same,passed=sum(ok),attempted=len(ok))),flush=True)
        sys.exit(0 if same and all(ok) else 1)
