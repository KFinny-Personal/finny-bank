// Shared brokerage chrome. What-if stays visible while scrolling and editing.
function brokerageHeader(detail=false) {
  return '<div class="investBar">' +
    button('back','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="'+(detail?'M4 4l16 16M20 4 4 20':'m17 2-10 10 10 10')+'"/></svg>', 'ivBack','aria-label="Back"')+
    button('search',i('search')+'Need help?<span>'+helpBubble()+'<b class="noticeCount" aria-hidden="true">2</b></span>','quickHelp')+
    '<span class="scenarioBadge">What-if</span>'+
    alertsButton()+button('exit','Sign off','ivExit')+'</div>';
}

const investmentUI = (() => {
  const terms=[
    [['1 month','10/31/2026 – 11/30/2026'],['3 months','08/31/2026 – 11/30/2026'],['Quarter-to-date','09/30/2026 – 12/28/2026'],['Year-to-date','12/31/2025 – 12/28/2026']],
    [['1 year','Trailing 12 months'],['3 years','Annualized'],['5 years','Annualized'],['10 years','Annualized']]
  ];
  function termRows(long){
    return terms[long].map(([label,period])=>'<div class="ivTerm"><div>'+label+'<small>'+period+'</small></div><span aria-label="Return unavailable">—</span></div>').join('');
  }
  function choices(name,labels,selected=0){
    return '<div class="ivChoices '+name+'">'+labels.map((s,k)=>'<button type="button" data-choice="'+name+'" aria-pressed="'+(k===selected)+'"><span>'+s+'</span></button>').join('')+'</div>';
  }
  function heading(label,help){
    return '<h2>'+label+'<button type="button" class="ivInfo" data-explain="'+help+'" aria-label="About '+label+'">'+i('info')+'</button></h2>';
  }
  // A visual trace of the supplied balances chart. No dated prices are inferred.
  function balances(){
    const cash = scenario.positions().find(p=>p.kind==='cash');
    const curve='M0 17 C15 17 26 14 39 17 S70 17 81 20 S105 31 116 23 S132 21 147 14 S171 14 189 8 S211 7 226 4 S246 10 261 8 S289 10 311 5';
    return '<section class="ivBalances">'+heading('Balances','The line follows the recording. It does not show calculated historical balances.')+
      '<div class="ivCard"><div class="ivPlot">'+(hide?'':`<svg viewBox="-2 0 320 142" aria-label="Recorded balance trend, normalized" role="img" preserveAspectRatio="none">
      <defs><linearGradient id="ivArea" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#a744b1" stop-opacity=".34"/><stop offset="1" stop-color="#a744b1" stop-opacity="0"/></linearGradient></defs>
      <path d="${curve} V142 H0Z" fill="url(#ivArea)"/><path d="${curve}" stroke="#a040b0" stroke-width="2" fill="none"/><circle cx="311" cy="5" r="4" fill="#a040b0"/></svg>
      <div class="ivMonths"><span>Nov</span><span>Jan<br>2026</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>`)+
      '</div><div class="ivTrend">Recorded shape <span>What-if history unavailable</span></div>'+
      '<div class="ivFunds"><button disabled>'+i('banknote')+' Add funds</button><button disabled>'+i('wallet')+' Withdraw funds</button></div>'+
      '<div class="ivLine">Brokerage cash<strong>'+(cash?price(cash.cents/100):'—')+'</strong></div>'+
      '<div class="ivLine">Available for withdrawal<strong>—</strong></div>'+
      '<details data-iv="balance"><summary>See balance details</summary><div class="ivLine">Total account value<strong>'+amountFor([3])+'</strong></div>'+button('holdings','See all holdings','ivJump')+'</details></div></section>';
  }
  function income(){
    return '<section class="ivIncome">'+heading('Estimated income','No forecast is available for these What-if positions.')+
      '<div class="ivCard">'+choices('ivRange',['3 months','6 months','12 months'])+
      choices('ivFormat',['Chart','Table'])+'<div class="ivIncomePanel"></div>'+
      '<div class="ivForecast">'+['Next month','Next 3 months','Estimated annual income'].map(s=>'<div class="ivLine">'+s+'<strong>—</strong></div>').join('')+'</div>'+
      '<details data-iv="income"><summary>See estimated income details</summary><p>Future distributions are unavailable for this snapshot.</p></details></div>'+
      '<details class="ivCard ivRealized" data-iv="realized"><summary>Realized gain &amp; loss'+i('chevron-right')+'</summary><p>Sales and realized gains are unavailable.</p></details></section>';
  }
  function render(){
    const account=profile.preview?'Finny Bank brokerage':accounts[3];
    const periods=choices('ivHorizon',['Short term','Long term']);
    return brokerageHeader()+'<div class="ivSummary"><h1>'+account+'</h1><div>Portfolio snapshot</div>'+
      '<div class="ivLabel">Total account value</div><div class="ivValue">'+amountFor([3])+'</div>'+
      '<div class="ivChange"><span>—</span> Day change</div></div>'+
      '<div class="ivSheet"><div class="ivLinks">'+
      '<button type="button" data-jump aria-current="page">Portfolio</button><button type="button" disabled><small>New</small>Trade &amp;<br>quotes</button>'+
      button("info36","Market<br>research")+button('scenario','Manage')+'</div>'+
      '<div class="ivOverview"><details class="ivCustomize" data-iv="custom"><summary>Customize</summary>'+
      ['Performance','Balances','Estimated income'].map((label,k)=>'<label><input type="checkbox" data-section="'+k+'" checked> '+label+'</label>').join('')+'</details>'+
      '<section class="ivPerformance">'+heading('Performance','The recording doesn’t provide the historical cash flows needed to calculate What-if returns.')+
      '<div class="ivCard">'+periods+'<div class="ivTerms">'+termRows(0)+'</div></div></section>'+
      balances()+income()+investmentBreakdown()+'</div></div>';
  }
  const selected=(main,group)=>[...main.querySelectorAll('[data-choice="'+group+'"]')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
  function update(main){
    main.querySelector('.ivTerms').innerHTML=termRows(selected(main,'ivHorizon'));
    const n=[3,6,12][selected(main,'ivRange')];
    const panel=main.querySelector('.ivIncomePanel');
    panel.innerHTML=selected(main,'ivFormat') ? Array.from({length:n},(_,k)=>'<div class="ivLine">Month '+(k+1)+'<strong>—</strong></div>').join('') :
      '<p>No income estimates for the next '+n+' months.</p>';
    main.querySelectorAll('[data-section]').forEach((box,k)=>{
      main.querySelector(['.ivPerformance','.ivBalances','.ivIncome'][k]).hidden=!box.checked;
    });
  }
  function save(main){
    if(!main?.classList.contains('investmentPage'))return;
    return {
      open:[...main.querySelectorAll('details[open][data-iv]')].map(el=>el.dataset.iv),
      selected:[...main.querySelectorAll('[data-choice]')].map(el=>el.getAttribute('aria-pressed')),
      sections:[...main.querySelectorAll('[data-section]')].map(el=>el.checked)
    };
  }
  function init(main,state){
    if(state){
      main.querySelectorAll('[data-iv]').forEach(el=>el.open=state.open.includes(el.dataset.iv));
      main.querySelectorAll('[data-choice]').forEach((el,k)=>el.setAttribute('aria-pressed',state.selected[k]));
      main.querySelectorAll('[data-section]').forEach((el,k)=>el.checked=state.sections[k]);
    }
    update(main);
    main.addEventListener('change',event=>{if(event.target.matches('[data-section]'))update(main)});
    main.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b)return;
      if(b.dataset.choice){
        for(const x of b.parentElement.children)x.setAttribute('aria-pressed',String(x===b));
        update(main);
      }
      if(b.hasAttribute('data-jump'))main.querySelector('.ivBreakdown')?.scrollIntoView({behavior:reduced||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      if(b.dataset.explain){
        const h=b.closest('h2');
        if(h.nextElementSibling?.matches('.ivExplanation'))h.nextElementSibling.remove();
        else {const p=document.createElement('p');p.className='ivExplanation';p.textContent=b.dataset.explain;h.after(p)}
      }
    });
  }
  return {render,save,init};
})();
