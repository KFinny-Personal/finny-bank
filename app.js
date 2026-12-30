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
    "Review monthly interest on your demo savings.",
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
    "Finny Bank Demo",
    "A fictional dashboard for exploring account layouts. All names, amounts and activity are invented. No banking connection or payments.",
  ],
  [
    "Alerts",
    "bell",
    "Two updates",
    "A demo deposit posted to Everyday Checking. Your monthly credit snapshot is ready.",
    "activity",
  ],
  [
    "Demo guide",
    "book-open",
    "A quick tour",
    "Open a group on Accounts, select an account, then tap a transaction. Swipe right from inside the left edge to return. Use Settings to hide amounts or reduce motion.",
  ],
  [
    "Privacy",
    "shield-check",
    "Private by design",
    "There is no sign-in. Search runs on this device. Exiting the demo clears temporary preferences and selections.",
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
const tag = '<span class="tag">Demo</span>';
const price = (n) => (hide ? "••••••" : money(n));
function welcome() {
  return (
    '<main class="welcome"><div class="brand"><img src="icon-180.png" alt="">Finny Bank ' +
    tag +
    "</div><h1>" +
    greeting() +
    '.</h1><div class="glass"><h2>Welcome to Finny Bank</h2><p>Explore fictional accounts, transactions and investments.</p><div class="sample">' +
    i("circle-user-round") +
    " Alex Reed <small>Demo profile</small></div>" +
    button("home", "Enter demo " + i("arrow-right"), "primary") +
    '</div><div class="pair">' +
    [
      ["book-open", "Demo guide", 10],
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
function tile(k) {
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
function home() {
  return (
    '<div class="scope">' +
    i("layers") +
    " All demo accounts" +
    iconBtn(
      "hide",
      hide ? "eye-off" : "eye",
      hide ? "Show balances" : "Hide balances",
    ) +
    "</div>" +
    groups
      .map(([name, ids], k) => {
        const open = expanded.has(k);
        return (
          '<section class="card group ' +
          (!open && ids.length > 1 ? "stack" : "") +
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
                .map((id) => accountRow(id) + (id === 1 ? feature() : ""))
                .join("")
            : "") +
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
      '<b class="meter">752</b><span><strong>Credit snapshot</strong><small>Demo score up 8 points</small></span>' +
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
const accountRow = (id) =>
  button(
    "acct" + id,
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
function accountView(k) {
  const [name, value, icon, label] = accounts[k];
  const entries = tx.filter((t) => t[3] === k);
  const tabs =
    k === 2
      ? ["Portfolio", "Activity", "Details"]
      : ["Activity", "Details", k === 1 ? "Savings" : "Card"];
  let content = "";
  if (tabs[panel] === "Activity") {
    content =
      '<div class="between"><span><strong>Recent activity</strong><small>Posted transactions · USD</small></span>' +
      iconBtn("search", "search", "Search demo") +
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
  } else if (tabs[panel] === "Portfolio") content = portfolio() + list([14]);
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
      '<div class="plastic"><strong>Finny Bank</strong><span>DEMO</span>' +
      i("mountain-snow") +
      "<small>" +
      (k === 3 ? "Summit Credit" : "Everyday Debit") +
      "</small></div>" +
      list([7, 11, 6]);
  return [
    name,
    '<div class="balance"><h2>' +
      price(value) +
      "</h2><small>" +
      label +
      '</small></div><div class="segments">' +
      tabs
        .map((t, k) =>
          button("panel" + k, t, "", 'aria-pressed="' + (panel === k) + '"'),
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
    "</section><p>Preferences last until you exit this demo.</p>" +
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
        button("exit", i("log-out") + " Exit demo", "outline"),
    ];
  if (page === "search")
    return [
      "Search",
      '<label class="search">' +
        i("search") +
        '<input type="search" maxlength="60" aria-label="Search demo" placeholder="Account, merchant or page" autocomplete="off"></label><div id="results">' +
        searchResults() +
        "</div>",
    ];
  const k = Number(page.match(/\d+/)[0]);
  if (page.startsWith("acct")) return accountView(k);
  if (page.startsWith("more"))
    return [
      accounts[k][0],
      "<h3>All transactions</h3>" + transactions(tx.filter((t) => t[3] === k)),
    ];
  if (page.startsWith("tx")) {
    const [name, amount, icon, id, days, cat] = tx[k];
    return [
      "Transaction details",
      '<div class="detail"><b class="tone">' +
        i(icon) +
        "</b><h2>" +
        name +
        "</h2><h1>" +
        price(amount) +
        '</h1>Fictional transaction</div><dl class="card">' +
        [
          ["Status", "Posted"],
          ["Date", date(days)],
          ["Category", cat],
          ["Account", accounts[id][0]],
        ]
          .map(([l, v]) => "<div><dt>" + l + "</dt><dd>" + v + "</dd></div>")
          .join("") +
        "</dl>",
    ];
  }
  const [name, icon, title, copy, target] = sections[k];
  if (k === 13)
    return [
      name,
      `<section class="card article deposit"><small>Illustration only · No deposits</small><h3>Demo checking</h3><div class="detail">Example amount<h2>${price(0)}</h2></div><div class="pair"><div>${i("receipt-text")}Front</div><div>${i("receipt-text")}Back</div></div><p>These are sample check views. Finny Bank cannot capture checks, send information or move money.</p></section>`,
    ];
  if (k === 14)
    return [
      name,
      `<section class="card article"><h2>Allocation</h2><p>Fictional portfolio · USD</p><div class="mix" aria-hidden="true"></div><dl>${[
        ["Domestic stocks", 15000.34],
        ["International stocks", 8120.59],
        ["Bonds", 3028],
      ]
        .map(
          ([label, amount]) =>
            "<div><dt>" + label + "</dt><dd>" + price(amount) + "</dd></div>",
        )
        .join("")}</dl></section>` + list([3, 4]),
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
                : "Search demo") + i("arrow-right"),
            "primary",
          )
        : "") +
      "</section>",
  ];
}
function saveView() {
  return {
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
    const [title, content] = screen();
    const bar =
      '<div class="bar">' +
      (stack.length
        ? iconBtn("back", "arrow-left", "Back")
        : '<img alt="Finny Bank" src="icon-180.png">') +
      tag +
      '<div class="space"></div>' +
      (inDemo
        ? iconBtn("info9", "bell", "Alerts") +
          button("exit", "Exit demo", "exit")
        : "") +
      "</div>";
    app.innerHTML =
      '<main class="' +
      (root ? "dashboard" : page.startsWith("acct") ? "sub account" : "sub") +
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
      (inDemo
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
function go(a, fromTab = false) {
  const scroll = app.querySelector("main").scrollTop;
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
    filter = 0;
    query = "";
    stack = [];
    page = "start";
    tab = "home";
    return render("backward");
  }
  if (a === "back") {
    if (!stack.length) return;
    const prev = stack.pop();
    page = prev.page;
    panel = prev.panel;
    query = prev.query;
    return render("backward", prev.scroll, prev.view);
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
    go("back");
    const incoming = app.querySelector("main");
    incoming.classList.remove("backward");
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
      drag.el.style.boxShadow = "-6px 0 26px #0a242527";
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
  splash.setAttribute("aria-label", "Finny Bank Demo. Skip introduction");
  splash.innerHTML =
    '<span><img src="icon-180.png" alt="">Finny Bank <small>Demo</small></span>';
  main.inert = true;
  app.append(splash);
  const finish = () => {
    splash.remove();
    main.inert = false;
  };
  splash.onclick = finish;
  splash.onanimationend = (e) => {
    if (e.target === splash) finish();
  };
  setTimeout(finish, 2150);
}
intro();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
