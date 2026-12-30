function worthView() {
  const assets = [
    ["Cash accounts", [0,1,2], "Checking and savings balances included in this snapshot."],
    ["Investments", [3], "The investment balance included in this snapshot."],
    ["Real estate", null, "No property values are available in this preview."],
    ["Other assets", null, "Other assets, such as vehicles and collectibles, are excluded."],
  ];
  const debts = [
    ["Credit cards", [4], "The credit card balance included in this snapshot."],
    ["Mortgages", null, "No mortgage balances are available in this preview."],
    ["Loans", null, "Personal and vehicle loans are excluded."],
    ["Other debts", null, "Other outstanding balances are excluded."],
  ];
  const amount = ids => escapeText(ids ? worthAmount(cashSubset(ids)) : "—");
  const group = (name, ids, rows) =>
    '<section class="worthGroup" aria-label="' + name + '">' +
    '<h2>' + name + '<strong>' + amount(ids) + '</strong></h2>' +
    rows.map(([label, members, explanation]) =>
      '<details><summary><span>' + label + '<small>' + (members ? cashSubset(members).length<members.length ? 'Subtotal' : 'Finny Bank preview' : 'Unavailable') +
      '</small></span><span>' + amount(members) + (members && !scenario.enabled && !scenario.isPortfolio ? '<small>Saved snapshot</small>' : '') + '</span>' +
      i("chevron-right") + '</summary><p>' + explanation + '</p></details>').join("") + '</section>';
  return '<div class="worthBody"><h1>Estimated net worth<sup>1</sup> ' + i("info") + '</h1><strong class="worthFigure">' +
    escapeText(worthAmount()) + '</strong><div class="worthDate">' +
    '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round">' +
    '<path d="M17 8a7 7 0 1 0-.4 5M17 3v5h-5"/></svg>'+(scenario.enabled||scenario.isPortfolio?'Scenario estimate':'Saved snapshot')+' · Finny Bank preview</div>' +
    '<details class="worthNotice"><summary><span aria-hidden="true"></span>External accounts are unavailable in this preview.' + i("chevron-down") +
    '</summary><p>Only the balances shown below are included. This preview cannot link another account.</p></details>' +
    '<div class="worthPanel" role="group" aria-label="Balance type">' +
    '<input type="radio" id="worthAssets" name="worthType" checked><label for="worthAssets">Assets</label>' +
    '<input type="radio" id="worthDebts" name="worthType"><label for="worthDebts">Debts</label>' +
    group("Assets",[0,1,2,3],assets) + group("Debts",[4],debts) + '</div>' +
    '<details class="worthExplanation"><summary>How estimated net worth works ' + i("chevron-right") + '</summary>' +
    '<p><sup>1</sup> This estimate subtracts the debts shown here from the assets shown here. A dash means a balance is unavailable. No outside accounts are connected.</p></details></div>';
}
