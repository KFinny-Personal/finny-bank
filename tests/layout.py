from playwright.sync_api import sync_playwright
import os,json,sys
from pathlib import Path
from PIL import Image
import numpy as np
out=Path(os.getenv('QA_OUTPUT','work'));out.mkdir(exist_ok=True)
boxes={}
with sync_playwright() as pw:
 browser=pw.webkit.launch()
 p=browser.new_page(viewport={'width':430,'height':932},has_touch=True,is_mobile=True,device_scale_factor=3,reduced_motion='reduce',timezone_id='America/Los_Angeles')
 p.clock.set_fixed_time('2026-12-29T17:41:00Z')
 p.goto(os.getenv('QA_BASE','http://127.0.0.1:48345/?portable'))
 p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
 for name,action,selectors in [('open','','.brand,.welcome h1,.glass,.pair'),('dash','home','.bar,header h1,.search,.sheet,.group,.products,.score,nav'),('expand','group0','.account-row'),('account','acct0','header h1,.balance h2,.segments,.transaction'),('item','tx0','.detail'),('portfolio','insights','.pf-panel')]:
  if action:p.evaluate('a=>go(a)',action)
  p.evaluate("document.fonts.ready")
  assert p.evaluate("document.fonts.check('400 16px Lato') && document.fonts.check('600 16px Lato')")
  p.wait_for_timeout(120)
  boxes[name]=p.eval_on_selector_all(selectors,"els=>els.map(e=>{let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(Math.round)})")
  p.screenshot(path=out/(name+'.png'))
  print(name,boxes[name])
 browser.close()
(out/'layout.json').write_text(json.dumps(boxes))
im=Image.new('RGB',(430*3+32,932+16),'#dce6e3')
for j,f in enumerate(['open','dash','portfolio']):im.paste(Image.open(out/(f+'.png')).resize((430,932),Image.Resampling.LANCZOS),(8+j*438,8))
im.save(out/'preview.png')
