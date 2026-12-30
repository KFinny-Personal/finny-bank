// Calculate from the current scenario on each render. Keep the original row
// indexes for drill-downs even when the holdings are grouped by asset class.
function investmentBreakdown() {
  const rows = scenario.positions();
  const total = scenario.value(3);
  const valid = Array.isArray(rows) && rows.length && Number.isSafeInteger(total) &&
    rows.every(p => p && ["stock", "cash"].includes(p.kind) && Number.isSafeInteger(p.cents) && p.cents >= 0) &&
    rows.reduce((sum, p) => sum + p.cents, 0) === total;
  const amount = cents => Number.isSafeInteger(cents) ? price(cents / 100) : "Unavailable";
  const heading = `<details class="ivAllocationHelp" data-iv="info">
    <summary><h2>Asset allocation ${i("info")}</h2></summary>
    <p>Each percentage shows how much of the portfolio is in that asset class. Percentages are unavailable when the total is zero.</p>
  </details>`;
  if (!valid) return `<div class="ivBreakdown">${heading}
    <p>Allocation unavailable.</p><h2>Holdings snapshot</h2><p>Holdings unavailable.</p></div>`;

  const indexed = rows.map((item, index) => ({item, index}));
  const stocks = indexed.filter(p => p.item.kind === "stock");
  const cash = indexed.filter(p => p.item.kind === "cash");
  const equities = stocks.reduce((sum, p) => sum + p.item.cents, 0);
  const day = stocks.length && stocks.every(p => Number.isSafeInteger(p.item.dayCents))
    ? stocks.reduce((sum, p) => sum + p.item.dayCents, 0) : null;
  const split = total > 0 && !hide;
  const stockPoints = split ? Math.round(10000 * equities / total) : 0;
  const equityWidth = split ? 366 * equities / total : 0;
  const separator = Math.min(2, equityWidth, 366 - equityWidth);
  const group = (kind, label, entries, cents, points) => {
    const children = entries.map(({item, index}) => button("position" + index,
      `<span>${escapeText(item.symbol || item.name || label)}</span><span>${amount(item.cents)}</span>`,
      "ivAssetPosition")).join("");
    return `<details class="ivAssetGroup" data-iv="${kind}">
      <summary>${i("chevron-down")}<span class="ivAssetLabel">${label}</span>
        <span>${amount(cents)}${split ? `<small>${(points / 100).toFixed(2)}%</small>` : ""}</span>
      </summary>${children || "<p>No holdings in this category.</p>"}</details>`;
  };
  const seeAll = button("holdings", "See all holdings", "ivAll");
  const top = stocks.slice(0, 5).map(({item, index}) =>
    `<div>${positionsView.row(item, index)}</div>`).join("");
  return `<div class="ivBreakdown">
    ${heading}
    <div class="ivBreakCard ivAssets">
      ${split ? `<svg class="ivChart" aria-hidden="true" viewBox="0 0 366 32" preserveAspectRatio="none">
        <rect width="366" height="32" fill="#00672f"/>
        <rect width="${equityWidth}" height="32" fill="#005c82"/>
        ${separator ? `<rect x="${equityWidth - separator / 2}" width="${separator}" height="32" fill="white"/>` : ""}
      </svg>` : ""}
      <div class="ivAssetColumns"><span>Assets</span><span>Holdings</span></div>
      ${group("stock", "Equities", stocks, equities, stockPoints)}
      ${group("cash", "Cash Alternatives", cash, total - equities, 10000 - stockPoints)}
    </div>
    <h2>Holdings snapshot</h2>
    <div class="ivBreakCard ivSnapshot">
      <div class="ivSnapshotLine">
        <div><strong>Stocks</strong><small>${stocks.length} holding${stocks.length === 1 ? "" : "s"}</small></div>
        <div>${amount(equities)}<small>Day change ${day > 0 && !hide ? "+" : ""}${amount(day)}</small></div>
      </div>
      <div class="ivSnapshotLine"><strong>Cash/Cash Alt</strong><div>${amount(total - equities)}</div></div>
      ${seeAll}
    </div>
    ${top ? `<div class="ivTopHeading"><h2>Top holdings</h2>
      ${button("holdings", i("search") + "Search", "ivSearchHoldings")}
      ${button("holdings", i("sliders-horizontal") + "Filter", "ivFilterHoldings")}
    </div>
    <div class="ivBreakCard allocation positionRows">
      ${top}
      <div class="ivTotal"><strong>Portfolio total</strong><b>${amount(total)}</b></div>
      ${seeAll}
    </div>` : ""}
  </div>`;
}
