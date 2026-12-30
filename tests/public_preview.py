from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as pw:
 for engine in [pw.webkit,pw.chromium]:
  b=engine.launch()
  p=b.new_page(viewport=dict(width=430,height=932),device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(6500)
  errors=[]
  p.on('pageerror',lambda ex: errors.append(str(ex)))
  p.on('response',lambda r: errors.append(r.status) if r.status>=400 else None)
  p.on('request',lambda r: errors.append('external request') if not r.url.startswith(url) else None)
  p.goto(url)
  assert p.locator('input,form').count()==0
  p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  def tap(selector):
   m=p.locator(selector).first
   m.evaluate("e=>e.scrollIntoView({block:'center'})")
   m.tap()
   p.wait_for_timeout(140)
  def go(a):tap('[data-go="'+a+'"]')
  tap('.primary')
  assert p.locator('.noticeCount').count()==2 and p.locator('.tag').is_visible()
  assert p.evaluate('tx.length===0 && document.querySelector("main").scrollWidth===430')
  for a in ['infoCredit','info0','info1','info2','info15','info9']:
   go(a);assert p.evaluate('page')==a;go('back')
  go('group0');go('acct0');go('back');go('group1')
  assert p.locator('.balanceRow').count()==4
  go('search');p.locator('input').fill('savings');tap('#results button');go('back');go('back')
  go('hide');assert p.locator('.concealed').count()
  go('exit');assert p.locator('.primary').is_visible()
  p.evaluate("async () => {await navigator.serviceWorker.ready; if(!navigator.serviceWorker.controller) await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(),{once:true}))}")
  assert p.evaluate('async () => !!(await caches.match(location.href))')
  if engine.name == 'chromium': p.context.set_offline(True)
  p.reload();tap('.primary')
  assert p.locator('.creditSnapshot').count() and not errors, errors
  print(engine.name,'passed', 'offline' if engine.name=='chromium' else 'cache and online reload',flush=True)
  b.close()
