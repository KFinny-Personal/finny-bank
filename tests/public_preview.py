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
  def check_accounts():
   assert p.locator('.noticeCount').count()==2
   assert not p.locator('.dashboard .tag,.dashboard .scenarioBadge').count()
   assert 'What-if' not in p.locator('main.dashboard').inner_text()
  tap('.primary')
  check_accounts()
  assert p.evaluate('tx.length===1076 && document.querySelector("main").scrollWidth===430')
  go('menu')
  assert p.locator('.menuPage .bar .scenarioBadge').inner_text()=='What-if'
  assert p.locator('.menuScenario small').inner_text()=='5× portfolio total'
  go('scenario');go('back')
  assert p.locator('.menuPage .bar .scenarioBadge').is_visible()
  go('home');check_accounts()
  for a in ['infoCredit','info0','info1','info2','info15','info9']:
   go(a);assert p.evaluate('page')==a;go('back')
  go('group0');go('acct0');go('back');go('group1')
  assert p.locator('.balanceRow').count()==4
  go('search');p.locator('input').fill('checking');tap('#results button');go('back');go('back')
  go('hide');assert p.locator('.concealed').count()
  go('exit');assert p.locator('.primary').is_visible()
  p.wait_for_function("()=>!!navigator.serviceWorker?.controller",timeout=12000)
  assert p.evaluate('async () => !!(await caches.match(new URL("./",location.href)))')
  if engine.name == 'chromium': p.context.set_offline(True)
  p.reload();tap('.primary');check_accounts()
  assert p.locator('.creditSnapshot').count() and not errors, errors
  print(engine.name,'passed', 'offline' if engine.name=='chromium' else 'cache and online reload',flush=True)
  b.close()
