// Fictional daily levels and intraday changes, shared by the chart and table.
const marketExamples = [
  ["DJIA", "Dow Jones Industrial Average", 42785.20, [0,24,8,63,46,78,52,68,48,57,17,27,-8,-20,5,-14,-49,-32,-51,-12,-6,-26,-58,-35,-42,-70,-52,-67,-44,-42,-59,-39,-46,-27,-52,-31,-46,-23,-38,-41.52]],
  ["S&P 500", "S&P 500 Index", 5842.50, [0,-6,3,-4,-8,-3,-5,-13,-8,-5,0,9,6,15,4,10,3,11,8,19,15,7,11,8,12,17.27]],
  ["NASDAQ", "NASDAQ Composite", 18346.15, [0,-14,-8,26,13,34,21,8,11,-24,-46,-19,-34,-51,-47,-34,-28,-36,-14,2,-12,-31,-35,-50,-43,-48.29]]
];
const marketTabs = ["Markets", "News", "Research", "Watchlist"];
const marketHeadline = "Stocks finish mixed after an afternoon rally";
const marketNumber = n => n.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});

function marketChart(index, table) {
  const [name, , open, values] = marketExamples[index];
  if (table) {
    const moments = ["9:30 am", "11:40 am", "1:50 pm", "4:00 pm"];
    return '<table class="marketTable"><caption>' + escapeText(name) + ' · Sample index levels</caption><tbody>' +
      moments.map((time,i) => '<tr><th scope="row">' + time + '</th><td>' +
        marketNumber(open + values[Math.round((values.length-1)*i/3)]) + '</td></tr>').join("") + '</tbody></table>';
  }
  const high = Math.max(...values), low = Math.min(...values);
  const scale = 25 / Math.max(high, -low);
  const x = i => 357*i/(values.length - 1);
  const points = values.map((v,i) => x(i).toFixed(2) + "," + (41-v*scale).toFixed(2)).join(" ");
  const label = (n,y) => '<text text-anchor="middle" x="' + Math.max(35, Math.min(322, x(values.indexOf(n)))) +
    '" y="' + y + '">' + marketNumber(open+n) + '</text>';
  return '<div class="marketTimes"><span>9:30 am</span><span>4 pm</span></div>' +
    '<svg class="marketChart" role="img" aria-label="Sample intraday chart. High ' + marketNumber(open+high) +
    ', low ' + marketNumber(open+low) + '" viewBox="0 0 358 96" preserveAspectRatio="none">' +
    '<defs><linearGradient id="marketLine" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="40" y2="42">' +
    '<stop offset=".5" stop-color="#05874f"/><stop offset=".5" stop-color="#c42c39"/></linearGradient></defs>' +
    '<path d="M0 41H358" stroke="#726e69" stroke-dasharray="2 3" stroke-width=".8"/>' +
    '<polyline points="' + points + '" stroke="url(#marketLine)" stroke-linejoin="round" fill="none" pathLength="1"/>' +
    label(high,13) + label(low,79) + '</svg>';
}

function marketQuote(index,table) {
  const [name, description, open, values] = marketExamples[index];
  const change = values.at(-1);
  return '<strong>' + escapeText(name) + '</strong><div class="marketName">' + escapeText(description) +
    '</div><div class="marketNumbers"><b>' + marketNumber(open + change) + '</b>' +
    '<span class="' + (change<0 ? "marketLoss" : "marketGain") + '">' +
    (change<0 ? '▼ −' : '▲ +') + marketNumber(Math.abs(change)) + ' (' +
    marketNumber(Math.abs(100*change/open)) + '%)</span></div>' +
    '<div class="marketAsOf"><span aria-hidden="true">↻</span> As of 4:00 pm ET · Fictional data</div>' +
    '<button class="marketToggle" data-market="table">' + (table ? 'Chart' : 'Table') + ' view</button>' +
    marketChart(index, table);
}

