from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 for kind in ('webkit','chromium'):
  browser=getattr(pw,kind).launch()
  p=browser.new_page(viewport={'width':430,'height':932},has_touch=True,is_mobile=True,device_scale_factor=3)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:48345/')
  p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px';go('home')")
  p.evaluate("document.fonts.ready")
  p.wait_for_timeout(400)
  for y in (37,39,0):
   p.evaluate('y=>app.querySelector("main").scrollTop=y',y)
   p.wait_for_function('compact=>document.querySelector("main").classList.contains("compact")===compact',arg=y>38,timeout=1200)
   assert p.locator('main.compact').count()==int(y>38)
  print(kind,p.evaluate("""() => {
    const probe=(sel)=>{let e=document.querySelector(sel),a=e.getAnimations()[0];a.pause();let ms=a.effect.getTiming().duration;
     return [ms,...[0,.5,1].map(t=>{a.currentTime=t*ms;let r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.height)]})]}
    go('group0');let expand=probe('.group');go('group0');let collapse=probe('.group');
    go('group0');go('acct0');let slide=probe('main');
    return {expand,collapse,slide}}"""))
  p.evaluate("go('tx0')")
  p.wait_for_timeout(380)
  for dx,dy in [(3,110),(46,90),(42,0),(160,180)]:
   p.evaluate("""([dx,dy])=>{for(const type of ['touchstart','touchmove','touchend']){let t=type==='touchstart'?0:1;const e=new Event(type,{bubbles:true,cancelable:true});e.touches=e.changedTouches=[{clientX:31+t*dx,clientY:270+t*dy}];document.querySelector('main').dispatchEvent(e)}}""",[dx,dy])
   assert p.evaluate('page')=='tx0'
  p.keyboard.press('Escape');assert p.evaluate('page')=='acct0'
  p.evaluate("go('insights');app.querySelector('[data-pf=\"4\"]').click();app.querySelector('details').open=true;go('menu',true);go('insights',true)")
  assert p.locator('details[open]').count()==1 and p.locator('[data-pf="4"]').get_attribute('aria-pressed')=='true'
  p.evaluate("go('home');go('group0');go('group0');go('group0');go('exit')")
  p.wait_for_timeout(610)
  assert p.evaluate('page')=='start' and not errors,errors
  browser.close()
