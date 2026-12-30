"""Check actual white ink and CSS size. No account actions or stored screenshots."""
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
from urllib.parse import urlsplit
import sys

target=sys.argv[1]
assert urlsplit(target).hostname in ('127.0.0.1','kfinny-personal.github.io')
with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  b=engine.launch()
  for w,h,top,block in [(430,932,59,False),(430,775,0,False),(375,812,44,False),(430,932,59,True)]:
   p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
   p.route('**/checking.js',lambda r:r.fulfill(body='const checkingSnapshot={};',content_type='application/javascript'))
   if block:p.route('**/launch.css*',lambda r:r.abort())
   p.goto(target)
   p.evaluate("t=>document.documentElement.style.cssText='--top:'+t+'px;--safe:34px'",top)
   p.evaluate('document.fonts.ready')
   logo=p.locator('.localMark img')
   logo.evaluate('el=>el.decode()')
   box=logo.bounding_box()
   assert abs(box['x']-16)<1 and abs(box['width']-200)<1 and 21<box['height']<23,box
   assert box['x']+box['width']+32 < p.locator('.localMark svg').bounding_box()['x']
   assert box['y']>=top and box['y']+box['height']<top+44
   image=Image.open(BytesIO(p.screenshot())).convert('RGB')
   assert image.size==(w*3,h*3)
   white=[(x,y) for x in range(0,230*3) for y in range(top*3,(top+44)*3) if min(image.getpixel((x,y)))>225]
   assert white
   x,y=zip(*white)
   bounds=tuple(round(n/3,2) for n in [min(x),min(y),max(x)-min(x)+1,max(y)-min(y)+1])
   assert 198<=bounds[2]<=201 and 18<=bounds[3]<=20 and abs(bounds[1]-top-9)<2,bounds
   print(engine.name,w,h,'with launch CSS' if not block else 'without launch CSS',bounds,flush=True)
   p.close()
  b.close()
