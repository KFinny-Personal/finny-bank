"""From repository root, check a warm Pages 32 installation against the working candidate."""
from pathlib import Path
import http.server, subprocess, threading
from playwright.sync_api import sync_playwright

prior='bfda0acdd071d9669a8a7eef951d5eda9afc0273'
changed=['index.html','sw.js','app.js','scenario.js','scenario-editor.js','appearance.js','support.js']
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
  assert p.evaluate('async()=> (await caches.keys()).some(k=>k.endsWith("-32"))')
  server.previous=False
  p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
  poll('async()=> (await caches.keys()).some(k=>k.endsWith("-33"))&& !(await caches.keys()).some(k=>k.endsWith("-32"))')
  assert p.evaluate('async()=> (await caches.keys()).includes("unrelated")')
  server.shutdown();server.server_close()
  p.reload()
  assert p.locator('.localMark img').bounding_box()['width']==200
  p.locator('.primary').tap()
  assert p.evaluate('page==="home" && tx.length===1076 && balanceCents(3)===4812050')
  p.locator('nav [data-go=menu]').tap()
  p.locator('[data-go=scenario]').tap()
  p.locator('[name=cash0]').fill('15')
  p.locator('[data-scenario=apply]').tap()
  assert p.evaluate('scenario.enabled && balanceCents(0)===1500')
  p.reload()
  p.locator('.primary').tap()
  assert p.evaluate('scenario.enabled && balanceCents(0)===1500')
  p.locator('.scenarioEdit').tap()
  p.locator('[data-scenario=reset]').tap()
  p.reload()
  p.locator('.primary').tap()
  assert p.evaluate('!scenario.enabled && balanceCents(0)===825000')
  print(engine.name,'v32 to v33 offline editor, restore and reset passed',flush=True)
  b.close()
