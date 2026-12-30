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
  const bar = () => '<div class="positionsBar">' +
    button("back", i("arrow-left"), "positionsBack", 'aria-label="Back"') +
    button("search", i("search") + "Need help?", "positionsHelp") +
    '<span class="scenarioBadge">What-if</span>' +
    button("exit", "Sign off", "positionsExit") + '</div>';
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
    return matches.map(({item, index}) => {
      const value = '<span class="positionAmount">' + currency(item.cents) + '</span>';
      if (item.kind === "cash") return button("position" + index, '<strong>' +
        escapeText(item.name || item.symbol || "Cash") + '</strong>' + value, "positionCash");
      return button("position" + index,
        '<span class="positionIdentity"><strong>' + escapeText(item.symbol) + '</strong>' +
        '<span>' + escapeText(item.name) + '</span>Stock</span>' +
        '<span class="positionFigures">' + value + metrics(item).map(([label, text]) =>
          '<span>' + label + ' <b>' + text + '</b></span>').join("") + '</span>', "positionRow");
    }).join("");
  }

  function list(items) {
    const options = sortLabels.map((label, index) =>
      '<option' + (index === panel ? " selected" : "") + '>' + label + '</option>').join("");
    return '<div class="positionsList"><h1>All holdings</h1><div>Finny Bank brokerage account</div>' +
      '<div class="positionsTools"><label>' + i("search") +
      '<input type="search" placeholder="Symbol or name" aria-label="Search by symbol or name" ' +
      'autocomplete="off" autocapitalize="off" spellcheck="false" value="' +
      escapeText(query).replaceAll('"', '&quot;') + '"></label>' +
      '<label class="positionSort"><span>Sort</span><select aria-label="Sort holdings">' +
      options + '</select></label></div><div class="positionRows">' + rows(items) + '</div>' +
      edit() + '</div>';
  }

  function updateList(event) {
    const tools = event.target.closest(".positionsTools");
    if (!tools || (event.type === "change") !== event.target.matches("select")) return;
    query = tools.querySelector("input").value;
    panel = tools.querySelector("select").selectedIndex;
    tools.parentElement.querySelector(".positionRows").innerHTML = rows(scenario.positions());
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
    return '<div class="positionDetail"><h1>' + escapeText(item.symbol) + '</h1>' +
      '<div class="positionQuote"><span>' + escapeText(item.name) + '</span>' +
      '<span>Last price ' + currency(item.priceCents) + '</span></div>' +
      '<div class="positionValueLabel">Unrealized Gain/Loss</div><div class="positionValue">' +
      changeText(item, item.gainCents) + '</div>' +
      '<dl class="positionStats">' + fields([
        ["Total cost", currency(basis(item, item.gainCents))], ["Market value", currency(item.cents)],
        ["Today’s change", changeText(item, item.dayCents)], ["Shares", quantity(item.shares)]
      ]) + '</dl><h2>Holding details</h2><dl class="positionFacts">' + fields([
        account, ["Type", "Stock"], ["Symbol", escapeText(item.symbol)], ["Price history", "Unavailable"]
      ]) + '</dl>' + edit(index) + '</div>';
  }

  return function positionsView(index = null) {
    const items = scenario.positions();
    return bar() + (index === null ? list(items) : detail(items[index], index));
  };
})();
