// Optional, private preview files are excluded from the portable shell.
if (
  location.hostname === "127.0.0.1" &&
  ["48322", "48329"].includes(location.port) &&
  !new URLSearchParams(location.search).has("portable")
) {
  const look = document.createElement("link");
  look.rel = "stylesheet";
  look.href = "local-look.css";
  document.head.append(look);
}
const app = document.querySelector("#app"),
  i = (name) => icons[name] || "",
  money = (n) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const accounts = ["Checking 1", "Checking 2"];
const escapeText = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const period = "Dec 30, 2025 – Dec 29, 2026";
let tx = [];
const entriesFor = (id) => tx.filter((t) => t[3] === id);
const net = (items) =>
  price(items.reduce((sum, t) => sum + t[6].cents, 0) / 100);

async function unlock(input) {
  const file = input.files[0];
  if (!file) return;
  input.disabled = true;
  try {
    if (file.size > 128) throw Error();
    const decode = (value) =>
      Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey(
      "raw",
      decode((await file.text()).trim()),
      "AES-GCM",
      false,
      ["decrypt"],
    );
    const data = decode(encryptedChecking);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: data.slice(0, 12) },
      key,
      data.slice(12),
    );
    if (!input.isConnected) return;
    tx = JSON.parse(new TextDecoder().decode(plain)).map((r) => [
      escapeText(r.raw[1]),
      r.cents / 100,
      "receipt-text",
      r.acct - 1,
      r.raw[0],
      escapeText(r.raw[4]),
      r,
    ]);
    expanded.add(0);
    go("home");
  } catch {
    input.value = "";
    input.disabled = false;
    if (input.isConnected)
      document.querySelector("#error").textContent = window.isSecureContext
        ? "Couldn’t unlock. Choose Finny-Checking-Key.txt and try again."
        : "Open with localhost or HTTPS.";
  }
}
app.addEventListener("change", (event) => {
  if (event.target.id === "key") unlock(event.target);
});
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
const tag = '<span class="tag">Imported</span>';
const price = (n) => (hide ? "••••••" : money(n));

function welcome() {
  return `<main class="welcome"><div class="brand"><strong>Finny Bank</strong></div>
    <h1>${greeting()}.</h1><div class="glass"><h2>Private checking</h2>
    <p>${period}<br>Choose Finny-Checking-Key.txt to view both accounts on this device.</p>
    <label class="primary unlock">Open history ${i("arrow-right")}
    <input type="file" id="key" aria-label="Choose checking key"></label>
    <p id="error" role="alert"></p></div></main>`;
}
const groups = [["Checking", [0, 1]]];
let returnedCash = false;
function home() {
  return (
    '<div class="scope">' +
    i("layers") +
    " All accounts" +
    iconBtn(
      "hide",
      hide ? "eye-off" : "eye",
      hide ? "Show amounts" : "Hide amounts",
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
              tx.length.toLocaleString("en-US") +
              "<small>" +
              "transactions" +
              "</small></span>",
            "summary",
            'aria-expanded="' + open + '"',
          ) +
          (open
            ? ids.map((id) => accountRow(id)).join("")
            : "") +
          (returned
            ? button(
                "group0",
                i("chevron-down"),
                "collapseCash",
                'aria-label="Collapse checking"',
              )
            : "") +
          "</section>"
        );
      })
      .join("") +
    `<p>${period} · Net activity only. The exports contain no account balances.</p>` +
    transactions(tx.slice(0, 5)) +
    button("activity", "All transactions", "outline")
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

function accountRow(id) {
  const items = entriesFor(id);
  return button(
    "acct" + id,
    `<span><em>${accounts[id]}</em><small>${items.length} transactions · Net activity</small></span>
    <strong>${net(items)}</strong>${i("chevron-right")}`,
    "row account-row",
  );
}
const date = (value) => value;
function ledgerEntry(t) {
  const [name, amount, , , days, category] = t;
  return button(
    "tx" + tx.indexOf(t),
    `<span><small>${date(days)}</small>${name}<em>${category}</em></span>` +
      `<strong class="${amount > 0 ? "positive" : ""}">${amount > 0 && !hide ? "+" : ""}${price(amount)}</strong>`,
    "ledger transaction",
  );
}
function checkingActivity(entries, id) {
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
    button(
      "more" + id,
      "See all transactions " + i("chevron-right"),
      "outline",
    ) +
    shortcuts()
  );
}
function shortcuts() {
  return (
    '<section class="card">' +
    row("settings", "menu", "Settings") +
    row("info10", "book-open", "About this import") +
    "</section>"
  );
}
function receipt(t) {
  const [name, amount, , id, day, status, source] = t;
  return `<div class="receipt detail"><div class="who">${name}</div><div class="total">${price(amount)}</div>
    <div class="meta">${day} · ${status}<br>${accounts[id]}</div>
    <h2>Transaction details</h2><div class="facts"><div><b>Transaction description</b>${name}</div>
    ${source.raw[3] ? "<div><b>Check number</b>" + escapeText(source.raw[3]) + "</div>" : ""}
    <div><b>Source</b>Imported CSV · Row ${source.row}</div></div></div>`;
}
function summary(id) {
  const items = entriesFor(id);
  return `<section class="card article"><h2>${accounts[id]}</h2><p>${period}</p>
    <p>Money in · ${net(items.filter((t) => t[1] > 0))}</p><p>Money out · ${net(items.filter((t) => t[1] < 0))}</p>
    <p>Net activity · ${net(items)}</p><p>${items.length} transactions</p></section>`;
}
function accountView(id) {
  const items = entriesFor(id);
  return [
    accounts[id],
    `<div class="balance"><h2>${net(items)}</h2><small>Net activity · ${period}</small></div>
    <div class="segments">${["Overview", "Details", "All activity"]
      .map((name, k) =>
        button("panel" + k, name, "", 'aria-pressed="' + (panel === k) + '"'),
      )
      .join("")}</div>` +
      (panel === 0
        ? checkingActivity(items, id)
        : panel === 1
          ? summary(id)
          : transactions(items)),
  ];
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
                " · " +
                accounts[t[3]] +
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
    ""
  );
}

