from playwright.sync_api import sync_playwright
from pathlib import Path
from decimal import Decimal
import csv,sys,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
class Preview(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
key,folder=map(Path,sys.argv[1:])
source={}
for a,name in enumerate(['Checking.csv','Checking-2.csv'],1):
 with (folder/name).open(encoding='utf-8-sig',newline='') as f:
  for i,row in enumerate(csv.DictReader(f),2):source[a,i]=list(row.values())
with sync_playwright() as pw:
 for engine in ['webkit','chromium']:
  b=getattr(pw,engine).launch()
  p=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True,reduced_motion='reduce')
  errors=[]
  p.on('pageerror',lambda e: errors.append(e.name))
  p.set_default_timeout(4500)
  with ThreadingHTTPServer(('127.0.0.1',0),Preview) as server:
   threading.Thread(target=server.serve_forever,daemon=True).start()
   p.goto(f'http://127.0.0.1:{server.server_port}/')
   for _ in range(100):
    if p.evaluate('!!navigator.serviceWorker.controller'):break
    p.wait_for_timeout(50)
   else:raise RuntimeError('Cache install failed')
   server.shutdown()
  p.reload()
  p.on('request',lambda req: errors.append(req.resource_type) if req.resource_type not in ['image','font'] or req.method!='GET' else None)
  p.set_input_files('#key',dict(name='wrong.txt',mimeType='text/plain',buffer=b'A'*43+b'='))
  p.wait_for_selector('#error:not(:empty)')
  assert p.evaluate('tx.length')==0
  p.set_input_files('#key',str(key))
  p.wait_for_selector('[data-go=acct0]')
  rows=p.evaluate('tx.map(t=>t[6])')
  assert len(rows)==len(source)==1076
  assert {(r['acct'],r['row']):r['raw'] for r in rows}==source
  assert all(Decimal(r['raw'][2])*100==r['cents'] for r in rows)
  def click(a):
   p.locator('[data-go="'+a+'"]').first.click()
   assert p.evaluate('document.querySelector("main").scrollWidth <= 431')
  for k,n in enumerate([965,111]):
   click('acct'+str(k))
   click('more'+str(k))
   assert p.locator('.transaction').count()==n
   p.locator('.transaction').first.click()
   assert p.locator('.detail').count()==1
   click('back');click('back');click('back')
  click('activity')
  assert p.locator('.transaction').count()==1076
  click('filter2')
  assert p.locator('.transaction').count()==935
  click('insights');click('explore');click('menu');click('settings');click('hide')
  click('home');click('search')
  p.fill('input','Checking 2')
  assert p.locator('.transaction').count()==111
  click('exit')
  assert p.evaluate('tx.length')==0 and not errors,errors
  print(engine,'PASS')
  b.close()
