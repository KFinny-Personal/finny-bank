"""python3 work/startup.py with the demo served on 127.0.0.1:48322."""
import json
import os
import sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

BASE = os.getenv('QA_BASE', 'http://127.0.0.1:48322/')
assert urlparse(BASE).hostname == '127.0.0.1'
TRACE = r"""
(() => {
  window.launchQA = {seen:0, unsafe:false, frames:[], firstApp:null, ready:null};
  const log = window.launchQA;
  function setInsets(){
    if (!document.documentElement) return;
    document.documentElement.style.setProperty('--top','59px');
    document.documentElement.style.setProperty('--safe','34px');
  }
  setInsets();
  const observer = new MutationObserver(records => {
    if (!document.documentElement) return;
    if (!document.documentElement.style.getPropertyValue('--top')) setInsets();
    for(const record of records) for (const n of record.addedNodes) {
      if (n.nodeType===1 && (n.matches('.splash') || n.querySelector('.splash'))) log.seen++;
    }
    if (document.querySelector('input:not([type="search"]),textarea,form,[contenteditable=true]') ||
        /face\s*id|touch\s*id|biometric|passkey|fingerprint|passcode|password|user\s*name|log\s*in|sign\s*in/i.test(
          (document.body?.innerText || '') + ' ' +
          [...document.querySelectorAll('[aria-label],[alt]')].map(n=>[n.ariaLabel,n.alt].join(' ')).join(' ')
        )) log.unsafe=true;
  });
  observer.observe(document,{childList:true,subtree:true});
  const frame = () => {
    const t = Math.round(performance.now());
    const splash = document.querySelector('.splash');
    const enter = document.querySelector('.welcome [data-go="home"]');
    if ((splash || enter) && log.firstApp===null) log.firstApp=t;
    if (splash && splash.getClientRects().length && getComputedStyle(splash).visibility!=='hidden') {
      const icon=splash.querySelector('img,svg');
      const rect=icon?.getBoundingClientRect();
      const loaded=icon && (icon.tagName!=='IMG' || icon.naturalWidth>0);
      const ok=!!(loaded && rect.width>0 && rect.height>0 && rect.y>=59 && rect.bottom<=898 && rect.x>=0 && rect.right<=430);
      const text=splash.innerText.replace(/\s+/g,' ');
      log.frames.push([t,+getComputedStyle(splash).opacity,ok,text]);
    } else if(enter && log.ready===null){
      const box=enter.getBoundingClientRect();
      if(enter.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))) log.ready=t;
    }
    if (t<6000) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
"""

def sample(page, label, cold=False):
    delay = 2850 if cold else 350
    page.wait_for_timeout(delay)
    trace = page.evaluate("launchQA")
    frames = trace['frames']
    ready = trace['ready']
    print(label,'splash frames',len(frames),'ready ms',ready,flush=True)
    assert not trace['unsafe'], 'unexpected credentials or biometric UI'
    if cold:
        assert frames and trace['seen'], 'missing splash'
        assert any(opacity > .85 and ok and 'finny bank' in text.lower() and 'fictional' in text.lower()
                   for _,opacity,ok,text in frames), ('missing visible brand, disclosure or icon',frames[len(frames)//2])
        high = next(i for i,f in enumerate(frames) if f[1]>.85)
        assert any(.02<f[1]<.85 for f in frames[high:]), 'missing fade out'
        assert ready is not None and ready<=2800, 'welcome missed launch deadline'
        assert page.evaluate('sessionStorage.length>0'), 'missing session marker'
    else:
        assert not frames and not trace['seen'], 'unexpected splash'
        assert ready is not None and ready-trace['firstApp']<=250, 'welcome delayed'
    assert page.evaluate("""() => {
       const s=getComputedStyle(document.documentElement);
       return [innerWidth,innerHeight,devicePixelRatio,s.getPropertyValue('--top').trim(),s.getPropertyValue('--safe').trim()];
    }""")==[430,932,3,'59px','34px']
    enter=page.get_by_role('button',name='Continue',exact=True)
    assert enter.is_visible() and enter.is_enabled(), 'Continue not ready'
    box=enter.bounding_box()
    assert box['y']>=59 and box['y']+box['height']<=898, 'unsafe enter button'
    enter.tap()
    exit_button=page.get_by_role('button',name='Exit',exact=True).first
    exit_button.wait_for()
    page.wait_for_timeout(300)
    exit_button.tap()
    enter.wait_for(timeout=400)
    page.wait_for_timeout(300)
    after=page.evaluate('launchQA')
    assert after['seen']==trace['seen'] and len(after['frames'])==len(frames), 'Exit replayed splash'
    assert not after['unsafe'], 'unexpected credentials or biometric UI after entry'

def run(browser,reduced):
    ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,
        has_touch=True,is_mobile=True,reduced_motion='reduce' if reduced else 'no-preference')
    errors=[]
    try:
        ctx.add_init_script(script=TRACE)
        p=ctx.new_page()
        p.set_default_timeout(3500)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('dialog',lambda d:(errors.append('unexpected dialog'),d.dismiss()))
        p.goto(BASE,wait_until='domcontentloaded')
        sample(p,'reduced' if reduced else 'cold',not reduced)
        if not reduced:
            p.reload(wait_until='domcontentloaded')
            sample(p,'warm')
        assert not errors,errors
    finally:
        ctx.close()

if __name__=='__main__':
    failures=[]
    with sync_playwright() as pw:
        for engine in (pw.chromium,pw.webkit):
            browser=engine.launch()
            print(engine.name,browser.version,flush=True)
            for reduced in (False,True):
                try:
                    run(browser,reduced)
                except Exception as exc:
                    failures.append([engine.name,reduced,repr(exc)])
                    print('FAIL',failures[-1],flush=True)
            browser.close()
    print(json.dumps({'failures':failures,'passed':not failures}))
    sys.exit(int(bool(failures)))
