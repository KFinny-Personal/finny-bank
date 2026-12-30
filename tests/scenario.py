"""Exercise the local scenario branch with synthetic balances and transactions."""
from playwright.sync_api import sync_playwright
import sys
from urllib.parse import urlsplit
url=sys.argv[1]
assert urlsplit(url).hostname in ('127.0.0.1','kfinny-personal.github.io')
fixture="""const checkingSnapshot={names:['Business','Personal','Other','Portfolio','Credit'],values:[null,null,null,null,null],rows:[[1,2,'03/05/2026','TEST',450],[1,3,'03/05/2026','TEST',-100],[1,4,'03/04/2026','OTHER',200],[2,2,'03/03/2026','OTHER',300]]};"""
with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  b=engine.launch()
  p=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers="block")
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda ex:errors.append(ex.name))
  p.route('**/checking.js',lambda r:r.fulfill(body=fixture,content_type='application/javascript'))
  # Exercise custom, empty portfolios independently of the recording preset.
  p.route('**/positions-data.js*',lambda r:r.fulfill(body='const portfolioSeed=[];',content_type='application/javascript'))
  p.goto(url)
  e=p.evaluate;loc=p.locator
  def insets():
   e("document.documentElement.style.cssText='--top:59px;--safe:34px';window.beforeSnapshot=JSON.stringify(checkingSnapshot)")
  insets()
  def tap(s):
   t=loc(s).first
   t.evaluate("m=>m.scrollIntoView({block:'center',behavior:'instant'})")
   t.tap()
  def go(k): tap('[data-go="'+k+'"]')
  def accounts():
   assert e("page==='home' && document.querySelector('main').scrollWidth<=innerWidth")
   assert not loc(".dashboard .tag,.dashboard .scenarioBadge").count()
   assert 'What-if' not in loc('main.dashboard').inner_text()
  def show():
   assert loc('.scenarioBadge').count()==1
   assert e("document.querySelector('main').scrollWidth<=innerWidth")
   assert e("document.querySelector('.scenarioBadge').getBoundingClientRect().y>=59 && document.querySelector('.scenarioBadge').getBoundingClientRect().bottom<=117")
  def edit():
   go('menu')
   assert loc('.menuPage .quickHelp').is_visible()
   assert loc('.menuPage [data-go=scenario]').is_visible()
   active=e("scenario.enabled")
   if active:
    show()
    assert loc('.menuScenario small').inner_text()=='Edits applied'
   else:
    assert not loc('.menuScenario small,.scenarioBadge').count()
   go('scenario')
   if active:show()
  def mode(i):tap('.scMethods label:nth-child('+str(i)+')')
  def apply(value):
   tap('[data-scenario=apply]')
   assert e("page==='home'") and e("balanceCents(3)")==value
   assert e("amountFor([0,1,2])==='$600.00' && JSON.stringify(checkingSnapshot)===beforeSnapshot")
   accounts()
  def fill(name,value):loc('[name='+name+']').last.fill(str(value))
  go('home')
  assert e("amountFor([0,1,2])==='$20,754.00' && amountFor([3])==='$48,120.50' && amountFor([4])==='$215.25'")
  assert not e("/csv|sample balances|View all brokerage accounts/i.test(document.body.innerText)")
  accounts()
  edit()
  for i in range(3):fill('cash'+str(i),100*(i+1))
  mode(3)
  for ticker,v in [('ABC',10),('DEF',20)]:
   tap('[data-scenario=add]');fill('symbol',ticker);fill('value',v)
  apply(3000)
  for n in (5,7,7):
   edit();mode(2);tap('[data-factor="'+str(n)+'"]');apply(3000*n)
  edit();mode(2);fill('factor','1.35');apply(4050)
  edit();mode(1);fill('target','120.01');apply(12001)
  go('group1')
  assert not e("/View all brokerage accounts|csv/i.test(document.body.innerText)")
  go('acct3');show()
  assert loc('.allocation .positionAmount,.allocation .ivTotal b:last-child').all_text_contents()==['$40.00','$80.01','$120.01']
  go('back');go('menu');go('info34');show()
  assert loc('.brokerValue').text_content()=='$120.01'
  tap('[data-broker=portfolio]');show()
  assert loc('.allocation').is_visible()
  go('home');go('group0');go('acct1');go('panel1');show()
  assert e("scenario.series(1).map(x=>x.cents)")==[20000,19650]
  tap('.cashPath summary');e("document.querySelector('main').scrollTop=1000");p.wait_for_timeout(100);show()
  go('back');accounts();edit();mode(3);fill('value','12.37');apply(2237)
  edit();mode(1);fill('target','-2');tap('[data-scenario=apply]')
  assert loc('.scError').is_visible() and e("balanceCents(3)===2237")
  tap('[data-scenario=reset]')
  assert e("!scenario.enabled && !document.querySelector('.scenarioBadge') && amountFor([3])==='$48,120.50' && JSON.stringify(checkingSnapshot)===beforeSnapshot")
  edit();mode(2);fill('base','10');tap('[data-factor="5"]');tap('[data-scenario=apply]')
  assert e("balanceCents(3)===5000")
  go('exit')
  assert e("!scenario.enabled && !profile && !tx.length")
  go('home')
  assert e("scenario.enabled && balanceCents(3)===5000")
  accounts()
  edit()
  assert loc('[name=factor]').input_value()=='5'
  fill('cash0','999')
  p.reload();insets();go('home');accounts()
  assert e("scenario.enabled && balanceCents(3)===5000 && balanceCents(0)===825000")
  edit();tap('[data-scenario=reset]')
  p.reload();insets();go('home');accounts()
  assert e("!scenario.enabled && balanceCents(3)===4812050")
  e("window.beforeSnapshot=JSON.stringify(checkingSnapshot)")
  edit();fill('cash0','123.45')
  assert '$12,627.45' in loc('.scPreview').inner_text()
  tap('[data-scenario=apply]')
  assert e("amountFor([0,1,2])==='$12,627.45'")
  p.reload();insets();go('home');accounts()
  assert e("balanceCents(0)===12345 && amountFor([0,1,2])==='$12,627.45'")
  edit();assert loc('[name=cash0]').input_value()=='123.45'
  tap('[data-scenario=apply]');go('hide');edit()
  assert loc('#scenarioEditor input').count()==0
  go('hide');assert loc('[name=cash0]').input_value()=='123.45'
  tap('[data-scenario=reset]')
  assert e("amountFor([0,1,2])==='$20,754.00' && JSON.stringify(checkingSnapshot)===beforeSnapshot")
  assert not errors,errors
  print(engine.name,'passed scenario, stock allocations, cash series, scroll, reset and exit',flush=True)
  b.close()
