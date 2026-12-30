"""QA_ROOT=. python3 tests/upgrade_test.py. Local, isolated Playwright test."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib, os, subprocess, threading, json, sys, re, socket
from playwright.sync_api import sync_playwright

ROOT=Path(os.getenv('QA_ROOT',Path(__file__).resolve().parents[1])).resolve()
def git(*args):
    return subprocess.check_output(['git','-C',str(ROOT),*args])
prior=git('rev-parse','c2142ac^{commit}').decode().strip()
files=[k for k in git('ls-tree','--name-only',prior).decode().splitlines() if Path(k).suffix in ('.html','.js','.css','.svg','.webmanifest','.png','.woff2')]
old={f:git('show',prior+':'+f) for f in files}
fonts=sorted(f.name for f in ROOT.glob('lato-*.woff2'))
new={f:(ROOT/f).read_bytes() for f in files+fonts+['checking.js']}
shell=['','index.html','app.js','app.css','icons.js','portfolio.js','portfolio.css','landscape.svg','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
digest=lambda data:hashlib.sha256(data).hexdigest()
fingerprint=lambda data:digest(json.dumps({k:digest(v) for k,v in data.items()},sort_keys=True).encode())
types={'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'}
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        server=self.server
        if server.off:
            self.connection.shutdown(socket.SHUT_RDWR)
            return
        path=self.path.removeprefix('/demo/') or 'index.html'
        if path not in server.data or path==server.missing:
            server.failures.append(path)
            self.send_error(404)
            return
        content=server.data[path]
        self.send_response(200)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(content)))
        self.send_header('Content-Type',types.get(Path(path).suffix,'text/plain'))
        self.end_headers()
        # Install cancellation may abort still-pending parallel requests after the injected 404.
        try:
            self.wfile.write(content)
        except (BrokenPipeError, ConnectionResetError):
            pass

def bounded(p,expression):
    return p.evaluate("""Promise.race([
       (""" + expression + """),
       new Promise((_,reject)=>setTimeout(()=>reject(new Error('worker timeout')),7000))
    ])""")

def poll(p,test):
    for _ in range(120):
        if p.evaluate(test):return
        p.wait_for_timeout(50)
    raise AssertionError('timed out checking '+test)

def check(p,server,expected):
    server.off=True
    try:
        response=p.reload(wait_until='load')
        assert response.ok and response.from_service_worker, 'offline document response'
        p.locator('main button' if expected is old else 'main .unlock').first.wait_for()
        assert p.title()==re.search(r'<title>(.*?)</title>',expected['index.html'].decode()).group(1)
        paths=[('checking.js' if f=='portfolio.js' and expected is new else f) for f in shell]+fonts
        hashes=p.evaluate("""files=>Promise.all(files.map(async file=>{
            const response=await fetch('./'+file,{cache:'no-store'})
            if(!response.ok)throw Error(file)
            const bytes=await crypto.subtle.digest('SHA-256',await response.arrayBuffer())
            return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
        }))""",paths)
        bad=[f for f,h in zip(paths,hashes) if h!=digest(expected[f or 'index.html'])]
        assert not bad, 'wrong offline files '+str(bad)
    finally:
        server.off=False

def run(browser,broken):
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        server.data,server.off,server.missing,server.failures=old,False,None,[]
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}/demo/'
        ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
        p=ctx.new_page()
        p.set_default_timeout(8000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        try:
            p.goto(base)
            poll(p,"!!navigator.serviceWorker.controller")
            poll(p,"navigator.serviceWorker.controller.state==='activated'")
            check(p,server,old)
            previous=p.evaluate('caches.keys()')
            assert len(previous)==1
            preserve=['unrelated','tarn-demo-'+base+'nested/-03','finny-bank-demo-'+base+'nested/-03']
            for name in preserve:
                p.evaluate('async key=>{await caches.open(key)}',name)
            server.data=new
            if broken:
                server.missing='lato-400.woff2'
                bounded(p,"navigator.serviceWorker.ready.then(async r=>{try{await r.update()}catch{}})")
                for _ in range(100):
                    if server.missing in server.failures: break
                    p.wait_for_timeout(50)
                assert server.missing in server.failures,'missing asset not requested'
                poll(p,'async()=>!(await navigator.serviceWorker.ready).installing')
                check(p,server,old)
                print('  failed update retained all previous assets',flush=True)
                server.missing=None
            bounded(p,"""(async()=>{window.previousWorker=navigator.serviceWorker.controller;
                const r=await navigator.serviceWorker.ready; await r.update()})()""")
            poll(p,"navigator.serviceWorker.controller!==window.previousWorker && navigator.serviceWorker.controller?.state==='activated'")
            check(p,server,new)
            print('  offline upgrade bytes matched',len(shell)+len(fonts),'URLs',flush=True)
            current=p.evaluate('caches.keys()')
            assert not errors,errors
            assert set(preserve)<=set(current),'unrelated cache deleted'
            assert not set(previous).intersection(current) and len(current)==len(preserve)+1,('stale or extraneous cache',current)
        finally:
            ctx.close()
            server.shutdown()

if __name__=='__main__':
    print('Source',prior,'candidate snapshot SHA256',fingerprint(new),flush=True)
    failed=0
    with sync_playwright() as pw:
        for engine in (pw.chromium,pw.webkit):
            browser=engine.launch()
            for broken in (False,True):
                print(engine.name,browser.version,'recovery' if broken else 'normal',flush=True)
                try:
                    run(browser,broken)
                    print('PASS',flush=True)
                except Exception as e:
                    failed+=1
                    print('FAIL',repr(e),flush=True)
            browser.close()
    sys.exit(int(bool(failed)))