function marketPanel(tab,index,table) {
  if (tab === 1) return '<h2>News</h2><article><h3>' + marketHeadline + '</h3><p>In this fictional session, the S&amp;P 500 recovered after a slow start. The Dow and NASDAQ closed below their opening levels.</p></article>';
  if (tab === 2) return '<h2>Research</h2><article><h3>Reading the chart</h3><p>The dotted line marks the opening level. Green shows when the index was above it, and red shows when it was below. Choose Table view to compare sample levels throughout the day.</p></article>';
  const movers = marketExamples.map(([name,,open,values],k) => {
    const pct = values.at(-1)*100/open;
    return '<button class="marketMover" data-market="view" data-id="' + k + '">' + escapeText(name) +
      '<span class="' + (pct<0 ? "marketLoss" : "marketGain") + '">' + (pct<0 ? "−" : "+") +
      marketNumber(Math.abs(pct)) + '%</span>' + i("chevron-right") + '</button>';
  }).join("");
  if (tab === 3) return '<h2>Watchlist</h2><article><h3>Sample indexes</h3>' + movers + '</article>';
  return '<h2>Latest markets</h2><div class="marketCard">' +
    '<div class="marketStatus">Market closed · Sample session</div>' +
    '<div class="marketPills" role="group" aria-label="Index">' +
    marketExamples.map(([name],k) => '<button data-market="index" data-id="' + k + '" aria-pressed="' +
      (index===k) + '">' + escapeText(name) + '</button>').join("") + '</div>' +
    '<div class="marketQuote" aria-live="polite">' + marketQuote(index,table) +
    '</div><button class="marketExplore" data-market="explore">Explore latest markets</button></div>' +
    '<h2 tabindex="-1">Market movers</h2><article>' + movers + '</article>';
}

function marketView() {
  return '<div class="marketClose">' + button("back",i("x"),"", 'aria-label="Close market research"') +
    button("search",i("search")+' Need help?<span>'+helpBubble()+noticeCount("help")+'</span>',"quickHelp")+
    '<div class="space"></div>'+alertsButton()+button("exit","Sign off","exit")+
    '</div><div class="marketHeading"><h1>Market research</h1>' +
    '<button class="marketNews" data-market="news"><span>' + i("sun") + 'Market Commentary' + i("chevron-right") +
    '</span><span>' + marketHeadline + '</span></button>' +
    '<div class="marketTabs" role="group" aria-label="Market research sections">' +
    marketTabs.map((name,k) => '<button data-market="tab" data-id="' + k + '" aria-pressed="' + (k===0) +
      '">' + name + '</button>').join("") + '</div></div>' +
    '<div class="marketPanel">' + marketPanel(0,0,false) + '</div>';
}

function initMarket(main) {
  let index = 0, table = false;
  const panel = main.querySelector(".marketPanel");
  main.addEventListener("click", e => {
    const b = e.target.closest("[data-market]");
    if (!b) return;
    const action = b.dataset.market;
    const still = document.body.classList.contains("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (action === "explore") {
      const heading = panel.querySelector("h2:last-of-type");
      heading.focus({preventScroll:true});
      heading.scrollIntoView({behavior:still ? "instant" : "smooth"});
      return;
    }
    if (action === "index" || action === "view") index = Number(b.dataset.id);
    if (action === "table") table = !table;
    const quoteOnly = action === "table" || action === "index";
    const target = quoteOnly ? panel.querySelector(".marketQuote") : panel;
    main.querySelector(".marketOutgoing")?.remove();
    const outgoing = still ? null : target.cloneNode(true);
    if (quoteOnly) {
      for (const [k,pill] of main.querySelectorAll(".marketPills button").entries())
        pill.setAttribute("aria-pressed",k===index);
      target.innerHTML = marketQuote(index,table);
      if (action === "table") target.querySelector("button").focus({preventScroll:true});
    } else {
      const tab = action === "news" ? 1 : action === "view" ? 0 : Number(b.dataset.id);
      for (const [k,option] of main.querySelectorAll(".marketTabs button").entries())
        option.setAttribute("aria-pressed",k===tab);
      panel.innerHTML = marketPanel(tab,index,table);
      if (action === "view") {
        main.scrollTop = 0;
        panel.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      }
    }
    if (outgoing) {
      outgoing.classList.add("marketOutgoing");
      outgoing.inert = true;
      outgoing.setAttribute("aria-hidden","true");
      const gradient = outgoing.querySelector("linearGradient");
      if (gradient) {
        gradient.id = "oldMarketLine";
        outgoing.querySelector("polyline").setAttribute("stroke","url(#oldMarketLine)");
      }
      const timing = {duration:170,easing:"ease-out"};
      for (const item of target.children) item.animate([{opacity:0},{opacity:1}], timing);
      target.append(outgoing);
      const fade = outgoing.animate([{opacity:1},{opacity:0}], timing);
      fade.oncancel = fade.onfinish = () => outgoing.remove();
    }
  });
}
