// Only query and panel belong to the navigation stack. Read fresh scenario values
// on every render so a return from the editor never shows stale amounts.
const positionsView = (() => {
  const sortLabels = ["Account order", "Symbol A–Z", "Highest value", "Lowest value"];
  const currency = cents => Number.isSafeInteger(cents) ? price(cents / 100) : "Unavailable";
  const quantity = shares => Number.isFinite(shares)
    ? hide ? "••••••" : shares.toLocaleString("en-US", {maximumFractionDigits: 8})
    : "Unavailable";
  const basis = (item, change) => Number.isSafeInteger(change) ? item.cents - change : null;
  function changeText(item, change) {
    const base = basis(item, change);
    const amount = currency(change);
    if (hide || !(base > 0)) return amount;
    const percent = (change / base).toLocaleString("en-US",
      {style:"percent", minimumFractionDigits:2, maximumFractionDigits:2});
    return amount + ' <span>(' + percent + ')</span>';
  }
  const metrics = item => [
    ["Last price", currency(item.priceCents)],
    ["Day change", changeText(item, item.dayCents)],
    ["Unrealized", changeText(item, item.gainCents)],
    ["Shares", quantity(item.shares)]
  ];
  const edit = index => button("scenario", "Edit What-if balances", "brokerEdit",
    Number.isInteger(index) ? 'data-position-index="' + index + '"' : "");

  function rows(items) {
    const term = query.trim().toLowerCase();
    const matches = items.map((item, index) => ({item, index})).filter(({item}) =>
      [item.symbol, item.name, item.kind === "cash" ? "Cash" : ""]
        .some(value => String(value ?? "").toLowerCase().includes(term)));
    if (panel === 1) matches.sort((a,b) => String(a.item.symbol).localeCompare(String(b.item.symbol), "en"));
    if (panel === 2 || panel === 3)
      matches.sort((a,b) => (panel === 2 ? -1 : 1) * (a.item.cents - b.item.cents));
    if (!matches.length) return '<p role="status">' +
      (items.length ? 'No matching holdings. Try another symbol or name.' : 'Holdings unavailable.') + '</p>';
    return matches.map(({item, index}) => row(item, index)).join("");
  }

  function row(item, index) {
    const formatted = currency(item.cents);
    const value = '<span class="positionAmount' + (formatted.length > 13 ? ' longAmount' : '') + '">' + formatted + '</span>';
    if (item.kind === "cash") return button("position" + index, '<span><strong>' +
      "Cash/Cash Alt" + '</strong><small>Cash/Cash Alternative</small></span>' + value, "positionCash");
    return button("position" + index,
      '<span class="positionIdentity"><strong>' + escapeText(item.symbol) + '</strong>' +
      '<span>' + escapeText(item.name) + '</span>Stock</span>' +
      '<span class="positionFigures">' + value + metrics(item).map(([label, text]) =>
        '<span>' + label + ' <b>' + text + '</b></span>').join("") + '</span>', "positionRow");
  }

  function list(items) {
    const options = sortLabels.map((label, index) =>
      '<option' + (index === panel ? " selected" : "") + '>' + label + '</option>').join("");
    return '<div class="positionsList"><div class="positionsHead"><h1>All holdings</h1><div>Finny Bank brokerage account</div>' +
      '<div class="positionsTools"><label><svg aria-hidden="true" viewBox="0 0 25 25" fill="none" stroke="currentColor">' +
      '<circle cx="9" cy="9" r="6.75"/><path d="m14 14 9 9" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input type="search" placeholder="Search symbol or company" aria-label="Search by symbol or name" ' +
      'autocomplete="off" autocapitalize="off" spellcheck="false" value="' +
      escapeText(query).replaceAll('"', '&quot;') + '"></label>' +
      '<label class="positionSort"><svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor">' +
      '<path d="M0 3h3m3 0h6M0 9h6m3 0h3"/><circle cx="4.5" cy="3" r="1.5"/>' +
      '<circle cx="7.5" cy="9" r="1.5"/></svg><span>Filter</span><select aria-label="Filter and sort holdings">' +
      options + '</select></label></div></div><div class="positionRows">' + rows(items) + '</div>' +
      button('back','Back to portfolio','brokerEdit') + '</div>';
  }

  function updateList(event) {
    const tools = event.target.closest(".positionsTools");
    if (!tools || (event.type === "change") !== event.target.matches("select")) return;
    tools.closest("main").scrollTop=0;
    query = tools.querySelector("input").value;
    panel = tools.querySelector("select").selectedIndex;
    tools.closest(".positionsList").querySelector(".positionRows").innerHTML = rows(scenario.positions());
  }
  document.addEventListener("input", updateList);
  document.addEventListener("change", updateList);

  function detail(item, index) {
    if (!item)
      return '<div class="positionDetail"><h1>Holding unavailable</h1>' +
        button("back", "Return to holdings", "brokerEdit") + '</div>';
    const fields = entries => entries.map(([label, text]) =>
      '<div><dt>' + label + '</dt><dd>' + text + '</dd></div>').join("");
    const account = ["Account", "Finny Bank brokerage"];
    if (item.kind === "cash") return '<div class="positionDetail"><h1>' +
      escapeText(item.name || item.symbol || "Cash") + '</h1>' +
      '<div class="positionValueLabel">Cash balance</div><div class="positionValue">' +
      currency(item.cents) + '</div><dl class="positionFacts">' +
      fields([account, ["Type", "Cash"], ["Balance history", "Unavailable"]]) +
      '</dl>' + edit(index) + '</div>';
    const cost=currency(basis(item, item.gainCents));
    return '<div class="positionDetail positionStock"><h1>' + escapeText(item.symbol) + '</h1>' +
      '<div class="positionQuote"><span>' + escapeText(item.name) + '</span>' +
      '<span>' + currency(item.priceCents) + '</span></div>' +
      '<div class="positionValueLabel">Unrealized Gain/Loss:</div><div class="positionValue">' +
      changeText(item, item.gainCents) + '</div>' +
      '<dl class="positionStats">' + fields([
        ["Total cost", cost], ["Market value", currency(item.cents)],
        ["Today’s change", changeText(item, item.dayCents)]
      ]) + '</dl><div class="positionAsOf">Snapshot · Live pricing unavailable</div>' +
      '<button class="positionTrade" disabled>Trade</button><h2>Details</h2>' +
      '<dl class="positionFacts">' + fields([
        ["Trade Date","Unavailable"],account,["Shares",quantity(item.shares)],["Trade Price","Unavailable"],
        ["Original Cost","Unavailable"],["Cost Basis",cost],["Dividend","Unavailable"],["Price history","Unavailable"]
      ]) + '</dl>' + edit(index) + '</div>';
  }

  function positionsView(index = null) {
    const items = scenario.positions();
    return brokerageHeader(index!==null) + (index === null ? list(items) : detail(items[index], index));
  }
  positionsView.row = row;
  return positionsView;
})();
