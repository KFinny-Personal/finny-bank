"""Screen inventory at the primary portrait simulation. Direct local fixtures, no real accounts."""
from playwright.sync_api import sync_playwright
import struct,json
with sync_playwright() as pw:
 for name in ('webkit','chromium'):
  b=getattr(pw,name).launch()
  p=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:None if r.url.startswith('http://127.0.0.1:48322/') else errors.append('external request'))
  p.clock.set_fixed_time('2026-12-29T17:41:00Z')
  p.goto('http://127.0.0.1:48322/')
  p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
  views=p.evaluate("""()=>['start','home','activity','explore','insights','menu','search','more0',...accounts.flatMap((_,i)=>[0,1,2].map(k=>'acct'+i+':'+k)),...tx.map((_,i)=>'tx'+i),...sections.map((_,i)=>'info'+i)]""")
  for route in views:
   metrics=p.evaluate("""r=>{
   const [dest,num]=r.split(':');page=dest;panel=Number(num||0);stack=['start',...tabs.map(t=>t[0])].includes(page)?[]:[{page:'home'}];render('update');
   const m=document.querySelector('main'),s=getComputedStyle(document.documentElement)
   const first=m.querySelector('.brand,.bar button,.bar img')
   const a=[innerWidth,innerHeight,devicePixelRatio,s.getPropertyValue('--top'),s.getPropertyValue('--safe'),m.scrollWidth,first.getBoundingClientRect().top]
   m.scrollTop=m.scrollHeight
   const last=[...m.querySelectorAll('.sheet button,.sheet summary,.pair button')].at(-1)
   const nav=document.querySelector('nav')
   const bottom=nav?nav.getBoundingClientRect().top:innerHeight-34
   return [...a,last?bottom-last.getBoundingClientRect().bottom:0,nav?nav.querySelector("button").getBoundingClientRect().bottom:0]
   }""",route)
   if metrics[:6]!=[430,932,3,'59px','34px',430] or metrics[6]<59 or metrics[7]<-1 or metrics[8]>898:errors.append((route,metrics))
   assert struct.unpack('>II',p.screenshot()[16:24])==(1290,2796)
  print(json.dumps(dict(engine=name,version=b.version,count=len(views),views=views,errors=errors)),flush=True)
  b.close()
  assert not errors,errors
