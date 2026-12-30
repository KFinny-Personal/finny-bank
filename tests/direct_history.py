"""Fresh no-file checking flow. Usage: python3 tests/direct_history.py BASE_URL"""
import struct
import sys
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, Error


def check(condition, label):
    if not condition:
        raise AssertionError(label)


def verify(browser, url, stop=None):
    engine = browser.browser_type.name
    ctx = browser.new_context(viewport={"width":430, "height":932}, device_scale_factor=3,
                              is_mobile=True, has_touch=True, reduced_motion="reduce")
    p = ctx.new_page()
    p.set_default_timeout(8500)
    problems = []
    origin = urlsplit(url).netloc
    ctx.on("request", lambda r: problems.append("external request") if
           urlsplit(r.url).netloc not in ("",origin) else None)
    p.on("pageerror", lambda _: problems.append("script error"))
    p.on("response", lambda r: problems.append("HTTP error") if r.status >= 400 else None)
    p.on("filechooser", lambda _: problems.append("file chooser"))
    main = p.locator("#app > main:not([inert])")
    rows = main.locator("button.ledger")
    phase = "startup"

    def show(selector):
        main.locator(selector).first.wait_for(state="visible")
        check(main.evaluate("el=>el.scrollWidth<=430"), "horizontal overflow")

    def tap(el):
        el.first.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        el.first.tap()

    def go(key):
        tap(main.locator('[data-go="' + key + '"]'))

    def enter():
        p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
        show(".primary")
        check(p.evaluate("""() => {
          const s=getComputedStyle(document.documentElement);
          return innerWidth===430 && innerHeight===932 && devicePixelRatio===3 &&
            s.getPropertyValue('--top').trim()==='59px' && s.getPropertyValue('--safe').trim()==='34px'
        }"""), "viewport or safe area")
        tap(main.locator(".primary"))
        show("[data-go=group0]")
        if main.locator("[data-go=group0]").get_attribute("aria-expanded") == "false":
            go("group0")
        show(".balanceRow[data-go=acct1]")

    def account(index, count, masked=False):
        nonlocal phase
        phase = "checking " + str(index)
        go("acct" + str(index))
        show(".entries button.ledger")
        check(rows.count()==min(count,30), "recent count")
        key = rows.first.get_attribute("data-go")
        check(rows.first.locator("strong").evaluate("e=>e.textContent.includes('••')")==masked,
              "ledger masking")
        tap(rows)
        show(".receipt .total")
        check(p.evaluate("key=>page===key", key), "wrong receipt")
        check(main.locator(".receipt .total").evaluate("e=>e.textContent.includes('••')")==masked,
              "detail masking")
        go("back")
        show(".entries button.ledger")
        go("more"+str(index))
        show(".fullList button.ledger")
        check(rows.count()==count, "full count")
        check(rows.first.get_attribute("data-go")==key, "list order")
        check(rows.evaluate_all("""(els,id)=>els.every(el=>tx[Number(el.dataset.go.slice(2))][3]===id)
              && new Set(els.map(el=>el.dataset.go)).size===els.length""", index), "mapping")
        go("back")
        show(".entries button.ledger")
        go("back")
        show(".balanceRow[data-go=acct0]")

    try:
        p.goto(url)
        enter()
        check(struct.unpack(">II",p.screenshot()[16:24])==(1290,2796), "capture size")
        account(0,111)
        account(1,965)
        go("hide")
        account(0,111,True)
        go("exit")
        phase = "exit"
        show(".primary")
        check(p.evaluate("tx.length===0 && !hide && !stack.length"), "exit reset")
        enter()
        account(1,965)
        phase = "online reload"
        p.wait_for_function("()=>!!navigator.serviceWorker?.controller")
        p.reload()
        enter()
        account(0,111)
        check(not problems, "browser errors")
        print(engine, "fresh, both checking lists (111/965), detail, masking, exit, reopen and reload passed", flush=True)
        phase = "offline reload"
        if engine=="webkit" and stop is None:
            print(engine,"hosted online test only. Test offline against a stopped local origin.",flush=True)
            return True
        if stop: stop()
        else: ctx.set_offline(True)
        response = p.reload()
        check(response and response.ok and (stop is not None or response.from_service_worker), "offline response")
        if not stop: check(p.evaluate("!navigator.onLine"), "offline emulation")
        enter()
        account(0,111)
        account(1,965)
        check(not problems, "browser errors")
        print(engine, "offline reload and both accounts passed", flush=True)
        return True
    except (Error, AssertionError) as exc:
        print(engine, phase, "failed", str(exc) if isinstance(exc,AssertionError) else type(exc).__name__,
              sorted(set(problems)),flush=True)
        return False
    finally:
        ctx.close()


if __name__ == "__main__":
    target = sys.argv[1]
    parsed = urlsplit(target)
    check(parsed.scheme in ("http","https") and parsed.netloc and not
          (parsed.fragment or parsed.username or parsed.password), "public base URL required")
    results = []
    with sync_playwright() as pw:
        for backend in (pw.webkit,pw.chromium):
            b = backend.launch()
            try:
                if backend.name=="webkit" and parsed.hostname=="127.0.0.1":
                    import http.server, threading
                    class Quiet(http.server.SimpleHTTPRequestHandler):
                        def log_message(self,*args): pass
                    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Quiet)
                    threading.Thread(target=server.serve_forever,daemon=True).start()
                    def shutdown():
                        server.shutdown()
                        server.server_close()
                    try:
                        results.append(verify(b,"http://127.0.0.1:%d/"%server.server_port,shutdown))
                    finally:
                        shutdown()
                else: results.append(verify(b,target))
            finally:
                b.close()
    sys.exit(0 if all(results) else 1)
