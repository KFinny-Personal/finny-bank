"""Verify real font files, selection, and Menu on a fresh mobile session."""
import hashlib
from pathlib import Path
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

# The original unmodified WOFF2s, in CSS weight order.
FONTS = {
    300: ('lt', '63673faef8532b2789dee1ac7534f87b1a6a249590acc7da8644beda141794fc'),
    400: ('rg', '631f3b6267a831a8d67c45e480b5d5a2601f10ff8708bcf3a45a41b377a129cc'),
    600: ('sbd','ab9d8c97b35ed86b6224aca911aa304a0d7dbcbd28e00a4c6585b96e28ed30ba'),
    700: ('bd', '6bc7e16d4b6822a6867d7dd9f9d29f5fd77cd803750b0fe38a92309d9eb00704'),
}
NAMES = {f'wellsfargosans-{suffix}.woff2': digest for suffix, digest in FONTS.values()}

def faces(p):
    # check() alone passes if a family was never registered.
    actual = p.evaluate("""async () => {
      const loaded=[];
      for (const w of [300,400,600,700]) {
        const matching = await document.fonts.load(w+' 24px "Wells Fargo Sans"', 'Accounts $012.34');
        for (const face of matching) loaded.push([Number(face.weight),face.status]);
      }
      return loaded;
    }""")
    assert actual == [[w,'loaded'] for w in FONTS], actual

def inspect(p, selector):
    assert p.locator(selector).count()
    assert p.locator(selector).evaluate_all("""nodes=>nodes.every(el=>
      getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g,'')==='Wells Fargo Sans')"""), selector

def verify(engine, url):
    browser = engine.launch()
    p = browser.new_page(viewport=dict(width=430,height=932),device_scale_factor=3,
                         is_mobile=True,has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(12000)
    requests, errors = [], []
    p.on('pageerror', lambda e: errors.append(e.name))
    p.on('response', lambda r: requests.append(r) if r.url.endswith('.woff2') else None)
    p.goto(url)
    p.evaluate("document.documentElement.style.cssText='--top:59px;--safe:34px'")
    assert p.evaluate("localStorage.getItem('finny-bank:local-appearance:1')") is None
    faces(p)
    inspect(p, '#welcomeGreeting')
    p.locator('.primary').tap()
    inspect(p, '.dashboard header h1, .dashboard .summary, .bottom-nav button')
    assert not p.locator('.dashboard .scenarioBadge,.dashboard .tag').count()
    p.locator('nav [data-go=menu]').tap()
    inspect(p, '.menuScenario')
    assert p.locator('.menuPage .scenarioBadge').inner_text()=='What-if'
    assert p.locator('.menuScenario').is_visible()
    assert not errors, errors
    received = {Path(urlsplit(r.url).path).name:hashlib.sha256(r.body()).hexdigest() for r in requests}
    assert received == NAMES, list(received)
    browser.close()
    print(engine.name,'four exact WOFF2 digests, active faces and Menu passed',flush=True)

if __name__=='__main__':
    url=sys.argv[1]
    assert url.startswith(('http://127.0.0.1:', 'https://kfinny-personal.github.io/finny-bank/'))
    with sync_playwright() as pw:
        for engine in (pw.webkit,pw.chromium):
            verify(engine,url)