function searchResults() {
  const q = query.toLowerCase().trim();
  return transactions(
    tx.filter((t) =>
      [accounts[t[3]], ...t[6].raw].join(" ").toLowerCase().includes(q),
    ),
  );
}
function screen() {
  if (page === "home") return [greeting(), home()];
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

  if (page === "insights") return ["Insights", summary(0) + summary(1)];
  if (page === "explore")
    return [
      "Explore",
      '<section class="card">' +
        accountRow(0) +
        accountRow(1) +
        "</section>" +
        shortcuts(),
    ];
  if (page === "menu")
    return ["Menu", shortcuts() + button("exit", "Lock history", "outline")];
  if (page === "settings") return ["Settings", settings()];
  if (page === "info9")
    return [
      "Alerts",
      "<p>No live alerts. This history comes from exported files.</p>",
    ];
  if (page.startsWith("info"))
    return [
      "About this import",
      `<p>${period}</p><p>Checking 1 comes from Checking.csv and Checking 2 from Checking-2.csv. Net activity adds the signed amounts in each file. No bank is connected.</p><p>Exit or reload to lock the history.</p>`,
    ];
  if (page === "search")
    return [
      "Search",
      '<label class="search">' +
        i("search") +
        '<input type="search" maxlength="60" aria-label="Search Finny Bank" placeholder="Account, merchant or date" autocomplete="off"></label><div id="results">' +
        searchResults() +
        "</div>",
    ];
  const k = Number(page.match(/\d+/)[0]);
  if (page.startsWith("acct")) return accountView(k);
  if (page.startsWith("more"))
    return [
      accounts[k],
      '<div class="fullList"><h3>All transactions</h3>' +
        transactions(tx.filter((t) => t[3] === k)) +
        "</div>",
    ];
  if (page.startsWith("tx")) return ["Transaction details", receipt(tx[k])];
  return ["Checking", home()];
}
function saveView() {
  return {
    ledgerFilter,
  };
}
function render(mode = "forward", scroll = 0, view) {
  if (!tx.length) page = "start";
  const focus = document.activeElement?.dataset.go;
  document.body.classList.toggle("still", reduced);
  const start = page === "start",
    root = page === "home",
    unlocked = page !== "start" && !stack.some((x) => x.page === "start");
  if (start) app.innerHTML = welcome();
  else {
    if (page.startsWith("acct") && view) ledgerFilter = view.ledgerFilter ?? 0;
    const [title, content] = screen();
    const checking = page.startsWith("acct"),
      record = page.startsWith("tx");
    const fromChecking = record && stack.at(-1)?.page.startsWith("acct");
    const bar =
      '<div class="bar">' +
      (stack.length
        ? iconBtn("back", "arrow-left", "Back")
        : '<img alt="Finny Bank" src="icon-180.png">') +
      (checking || record
        ? button(
            "info6",
            i("search") + " Need help? " + i("circle-help"),
            "ask",
          ) +
          '<div class="space"></div>' +
          tag
        : tag + '<div class="space"></div>') +
      (unlocked
        ? iconBtn("info9", "bell", "Alerts") + button("exit", "Exit", "exit")
        : "") +
      "</div>";
    app.innerHTML =
      '<main class="' +
      (root
        ? "dashboard"
        : checking
          ? "sub account checking"
          : record
            ? "sub record" + (fromChecking ? " fromChecking" : "")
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
      (unlocked && !fromChecking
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
  main.scrollTop = scroll;
  compact();
  if (mode !== "update") main.classList.add(mode);
  if (
    mode === "forward" &&
    /^acct[0-1]$/.test(page) &&
    !panel &&
    !reduced &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    // Share the incoming page transition. Never hold back the local data.
    const veil = document.createElement("div");
    veil.className = "revealRows";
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
  layer.className =
    "leaving " +
    [...outgoing.classList]
      .filter((name) => !["forward", "backward", "fade"].includes(name))
      .join(" ");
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
    incoming.animate(
      [{ transform: "translateX(-25%)" }, { transform: "none" }],
      timing,
    );
  const finish = () => layer.remove();
  layer
    .animate(
      [
        { transform: "translateX(" + offset + "px)" },
        { transform: "translateX(101%)" },
      ],
      { ...timing, fill: "both" },
    )
    .finished.then(finish, finish);
}
function go(a, fromTab = false, interactive = false) {
  const scroll = app.querySelector("main").scrollTop;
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
    tx = [];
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
    if (page.startsWith("acct") && prev.page === "home")
      returnedCash = expanded.has(0);
    const outgoing = app.querySelector("main");
    const slide =
      !interactive &&
      !reduced &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches &&
      (outgoing.classList.contains("fromChecking") ||
        (page.startsWith("acct") && prev.page === "home"));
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
  if (a.startsWith("acct")) ledgerFilter = 0;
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
  splash.setAttribute(
    "aria-label",
    "Finny Bank. Private history. Skip introduction",
  );
  splash.innerHTML =
    '<span><b><svg aria-hidden="true" viewBox="0 0 144 144"><rect width="144" height="144" fill="#c30825"/></svg>Finny Bank</b><small>Private</small></span>';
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
