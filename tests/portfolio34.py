"""Read-only mobile navigation plus disposable browser-local What-if edits."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from io import BytesIO
from PIL import Image
import sys
url=sys.argv[1]
assert url.startswith(('http://127.0.0.1:', 'https://kfinny-personal.github.io/finny-bank/'))
with sync_playwright() as pw:
 for engine in [pw.webkit,pw.chromium]:
  b=engine.launch()
  p=b.new_page(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,device_scale_factor=3,reduced_motion='reduce')
  p.set_default_timeout(9000)
  errors=[]
  p.on("pageerror",lambda err:errors.append(err.name))
  p.on("request",lambda r:errors.append('unexpected request') if r.method!='GET' or not r.url.startswith(url.split('?')[0]) else None)
  e=p.evaluate
  def tap(sel):
   obj=p.locator(sel).first
   obj.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
   obj.tap()
  def go(k):tap('[data-go="'+k+'"]')
  def pinned():
   badge=p.locator('main .scenarioBadge')
   assert badge.count()==1 and badge.inner_text()=='What-if'
   rect=badge.bounding_box()
   assert rect['y']>=59 and rect['y']+rect['height']<=117
  def accounts():
   assert e("page==='home' && !document.querySelector('.dashboard .tag,.dashboard .scenarioBadge')")
   assert 'What-if' not in p.locator('main.dashboard').inner_text()
  def edit():
   go('menu');pinned()
   assert p.locator('.menuPage .quickHelp').is_visible()
   note=p.locator('.menuScenario small').inner_text()
   assert ('5× portfolio total' in note)==e('balanceCents(3)===scenario.baseline()')
   assert ('Edits applied' in note)==e('scenario.enabled')
   go('scenario');pinned()
  def enter():
   e("document.documentElement.style.cssText='--top:59px;--safe:34px'")
   p.locator('.primary').wait_for()
   go("home")
   assert e("tx.length===1076")
   accounts()
  def check(expected):
   assert e("scenario.positions().map(h=>h.cents)")==expected
   assert e("balanceCents(3)")==sum(expected)
   assert e("document.querySelector('main').scrollWidth<=430")
   assert e("document.body.innerText.includes(amountFor([3]))")
  def apply():tap('[data-scenario=apply]');accounts()
  def mode(m):tap('.scMethods label:has([value="'+m+'"])')
  p.goto(url)
  e("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  assert e("document.querySelector('meta[name=apple-mobile-web-app-status-bar-style]').content==='black-translucent'")
  assert e("document.querySelector('meta[name=theme-color]').content==='#462f50'")
  assert p.locator('.localMark img').bounding_box()['y']>=59
  shot=Image.open(BytesIO(p.screenshot())).convert('RGB')
  assert shot.size==(1290,2796)
  for x in (30,650,1240):
   for y in (0,90,174,180):
    r,g,blue=shot.getpixel((x,y))
    assert r<130 and g<100 and blue<150
  enter()
  base=e("portfolioSeed.map(p=>p.cents)")
  assert len(base)==12 and sum(base)==44436600
  assert e("scenario.positions().filter(x=>x.kind==='stock').length===11")
  assert e("scenario.positions().filter(x=>x.kind==='cash')[0].cents===7975")
  check(base)
  go('group1')
  tap('.accountCluster summary')
  assert p.locator('.subPosition').count()==12
  go('acct3');pinned()
  check(base)
  tap('.ivAll');pinned()
  assert p.locator('.positionRow').count()==11
  for k in range(12):
   go('position'+str(k));pinned()
   assert p.locator('.positionDetail').is_visible()
   assert e('document.body.innerText.includes(price(scenario.positions()['+str(k)+'].cents/100))')
   go('back');pinned()
  go('position11')
  tap('[data-position-index="11"]')
  assert e("document.activeElement===document.querySelectorAll('.scStock [name=value]')[11]")
  expected=base.copy()
  for k in range(12):
   if k:edit()
   field=p.locator('.scStock [name=value]').nth(k)
   expected[k]+=k+1
   field.fill(f'{expected[k]/100:.2f}')
   apply()
   check(expected)
  p.reload()
  enter()
  check(expected)
  edit();tap('[data-scenario=reset]')
  check(base)
  for target in ('0','1000.01'):
   edit();mode('target');p.locator('[name=target]').fill(target);apply()
   assert e("balanceCents(3)") == round(float(target)*100)
   edit();mode('stocks');mode('factor');tap('[data-factor="5"]');apply()
   check(base)
  for f in (7,7,5):
   edit();mode('factor');tap('[data-factor="'+str(f)+'"]');apply()
   check([x//5*f for x in base])
  go('menu');go('info34');tap('[data-broker=portfolio]')
  assert p.locator('.subPosition').count()==12
  check(base)
  go('home');edit();tap('[data-scenario=reset]')
  assert not errors,errors
  print(engine.name,'passed status inset, 12 detail views, all individual edits, reload, reset, 0 and fractional targets, stable weights, 7/7/5 and Household View',flush=True)
  b.close()
