// Optional, private preview files are excluded from the portable shell.
if (location.hostname === "127.0.0.1" && ["48322", "48329"].includes(location.port)
    && !new URLSearchParams(location.search).has("portable")) {
  const look = document.createElement("link");
  look.rel = "stylesheet";
  look.href = "local-look.css";
  document.head.append(look);
}
const app = document.querySelector("#app"),
  i = (name) => icons[name] || "",
  money = (n) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const accounts = [
  ["Everyday Checking", 4260.42, "landmark", "Available balance"],
  ["Reserve Savings", 8650, "piggy-bank", "Available balance"],
  ["Index Portfolio", 26148.93, "trending-up", "Portfolio value"],
  ["Summit Card", 346.11, "credit-card", "Outstanding balance"],
  ["Studio Checking", 2164.05, "briefcase-business", "Available balance"],
];
const groups = [
  ["Cash accounts", [0, 1, 4]],
  ["Investments", [2]],
  ["Credit", [3]],
];
const tx = [
  ["Juniper Coffee", -6.25, "coffee", 0, 0, "Dining"],
  ["Westline Market", -82.35, "shopping-cart", 0, 0, "Groceries"],
  ["Harbor Studio", 2450, "briefcase-business", 0, 1, "Payroll"],
  ["Metro Rail", -14, "train-front", 3, 1, "Travel"],
  ["Birch Books", -29.99, "book-open", 0, 2, "Shopping"],
  ["Monthly interest", 12.1, "piggy-bank", 1, 2, "Interest"],
  ["Alpine Outfitters", -128, "shopping-bag", 3, 3, "Shopping"],
  ["Index dividend", 32.59, "trending-up", 2, 4, "Dividend"],
  ["Spruce Kitchen", -47.82, "utensils", 0, 4, "Dining"],
  ["Trail Supply", -204.11, "tree-pine", 3, 6, "Shopping"],
  ["Interest credit", 11.86, "piggy-bank", 1, 32, "Interest"],
  ["Fund distribution", 28.3, "chart-no-axes-combined", 2, 36, "Dividend"],
  ["Studio supplies", -82, "shopping-bag", 4, 42, "Office"],
  ["North Studio", 625, "briefcase-business", 4, 46, "Project"],
  ["Aspen Bakery", -14.5, "coffee", 0, 47, "Dining"],
  ["Sunrise Train", -20, "train-front", 0, 49, "Travel"],
  ["Stone Books", -18.45, "book-open", 0, 50, "Shopping"],
  ["Linden Market", -64.12, "shopping-cart", 0, 51, "Groceries"],
  ["Studio reimbursement", 115, "briefcase-business", 0, 53, "Reimbursement"],
  ["Harvest Cafe", -22, "utensils", 0, 55, "Dining"],
  ["Valley Grocer", -43, "shopping-cart", 0, 57, "Groceries"],
  ["Summer interest", 9.31, "piggy-bank", 1, 65, "Interest"],
  ["Spring interest", 8.87, "piggy-bank", 1, 93, "Interest"],
  ["Winter interest", 8.25, "piggy-bank", 1, 124, "Interest"],
];
const sections = [
  [
    "Checking",
    "landmark",
    "Everyday spending",
    "Track purchases and deposits in the checking activity list.",
    "acct0",
  ],
  [
    "Savings",
    "piggy-bank",
    "Your reserve",
    "Review monthly interest on your sample savings.",
    "acct1",
  ],
  [
    "Cards",
    "credit-card",
    "Card activity",
    "Browse fictional card purchases and their details.",
    "acct3",
  ],
  [
    "Investing",
    "trending-up",
    "Your portfolio",
    "Check the sample portfolio value and distributions.",
    "acct2",
  ],
  [
    "Credit insights",
    "activity",
    "Credit snapshot",
    "The sample score is 752, up 8 points this month. This illustration uses no credit report.",
  ],
  ["Account services", "layers"],
  ["Help & support", "headset"],
  ["Settings", "settings"],
  [
    "About Finny Bank",
    "info",
    "Finny Bank",
    "A fictional dashboard for exploring account layouts. All names, amounts and activity are invented. No banking connection or payments.",
  ],
  [
    "Alerts",
    "bell",
    "Two updates",
    "A sample deposit posted to Everyday Checking. Your monthly credit snapshot is ready.",
    "activity",
  ],
  [
    "App guide",
    "book-open",
    "A quick tour",
    "Open a group on Accounts, select an account, then tap a transaction. Swipe right from inside the left edge to return. Use Settings to hide amounts or reduce motion.",
  ],
  [
    "Privacy",
    "shield-check",
    "Private by design",
    "There is no sign-in. Search runs on this device. Exiting the app clears temporary preferences and selections.",
  ],
  [
    "Find help",
    "circle-help",
    "Using Finny Bank",
    "Search by page, account or merchant. If a list is empty, clear your search or select All.",
    "search",
  ],
  ["Deposit guide", "banknote"],
  ["Portfolio mix", "chart-no-axes-combined"],
];
const tabs = [
  ["home", "house", "Accounts"],
  ["activity", "receipt-text", "Activity"],
  ["insights", "chart-no-axes-combined", "Insights"],
  ["explore", "compass", "Explore"],
  ["menu", "menu", "Menu"],
];
let savedTabs = {},
  panel = 0,
  stack = [],
  expanded = new Set(),
  hide = false,
  reduced = false,
  filter = 0,
  ledgerFilter = 0,
  tab = "home",
  page = "start",
  query = "";
