"""Run python3 tests/checking.py [webkit|chromium] against the local PWA.
Fresh touch contexts. No private profiles, replay, screenshots on disk or state injection.
"""
from pathlib import Path
from hashlib import sha256
from datetime import datetime
from struct import unpack
from playwright.sync_api import sync_playwright
import json, sys

BASE = "http://127.0.0.1:48322/"
FIXED = datetime.fromisoformat("2026-12-29T09:41:00-08:00")
DATA = [("Juniper Coffee","Dining","-$6.25"),("Westline Market","Groceries","-$82.35"),
        ("Harbor Studio","Payroll","$2,450.00")]

def verify(condition,label):
    if not condition:
        raise AssertionError(label)

def run(browser):
    engine = browser.browser_type.name
    ctx = browser.new_context(viewport=dict(width=430,height=932),has_touch=True,is_mobile=True,
                              device_scale_factor=3,locale="en-US",timezone_id="America/Los_Angeles")
    p = ctx.new_page()
    p.clock.set_fixed_time(FIXED)
    p.set_default_timeout(4500)
    errors = []
    report = dict(engine=engine,version=browser.version,steps=[],errors=errors,
                  test_sha256=sha256(Path(__file__).read_bytes()).hexdigest())
    ctx.on('request',lambda r:errors.append('external request') if r.url.startswith(('http:','https:')) and not r.url.startswith(BASE) else None)
    p.on('pageerror',lambda e:errors.append(str(e)[:130]))
    p.on('response',lambda r:errors.append(f'HTTP {r.status}') if r.status>=400 else None)
    p.on('console',lambda m:errors.append(m.text[:140]) if m.type=='error' else None)
    main = p.locator('#app > main:not([inert])')
    ledger = main.locator('button.ledger.transaction')
    receipt = main.locator('.receipt')
    back = main.get_by_role('button',name='Back',exact=True)
    def action(key):
        return main.locator(f'[data-go="{key}"]').first
    def pos():
        return main.evaluate('m=>m.scrollTop')
    def step(label,key,delay=370):
        key.wait_for(state='visible')
        p.wait_for_timeout(delay)
        verify(main.count()==1,label+' duplicate active page')
        verify(main.evaluate("m=>Math.max(m.scrollWidth,document.documentElement.scrollWidth)<=430"),label+' horizontal overflow')
        verify(not p.locator('input[type=password]').count(),label+' password field')
        report['steps'].append(label)
    def tap(el,allow_scroll=False):
        el.wait_for(state='visible')
        if allow_scroll:
            el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            p.wait_for_timeout(100)
        p.wait_for_function("""el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
           return x>0&&x<430&&y>=59&&y<898&&el.contains(document.elementFromPoint(x,y))}""",
           arg=el.element_handle())
        el.tap()
    def row(k):
        el=ledger.nth(k)
        verify(DATA[k][0].lower() in el.inner_text().lower(),f'Wrong transaction at row {k+1}')
        return el
    def verify_receipt(k,masked=False):
        name,cat,amount=DATA[k]
        step(f'receipt-{k+1}'+('-masked' if masked else ''),receipt.locator('.who'))
        verify(receipt.locator('.who').inner_text().strip().lower()==name.lower(),'Wrong merchant')
        total=receipt.locator('.total').inner_text().strip().replace('−','-').lstrip('+')
        if masked:
            verify('$' not in main.inner_text() and '•' in total,'Masked receipt exposes amount')
        else:
            verify(total==amount,'Incorrect signed receipt amount')
        verify('Everyday Checking' in receipt.locator('.meta').inner_text(),'Account mismatch')
        verify('posted' in receipt.locator('.meta').inner_text().lower(),'Posted status missing')
        verify(receipt.locator('h2').count()>=2,'Receipt headings missing')
        verify(not p.locator('nav:visible').count(),'Checking receipt unexpectedly shows bottom navigation')
        verify(action('info6').is_visible(),'Help button missing')
        verify(cat.lower() in receipt.locator('.line.category').inner_text().lower(),'Category mismatch')
        facts=receipt.locator('.facts').inner_text().lower()
        verify(cat.lower() in facts and name.lower() in facts,'Description mismatch')
        verify(receipt.locator('.help summary').is_visible() and receipt.locator('.explain summary').is_visible(),'Missing disclosure')
        verify(back.is_visible() and action('exit').is_visible(),'Missing receipt header controls')
    def cancel_drag():
        dev=ctx.new_cdp_session(p)
        def dispatch(event,dx=0):
            points=[] if event=='touchCancel' else [dict(x=22+dx,y=412,id=1)]
            dev.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
        dispatch('touchStart')
        for dx in (18,42,85,132,158):
            dispatch('touchMove',dx)
        p.wait_for_timeout(60)
        verify(main.bounding_box()['x']>30,'No live edge drag')
        dispatch('touchCancel')
        p.wait_for_timeout(330)
        verify(abs(main.bounding_box()['x'])<1 and receipt.is_visible(),'Cancelled drag displaced receipt')
        dev.detach()
        report['steps'].append('cancel-edge-drag')
    def reduced():
        verify(main.evaluate("m=>getComputedStyle(m).animationName==='none'&&!m.matches('.pending')&&!m.querySelector('.pending')"),'Transition active under reduced motion')
    def source():
        dig=sha256()
        for part in ('','app.js','app.css','sw.js'):
            resp=ctx.request.get(BASE+part,timeout=6500,max_redirects=0)
            verify(resp.status==200,'Cannot load '+part)
            dig.update(sha256(resp.body()).digest())
        return dig.hexdigest()
    try:
        report['core_sha256']=source()
        p.goto(BASE,timeout=9500)
        p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        p.evaluate("document.fonts.ready")
        p.locator('button.splash').wait_for(state='hidden')
        step('welcome',action('home'))
        verify('Continue' in action('home').inner_text(),'Expected Continue')
        report['profile']=p.evaluate("""()=>{const s=getComputedStyle(document.documentElement);return [innerWidth,innerHeight,devicePixelRatio,s.getPropertyValue('--top').trim(),s.getPropertyValue('--safe').trim()]}""")
        verify(report['profile']==[430,932,3,'59px','34px'],'Mobile profile incorrect')
        # WebKit's screenshot helper injects CSS. Keep that isolated from the console run.
        snap=ctx.new_page()
        snap.goto(BASE)
        verify(unpack('>II',snap.screenshot(caret='initial')[16:24])==(1290,2796),'Pixel dimensions')
        snap.close()
        tap(action('home'))
        step('home',action('group0'))
        tap(action('group0'))
        step('expanded',action('acct0'),610)
        verify('Everyday Checking' in action('acct0').inner_text(),'Wrong account')
        tap(action('acct0'))
        step('checking',ledger.first,620)
        report['first_row_y']=round(ledger.first.bounding_box()['y'],2)
        verify(ledger.count()>=3 and p.locator('nav:visible').count()==1,'Missing checking entries or navigation')
        verify(action('ledgerFilter').is_visible() and action('search').is_visible(),'Checking controls missing')
        rest=[]
        for k in range(3):
            if k==1:
                main.evaluate('m=>m.scrollBy(0,96)')
                p.wait_for_timeout(160)
                verify(pos()>50,'No nonzero list scroll')
            y=pos()
            tap(row(k))
            verify_receipt(k)
            if k==0:
                report['nav_on_receipt']=p.locator('nav:visible').count()
                if engine=='chromium':
                    cancel_drag()
                for details in ('.help','.explain'):
                    toggle=receipt.locator(details+' summary')
                    tap(toggle,True)
                    verify(receipt.locator(details+' p').is_visible(),'Disclosure did not open')
                    tap(toggle,True)
                    verify(not receipt.locator(details+' p').is_visible(),'Disclosure did not close')
                report['steps'].append('disclosure-cancel')
            tap(back)
            step(f'restore-{k+1}',ledger.first,520)
            verify(abs(pos()-y)<3,'Scroll lost returning from receipt')
            verify(p.locator('nav:visible').count()==1,'Bottom navigation failed to return')
            rest.append([y,pos()])
        report['list_scroll']=rest
        # Interrupt an opening receipt via Back, then wait beyond any reveal timer.
        tap(row(0))
        tap(back)
        step('quick-back',ledger.first,1020)
        verify(not receipt.count(),'Receipt reappeared after cancellation')
        main.evaluate('m=>m.scrollTo(0,0)')
        p.wait_for_timeout(160)
        all_rows=ledger.count()
        for label in ('in','out','all'):
            tap(action('ledgerFilter'))
            step('filter-'+label,ledger.first,110)
            values=ledger.locator('strong').all_inner_texts()
            verify(len(values)>0,'No filtered rows')
            if label=='all':
                verify(len(values)==all_rows,'Filter did not reset')
            else:
                verify(all(v.startswith(('-', '−'))==(label=='out') for v in values),'Filter direction')
        tap(p.locator('nav [data-go="menu"]'))
        step('menu',action('info7'))
        tap(action('info7'))
        step('settings',action('hide'))
        for key in ('hide','motion'):
            tap(action(key))
            verify(action(key).get_attribute('aria-checked')=='true','Switch failed '+key)
        tap(p.locator('nav [data-go="home"]'))
        step('masked-list',ledger.first,100)
        verify('$' not in main.inner_text(),'Checking amounts not masked')
        tap(row(0))
        reduced()
        verify_receipt(0,True)
        tap(back)
        step('reduced-back',ledger.first,120)
        reduced()
        tap(back)
        step('return-home',action('acct0'),120)
        tap(action('dismissOffer'),True)
        verify(main.locator('.offer').count()==0,'Offer retained after dismiss')
        report['steps'].append('dismiss')
        main.evaluate('m=>m.scrollBy(0,410)')
        p.wait_for_timeout(120)
        verify(pos()>380,'Expanded dashboard did not scroll')
        tap(p.locator('nav [data-go="activity"]'))
        step('activity',main.locator('.transaction').first,140)
        tap(main.locator('.transaction').first)
        step('other-receipt',receipt,140)
        verify(p.locator('nav:visible').count()==1,'Activity receipt lost bottom navigation')
        tap(action('exit'))
        step('exit',action('home'))
        p.emulate_media(reduced_motion='reduce')
        for key in ('home','group0','acct0'):
            tap(action(key))
            p.wait_for_timeout(125)
        tap(row(1))
        reduced()
        verify_receipt(1)
        report['steps'].append('system-reduced-reset')
        verify(source()==report['core_sha256'],'Served source changed')
    except Exception as e:
        errors.append(str(e)[:550])
    finally:
        ctx.close()
    print(json.dumps(report),flush=True)
    return not errors

if __name__=='__main__':
    results=[]
    with sync_playwright() as pw:
        for name in (sys.argv[1:] or ['webkit','chromium']):
            browser=getattr(pw,name).launch()
            try:
                results.append(run(browser))
            finally:
                browser.close()
    sys.exit(0 if all(results) else 1)
