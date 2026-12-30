"""From repository root, check a warm Pages 36 installation against the working candidate."""
from pathlib import Path
from fonts36 import faces, NAMES
import http.server, subprocess, threading
from playwright.sync_api import sync_playwright

prior='514a978'
changed=['index.html','sw.js','app.js','app.css','launch.css','positions.css','overview.css','breakdown.css']
old={name:subprocess.check_output(['git','show',prior+':'+name]) for name in changed}
class Shell(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        name=self.path.partition('?')[0].lstrip('/') or 'index.html'
        if self.server.previous and name in old:
            data=old[name]
            self.send_response(200)
            self.send_header('Content-Type',self.guess_type(name))
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            super().do_GET()
    def log_message(self,*args): pass

with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Shell)
  server.previous=True
  threading.Thread(target=server.serve_forever,daemon=True).start()
  b=engine.launch()
  p=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(10000)
  def poll(js):
   for _ in range(120):
    if p.evaluate(js):return
    p.wait_for_timeout(100)
   raise AssertionError('Worker did not switch')
  p.goto('http://127.0.0.1:%d/'%server.server_port)
  poll('!!navigator.serviceWorker.controller')
  p.evaluate('caches.open("unrelated")')
  assert p.evaluate('async()=> (await caches.keys()).some(k=>k.endsWith("-36"))')
  p.locator('.primary').tap()
  p.locator('nav [data-go=menu]').tap()
  p.locator('[data-go=scenario]').tap()
  p.locator('[name=cash1]').fill('12.34')
  p.locator('[data-scenario=apply]').tap()
  server.previous=False
  p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
  poll('async()=> (await caches.keys()).some(k=>k.endsWith("-37"))&& !(await caches.keys()).some(k=>k.endsWith("-36"))')
  assert p.evaluate('async()=> (await caches.keys()).includes("unrelated")')
  fonts=p.evaluate('''async()=>{
    const key=(await caches.keys()).find(k=>k.endsWith('-37'));
    const urls=await (await caches.open(key)).keys();
    return urls.map(r=>r.url.split('/').pop()).filter(x=>x.endsWith('.woff2'));
  }''')
  assert sorted(fonts)==sorted(NAMES), fonts
  server.shutdown();server.server_close()
  p.reload()
  faces(p)
  assert p.evaluate('Array.from(document.styleSheets).some(s=>s.href?.endsWith("launch.css?r=37"))')
  assert p.evaluate('Array.from(document.scripts).some(s=>s.src.endsWith("app.js?r=37"))')
  assert p.locator('.localMark img').bounding_box()['width']==200
  p.locator('.primary').tap()
  assert p.evaluate('page==="home" && tx.length===1076 && balanceCents(1)===1234 && balanceCents(3)===44436600 && scenario.positions().length===12')
  assert not p.locator('.dashboard .scenarioBadge').count()
  p.locator('nav [data-go=menu]').tap()
  assert p.locator('.scenarioBadge').inner_text()=='What-if'
  p.locator('[data-go=scenario]').tap()
  p.locator('[name=cash0]').fill('15')
  p.locator('.scStock [name=value]').first.fill('50')
  p.locator('[data-scenario=apply]').tap()
  assert p.evaluate('scenario.enabled && balanceCents(0)===1500 && scenario.positions()[0].cents===5000')
  p.reload()
  p.locator('.primary').tap()
  assert p.evaluate('scenario.enabled && balanceCents(0)===1500 && scenario.positions()[0].cents===5000')
  p.locator('[data-go=group1]').tap()
  p.locator('[data-go=acct3]').tap()
  p.locator('.ivAll').first.evaluate("el=>el.scrollIntoView({block:'center'})")
  p.locator('.ivAll').first.tap()
  p.locator('[data-go=position0]').tap()
  assert p.locator('.positionDetail').is_visible()
  for _ in range(3):p.locator('[data-go=back]').first.tap()
  p.locator('nav [data-go=menu]').tap()
  p.locator('[data-go=scenario]').tap()
  p.locator('[data-scenario=reset]').tap()
  p.reload()
  p.locator('.primary').tap()
  assert p.evaluate('!scenario.enabled && balanceCents(0)===825000')
  print(engine.name,'v36 to v37 offline editor, restore and reset passed',flush=True)
  b.close()
