"""Probe animation timelines against numeric measurements from three checking returns."""
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    for engine in (pw.webkit,pw.chromium):
        b=engine.launch()
        p=b.new_page(viewport=dict(width=430,height=932),device_scale_factor=3,is_mobile=True,has_touch=True)
        p.goto("http://127.0.0.1:48345/")
        p.evaluate("""() => {
          document.documentElement.style.cssText='--top:59px;--safe:34px';
          document.querySelector('.splash')?.click();go('home');go('group0');go('acct0')
        }""")
        p.evaluate('document.fonts.ready')
        results=[]
        for k,target in enumerate((833,817,550)):
            data=p.evaluate("""k=>{
              go('tx'+k);
              const el=document.querySelector('.receipt .who');
              const a=el.getAnimations()[0];a.pause();
              const ms=a.effect.getTiming().duration;
              const opacity=[.5,.92,1].map(t=>{a.currentTime=ms*t;return +getComputedStyle(el).opacity});
              const nav=!!document.querySelector('nav');
              go('back');
              const leaving=document.querySelector('.leaving');
              const slide=leaving.getAnimations()[0];slide.pause();
              let xs=[50,100,150,200,267,333,400].map(t=>{
                slide.currentTime=t;return Math.round(leaving.getBoundingClientRect().x)
              });
              slide.finish();
              return {ms,opacity,nav,xs}
            }""",k)
            assert abs(data['ms']-target)<=17 and data['opacity']==[0,0,1] and not data['nav'],data
            # Median visible header boundary from the three returns, excluding the first ambiguous frame.
            assert max(abs(a-b) for a,b in zip(data['xs'],[174,308,375,407,424,428,429]))<=5,data
            results.append(data)
        print(json.dumps(dict(browser=engine.name,receipts=results)))
        b.close()
