from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as pw:
 for engine in ['webkit','chromium']:
  browser=getattr(pw,engine).launch()
  page=browser.new_page(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,device_scale_factor=3,reduced_motion='reduce')
  page.set_default_timeout(5000)
  errs=[]
  page.on('pageerror',lambda e:errs.append(str(e)))
  page.goto('http://127.0.0.1:48345/')
  page.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  def tap(a):page.locator('[data-go="'+a+'"]').first.tap()
  def check(a):
   assert page.locator('main').evaluate('m=>m.scrollWidth<=m.clientWidth'),a

  check('open');tap('home');check('dash');tap('group0');check('expand');tap('acct0');check('account')
  tap('panel2');check('card');tap('panel1');check('details');tap('panel0');tap('more0');check('all')
  tap('tx0');check('item')
  page.evaluate("""()=>{for(const [type,x] of [['touchstart',34],['touchmove',160],['touchend',177]]){const ev=new Event(type,{bubbles:true,cancelable:true});ev.touches=ev.changedTouches=[{clientX:x,clientY:390}];document.querySelector('main').dispatchEvent(ev)}}""")
  assert page.locator('.transaction').count()==12
  tap('home');tap('group1');tap('acct2');check('portfolio')
  for j in range(5):
   el=page.locator('[data-pf="%d"]'%j);el.tap();assert el.get_attribute('aria-pressed')=='true'
  page.locator('summary').first.tap();check('hold')
  tap('activity');tap('filter2');tap('info9');page.locator('button.primary').tap()
  assert page.locator('.transaction').count()==24
  tap('home');tap('home');tap('search');page.locator('input').fill('no-match');assert 'No matches' in page.locator('main').inner_text()
  page.locator('input').fill('coffee');tap('tx0');tap('back');assert page.locator('input').input_value()=='coffee'
  tap('menu');tap('info7');tap('hide');tap('insights');assert '$' not in page.locator('main').inner_text()
  assert not errs,errs
  print(engine,'passed',flush=True)
  browser.close()
