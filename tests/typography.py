"""python3 work/typography.py   # requires demo on loopback port 48322, Playwright WebKit.
Synthetic 150% text stress scales computed px values in RAM. Contrast includes
solid backgrounds only. 44 px control size is a design target. No screenshots saved.
"""
from playwright.sync_api import sync_playwright
from hashlib import sha256
from collections import defaultdict

URL='http://127.0.0.1:48322/'
TEST=r"""({scale,stress})=>{
 const results=[]
 const saved=[accounts[0][0],accounts[0][1],tx[0][0],tx[0][1]]
 if(stress){
 accounts[0][0]='Lakewood International Everyday Checking'
 accounts[0][1]=12345678.91
 tx[0][0]='Lakeside Neighborhood Coffee Company'
 tx[0][1]=-1234567.89
 }
 expanded=new Set([0,1,2]); reduced=true
 const label=e=>e.dataset.go||e.classList[0]||e.localName
 function lum(color){
  const rgb=color.match(/[\d.]+/g).map(Number)
  if(rgb.length===4 && rgb[3]!==1)return null
  return rgb.slice(0,3).reduce((v,c,i)=>v+[.2126,.7152,.0722][i]*(c<=10?c/3294.6:((c/255+.055)/1.055)**2.4),0)
 }
 const screens=['start','home','activity','insights','explore','menu','search','acct0','acct0:1','acct0:2','acct2','tx0','info7']
 for(const screenName of screens){
  const [key,index]=screenName.split(':')
  page=key;panel=Number(index||0);stack=screens.indexOf(screenName)>5?[{page:'home'}]:[]
  render('update')
  const report=(kind,s)=>results.push([screenName,kind,s])
  if(stress){
   const walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT)
   while(walk.nextNode())walk.currentNode.data=walk.currentNode.data.replace('Alex Reed','Alexandria Montgomery-Wellington').replace(', Alex',', Alexandria Montgomery-Wellington')
  }
  const els=Array.from(app.querySelectorAll('*:not(svg,svg *)'))
  if(scale!==1){
   const sizes=els.map(el=>parseFloat(getComputedStyle(el).fontSize)*scale)
   els.forEach((el,j)=>el.style.setProperty('font-size',sizes[j]+'px','important'))
   if(Math.abs(parseFloat(getComputedStyle(els[0]).fontSize)-sizes[0])>.1)throw Error('scale failed')
  }
  for(const e of els){
   const box=e.getBoundingClientRect()
   if(!box.width||!box.height)continue
   const name=label(e), st=getComputedStyle(e)
   if(e.clientWidth>0 && e.scrollWidth>e.clientWidth+2 && !e.matches('input')) report('overflow',name+' +'+(e.scrollWidth-e.clientWidth))
   if(e.clientHeight>0 && e.scrollHeight>e.clientHeight+2 && ['hidden','clip'].includes(st.overflowY))report('clipped-y',name)
   if(e.matches('button,summary,input:not(label input),label.search,a') && Math.min(box.width,box.height)<43.99)report('target',name+' '+Math.round(box.width)+'×'+Math.round(box.height))
   for(const node of e.childNodes){
    if(node.nodeType!==3||!node.data.trim())continue
    const range=document.createRange();range.selectNodeContents(node)
    for(const r of range.getClientRects()){
     if(r.left< -1||r.right>innerWidth+1) report('edge',name+' '+node.data.trim().slice(0,23))
    }
    if(scale!==1||stress)continue
    let bg=null
    for(let a=e;a;a=a.parentElement){
     const s=getComputedStyle(a)
     if(s.backgroundImage!=='none'||+s.opacity<1)break
     if(s.backgroundColor==='rgba(0, 0, 0, 0)')continue
     bg=lum(s.backgroundColor);break
    }
    const fg=lum(st.color)
    if(bg===null||fg===null)continue
    const ratio=(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)
    const min=parseFloat(st.fontSize)>=(+st.fontWeight>=700?18.67:24)?3:4.5
    report(ratio<min?'contrast':'checked',name+' '+ratio.toFixed(2))
   }
  }
 }
 ;[accounts[0][0],accounts[0][1],tx[0][0],tx[0][1]]=saved
 return results
}"""
if __name__=='__main__':
 with sync_playwright() as pw:
  failures=0
  browser=pw.webkit.launch()
  print('WebKit',browser.version)
  for width,height in [(320,568),(375,812),(430,932)]:
   p=browser.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
   p.route('**/*',lambda route:route.continue_() if route.request.url.startswith(URL) else route.abort())
   resources={}
   p.on('response',lambda r:resources.update({r.url[len(URL):]:r}) if r.url.endswith(('.css','.js','/')) else None)
   p.goto(URL,timeout=10000)
   print(width, {k:sha256(r.body()).hexdigest()[:12] for k,r in resources.items()})
   for scale,stress in ((1,False),(1.5,False),(1,True),(1.5,True)):
    rows=p.evaluate(TEST,dict(scale=scale,stress=stress))
    failures+=sum(kind not in ('checked','target') or (kind=='target' and scale==1 and not stress) for _,kind,_ in rows)
    groups=defaultdict(set)
    for screen,kind,detail in rows:
     if (scale!=1 or stress) and kind=='target': continue
     groups[kind].add(detail if kind in ('target','contrast','checked') else screen+' '+detail)
    print(width,scale,stress,'solid text samples',sum(r[1] in ('checked','contrast') for r in rows))
    for kind,data in groups.items():
     if kind!='checked': print(' ',kind,', '.join(sorted(data)))
   p.context.close()
  browser.close()
  print('Findings including repeated instances:',failures)
  raise SystemExit(int(bool(failures)))
