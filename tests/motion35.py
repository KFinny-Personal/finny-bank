"""Sample real browser transforms at recorded presentation times on loopback."""
from playwright.sync_api import sync_playwright
import sys
from urllib.parse import urlsplit
url=sys.argv[1]
assert urlsplit(url).hostname=='127.0.0.1'
with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  browser=engine.launch()
  p=browser.new_page(viewport={'width':430,'height':932}, device_scale_factor=3, is_mobile=True, has_touch=True, service_workers='block',reduced_motion='reduce')
  p.set_default_timeout(6500)
  p.goto(url)
  p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  for k in ('home','group1','acct3'):
   button=p.locator('[data-go='+k+']').first
   button.evaluate("el=>el.scrollIntoView({block:'center'})")
   button.tap()
  p.emulate_media(reduced_motion='no-preference')
  for selector,axis,duration,times,known in [
   ('.ivAll','x',433,[50,100,150,200,300,367,433],[266,130,59,25,4,1,0]),
   ('[data-go=position9]','y',450,[33,100,150,250,300,350,450],[720,348,181,42,19,9,0])]:
   btn=p.locator(selector).first
   btn.evaluate("el=>el.scrollIntoView({block:'center'})")
   p.evaluate("""()=>document.addEventListener('click',()=>{
     const main=document.querySelector('#app > main');
     window.anim=main.getAnimations()[0];
     window.anim.pause();
   },{once:true})""")
   btn.tap()
   result=p.evaluate("""([axis,times])=>{
       const a=window.anim;
       const pos=times.map(t=>{a.currentTime=t;return Math.round(a.effect.target.getBoundingClientRect()[axis]*10)/10});
       a.finish();return [a.effect.getTiming().duration,pos];
   }""",[axis,times])
   print(engine.name,axis,result,flush=True)
   assert result[0]==duration and max(abs(x-y) for x,y in zip(result[1],known))<=2
   p.wait_for_timeout(550)
  browser.close()