const greeting = () => {
  const h = new Date().getHours();
  return "Good " + (h < 12 ? "morning" : h < 18 ? "afternoon" : "evening");
};
const button = (action, html, cls = "", attrs = "") =>
  '<button type="button" data-go="' +
  action +
  '" class="' +
  cls +
  '" ' +
  attrs +
  ">" +
  html +
  "</button>";
const iconBtn = (action, icon, label) =>
  button(action, i(icon), "icon", 'aria-label="' + label + '"');
const tag = '<span class="tag">Fictional</span>';
const price = (n) => (hide ? "••••••" : money(n));
function welcome() {
  return (
    '<main class="welcome"><div class="brand"><strong>Finny Bank</strong> ' +
    tag +
    "</div><h1>" +
    greeting() +
    '.</h1><div class="glass"><h2>Welcome to Finny Bank</h2><p>Explore fictional accounts, transactions and investments.</p><div class="sample">' +
    i("circle-user-round") +
    " Alex Reed <small>Sample profile</small></div>" +
    button("home", "Continue " + i("arrow-right"), "primary") +
    '</div><div class="pair">' +
    [
      ["book-open", "App guide", 10],
      ["shield-check", "Privacy", 11],
    ]
      .map(([icon, t, k]) =>
        button(
          "info" + k,
          "<b>" +
            i(icon) +
            "</b><span>" +
            t +
            i("arrow-up-right") +
            "</span><small>" +
            (k === 10 ? "Take a tour" : "How it works") +
            "</small>",
        ),
      )
      .join("") +
    "</div></main>"
  );
}
const productArt = [
  `<svg viewBox="0 0 36 32" width="36" height="32" aria-hidden="true" fill="none" stroke="none">
    <ellipse cx="18" cy="29" rx="13.5" ry="1.6" fill="#ebe7f5"/>
    <g transform="rotate(-9 14 16)">
      <rect x="6" y="2" width="16.5" height="27" rx="3.3" fill="#48318a"/>
      <rect x="7.5" y="1.5" width="15.5" height="26.5" rx="3" fill="#7c58ce"/>
      <rect x="9" y="3.5" width="12.5" height="21" rx="1.6" fill="#e9e1ff"/>
      <path d="M9 18L21.5 6v10l-8.5 8.5h-2.4A1.6 1.6 0 0 1 9 23Z" fill="#cdbbff"/>
      <rect x="12" y="3" width="6.5" height="2" rx="1" fill="#7c58ce"/>
      <rect x="13" y="25.5" width="4.5" height="1" rx=".5" fill="#efeaff"/>
    </g>
    <circle cx="24" cy="21.5" r="8" fill="#d68924"/>
    <circle cx="25" cy="20.7" r="7.7" fill="#ffd768"/>
    <circle cx="25" cy="20.7" r="5.6" fill="#f5ad38"/>
    <path d="M21.4 20.7l2.3 2.4 4.7-5-1.1-1.1-3.6 3.9-1.2-1.3Z" fill="#fff8d6"/>
  </svg>`,
  `<svg viewBox="0 0 36 32" width="36" height="32" aria-hidden="true" fill="none" stroke="none">
    <ellipse cx="18" cy="29" rx="13.5" ry="1.6" fill="#f6e8e2"/>
    <path d="M7 18C1 19 1 12 5 13c2 1 0 4-2 3" stroke="#d66b54" stroke-linecap="round"/>
    <path d="M10 22h5v7h-4ZM22 22h5l-1 7h-4Z" fill="#d56e5f"/>
    <path d="M5 18c0-6 6-10 14-10l5 1 5-2-1 6 3 3v6l-4 1c-3 5-16 6-20 1Z" fill="#ec866b"/>
    <path d="M5 18C5 8 18 6 24 10l5-3-1 6 3 3v5l-4 1C22 28 5 26 5 18Z" fill="#ffb293"/>
    <path d="M24 11l4-2-1 4Z" fill="#e07869"/>
    <rect x="29" y="15.5" width="4" height="6.5" rx="1.4" fill="#f6867a"/>
    <circle cx="25" cy="15.6" r="1.2" fill="#6b3934"/>
    <ellipse cx="22.5" cy="19" rx="2.3" ry="1.3" fill="#f6867a"/>
    <rect x="10" y="11" width="11" height="2" rx="1" fill="#ad534c"/>
    <circle cx="15.5" cy="6.2" r="5.1" fill="#e49430"/>
    <circle cx="16" cy="5.6" r="4.8" fill="#ffda67"/>
    <path d="M16 2.7l1.8 2.9L16 8.5l-1.8-2.9Z" fill="#eda235"/>
  </svg>`,
  `<svg viewBox="0 0 36 32" width="36" height="32" aria-hidden="true" fill="none" stroke="none">
    <ellipse cx="18" cy="29" rx="13.5" ry="1.6" fill="#f6e7e5"/>
    <g transform="rotate(13 21 13)">
      <rect x="9" y="4" width="24" height="17" rx="2.5" fill="#b93f54"/>
      <rect x="9" y="3" width="24" height="17" rx="2.5" fill="#f99887"/>
      <path d="M9 6h24v3.5H9Z" fill="#883752"/>
    </g>
    <g transform="rotate(-13 15 19)">
      <rect x="3" y="11" width="25" height="17" rx="2.6" fill="#bc3449"/>
      <rect x="3" y="9.5" width="25" height="17" rx="2.6" fill="#f75d58"/>
      <path d="M13 26.5l12-17h.4A2.6 2.6 0 0 1 28 12.1V15l-8 11.5Z" fill="#ff8070"/>
      <rect x="6.2" y="13" width="5.6" height="4.6" rx="1" fill="#ffdd89"/>
      <path d="M6 22h8v1.5H6Z" fill="#fff1dc"/>
      <circle cx="22.6" cy="22" r="2.3" fill="#fff1dc"/>
    </g>
  </svg>`,
  `<svg viewBox="0 0 36 32" width="36" height="32" aria-hidden="true" fill="none" stroke="none">
    <ellipse cx="18" cy="29" rx="14" ry="1.6" fill="#f6edee"/>
    <rect x="3" y="6" width="30" height="22" rx="3" fill="#b11532"/>
    <rect x="3" y="4.5" width="30" height="22" rx="3" fill="#f6edee"/>
    <circle cx="10" cy="10.5" r="3.3" fill="#f8bd51"/>
    <path d="M3 20l8-5 5 3 9-9 8 9v5.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="#e9909a"/>
    <path d="M3 23l11-6 6 4 13-9v11.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="#bd4358"/>
    <path d="M6 22l8-7 5 2 10-10M24 7h5v5" stroke="#c30825" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
];

function tile(k) {
  if (k < 4)
    return button(
      "info" + k,
      productArt[k] + sections[k][0],
      "tile illustrated",
    );
  return button(
    "info" + k,
    '<b class="tone t' +
      (k % 4) +
      '">' +
      i(sections[k][1]) +
      "</b>" +
      sections[k][0],
    "tile",
  );
}
function grid(ids) {
  return '<div class="grid">' + ids.map(tile).join("") + "</div>";
}
let returnedCash = false, offerDismissed = false;
function home() {
  return (
    '<div class="scope">' +
    i("layers") +
    " All accounts" +
    iconBtn(
      "hide",
      hide ? "eye-off" : "eye",
      hide ? "Show balances" : "Hide balances",
    ) +
    "</div>" +
    groups
      .map(([name, ids], k) => {
        const open = expanded.has(k);
        const returned = k === 0 && open && returnedCash;
        return (
          '<section class="card group ' +
          (returned ? "opened" : !open && ids.length > 1 ? "stack" : "") +
          '">' +
          button(
            "group" + k,
            "<span>" +
              i("chevron-down") +
              "<em>" +
              name +
              "</em><small>" +
              ids.length +
              " account" +
              (ids.length > 1 ? "s" : "") +
              "</small></span><span>" +
              price(ids.reduce((a, id) => a + accounts[id][1], 0)) +
              "<small>" +
              accounts[ids[0]][3] +
              "</small></span>",
            "summary",
            'aria-expanded="' + open + '"',
          ) +
          (open
            ? ids
                .map((id) => accountRow(id, returned) +
                  (returned && id === 0 && !offerDismissed
                    ? '<div class="offer">' + feature() +
                      iconBtn("dismissOffer", "x", "Dismiss portfolio suggestion") + "</div>"
                    : !returned && id === 1 && !offerDismissed ? feature() : ""))
                .join("")
            : "") +
          (returned ? button("group0", i("chevron-down"), "collapseCash",
            'aria-label="Collapse cash accounts"') : "") +
          "</section>"
        );
      })
      .join("") +
    '<section class="card products"><div class="between"><strong>Explore accounts</strong>' +
    button("explore", "See all " + i("chevron-right"), "link") +
    "</div>" +
    grid([0, 1, 2, 3]) +
    "</section>" +
    button(
      "info4",
      '<b class="meter">752</b><span><strong>Credit snapshot</strong><small>Sample score up 8 points</small></span>' +
        i("chevron-right"),
      "card row score",
    ) +
    '<div class="between"><strong>Recent activity</strong>' +
    button("activity", "View all " + i("chevron-right"), "link") +
    "</div>" +
    transactions(tx.slice(0, 3))
  );
}
const row = (action, icon, title, end = "") =>
  button(
    action,
    '<b class="tone">' +
      i(icon) +
      "</b><span>" +
      title +
      "</span>" +
      end +
      i("chevron-right"),
    "row",
  );
const accountRow = (id, stacked = false) =>
  button(
    "acct" + id,
    (stacked && id < 2 ? '<span class="kind">' + (id ? 'Savings' : 'Checking') + '</span>' : '') +
    "<span><em>" +
      accounts[id][0] +
      "</em><small>" +
      accounts[id][3] +
      "</small></span><strong>" +
      price(accounts[id][1]) +
      "</strong>" +
      i("chevron-right"),
    "row account-row",
  );
function feature() {
  return button(
    "info14",
    '<img src="icon-180.png" alt=""><span>Explore your portfolio<small>See how your sample investments are divided.</small><em>View allocation ›</em></span>',
    "feature",
  );
}
// Transaction references stay the same across search, account lists and detail.
const descriptions = new Map([
  [tx[0], "Card purchase · Pine Street"],
  [tx[1], "In-store purchase · Market Square"],
  [tx[2], "Direct deposit · Studio payroll"],
  [tx[4], "Bookshop · Cedar Lane"],
  [tx[8], "Restaurant · River Walk"],
  [tx[14], "Bakery · Main Street"],
]);
function ledgerEntry(t) {
  const [name, amount, , , days, category] = t;
  return button(
    "tx" + tx.indexOf(t),
    `<span><small>${date(days)}</small>${name}<em>${descriptions.get(t) || category}</em></span>` +
      `<strong class="${amount > 0 ? "positive" : ""}">${amount > 0 && !hide ? "+" : ""}${price(amount)}</strong>`,
    "ledger transaction",
  );
}
function checkingActivity(entries) {
  const visible = entries.filter(
    (t) => !ledgerFilter || (ledgerFilter === 1 ? t[1] > 0 : t[1] < 0),
  );
  const options = ["All", "Money in", "Money out"];
  return (
    '<div class="actions"><strong>Recent activity</strong>' +
    iconBtn("info10", "info", "App guide") +
    '<div class="space"></div>' +
    button("search", i("search") + " Search") +
    button(
      "ledgerFilter",
      i("sliders-horizontal") + " " + ["Filter", "In", "Out"][ledgerFilter],
      "",
      `aria-label="Filter: ${options[ledgerFilter]}. Show ${options[(ledgerFilter + 1) % 3].toLowerCase()}"`,
    ) +
    '</div><div class="entries">' +
    visible.slice(0, 5).map(ledgerEntry).join("") +
    "</div>" +
    button("more0", "See all transactions " + i("chevron-right"), "outline") +
    feature() +
    "<h3>Account shortcuts</h3>" +
    list([5, 6])
  );
}
function receipt(t) {
  const [name, amount, , id, days, category] = t;
  const method = id === 2 ? "Distribution" : id === 1 ? "Interest credit"
    : id === 3 ? "Credit card" : amount > 0 ? "Direct deposit" : "Debit card";
  const account = accounts[id][0];
  return `<div class="receipt detail">
    <div class="who">${name}</div>
    <div class="total">${price(amount)}</div>
    <div class="meta">${date(days)} · Posted<br>${account}</div>
    <h2>${amount > 0 ? "Source" : "Merchant"} info</h2>
    <div class="line">${name}</div><div class="line category">${category}</div>
    <h2>Additional info</h2>
    <div class="facts">
      ${amount > 0 ? "" : `<div><b>Method</b>${method}</div>`}
      <div><b>Category</b>${category}</div>
      <div><b>Transaction description</b>${name} · ${descriptions.get(t) || category}<br>
        ${method} · <span>Fictional transaction</span>${t === tx[1] ? "" : "<br>Finny Bank sample"}</div>
    </div>
    <details class="help"><summary>${i("circle-help")} More details from Finny ${i("chevron-down")}</summary>
      <p>This sample entry appears in ${account} under ${category}.</p></details>
    <details class="explain"><summary>Dispute information</summary>
      <p>This fictional transaction cannot be disputed. No bank account is connected.</p></details>
  </div>`;
}
function accountView(k) {
  const [name, value, icon, label] = accounts[k];
  const entries = tx.filter((t) => t[3] === k);
  const tabs =
    k === 2
      ? ["Portfolio", "Activity", "Details"]
      : ["Activity", "Details", k === 1 ? "Savings" : "Card"];
  let content = "";
  if (k === 0 && panel === 0) content = checkingActivity(entries);
  else if (tabs[panel] === "Activity") {
    content =
      '<div class="between"><span><strong>Recent activity</strong><small>Posted transactions · USD</small></span>' +
      iconBtn("search", "search", "Search Finny Bank") +
      "</div>" +
      transactions(entries.slice(0, 5)) +
      (entries.length > 3
        ? button(
            "more" + k,
            "See all transactions " + i("chevron-right"),
            "outline",
          )
        : "") +
      feature() +
      "<h3>Account shortcuts</h3>" +
      list([5, 6]);
  } else if (tabs[panel] === "Portfolio") content = portfolio() + allocationSummary() + list([14, 3, 4]);
  else if (tabs[panel] === "Details")
    content =
      '<h3>Account overview</h3><dl class="card">' +
      [
        ["Type", name],
        [label, price(value)],
        ["Currency", "USD"],
        ["Status", "Fictional account"],
      ]
        .map(([a, b]) => "<div><dt>" + a + "</dt><dd>" + b + "</dd></div>")
        .join("") +
      "</dl>" +
      list([5, 6]);
  else if (tabs[panel] === "Savings")
    content =
      '<div class="article card"><h2>Reserve goal</h2><p>' +
      price(value) +
      " of " +
      price(10000) +
      '</p><progress value="8650" max="10000"></progress></div>';
  else
    content =
      '<div class="plastic"><strong>Finny Bank</strong><span>SAMPLE</span>' +
      i("mountain-snow") +
      "<small>" +
      (k === 3 ? "Summit Credit" : "Everyday Debit") +
      '</small></div><div class="cardCaption">Sample card</div>' +
      list([7, 11, 6]);
  return [
    name,
    '<div class="balance"><h2>' +
      price(value) +
      "</h2><small>" +
      label +
      "</small>" +
      (k === 2
        ? ""
        : button(
            "panel1",
            "Account details " + i("chevron-right"),
            "overviewLink",
          )) +
      '</div><div class="segments">' +
      (k === 2 ? [0, 1, 2] : [0, 2, 1])
        .map((index) =>
          button(
            "panel" + index,
            k !== 2 && index === 0 ? "Overview" : tabs[index],
            "",
            'aria-pressed="' + (panel === index) + '"',
          ),
        )
        .join("") +
      "</div>" +
      content,
  ];
}
const list = (ids) =>
  '<section class="card">' +
  ids.map((k) => row("info" + k, sections[k][1], sections[k][0])).join("") +
  "</section>";
function date(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
function transactions(items) {
  return items.length
    ? '<section class="card">' +
        items
          .map((t) =>
            button(
              "tx" + tx.indexOf(t),
              '<b class="tone t' +
                t[3] +
                '">' +
                i(t[2]) +
                "</b><span>" +
                t[0] +
                "<small>" +
                date(t[4]) +
                '</small></span><strong class="' +
                (t[1] > 0 ? "positive" : "") +
                '">' +
                (t[1] > 0 && !hide ? "+" : "") +
                price(t[1]) +
                "</strong>" +
                i("chevron-right"),
              "row transaction",
            ),
          )
          .join("") +
        "</section>"
    : "<p>No activity found.</p>";
}
function settings() {
  return (
    '<section class="card">' +
    [
      ["hide", "Hide amounts", hide],
      ["motion", "Reduce motion", reduced],
    ]
      .map(([action, title, value]) =>
        button(
          action,
          title + '<b class="switch"></b>',
          "row setting",
          'role="switch" aria-checked="' + value + '"',
        ),
      )
      .join("") +
    "</section><p>Preferences last until you exit the app.</p>" +
    list([11, 8])
  );
}
function searchResults() {
  const match = (s) => s.toLowerCase().includes(query.trim().toLowerCase());
  const a = accounts.map((_, id) => id).filter((id) => match(accounts[id][0])),
    s = sections.map((_, id) => id).filter((id) => match(sections[id][0])),
    t = tx.filter((v) => match(v[0] + " " + v[5]));
  return (
    (a.length
      ? '<h3>Accounts</h3><section class="card">' +
        a.map(accountRow).join("") +
        "</section>"
      : "") +
      (s.length ? "<h3>Pages</h3>" + list(s) : "") +
      (t.length ? "<h3>Activity</h3>" + transactions(t) : "") ||
    "<p>No matches. Try “coffee” or “settings”.</p>"
  );
}
function screen() {
  if (page === "home") return [greeting() + ", Alex", home()];
  if (page === "activity")
    return [
      "Activity",
      '<div class="filters">' +
        ["All", "Money in", "Money out"]
          .map((v, k) =>
            button(
              "filter" + k,
              v,
              "",
              'aria-pressed="' + (filter === k) + '"',
            ),
          )
          .join("") +
        "</div>" +
        transactions(
          tx.filter((t) => !filter || (filter === 1 ? t[1] > 0 : t[1] < 0)),
        ),
    ];
  if (page === "insights") return ["Insights", portfolio() + list([14, 4, 3])];
  if (page === "explore")
    return [
      "Explore Finny Bank",
      "<h3>Accounts & investing</h3>" +
        grid([0, 1, 2, 3]) +
        "<h3>Services</h3>" +
        grid([4, 5, 6, 7]) +
        "<h3>Learn more</h3>" +
        list([13, 14, 10, 8]),
    ];
  if (page === "menu")
    return [
      "Menu",
      '<div class="persona">' +
        i("circle-user-round") +
        "<span>Alex Reed<small>Fictional profile</small></span></div>" +
        list([7, 5, 4, 6, 8]) +
        button("exit", i("log-out") + " Exit", "outline"),
    ];
  if (page === "search")
    return [
      "Search",
      '<label class="search">' +
        i("search") +
        '<input type="search" maxlength="60" aria-label="Search Finny Bank" placeholder="Account, merchant or page" autocomplete="off"></label><div id="results">' +
        searchResults() +
        "</div>",
    ];
  const k = Number(page.match(/\d+/)[0]);
  if (page.startsWith("acct")) return accountView(k);
  if (page.startsWith("more"))
    return [
      accounts[k][0],
      '<div class="fullList"><h3>All transactions</h3>' +
        transactions(tx.filter((t) => t[3] === k)) +
        "</div>",
    ];
  if (page.startsWith("tx")) return ["Transaction details", receipt(tx[k])];
  const [name, icon, title, copy, target] = sections[k];
  if (k === 13)
    return [
      name,
      `<section class="card article deposit"><small>Illustration only · No deposits</small><h3>Sample checking</h3><div class="detail">Example amount<h2>${price(0)}</h2></div><div class="pair"><div>${i("receipt-text")}Front</div><div>${i("receipt-text")}Back</div></div><p>These are sample check views. Finny Bank cannot capture checks, send information or move money.</p></section>`,
    ];
  if (k === 14)
    return [
      name,
      allocationSummary() + list([3, 4]),
    ];
  if (k === 7) return [name, settings()];
  if (k === 5) return [name, list([7, 4, 9, 6])];
  if (k === 6) return [name, list([10, 12, 11, 8])];
  return [
    name,
    '<section class="card article"><b class="tone">' +
      i(icon) +
      "</b><h2>" +
      title +
      "</h2><p>" +
      copy +
      "</p>" +
      (target
        ? button(
            target,
            (k < 4
              ? "View account"
              : target === "activity"
                ? "View activity"
                : "Search Finny Bank") + i("arrow-right"),
            "primary",
          )
        : "") +
      "</section>",
  ];
}
function saveView() {
  return {
    ledgerFilter,
    range: app.querySelector("[data-pf][aria-pressed=true]")?.dataset.pf,
    holdings: [...app.querySelectorAll("details")].map((d) => d.open),
  };
}
function render(mode = "forward", scroll = 0, view) {
  const focus = document.activeElement?.dataset.go;
  document.body.classList.toggle("still", reduced);
  const start = page === "start",
    root = page === "home",
    inDemo = page !== "start" && !stack.some((x) => x.page === "start");
  if (start) app.innerHTML = welcome();
  else {
    if (page === "acct0" && view) ledgerFilter = view.ledgerFilter ?? 0;
    const [title, content] = screen();
    const checking = page === "acct0", record = page.startsWith("tx");
    const fromChecking = record && stack.at(-1)?.page === "acct0";
    const bar =
      '<div class="bar">' +
      (stack.length
        ? iconBtn("back", "arrow-left", "Back")
        : '<img alt="Finny Bank" src="icon-180.png">') +
      (checking || record
        ? button("info6", i("search") + " Need help? " + i("circle-help"), "ask") +
          '<div class="space"></div>' + tag
        : tag + '<div class="space"></div>') +
      (inDemo
        ? iconBtn("info9", "bell", "Alerts") +
          button("exit", "Exit", "exit")
        : "") +
      "</div>";
    app.innerHTML =
      '<main class="' +
      (root
        ? "dashboard"
        : checking ? "sub account checking"
        : record ? "sub record" + (fromChecking ? " fromChecking" : "")
        : page.startsWith("acct")
          ? "sub account"
          : page === "activity"
            ? "sub activityPage"
            : "sub") +
      '">' +
      bar +
      "<header><h1>" +
      title +
      "</h1>" +
      (root
        ? button(
            "search",
            i("search") +
              " Search Finny Bank <span>" +
              i("sparkles") +
              "</span>",
            "search",
          )
        : "") +
      '</header><div class="sheet">' +
      content +
      "</div></main>" +
      (inDemo && !fromChecking
        ? '<nav aria-label="Main">' +
          tabs
            .map(([key, icon, t]) =>
              button(
                key,
                i(icon) + t,
                "",
                tab === key ? 'aria-current="page"' : "",
              ),
            )
            .join("") +
          "</nav>"
        : "");
  }
  const main = app.querySelector("main");
  const compact = () => main.classList.toggle("compact", main.scrollTop > 38);
  main.onscroll = compact;
  if (page === "acct2") {
    const pf = main.querySelector(".pf-wrap");
    if (pf) pf.prepend(pf.children[1]);
  }
  if (view) {
    if (view.range !== undefined)
      app.querySelector('[data-pf="' + view.range + '"]')?.click();
    app
      .querySelectorAll("details")
      .forEach((d, k) => (d.open = !!view.holdings[k]));
  }
  main.scrollTop = scroll;
  compact();
  if (mode !== "update") main.classList.add(mode);
  if (mode === "forward" && /^acct[0-2]$/.test(page) && !panel &&
      !reduced && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Share the incoming page transition. Never hold back the local data.
    const veil = document.createElement("div");
    veil.className = "revealRows" + (page === "acct2" ? " investments" : "");
    veil.setAttribute("aria-hidden", "true");
    const edge = main.querySelector(".segments").getBoundingClientRect().bottom;
    veil.style.top = edge - main.getBoundingClientRect().top + "px";
    veil.innerHTML = "<i></i>" + "<b></b>".repeat(7);
    veil.onanimationend = (event) => {
      if (event.target === veil) veil.remove();
    };
    main.append(veil);
  }
  if (page === "search") {
    const input = app.querySelector("input");
    input.value = query;
    input.oninput = () => {
      query = input.value;
      document.querySelector("#results").innerHTML = searchResults();
    };
    if (mode === "forward") input.focus({ preventScroll: true });
  } else if (mode === "update" && focus)
    app
      .querySelector('[data-go="' + focus + '"]')
      ?.focus({ preventScroll: true });
  else {
    const h = app.querySelector("h1");
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
}
// Move the detached view into an inert overlay without a second main landmark.
function slideOut(outgoing, scroll, offset, interactive) {
  const incoming = app.querySelector("main");
  incoming.classList.remove("backward");
  const layer = document.createElement("div");
  layer.className = "leaving " + [...outgoing.classList]
    .filter((name) => !["forward", "backward", "fade"].includes(name)).join(" ");
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4;box-shadow:-6px 0 23px #0002";
  layer.append(...outgoing.childNodes);
  app.append(layer);
  layer.scrollTop = scroll;
  const timing = interactive
    ? { duration: 175, easing: "ease-out" }
    : { duration: 433, easing: "cubic-bezier(.13,.75,.24,1)" };
  if (!interactive)
    incoming.animate([{ transform: "translateX(-25%)" }, { transform: "none" }], timing);
  const finish = () => layer.remove();
  layer.animate(
    [{ transform: "translateX(" + offset + "px)" }, { transform: "translateX(101%)" }],
    { ...timing, fill: "both" },
  ).finished.then(finish, finish);
}
function go(a, fromTab = false, interactive = false) {
  const scroll = app.querySelector("main").scrollTop;
  if (a === "exit") offerDismissed = false;
  if (a === "dismissOffer") {
    const offer = app.querySelector(".offer");
    if (!offer || offerDismissed) return;
    offerDismissed = true;
    offer.inert = true;
    const close = () => {
      if (!offer.isConnected) return;
      offer.remove();
      app.querySelector('[data-go="acct1"]')?.focus({preventScroll:true});
    };
    if (reduced || matchMedia("(prefers-reduced-motion:reduce)").matches) close();
    else offer.animate([{height:offer.offsetHeight+"px"},{height:"38px",opacity:0}],
      {duration:365,easing:"ease-in-out",fill:"both"}).finished.then(close,close);
    return;
  }
  if (a === "group0" || a === "exit") returnedCash = false;
  if (a === "ledgerFilter") {
    ledgerFilter = (ledgerFilter + 1) % 3;
    return render("update", scroll);
  }
  if (a.startsWith("panel")) {
    panel = +a.slice(5);
    return render("update");
  }
  if (a === "exit") {
    drag = null;
    savedTabs = {};
    panel = 0;
    hide = reduced = false;
    expanded.clear();
    filter = ledgerFilter = 0;
    query = "";
    stack = [];
    page = "start";
    tab = "home";
    return render("backward");
  }
  if (a === "back") {
    if (!stack.length) return;
    const prev = stack.pop();
    if (page === "acct0" && prev.page === "home") returnedCash = expanded.has(0);
    const outgoing = app.querySelector("main");
    const slide = !interactive && !reduced &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches &&
      (outgoing.classList.contains("fromChecking") ||
        (page === "acct0" && prev.page === "home"));
    page = prev.page;
    panel = prev.panel;
    query = prev.query;
    render("backward", prev.scroll, prev.view);
    if (slide) slideOut(outgoing, scroll, 0, false);
    return;
  }
  if (
    a.startsWith("group") &&
    !reduced &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    const k = +a.slice(5),
      before = app.querySelectorAll(".group")[k].getBoundingClientRect().height;
    if (expanded.has(k)) expanded.delete(k);
    else expanded.add(k);
    render("update", scroll);
    const group = app.querySelectorAll(".group")[k];
    group.style.overflow = "hidden";
    const anim = group.animate(
      [{ height: before + "px" }, { height: group.offsetHeight + "px" }],
      {
        duration: expanded.has(k) ? 520 : 340,
        easing: "cubic-bezier(.2,.73,.26,1)",
      },
    );
    anim.onfinish = () => (group.style.overflow = "");
    return;
  }
  if (
    a === "hide" ||
    a === "motion" ||
    a.startsWith("group") ||
    a.startsWith("filter")
  ) {
    if (a === "hide") hide = !hide;
    else if (a === "motion") reduced = !reduced;
    else if (a.startsWith("filter")) filter = +a.slice(6);
    else {
      const k = +a.slice(5);
      if (expanded.has(k)) expanded.delete(k);
      else expanded.add(k);
    }
    return render("update", scroll);
  }
  if (tabs.some((t) => t[0] === a)) {
    if (page !== "start" && tab !== a)
      savedTabs[tab] = {
        page,
        stack,
        scroll,
        filter,
        panel,
        query,
        view: saveView(),
      };
    const old = tab !== a && savedTabs[a];
    tab = a;
    if (old && fromTab) {
      ({ page, stack, filter, panel, query } = old);
      return render("fade", old.scroll, old.view);
    }
    filter = panel = 0;
    stack = [];
    page = a;
    query = "";
    return render("fade");
  }
  if (page === a) return;
  stack.push({ page, scroll, query, panel, view: saveView() });
  if (a === "acct0") ledgerFilter = 0;
  panel = 0;
  page = a;
  query = "";
  render();
}
app.onclick = (e) => {
  const b = e.target.closest("button[data-go]");
  if (b) go(b.dataset.go, !!b.closest("nav"));
};
let drag = null;
function release(commit = false) {
  if (!drag) return;
  const el = drag.el;
  const previousY = el.scrollTop;
  drag = null;
  if (commit) {
    if (reduced || matchMedia("(prefers-reduced-motion:reduce)").matches) {
      go("back");
      return;
    }
    const offset =
      el.getBoundingClientRect().left - app.getBoundingClientRect().left;
    go("back", false, true);
    const incoming = app.querySelector("main");
    incoming.classList.remove("backward");
    if (el.matches(".fromChecking, .checking")) {
      slideOut(el, previousY, offset, true);
      return;
    }
    // Keep the outgoing surface inert as it finishes following the gesture.
    const layer = document.createElement("div");
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText =
      "position:absolute;inset:0;pointer-events:none;z-index:4";
    const previousScroll = previousY;
    layer.append(el);
    app.append(layer);
    el.scrollTop = previousScroll;
    el.animate(
      [
        { transform: "translateX(" + offset + "px)" },
        { transform: "translateX(100%)" },
      ],
      { duration: 175, easing: "ease-out", fill: "both" },
    ).finished.then(
      () => layer.remove(),
      () => layer.remove(),
    );
    return;
  }
  el.style.transition = reduced ? "none" : "transform .18s ease-out";
  el.style.transform = "";
  el.style.boxShadow = "";
}
app.addEventListener(
  "touchstart",
  (e) => {
    release();
    if (
      !stack.length ||
      e.touches.length !== 1 ||
      e.target.closest("input,textarea,nav")
    )
      return;
    const t = e.touches[0];
    if (t.clientX - app.getBoundingClientRect().left > 80) return;
    drag = {
      start: performance.now(),
      x: t.clientX,
      y: t.clientY,
      el: app.querySelector("main"),
      active: false,
    };
  },
  { passive: true },
);
app.addEventListener(
  "touchmove",
  (e) => {
    if (!drag) return;
    const t = e.touches[0],
      dx = t.clientX - drag.x,
      dy = Math.abs(t.clientY - drag.y);
    if (!drag.active) {
      if ((dy > 8 && dy > dx * 0.72) || dx < -8) return release();
      if (dx < 9) return;
      drag.active = true;
    }
    if (e.cancelable) e.preventDefault();
    if (!reduced && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      drag.el.style.transition = "none";
      drag.el.style.transform = "translateX(" + Math.max(0, dx) + "px)";
      drag.el.style.boxShadow = "-6px 0 26px #30252627";
    }
  },
  { passive: false },
);
app.addEventListener("touchcancel", () => release());
app.addEventListener(
  "touchend",
  (e) => {
    if (!drag) return;
    const end = e.changedTouches[0],
      dx = end.clientX - drag.x;
    if (drag.active && e.cancelable) e.preventDefault();
    const velocity = dx / Math.max(1, performance.now() - drag.start);
    release(
      drag.active &&
        (dx > app.clientWidth * 0.26 || (dx > 75 && velocity > 0.58)) &&
        Math.abs(end.clientY - drag.y) < Math.min(95, dx * 0.7),
    );
  },
  { passive: false },
);
document.onkeydown = (e) => {
  if (e.key === "Escape" && stack.length) go("back");
};
render("fade");
function intro() {
  let seen = false;
  try {
    seen = sessionStorage.getItem("finny-intro") === "1";
    sessionStorage.setItem("finny-intro", "1");
  } catch {}
  if (seen || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const main = app.querySelector("main");
  const splash = document.createElement("button");
  splash.className = "splash";
  splash.setAttribute("aria-label", "Finny Bank. Fictional accounts. Skip introduction");
  splash.innerHTML =
    '<span><b><svg aria-hidden="true" viewBox="0 0 144 144"><rect width="144" height="144" fill="#c30825"/></svg>Finny Bank</b><small>Fictional</small></span>';
  main.inert = true;
  app.append(splash);
  const finish = () => {
    splash.remove();
    main.inert = false;
  };
  splash.onclick = finish;
  splash.onanimationend = (e) => {
    if (e.target === splash && e.animationName === "reveal") finish();
  };
  setTimeout(finish, 2440);
}
intro();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));

function allocationSummary() {
  return `<section class="card article"><h2>Allocation</h2><p>Fictional portfolio · USD</p><div class="mix" aria-hidden="true"></div><dl>${[
    ["Domestic stocks", 15000.34],
    ["International stocks", 8120.59],
    ["Bonds", 3028],
  ]
    .map(
      ([label, amount]) =>
        "<div><dt>" + label + "</dt><dd>" + price(amount) + "</dd></div>",
    )
    .join("")}</dl></section>`;
}
