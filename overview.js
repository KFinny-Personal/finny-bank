// The overview and its drill-downs share the same scenario and position indexes.
function investmentBar() {
  return '<div class="ivBar">' +
    button("back", i("arrow-left"), "ivBack", 'aria-label="Back"') +
    button("search", i("search") + "Need help?", "ivHelp") +
    button("scenario", '<span class="scenarioBadge">What-if</span>', "scenarioEdit", 'aria-label="Edit What-if balances"') +
    button("exit", "Sign off", "ivExit") +
    '</div>';
}

function investmentOverview() {
  const data = scenario.positions();
  const rows = Array.isArray(data) ? data : [];
  const total = scenario.value(3);
  const amount = Number.isSafeInteger(total) ? amountFor([3]) : "Unavailable";
  const valid = rows.length > 0 && rows.every(p => p &&
    (p.kind === "stock" || p.kind === "cash") && Number.isSafeInteger(p.cents) && p.cents >= 0) &&
    rows.reduce((n, p) => n + p.cents, 0) === total;
  const stocks = valid ? rows.map((p, index) => ({...p, index})).filter(p => p.kind === "stock") : [];
  const equities = stocks.reduce((sum, p) => sum + p.cents, 0);
  const cash = valid ? total - equities : null;
  const display = cents => Number.isSafeInteger(cents) ? price(cents / 100) : "Unavailable";
  const day = valid && rows.every(p => Number.isSafeInteger(p.dayCents))
    ? rows.reduce((sum, p) => sum + p.dayCents, 0) : null;
  const change = day === null ? "Unavailable" : (day > 0 && !hide ? "+" : "") + display(day);
  const split = valid && total > 0 && !hide;
  const stockBasisPoints = split ? Math.round(10000 * equities / total) : 0;
  const percent = points => split ? (points / 100).toFixed(2) + "%" : "";
  const assetRow = (label, cents, points, cls) => `<div class="ivAsset ${cls}">
    <span>${label}</span><span>${percent(points)}</span><span>${display(cents)}</span></div>`;
  const allocation = valid ? `
    ${split ? `<svg class="ivChart" aria-hidden="true" viewBox="0 0 100 32" preserveAspectRatio="none">
      <rect width="100" height="32" class="ivCash"/>
      <rect width="${100 * equities / total}" height="32" class="ivEquities"/>
    </svg>` : ""}
    <div class="ivColumns"><span>Assets</span><span>Holdings</span></div>
    ${assetRow("Equities", equities, stockBasisPoints, "ivEquities")}
    ${assetRow("Cash alternatives", cash, 10000 - stockBasisPoints, "ivCash")}` : "<p>Allocation unavailable.</p>";
  const seeAll = button("holdings", "See all holdings", "ivAll");
  const snapshot = (name, cents) => `<div class="ivPair"><strong>${name}</strong><span>${display(cents)}</span></div>`;
  const top = stocks.slice(0, 5).map(p => {
    const symbol = escapeText(p.symbol || p.name || "Stock");
    const name = p.name && p.symbol && p.name !== p.symbol ? "<small>" + escapeText(p.name) + "</small>" : "";
    return '<div>' + button("position" + p.index,
      `<strong>${symbol}${name}</strong><span>${display(p.cents)}</span>${i("chevron-right")}`, "ivHolding") + '</div>';
  }).join("");
  return investmentBar() + `
    <div class="ivOverview">
      <section class="ivSummary">
        <h1>Finny Bank brokerage</h1>
        <div class="ivLabel">Total account value</div>
        <div class="ivValue">${amount}</div>
        <div class="ivChange">Day’s change <span>${change}</span></div>
        <div class="ivLinks">
          ${button("holdings", i("briefcase-business") + "Portfolio")}
          ${button("info36", i("chart-no-axes-combined") + "Market research")}
        </div>
      </section>
      <section class="ivBalances"><h2>Balances</h2>
        ${snapshot("Stocks", valid ? equities : null)}
        ${snapshot("Cash and cash alternatives", cash)}
      </section>
      <section><h2>Investment income</h2><p>Income history unavailable.</p></section>
      <section class="ivAssets"><h2>Portfolio allocation</h2>${allocation}</section>
      <section class="ivSnapshot"><h2>Holdings snapshot</h2>
        ${valid ? snapshot("Stocks", equities) + snapshot("Cash/Cash Alt", cash) + seeAll : "<p>Holdings unavailable.</p>"}
      </section>
      ${top ? `<section class="ivTop"><h2>Top holdings</h2>
        <div class="allocation">${top}
          <div class="ivTotal"><strong>Portfolio total</strong><b>${amount}</b></div>
        </div>${seeAll}</section>` : ""}
    </div>`;
}
