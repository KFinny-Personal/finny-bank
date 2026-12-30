"""Exercise the local scenario branch with synthetic balances and transactions."""
from playwright.sync_api import sync_playwright
import sys
from urllib.parse import urlsplit
url=sys.argv[1]
assert urlsplit(url).hostname=='127.0.0.1'
fixture="""const checkingSnapshot={names:['Business','Personal','Other','Portfolio','Credit'],values:[null,null,null,null,null],rows:[[1,2,'03/05/2026','TEST',450],[1,3,'03/05/2026','TEST',-100],[1,4,'03/04/2026','OTHER',200],[2,2,'03/03/2026','OTHER',300]]};"""
with sync_playwright() as pw:
 for engine in (pw.webkit,pw.chromium):
  b=engine.launch()
  p=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers="block")
  p.set_default_timeout(4000)
  errors=[]
  p.on('pageerror',lambda ex:errors.append(ex.name))
  p.route('**/checking.js',lambda r:r.fulfill(body=fixture,content_type='application/javascript'))
  p.goto(url)
  e=p.evaluate;loc=p.locator
  e("document.documentElement.style.cssText='--top:59px;--safe:34px';window.beforeSnapshot=JSON.stringify(checkingSnapshot)")
  def tap(s):
   t=loc(s).first
   t.evaluate("m=>m.scrollIntoView({block:'center',behavior:'instant'})")
   t.tap()
  def go(k): tap('[data-go="'+k+'"]')
  def show():
   assert loc('.scenarioBadge').count()==1
   assert e("document.querySelector('main').scrollWidth<=innerWidth")
   assert e("document.querySelector('.scenarioBadge').getBoundingClientRect().y>=59 && document.querySelector('.scenarioBadge').getBoundingClientRect().bottom<=117")
  def edit():
   go('menu');go('scenario')
  def mode(i):tap('.scMethods label:nth-child('+str(i)+')')
  def apply(value):
   tap('[data-scenario=apply]')
   assert e("page==='home'") and e("balanceCents(3)")==value
   assert e("amountFor([0,1,2])==='$600.00' && JSON.stringify(checkingSnapshot)===beforeSnapshot")
   show()
  def fill(name,value):loc('[name='+name+']').last.fill(str(value))
  go('home');edit()
  for i in range(3):fill('cash'+str(i),100*(i+1))
  mode(3)
  for ticker,v in [('ABC',10),('DEF',20)]:
   tap('[data-scenario=add]');fill('symbol',ticker);fill('value',v)
  apply(3000)
  for n in (5,7,7):
   edit();mode(2);tap('[data-factor="'+str(n)+'"]');apply(3000*n)
  edit();mode(2);fill('factor','1.35');apply(4050)
  edit();mode(1);fill('target','120.01');apply(12001)
  go('group1');go('acct3');show()
  assert loc('.allocation div b:last-child,.allocation div span').all_text_contents()==['$40.00','$80.01','$120.01']
  go('back');go('info34');show()
  assert loc('.brokerValue').text_content()=='$120.01'
  tap('[data-broker=portfolio]');show()
  assert loc('.allocation').is_visible()
  go('home');go('group0');go('acct1');go('panel1');show()
  assert e("scenario.series(1).map(x=>x.cents)")==[20000,19650]
  tap('.cashPath summary');e("document.querySelector('main').scrollTop=1000");p.wait_for_timeout(100);show()
  go('back');show();edit();mode(3);fill('value','12.37');apply(2237)
  edit();mode(1);fill('target','-2');tap('[data-scenario=apply]')
  assert loc('.scError').is_visible() and e("balanceCents(3)===2237")
  tap('[data-scenario=reset]')
  assert e("!scenario.enabled && !document.querySelector('.scenarioBadge') && amountFor([3])==='—' && JSON.stringify(checkingSnapshot)===beforeSnapshot")
  edit();mode(2);fill('base','10');tap('[data-factor="5"]');tap('[data-scenario=apply]')
  assert e("balanceCents(3)===5000")
  go('exit');go('home')
  assert e("!scenario.enabled && balanceCents(3)==null")
  assert not errors,errors
  print(engine.name,'passed scenario, stock allocations, cash series, scroll, reset and exit',flush=True)
  b.close()
