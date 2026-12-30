"""Test the public path only. Supply the base URL including its trailing slash."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  browser=engine.launch()
  p=browser.new_page(viewport=dict(width=430,height=932),device_scale_factor=3,is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda exc:errors.append(str(exc)))
  p.set_default_timeout(3500)
  p.goto(sys.argv[1])
  e=p.evaluate
  e("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  p.locator('.splash').tap()
  assert e('document.querySelector(".localMark img").naturalWidth>0')
  def tap(a):
   m=p.locator('main [data-go="'+a+'"],nav [data-go="'+a+'"]').first
   m.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
   m.tap()
   p.wait_for_timeout(475)
  tap('home');tap('menu')
  assert p.locator('.menuSheet').bounding_box()['y']==175
  for key in ['settings']+['info'+str(i) for i in range(30,39)]:
   tap(key)
   assert e('page')==key,key
   if key=='info34':
    tap('home')
    assert e('page')=='home'
    tap('menu')
   else: tap('back')
   assert e('page')=='menu'
  tap('info39')
  p.locator('#legalSheet .legalGrip button').tap()
  p.locator('#legalSheet').wait_for(state='detached')
  tap('search')
  p.locator('input').fill('security')
  tap('info30');tap('back');tap('back')
  tap('info13')
  assert not p.locator('input,form').count()
  assert p.locator(".depositPage h1").is_visible()
  tap("payments")
  assert p.locator(".paymentPage h1").is_visible()
  assert not p.locator(".paymentPage :is(input,form,a,button:not([disabled])):not(.bar *)").count()
  p.emulate_media(reduced_motion='reduce')
  for width in [375,320,430]:
   p.set_viewport_size(dict(width=width,height=932))
   for tab in ['menu','info13','payments']:
    tap(tab)
    assert e('page')==tab
    assert e("document.querySelector('main').scrollWidth<=innerWidth")
    assert e("!document.querySelector('main').getAnimations().length")
  assert not errors,errors
  print(engine.name,'menu rows, search, deposit, widths and reduced motion passed',flush=True)
  browser.close()
