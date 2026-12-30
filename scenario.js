// Store only applied public preview inputs. Recompute cents on every open.
const scenario = (() => {
  const storageKey="finny-bank:what-if:v1";
  let active;
  const blank=()=>({cash:["","",""],mode:"target",target:"",factor:"",base:"",stocks:[]});
  // Never attach the public scenario to a private history link.
  const seed=()=>profile?.preview && typeof portfolioSeed!=="undefined" ? portfolioSeed : [];
  const seedTotal=()=>seed().reduce((sum,p)=>sum+p.cents,0);
  const baseline=()=>seedTotal() || profile.values[3];
  function positions(){
    const source=seed();
    const rows=active?.holdings.length ? active.holdings : source;
    return rows.map(({symbol,cents})=>{
      const ref=source.find(row=>row.symbol===symbol);
      if(!ref) return {symbol,name:symbol,kind:"stock",cents,shares:null,priceCents:null,gainCents:null,dayCents:null};
      const scale=ref.cents ? cents/ref.cents : 0;
      return {...ref,cents,
        shares:ref.shares==null?null:Math.round(ref.shares*scale*1e6)/1e6,
        gainCents:ref.gainCents==null?null:Math.round(ref.gainCents*scale),
        dayCents:ref.dayCents==null?null:Math.round(ref.dayCents*scale)};
    });
  }
  function draft(){
    const data=active ? structuredClone(active.input) : blank();
    if(seed().length && !data.stocks.length){
      if(data.mode==="target" && !data.target) data.mode="stocks";
      if(data.mode==="factor" && data.base){
        data.mode="stocks";
        data.base=data.factor="";
      }
      data.stocks=positions().map(p=>({symbol:p.symbol,value:(p.cents/100).toFixed(2)}));
    }
    return data;
  }
  const limit=999999999999;
  function cents(v) {
    const text=String(v??"").trim().replace(/^\$\s*(?=[\d.])/,"").replace(/^\.(?=\d)/,"0.");
    if(!text) return null;
    if(!/^(?:\d{1,10}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(text))
      throw Error("Use a positive dollar amount or zero, with up to two decimal places.");
    const [whole,part=""]=text.replaceAll(",","").split(".");
    return check(Number(whole)*100+Number(part.padEnd(2,"0")));
  }
  function check(n){
    if(!Number.isSafeInteger(n)||n<0||n>limit) throw Error("Enter a value below $10 billion.");
    return n;
  }
  function allocate(stocks,total,original){
    if(!stocks.length || !total) return stocks.map(x=>({...x,cents:0}));
    if(!original) throw Error("Add at least one stock with a positive starting value.");
    const denominator=BigInt(original);
    const allocations=stocks.map((entry,k)=>{
      const product=BigInt(entry.cents)*BigInt(total);
      return {k,symbol:entry.symbol,cents:Number(product/denominator),remainder:Number(product%denominator)};
    });
    const pennies=total-allocations.reduce((n,v)=>n+v.cents,0);
    const priority=allocations.slice().sort((a,b)=>b.remainder-a.remainder||a.k-b.k);
    for(let i=0;i<pennies;i++)priority[i].cents++;
    return allocations.map(({symbol,cents})=>({symbol,cents}));
  }
  function clearOldViews(){
    for(const frames of [stack,...Object.values(savedTabs).map(t=>t.stack)])
      for(const frame of frames) frame.parent=null;
  }
  function calculate(data){
    const input={...blank(),...structuredClone(data)};
    if(!Array.isArray(input.cash)||input.cash.length!==3||!["stocks","factor","target"].includes(input.mode))
      throw Error("Check the three cash fields and choose a portfolio method.");
    const cash=input.cash.map(cents);
    const symbols=new Set();
    const stocks=input.stocks.map(row=>{
      const symbol=row.symbol.trim().toUpperCase(),value=cents(row.value);
      if(!/^[A-Z][A-Z0-9.-]{0,11}$/.test(symbol)||symbols.has(symbol)||value===null)
        throw Error("Give each stock a unique symbol and a dollar value.");
      symbols.add(symbol);
      return {symbol,cents:value};
    });
    const original=check(stocks.reduce((sum,s)=>sum+s.cents,0));
    let target;
    if(input.mode==="stocks"){
      if(!stocks.length) throw Error("Add a stock first.");
      target=original;
    } else if(input.mode==="factor"){
      // The published seed is 5×. Shortcuts refer to the recorded basis,
      // independent of the last applied target or multiplier.
      const base=seed().length && !input.base ? seedTotal()/5 :
        stocks.length ? original : cents(input.base)??profile.values[3];
      if(base==null) throw Error("Enter a starting investment value or add stocks.");
      const factor=String(input.factor).trim().replace(/^\.(?=\d)/,"0.");
      if(!/^\d{1,5}(\.\d{1,4})?$/.test(factor)||Number(factor)<=0)
        throw Error("Use a positive multiplier with up to four decimal places.");
      const [whole,fraction=""]=factor.split(".");
      const units=BigInt(whole+fraction.padEnd(4,"0"));
      target=check(Number((BigInt(base)*units+5000n)/10000n));
    } else {
      target=cents(input.target);
      if(target===null&&stocks.length) throw Error("Enter a target or choose Stocks.");
    }
    if(target===null&&cash.every(v=>v===null)) throw Error("Enter a value or choose Reset.");
    const holdings=stocks.length ? allocate(stocks,target,original) :
      target!=null ? allocate(seed(),target,seedTotal()) : [];
    return {input,values:[...cash,target],holdings};
  }
  function restore(){
    active=null;
    if(!profile?.preview) return;
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey));
      const text=v=>typeof v==="string";
      if(!saved || !Array.isArray(saved.cash) || !saved.cash.every(text) ||
         !Array.isArray(saved.stocks) || !saved.stocks.every(s=>s && text(s.symbol) && text(s.value)) ||
         ![saved.target,saved.factor,saved.base].every(text)) return;
      const {cash,mode,target,factor,base,stocks}=saved;
      if((mode!=="factor" && (factor || base)) || (mode!=="target" && target) ||
         (stocks.length && base)) return;
      active=calculate({cash,mode,target,factor,base,stocks:stocks.map(({symbol,value})=>({symbol,value}))});
    } catch {
      // An invalid or inaccessible saved draft must never block opening accounts.
      active=null;
    }
  }
  function apply(data){
    const next=calculate(data);
    if(profile?.preview){
      try {
        const payload=JSON.stringify(next.input);
        localStorage.setItem(storageKey,payload);
        if(localStorage.getItem(storageKey)!==payload) throw Error();
      }
      catch { throw Error("Couldn’t save changes on this device. Check site storage and try again."); }
    }
    active=next;
    clearOldViews();
  }
  function close(){active=null;clearOldViews()}
  function reset(){
    if(profile?.preview){
      try {
        localStorage.removeItem(storageKey);
        if(localStorage.getItem(storageKey)!==null) throw Error();
      }
      catch { throw Error("Couldn’t reset saved amounts. Check site storage and try again."); }
    }
    close();
  }
  function holdingsView(){
    const rows=positions();
    if(!rows.length) return '<p>Holdings and historical prices unavailable.</p>';
    if(typeof button==="function") return '<section class="allocation subPositions"><h3>Holdings</h3>'+
      rows.map((h,index)=>button("position"+index,"<strong>"+escapeText(h.symbol)+"</strong><span>"+price(h.cents/100)+"</span>","subPosition")).join("")+
      button("holdings","See all holdings","allPositions")+"</section>";
    return '<div class="allocation"><h3>Holdings</h3>'+rows.map(h=>
      '<div><b>'+escapeText(h.symbol)+'</b><span>'+price(h.cents/100)+'</span></div>').join("")+
      '<div><b>Portfolio total</b><b>'+amountFor([3])+'</b></div><p>Historical prices unavailable.</p></div>';
  }
  function series(id) {
    let total=active?.values[id];
    if(total==null||id>1)return [];
    const points=[];
    for(const row of entriesFor(id)){
      if(points.at(-1)?.day!==row[4])points.push({day:row[4],cents:total});
      total-=row[6].cents;
    }
    return points;
  }
  function chart(id){
    if(!active||id>1) return "";
    const points=series(id);
    if(!points.length||hide) return "<p>Balance history unavailable.</p>";
    const sample=points.slice().reverse();
    const hi=Math.max(...sample.map(p=>p.cents)),lo=Math.min(...sample.map(p=>p.cents));
    const line=sample.map((p,j)=>[j*334/Math.max(1,sample.length-1),65-60*(p.cents-lo)/Math.max(1,hi-lo)].join(",")).join(" ");
    return '<section class="cashPath"><h3>Cash by posting date</h3><p>Starting from your amount on the last posted date, earlier values reverse later activity. Actual daily balances are unavailable.</p>'+
      '<svg viewBox="0 0 334 70" aria-hidden="true"><polyline fill="none" stroke="#644795" stroke-width="2" points="'+line+'"/></svg>'+
      '<details><summary>View all dates</summary>'+points.map(p=>'<div><span>'+p.day+'</span><b>'+price(p.cents/100)+'</b></div>').join("")+'</details></section>';
  }
  return {draft,positions,baseline,get isPortfolio(){return !!seed().length},calculate,apply,restore,close,reset,holdingsView,chart,series,
    get enabled(){return !!active},value(id){return active?.values[id]??(id===3?baseline():profile.values[id])}};
})();
