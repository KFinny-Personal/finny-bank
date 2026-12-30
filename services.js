// Static descriptions only. Service controls have no app route or submit action.
const servicesView = (() => {
  const cards = [
    ["Turn Card On or Off", "This setting would control whether a card can be used. The preview cannot lock or unlock a card."],
    ["Replace Card", "A replacement request would go here. The preview cannot order or ship a card."],
    ["Digital Wallet", "This is where you would see wallet options. The preview cannot add a card to a device."],
    ["Manage Debit Card Limits", "Purchase and withdrawal limits would appear here. The preview cannot change a limit."],
    ["Activate Debit Card", "Card activation is unavailable. Never enter a card number or security code in this preview."],
    ["Change PIN", "The preview cannot change a PIN. Keep your PIN private."],
    ["Design Card", "Card designs would appear here. The preview cannot customize or order a card."],
    ["Confirm Credit Card", "The preview cannot confirm a card. No card details are needed."],
    ["Recurring Payments", "This is where repeating charges would appear. The preview cannot manage subscriptions or payments."],
  ];
  const accounts = [
    ["My Tracker", "A spending summary would appear here. The preview does not track your spending."],
    ["Overdraft Protection", "This is where you would see coverage options. The preview cannot enroll you or link accounts."],
    ["Direct Deposit", "Deposit instructions are unavailable in this preview. No payroll details are needed."],
    ["Stop Future Payments", "The preview cannot cancel or change scheduled payments."],
    ["Stop a Check", "The preview cannot place a stop on a check."],
    ["Order Checks", "Check designs and reorder options would appear here. The preview cannot place an order."],
    ["Foreign Currency", "Currency options would appear here. The preview does not quote rates or exchange money."],
    ["Upload Military Documents", "Uploads are unavailable. Keep personal documents out of the preview."],
    ["Nickname Accounts", "A nickname is a short label for an account. Names in this preview are read-only."],
    ["Close an Account", "The preview cannot close an account or send a closure request."],
    ["Add or Remove Online Account Access", "This is where access settings would appear. The preview cannot grant or remove access."],
  ];
  const documents = [
    ["Statements & Documents", "Statements would be grouped here by account and date. No statements are available in the preview."],
    ["Tax Documents", "Tax forms would be listed here by year. The preview contains no tax forms."],
    ["Delivery Preferences", "Paper and electronic delivery choices would appear here. The preview cannot change delivery settings."],
  ];
  const views = {
    info31: ["Card Settings", cards],
    info32: ["Account Services", accounts],
    info33: ["Statements & Documents", documents],
  };

  function showDescription(source) {
    if (document.getElementById("serviceDialog")) return;
    const rows = views[source.dataset.service]?.[1];
    const item = rows?.[Number(source.dataset.row)];
    if (!item) return;
    const dialog = document.createElement("dialog");
    dialog.id = "serviceDialog";
    dialog.setAttribute("aria-labelledby", "serviceTitle");
    dialog.setAttribute("aria-describedby", "serviceExplanation");
    dialog.innerHTML = '<small></small><h2 id="serviceTitle"></h2><p id="serviceExplanation"></p>' +
      '<button type="button" autofocus>Close</button>';
    const group = source.closest("section")?.querySelector("h2")?.textContent;
    dialog.querySelector("small").textContent = "Finny Bank preview" + (group ? " · " + group : "");
    dialog.querySelector("h2").textContent = item[0];
    dialog.querySelector("p").textContent = item[1];
    dialog.querySelector("button").onclick = () => dialog.close();
    dialog.onkeydown = e => {
      if (e.key === "Escape") e.stopPropagation();
    };
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    };
    dialog.onclose = () => {
      dialog.remove();
      if (source.isConnected) source.focus({preventScroll:true});
    };
    document.body.append(dialog);
    dialog.showModal();
  }

  document.addEventListener("click", event => {
    const source = event.target.closest("main .serviceOptions button[data-service]");
    if (source) showDescription(source);
  });

  return page => {
    const [title, rows] = views[page];
    const grouped = page === "info33";
    const rowClass = grouped ? "supportLink" : "serviceRow";
    const links = rows.map(([label], k) =>
      '<button type="button" class="' + rowClass + '" data-service="' + page + '" data-row="' +
      k + '" aria-haspopup="dialog">' + escapeText(label) + '</button>').join("");
    const body = grouped ? ["Banking", "Investing"].map(group =>
      '<section aria-labelledby="docs' + group + '"><h2 id="docs' + group + '">' +
      group + '</h2>' + links + '</section>').join("") : links;
    return '<div class="serviceOptions ' + (grouped ? 'supportBody' : 'serviceList') + '">' +
      '<h1>' + escapeText(title) + '</h1>' + body + '<small>Finny Bank preview</small></div>';
  };
})();
