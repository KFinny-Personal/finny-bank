if(location.hostname==="127.0.0.1" && location.port==="48428" && !location.search.includes("portable")){
  const look=document.createElement("link");
  look.rel="stylesheet";look.href="local-look.css";document.head.append(look);
}
const app = document.querySelector("#app"),
  i = (name) => icons[name] || "",
  money = (n) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });

let profile=null, tx=[], accounts=[];
const escapeText = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const entriesFor = id => tx.filter(t=>t[3]===id);
const net = items => price(items.reduce((sum,t)=>sum+t[6].cents,0)/100);
const period="Checking activity";
// Same illustrative amounts as the original public preview, in integer cents.
// Never infer an account balance by summing posted activity.
const sampleBalances=Object.freeze([825000,1215400,35000,4812050,21525]);
let historyKey = location.hash.startsWith("#history=") ? location.hash.slice(9) : null;
if (historyKey !== null) history.replaceState(null, "", location.pathname + location.search);
async function openExport() {
  const panel = document.querySelector(".localPanel");
  if (panel.hasAttribute("aria-busy")) return;
  panel.setAttribute("aria-busy","true");
  const submit=panel.querySelector(".primary");
  submit.disabled=true;
  submit.textContent="Opening…";
  try {
    if (!/^[A-Za-z0-9_-]{43}$/.test(historyKey)) throw Error();
    const bytes=Uint8Array.from(atob(historyKey.replaceAll("-","+").replaceAll("_","/")+"="),c=>c.charCodeAt(0));
    const key=await crypto.subtle.importKey("raw",bytes,"AES-GCM",false,["decrypt"]);
    const response=await fetch("./history-29.bin",{credentials:"omit",referrerPolicy:"no-referrer"});
    if(!response.ok) throw Error();
    const blob=new Uint8Array(await response.arrayBuffer());
    const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:blob.slice(0,12)},key,blob.slice(12));
    const data=JSON.parse(new TextDecoder().decode(clear));
    if(!panel.isConnected || !historyKey) return;
    const mapped=data.mapping;
    const labels=data.names.map(escapeText);
    const rows=data.rows.map(r=>[escapeText(r.raw[1]),r.cents/100,"receipt-text",
      mapped[r.acct-1]??(4+r.acct),escapeText(r.raw[0]),escapeText(r.raw[4]),r]);
    if(!rows.length)throw Error();
    profile={credit:data.creditSnapshot,notices:data.noticeCounts,names:labels,groups:data.groups.map(escapeText),values:data.values,mapping:mapped};
    accounts=labels.concat(["Personal checking","Business checking"]);
    tx=rows;
    page=tab="home";
    render("fade");

  } catch {
    panel.removeAttribute("aria-busy");
    submit.disabled=false;
    submit.textContent="Retry";
    panel.querySelector(".previewNotice").textContent="Cannot open history. Check your link or connection.";
  }
}
function openHistory() {
  if(historyKey !== null) return openExport();
  if(typeof checkingSnapshot==="undefined" || !checkingSnapshot.rows.length){
    document.querySelector(".previewNotice").textContent="History unavailable. Reconnect and reload.";
    return;
  }
  const mapping=[1,0];
  accounts=checkingSnapshot.names.map(escapeText);
  profile={names:accounts, groups:["Business Accounts","Personal Accounts"],
    values:sampleBalances.map((fallback,id)=>checkingSnapshot.values[id]??fallback), preview:true, mapping, notices:{alerts:6,help:4}};
  scenario.restore();
  tx=checkingSnapshot.rows.map(([acct,row,day,label,cents])=>{
    const amount=cents/100;
    const raw=[day,label,amount.toFixed(2),"","Posted"];
    return [escapeText(label),amount,"receipt-text",mapping[acct-1],escapeText(day),"Posted",{acct,row,cents,raw}];
  });
  page=tab="home";
  render("fade");
}
function balanceCents(id) { return scenario.value(id); }
function amountFor(ids) {
  const values=ids.map(balanceCents);
  if(hide) return "••••••";
  return values.every(Number.isSafeInteger) ? price(values.reduce((n,v)=>n+v,0)/100) : "—";
}
function worthAmount(ids) {
  if(ids) return amountFor(ids);
  if(hide) return "••••••";
  const values=[0,1,2,3,4].map(balanceCents);
  return values.every(Number.isSafeInteger) ? price((values[0]+values[1]+values[2]+values[3]-values[4])/100) : "—";
}
const brokerAmount = () => amountFor([3]);
function snapshotRow(id,staticView=false) {
  const label=id===3?"Portfolio value":id===4?"Outstanding balance":"Available balance";
  const name='<b>'+accounts[id]+'</b>';
  const broker=id===3?'<span class="broker">Brokerage account</span>':"";
  if(staticView)return name+broker+"<h2>"+amountFor([id])+"</h2>"+label;
  return button("acct"+id,name+broker+'<strong>'+amountFor([id])+'</strong><small>'+label+(id===3?i('info'):'')+'</small>',"balanceRow");
}
function cashSubset(ids) {
  if(!scenario.enabled || !ids.every(id=>id<3)) return ids;
  const available=ids.filter(id=>Number.isSafeInteger(balanceCents(id)));
  return available.length ? available : ids;
}
function cluster(name,ids){
  const shown=cashSubset(ids);
  if(shown.length<ids.length) name+=" · Subtotal";
  return '<div class="accountCluster"><div class="clusterTitle"><b>'+name+'</b><b>'+amountFor(shown)+'</b></div>'+
    ids.map(id=>snapshotRow(id)).join("")+(ids[0]===3?'<details><summary>Subaccounts</summary>'+scenario.holdingsView()+'</details>':"")+'</div>';
}
function home() {
  const groups=[["Cash Accounts",[0,1,2],"Total available balance"],["Investments",[3],"Total account value"],["Credit",[4],"Total outstanding balance"]];
  return '<div class="scope">Business and Personal Accounts'+button("hide",hide?i("eye-off"):'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M2 5h12M2 11h12"/><g fill="white"><circle cx="6" cy="5" r="1.5"/><circle cx="10" cy="11" r="1.5"/></g></svg>',"icon",'aria-label="'+(hide?"Show balances":"Hide balances")+'"')+'</div>'+
  groups.map(([title,ids,label],k)=>{
    const open=expanded.has(k),shown=cashSubset(ids);
    if(shown.length<ids.length) label="Subtotal · "+shown.length+" of "+ids.length;
    const summary=button("group"+k,'<span>'+i("chevron-down")+'<em>'+title+'</em><small>'+ids.length+' account'+(ids.length>1?"s":"")+'</small></span><span>'+amountFor(shown)+'<small>'+label+'</small></span>',"summary",'aria-expanded="'+open+'"');
    const rows=!open?"":k===0?cluster(profile.groups[0],[0])+cluster(profile.groups[1],[1,2]):k===1?
      cluster(profile.groups[1],[3]):cluster(profile.groups[1],[4]);
    return '<section class="card group '+(open?"isOpen":k===0?"stack":"")+'">'+summary+rows+
      (open?button("group"+k,i("chevron-down"),"closeGroup",'aria-label="Collapse '+title+'"'):"")+'</section>';
  }).join("")+products()+creditCard()+historyLinks();
}
function creditCard() {
  const credit = profile.credit;
  if (!credit) return button("infoCredit", '<span class="creditDial concealed"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M11 48 A26.5 26.5 0 1 1 49 48"/></svg><b>•••</b></span><span class="creditCopy"><strong>Credit score</strong><u>Credit Close-Up</u><span>No report connected</span></span>',"card creditSnapshot");
  const heading = hide ? "Credit score" :
    "Your FICO<sup>®</sup> score is " + (credit.change < 0 ? "down " : "up ") +
    Math.abs(credit.change) + " points";
  return button("infoCredit", `<span class="creditDial ${hide ? "concealed" : ""}">
    <svg viewBox="0 0 60 60" aria-hidden="true"><path d="M11 48 A26.5 26.5 0 1 1 49 48" pathLength="100"/><path d="M11 48 A26.5 26.5 0 1 1 49 48" pathLength="100" stroke-dasharray="${hide ? 0 : Math.max(0, Math.min(100,(credit.score-300)/5.5))} 100"/></svg>
    <b>${hide ? "•••" : credit.score}</b></span>
    <span class="creditCopy"><strong>${heading}</strong><u>Tap for details in Credit Close-Up</u><span>As of ${escapeText(credit.asOf)}</span></span>`, "card creditSnapshot");
}
function historyLinks() {
  return '<section class="card">'+row("activity","receipt-text","All transactions")+'</section>';
}

const tabs = [
  ["home", "house", "Accounts"],
  ["activity", "receipt-text", "Activity"],
  ["info13", "banknote", "Deposit"],
  ["payments","receipt-text","Pay & Transfer"],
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
  return "Good " + (h < 12 ? "morning" : h < 18 ? "afternoon" : "evening") + ", Kyle";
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

const price = (n) => (hide ? "••••••" : money(n));

function welcomeGreeting() {
  return greeting().replace(/,\s*/, ",\n");
}
function welcome() {
  const title = welcomeGreeting().replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const compass = '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none"><circle cx="12" cy="12" r="9.5"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21"/><path fill="currentColor" stroke="none" d="M12 6.6l3 9.7-3-3.2-3 3.2Z"/></svg>';
  const card = '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linecap="round" fill="none"><rect x="1" y="5" width="22" height="14" rx="2"/><path d="M4.5 10v1.5M4.5 14h6"/></svg>';
  const shortcut = (key, icon, heading, description) =>
    button("info" + key, '<b>' + icon + '</b><span>' + heading +
      '</span><small>' + description + '</small>', "localShortcut");
  return `<main class="welcome localWelcome">
    <div class="localMark"><img src="finny-preview-wordmark.svg?r=34" width="200" height="22" alt="Finny Bank">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
    </div>
    <h1 id="welcomeGreeting">${title}</h1>
    <section class="localPanel" aria-label="Finny Bank preview. No authentication.">
      <div class="previewNotice" role="status">Finny Bank preview · No sign-in</div>
      <div class="localField userPreview" inert>
        <div><small>Username</small>${greeting().split(", ")[1].slice(0,3).toLowerCase()}*****</div>
        <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 7V5q0-3 3-3h3m8 0h3q3 0 3 3v2M2 17v2q0 3 3 3h3m8 0h3q3 0 3-3v-2M7 9v2m10-2v2M12 9v4l-1 1m-3 2q4 3 8 0"/>
        </svg>
      </div>
      <div class="localField passwordPreview" inert>Password <u>Show</u></div>
      <div class="savePreview" inert><b>${i("check")}</b>Save username</div>
      ${button("home", "Open accounts", "primary")}
      <div class="localLinks" inert><div>Sign on with a passkey</div><div>Forgot username or password?</div></div>
    </section>
    <div class="localShortcuts">
      ${shortcut(16, compass, "Explore accounts", "Find your fit")}
      ${shortcut(17, card, "Account activity", "Learn more")}
    </div>
  </main>`;
}
function bottomNav(tab) {
  const items = [
    ["home", "Accounts", tab!=="home"?'<path d="M1 11 12 1l11 10M4 9v13h6v-8h4v8h6V9"/>':'<path fill="currentColor" stroke="none" d="M2 10.6 11 2a1.5 1.5 0 0 1 2 0l9 8.6a1.25 1.25 0 0 1-.9 2.2h-1v8.1a1.6 1.6 0 0 1-1.6 1.6H14v-7H10v7H5.5a1.6 1.6 0 0 1-1.6-1.6v-8.1h-1a1.25 1.25 0 0 1-.9-2.2Z"/>'],
    ["info13", "Deposit", '<path d="M12 10V2m-3 3 3-3 3 3M8 10H.8v11.4h22.4V10h-7M4 15h16m-6.5 3h6.5"/>'],
    ["payments", "Pay &amp; Transfer", '<path d="M5.1 5.5a10.5 10.5 0 1 1 0 13M.9 8.8h5M-.2 12h5.4M.9 15.2h5M17.1 8.7c-1.8-1.8-5.8-1.4-5.8.9 0 3.3 6 1.5 6 4.7 0 2.4-4.1 3-6.2 1m3.1-9.6v1.8m0 9.2v1.6"/>'],
    ["explore", "Explore", '<circle cx="12" cy="12" r="9.8"/><path d="m16.8 7.2-3 6.6-6.6 3 3-6.6Z"/>'],
    ["menu", "Menu", '<path stroke-width="2" d="M.5 4h23M.5 12h23M.5 20h23"/>'],
  ];
  return '<nav class="bottom-nav" aria-label="Main">' +
    items.map(([action, label, paths]) => button(
      action,
      '<svg aria-hidden="true" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
        paths + '</svg><span>' + label + '</span>',
      "",
        tab === action ? 'aria-current="page"' : "",
    )).join("") + "</nav>";
}
function noticeCount(key) {
  const count=profile?.notices?.[key];
  return Number.isInteger(count) && count>0 ? '<b class="noticeCount" aria-hidden="true">'+count+'</b>' : "";
}
function alertsButton() {
  const withBadge=["home","menu","explore","info37","info36","acct3","holdings"].includes(page)||/^position[0-9]+$/.test(page);
  return button("info9", '<svg aria-hidden="true" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 1.5v1.4M5 9a6 6 0 0 1 12 0q.2 4.7 1.8 9H3.2Q4.8 13.7 5 9ZM9.6 20h2.8"/></svg>' + (withBadge ? noticeCount("alerts") : ""), "icon", 'aria-label="Alerts from sample preview' + (withBadge && Number.isInteger(profile?.notices?.alerts) ? ', ' + profile.notices.alerts : '') + '"');
}
function helpBubble() {
  return '<svg viewBox="0 0 30 30"><path fill="none" stroke="white" stroke-width="4" stroke-linecap="round" d="M8 10h13M8 18h10M8 18v3l3-3"/></svg>';
}

const productArt = [
  `<rect x="22" y="1" width="53" height="84" rx="7" fill="#7a65cc"/>
  <path fill="#ccc3fa" d="M25 73V9Q25 1 33 1H67Q75 1 75 9V73Z"/>
  <rect x="43" y="77" width="15" height="3" rx="1.5" fill="#ccc3fa"/>
  <rect x="34" y="33" width="63" height="29" rx="3" fill="#feeae6" stroke="white"/>
  <path fill="#f2ab9e" d="M35 36q0-2 3-2h37v27H38q-3 0-3-3Z"/>
  <rect x="41" y="15" width="50" height="30" rx="3" fill="#f7ce5a" stroke="white"/>
  <path fill="#dea73c" d="M42 19q0-3 3-3h30v29H45q-3 0-3-3Z"/>
  <rect x="46" y="24" width="9" height="7" rx="1" fill="#bd342e"/>
  <path stroke="#bd342e" stroke-linecap="round" stroke-width="3" d="M48 37H77"/>
  <path fill="none" stroke="#df7056" stroke-linecap="round" stroke-width="2" d="M43 55H58M62 58Q76 51 71 50T68 56Q74 60 81 53C85 47 74 49 78 56Q85 61 91 53"/>`,
  `<rect x="13" y="31" width="86" height="54" rx="6" fill="#b549a0"/>
  <g fill="#f7ce5a" stroke="#edac51" stroke-width="3"><circle cx="86" cy="14" r="12"/><circle cx="57" cy="30" r="15"/></g>
  <path fill="#ffdc80" d="M78 8Q85 1 95 11L94 18 76 11ZM46 23Q53 13 68 24L67 32 45 25Z"/>
  <path fill="#f19b63" stroke="#f7c498" d="M12 34Q12 38 18 38H86Q92 38 92 44V79Q92 85 86 85H18Q12 85 12 79Z"/>
  <path fill="#f6c7a8" d="M100 52H77a8 8 0 0 0 0 16h23Z"/>
  <circle cx="75" cy="60" r="5.5" fill="#f19b63"/>`,
  `<defs>
    <linearGradient id="finny-card" x1=".35" x2=".65" y1="0" y2="1"><stop offset=".56" stop-color="#c53432"/><stop offset="1" stop-color="#a73051"/></linearGradient>
    <linearGradient id="finny-gloss" x1=".42" x2=".63" y1="0" y2=".65"><stop stop-color="#c53432"/><stop offset="1" stop-color="#d35464"/></linearGradient>
  </defs>
  <rect x="16" y="12" width="90" height="58" rx="6" transform="rotate(4 16 12)" fill="#f19b63"/>
  <rect x="6" y="26" width="90" height="59" rx="6" fill="url(#finny-card)" stroke="white" stroke-width="4" paint-order="stroke"/>
  <path fill="url(#finny-gloss)" d="M6 78V32q0-6 6-6H89Q65 60 6 78Z"/>
  <rect x="15" y="46" width="16" height="12" rx="2" fill="#832541"/>
  <rect x="15" y="67" width="51" height="5" rx="2.5" fill="#832541"/>`,
  `<path stroke="#9c8cda" stroke-width="3" d="M1 72V84M15 69V84"/>
  <path fill="#7c982c" d="M-7 71Q-5 60-2 48Q1 42 4 49L10 71Q9 80 1 78Q-8 78-7 71Z"/>
  <path fill="#546822" d="M7 69Q8 58 12 39Q16 32 19 39L24 69Q25 76 16 77Q6 77 7 69Z"/>
  <path fill="#98b1f6" d="M62 47H110V84H62Z"/>
  <path fill="#7a65cc" d="M44 18H83L110 48H62Z"/>
  <path fill="#584798" d="M79 18H83L88 24 79 29Z"/>
  <path fill="#b7c8fa" d="M69 7H75Q79 7 79 11V29H69ZM21 84V48L44 18 65 48V84Z"/>
  <path fill="#7a65cc" d="M35 84V70a8 8 0 0 1 16 0V84Z"/>
  <circle cx="43" cy="40" r="4" fill="white"/>
  <path fill="white" d="M28 50H35V60H28ZM51 50H58V60H51Z"/>
  <path fill="#832541" d="M68 76Q68 71 73 70L76 63Q78 61 81 61H103Q108 61 111 70Q119 70 118 77Q118 81 114 81H72Q68 81 68 76Z"/>
  <path fill="#c6d7fc" d="M79 64H88L87 69H77ZM93 64H101L104 69H91Z"/>
  <path fill="#b44254" d="M87 64L90 61H104L109 69H105L100 64H94L91 69H87Z"/>
  <g fill="#832541" stroke="#beb5db"><circle cx="91" cy="81" r="4.5"/><circle cx="107" cy="81" r="4.5"/></g>
  <circle cx="77" cy="81" r="4" fill="#832541"/>
  <g fill="white"><circle cx="71" cy="75" r="1.5"/><circle cx="83" cy="75" r="1.5"/></g>`
].map(art=>'<svg viewBox="0 0 114 96" overflow="visible" aria-hidden="true">'+art+'</svg>');

function tile(k){return button("info"+[0,1,2,15][k],productArt[k]+["Checking","Savings<br>&amp; CDs","Credit cards","Mortgages<br>&amp; Loans"][k],"tile illustrated");}
function products(){return '<section class="card products"><div class="between"><strong>Open an account</strong>' +
    button("explore", "Explore all " + i("chevron-right"), "link") +
    "</div>" +
    '<div class="grid">' + [0, 1, 2, 3].map(tile).join("") + "</div>" +
    "</section>" ;}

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
  const recent = visible.slice(0, 30);
  const count = recent.length
    ? `Showing ${recent.length} of ${visible.length}${ledgerFilter ? " matching" : ""} transaction${visible.length === 1 ? "" : "s"}`
    : "No transactions match this filter.";
  return (
    '<div class="actions"><strong>Transactions</strong>' +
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
    recent.map(ledgerEntry).join("") +
    '<p class="ledgerCount" role="status">' + count + "</p></div>" +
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
    row("settings", "settings", "Settings") +
    row("info10", "book-open", "About your activity") +
    "</section>"
  );
}
function receipt(t) {
  const [name, amount, , id, day, status, source] = t;
  // A description prefix is not proof of a payment method or a merchant.
  const split = name.indexOf(" · ");
  const kind = split > 0 ? name.slice(0, split) : "";
  const title = kind ? name.slice(split + 3) || name : name;
  const direction = amount > 0 ? "Money in" : amount < 0 ? "Money out" : "No change";
  const check = source.raw[3];
  const account = entriesFor(id);
  const sameDay = day ? account.filter(row => row[4] === day) : [];
  const daily = sameDay.length ? `
    <p>${accounts[id]} · ${day}</p>
    <dl class="receiptActivity">
      <div><dt>Money in</dt><dd>${net(sameDay.filter(row => row[1] > 0))}</dd></div>
      <div><dt>Money out</dt><dd>${net(sameDay.filter(row => row[1] < 0))}</dd></div>
      <div><dt>Net activity</dt><dd>${net(sameDay)}</dd></div>
    </dl>` : "<p>Daily activity unavailable.</p>";
  return `<div class="receipt detail ${amount > 0 ? "credit" : "debit"}">
    <div class="who">${title || "Transaction"}</div>
    <div class="total">${price(amount)}</div>
    <div class="meta">${[day, status].filter(Boolean).join(" · ")}<br>${accounts[id]}</div>
    <section class="merchant"><h2>Transaction info</h2>
      <div class="line">${direction}</div>
      ${kind ? '<div class="line category">' + kind + '</div>' : ""}
    </section>
    <h2>Additional details</h2><div class="facts">
    <div><b>Position in account history</b>Transaction ${account.indexOf(t) + 1} of ${account.length}</div>
    ${sameDay.length ? `<div><b>Activity on ${day}</b>${sameDay.length} transaction${sameDay.length === 1 ? "" : "s"} on this account</div>` : ""}
    ${check ? '<div><b>Check number</b>' + (hide ? "••••" : escapeText(check)) + '</div>' : ""}
    <div><b>Transaction description</b>${name || "Unavailable"}</div></div>
    <details class="help"><summary>${i("info")}More details ${i("chevron-down")}</summary>
    ${daily}</details>
    <details class="explain"><summary>What is this ${amount > 0 ? "credit" : amount < 0 ? "charge" : "entry"}?</summary>
      <p>Compare the amount, date and description with your records. Open More details for the net change from the transactions listed for this day. What-if balance edits leave that activity unchanged.</p>
    </details></div>`;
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
    `<div class="balance"><h2>${amountFor([id])}</h2><small>Available balance</small></div>
    <div class="segments">${["Overview", "Details", "All activity"]
      .map((name, k) =>
        button("panel" + k, name, "", 'aria-pressed="' + (panel === k) + '"'),
      )
      .join("")}</div>` +
      (panel === 0
        ? checkingActivity(items, id)
        : panel === 1
          ? summary(id)+scenario.chart(id)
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
 if (tab==="menu") {
   const term=query.toLowerCase().trim();
   return [["Profile & Settings","settings"],["What-if balances","scenario"],...menuEntries.map(([name],k)=>[name,"info"+(30+k)])]
     .filter(([name])=>name.toLowerCase().includes(term))
     .map(([name,a])=>row(a,"chevron-right",escapeText(name))).join("") || "<p>No menu items found.</p>";
 }
 if(tx.length) {

  const q = query.toLowerCase().trim();
  return transactions(
    tx.filter((t) =>
      [accounts[t[3]], ...t[6].raw].join(" ").toLowerCase().includes(q),
    ),
  );
 }
  const q = query.toLowerCase().trim();
  return accounts.map((name, id) => name.toLowerCase().includes(q)
    ? row("acct"+id, "book-open", name) : "").join("") || "<p>No accounts found.</p>";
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

  if (page==="explore") return ["Explore",exploreView()];
  if (/^explore\d+$/.test(page)) return exploreInfo(page);
  if (page==="menu") return ["Menu",menuBody()];
  if(page==="payments") return ["Pay & Transfer",paymentView()];
  if (page==="info13") return ["Deposit",depositView()];
  if(page==="info30") return ["Security Center",securityView()];
  if(page==="scenario") return ["What-if",scenarioEditor()];
  if(page==="info35") return ["Estimated Net Worth",worthView()];
  if (/^info3[123]$/.test(page)) return [menuEntries[Number(page.slice(4))-30][0],servicesView(page)];
  if (page==="info37") return ["Help & Support",supportView()];
  if (/^support[0-3]$/.test(page)) return supportInfo(page);
  if (/^info3[0-9]$/.test(page)) return menuInfo(page);
  if (page==="settings") return ["Profile & Settings",settings()];
  if (page==="infoCredit" && !profile?.credit) return ["Credit Close-Up","<p>No credit report is connected to this preview.</p>"];
  if (page === "infoCredit" && profile?.credit) {
    const credit=profile.credit;
    return ["Credit Close-Up", '<section class="card article"><h2>' +
      (hide ? "Score hidden" : "FICO® score · " + credit.score) + "</h2><p>" +
      (hide ? "" : "Change · " + (credit.change>0 ? "+" : "") + Number(credit.change) + " points<br>") +
      "As of " + escapeText(credit.asOf) + "</p><p>Saved snapshot. No live credit report is connected.</p></section>"];
  }
  if (page.startsWith("info")){
    const info={
      info9:["Alerts","Badge counts come from the saved snapshot. Live notifications are unavailable."],
      info10:["Account activity","Open Cash Accounts and select a checking account. For the full list, choose See all transactions. Balances in the preview are examples. Use What-if balances in Menu to adjust them."],
      info11:["Privacy","The checking activity on this site is public. Hide amounts changes the display only."],
      info16:["Explore accounts","The dashboard groups cash accounts, investments and credit. Open a group to see the account snapshot."],
      info17:["Account history","Open Accounts to browse posted transactions. Starting amounts are illustrative. The transaction list is public. No live accounts are connected."],

      info0:["Checking","Expand Cash Accounts to view checking balances."],
      info1:["Savings & CDs","No savings activity available."],
      info2:["Credit cards","Only a balance snapshot is available."],
      info15:["Mortgages & loans","No loan activity available."]
    }[page]||["Help","Search by account name."];
    return [info[0],"<p>"+info[1]+"</p>"];
  }
  if (page === "search")
    return [
      "Search",
      '<label class="search">' +
        i("search") +
        '<input type="search" maxlength="60" aria-label="Search Finny Bank" placeholder="' + (tab==='menu' ? 'Search Menu' : tx.length ? 'Account, merchant or date' : 'Account name') + '" autocomplete="off"></label><div id="results">' +
        searchResults() +
        "</div>",
    ];
  const k = Number(page.match(/\d+/)[0]);
  if (page.startsWith("acct")) {
    if (!entriesFor(k).length) return [accounts[k],'<div class="card article">'+snapshotRow(k,true)+(k===3?scenario.holdingsView():"")+(tx.length?'<p>No activity available for this account.</p>':'')+'</div>'+historyLinks()];
    return accountView(k);
  }
  if (page.startsWith("more"))
    return [
      accounts[k],
      '<div class="fullList"><h3>All transactions</h3>' +
        entriesFor(k).map(ledgerEntry).join("") +
        "</div>",
    ];
  if (page.startsWith("tx")) return ["Transaction details", receipt(tx[k])];
  return ["Checking", home()];
}
function saveView() {
  return {
    ledgerFilter,
    investment:investmentUI.save(app.querySelector(":scope > main")),
    datesOpen: Boolean(app.querySelector(".cashPath details[open]")),
    subaccounts: Boolean(app.querySelector(".accountCluster details[open]")),
  };
}
function render(mode = "forward", scroll = 0, view) {
  const disclosure = app.querySelector(".accountCluster details");
  const keepOpen = view?.subaccounts ?? disclosure?.open;
  const focus = document.activeElement?.dataset.go;
  document.body.classList.toggle("still", reduced);
  const start = page === "start",
    root = page === "home",
    inHistory = page !== "start" && !stack.some((x) => x.page === "start");
  document.querySelector('meta[name="theme-color"]').content = start ? "#462f50" : "#eee9e5";
  if (start) app.innerHTML = welcome();
  else if(page==="acct3" && scenario.positions().length){
    app.innerHTML='<main class="investmentPage">'+investmentUI.render()+'</main>'+bottomNav(tab);
  } else if(page==="holdings" || /^position[0-9]+$/.test(page)){
    app.innerHTML='<main class="positionsPage">'+positionsView(page==="holdings"?null:Number(page.slice(8)))+'</main>';
  }
  else if (page==="info34") {
    app.innerHTML='<main class="brokerPage">'+brokerView()+'</main>';
  }
  else if (page==="info36"){
    app.innerHTML='<main class="marketPage">'+marketView()+'</main>';
    initMarket(app.querySelector("main"));
  }
  else {
    if (page.startsWith("acct") && view) ledgerFilter = view.ledgerFilter ?? 0;
    const [title, content] = screen();
    const checking = page.startsWith("acct") && entriesFor(+page.slice(4)).length>0,
      record = page.startsWith("tx");
    const tag = root && (profile?.preview || scenario.enabled) ? "" : '<span class="tag">Preview</span>';
    const fromChecking = record && /^(acct|more|activity|search)/.test(stack.at(-1)?.page);
    const menu = page==="menu", support = page==="scenario" || /^info3[012357]$/.test(page) || page==="info13" || page==="payments";
    const quick = menu || support || page==="explore";
    const bar =
      '<div class="bar">' +
      (stack.length
        ? iconBtn("back", "arrow-left", "Back")
        : "") +
      (checking || record
        ? button(
            "info6",
            i("search") + " Need help? " + i("circle-help"),
            "ask",
          ) +
          '<div class="space"></div>' +
          tag
         : (quick ? button("search",i("search")+' Need help?<span>'+helpBubble()+noticeCount("help")+'</span>',"quickHelp") : tag) + '<div class="space"></div>') +
      (inHistory
        ? alertsButton() + button("exit", quick || root ? "Sign off" : "Exit", "exit")
        : "") +
      "</div>";
    app.innerHTML =
      '<main class="' +
      (root
        ? "dashboard"
        : page==="explore" ? "explorePage"
        : page==="payments" ? "supportPage paymentPage" : page==="info13" ? "supportPage depositPage"
        : page==="scenario" ? "supportPage scenarioPage" : page==="info30" ? "supportPage securityPage" : page==="info35" ? "supportPage worthPage" : support ? "supportPage" : menu ? "menuPage"
        : page.startsWith("more") ? "sub allChecking"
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
      (menu || support ? (menu ? '<h1 class="menuHeading">Menu</h1>' : "")+content : "<header><h1>" +
      title +
      "</h1>" +
      (root
        ? button(
            "search",
            i("search") +
              " Need help? Ask Finny <span aria-hidden=\"true\">" +
              helpBubble() + noticeCount("help") +
              "</span>",
            "search",
            Number.isInteger(profile?.notices?.help) ? 'aria-label="Search, ' + profile.notices.help + ' help messages in snapshot"' : "",
          )
        : "") +
      '</header><div class="sheet">' +
      content +
      "</div>") + "</main>" +
      (inHistory && !fromChecking
        ? bottomNav(tab)
        : "");
  }
  const main = app.querySelector("main");
  if ((scenario.enabled || (scenario.isPortfolio && ["menu","scenario","info34","info35"].includes(page))) && /^(menu|scenario|acct\d+|tx\d+|more\d+|activity|search|info34|info35)$/.test(page)) {
    const bar=main.querySelector(".bar,.brokerBar");
    // Keep Menu's help shortcut and place the label in the space beside it.
    const target=bar?.querySelector(page==="menu" ? ".space" : ".tag,.quickHelp,.brokerBar small");
    if(target) target.outerHTML='<span class="scenarioBadge">What-if</span>';
  }
  if (main.classList.contains("investmentPage")) investmentUI.init(main,view?.investment);
  if (view?.datesOpen) main.querySelector(".cashPath details")?.setAttribute("open","");
  if (root && keepOpen) main.querySelector(".accountCluster details")?.setAttribute("open","");
  // Follow native scrolling in both directions, including a restored offset.
  const compact = () => {
    const y = main.scrollTop;
    main.classList.toggle("compact", y > 38);
    if (root) main.style.setProperty("--bar-fill", Math.min(1, Math.max(0, y / 38)));
  };
  main.onscroll = compact;
  main.scrollTop = scroll;
  compact();
  if (mode !== "update") main.classList.add(mode);
  if (
    mode === "forward" &&
    main.querySelector(".segments") &&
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
    veil.onanimationcancel = veil.onanimationend = (event) => {
      if (event.target === veil) veil.remove();
    };
    main.append(veil);
    // A user who starts scrolling should immediately see the actual rows.
    main.addEventListener("scroll", () => veil.remove(), { once: true });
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
    const h = main.querySelector("h1");
    if(h){
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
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
    : { duration: 433, easing: "cubic-bezier(.271,1,.298,.962)" };
  if (!interactive || offset < app.clientWidth)
    incoming.animate(
      [{ transform: "translateX(" + (interactive ? (offset/app.clientWidth-1)*25 : -25) + "%)" }, { transform: "none" }],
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
  menuMotion.stop();
  app.querySelector(".swipeUnder")?.remove();
  const originPage=page, originMain=app.querySelector(":scope > main");
  if(page==="info34" && (a==="home" || a==="back")) {
    const previousScroll=originMain.scrollTop;
    stack=[]; tab=page="home"; query=""; panel=filter=0;
    delete savedTabs.home;
    render("update");
    brokerExit(app.querySelector("main"), originMain, previousScroll);
    return;
  }
  if(a==="info39") return openLegal();
  if(page==="start" && a==="home")return openHistory();
  if(a==="exit"){scenario.close();historyKey=null;tx=[];profile=null;accounts=[];}
  const scroll = app.querySelector("main").scrollTop;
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
    expanded = new Set();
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
    const outgoing = app.querySelector("main");
    const slide =
      !interactive &&
      !reduced &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches &&
      (page==="holdings" || outgoing.classList.contains("fromChecking") ||
        (page.startsWith("acct") && prev.page === "home"));
    page = prev.page;
    panel = prev.panel;
    query = prev.query;
    render(/^position[0-9]+$/.test(originPage) ? "update" : "backward", prev.scroll, prev.view);
    if (slide) slideOut(outgoing, scroll, 0, false);
    else if (!interactive) menuMotion.run(app,originMain,scroll,originPage,page,true,reduced);
    return;
  }
  if (
    a.startsWith("group") &&
    !reduced &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    const k = +a.slice(5);
    let group = app.querySelectorAll(".group")[k];
    const before = group.getBoundingClientRect().height;
    // Cancel a previous height transition before its completion can clear the clip.
    for (const running of group.getAnimations()) {
      running.onfinish = null;
      running.cancel();
    }
    const opening = !expanded.has(k);
    if (opening) {
      expanded.add(k);
      render("update", scroll);
      group = app.querySelectorAll(".group")[k];
    } else {
      expanded.delete(k);
      group.querySelector(".summary").setAttribute("aria-expanded","false");
      for (const child of group.children) {
        if (!child.matches(".summary")) child.inert = true;
      }
    }
    // Retain the actual rows during collapse. A later render supersedes this animation.
    const after = opening ? group.offsetHeight : group.querySelector(".summary").offsetHeight;
    group.style.overflow = "clip";
    group.style.overflowClipMargin = "4px";
    const duration = opening ? 520 : 340;
    for(const row of group.querySelectorAll(".accountCluster,.closeGroup")) {
      row.animate([{opacity:opening?0:1},{opacity:opening?1:0}],{duration:opening?380:240,fill:"forwards",easing:"ease-out"});
    }
    const anim = group.animate(
      [{height: before+"px"}, {height: after+"px"}],
      {duration, easing: "cubic-bezier(.2,.73,.26,1)", fill:"both"}
    );
    if (opening) group.querySelector(".summary svg").animate(
      [{transform:"rotate(0deg)"},{transform:"rotate(180deg)"}],
      {duration:230, easing:"ease-out"});
    anim.onfinish = () => {
      if (!group.isConnected) return;
      if (!opening) {
        render("update", group.closest("main").scrollTop);
      } else {
        anim.cancel();
        group.style.overflow = group.style.overflowClipMargin = "";
      }
    };
    return;
  }
  if (
    a === "hide" ||
    a === "motion" ||
    a.startsWith("group") ||
    a.startsWith("filter")
  ) {
    if (a === "hide") {
      hide = !hide;
      // Never reveal an older unmasked page during an interactive return.
      for (const frames of [stack, ...Object.values(savedTabs).map(t=>t.stack)])
        for (const frame of frames) frame.parent = null;
    }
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
    const old = tab !== a && a!=="menu" && savedTabs[a];
    tab = a;
    if (old && fromTab) {
      ({ page, stack, filter, panel, query } = old);
      return render("fade", old.scroll, old.view);
    }
    filter = panel = 0;
    stack = [];
    page = a;
    query = "";
    render("fade");
    if (a==="menu" && originPage!=="menu")
      menuMotion.run(app,originMain,scroll,originPage,page,true,reduced);
    return;
  }
  if (page === a) return;
  // Keep the detached parent only for a finger-tracked return to the row that opened this page.
  const parent = /^(tx|acct|more|holdings|position)/.test(a) ? originMain : null;
  stack.push({ page, scroll, query, panel, view: saveView(), parent });
  if (a.startsWith("acct")) ledgerFilter = 0;
  panel = 0;
  page = a;
  query = "";
  render();
  const portfolioSlide = page==="holdings" || /^position[0-9]+$/.test(page);
  if((portfolioSlide || (/^acct/.test(page) && originPage==="home")) && !reduced && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const under=document.createElement("div");
    under.className="swipeUnder";
    under.inert=true;under.setAttribute("aria-hidden","true");
    under.style.cssText="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:black";
    if(portfolioSlide) {
      const incoming=app.querySelector(":scope > main");
      incoming.classList.remove("forward");
      // Timed offsets from the 430 px portrait recording, expressed as viewport fractions.
      const offsets=[[0,430],[50,266],[67,212],[83,167],[100,130],[117,101],[133,77],[150,59],[167,45],[183,34],[200,25],[217,19],[233,14],[250,10],[267,8],[283,5],[300,4],[317,3],[333,2],[367,1],[433,0]];
      if(page==="holdings") {
        incoming.animate(offsets.map(([t,x])=>({offset:t/433,transform:"translateX("+x/4.3+"%)"})),433);
      } else {
        const rise=[[0,932],[17,812],[33,720],[50,610],[67,513],[83,419],[100,348],[117,280],[133,225],[150,181],[183,112],[217,70],[250,42],[300,19],[350,9],[400,4],[450,0]];
        incoming.animate(rise.map(([t,y])=>({offset:t/450,transform:"translateY("+y/9.32+"%)"})),450);
      }
      const rows=incoming.querySelector(".positionRows");
      if(rows) {
        rows.inert=true;
        const reveal=rows.animate([{opacity:0},{opacity:1}],{delay:340,duration:168,fill:"backwards",easing:"ease-out"});
        reveal.onfinish=reveal.oncancel=()=>{ rows.inert=false; };
      }
    }
    under.append(originMain);
    app.prepend(under);
    originMain.scrollTop=scroll;
    const modal=/^position[0-9]+$/.test(page);
    originMain.animate([{transform:"translateX(0)",opacity:1},{transform:modal?"none":"translateX(-25%)",opacity:.78}],
      {duration:modal?450:portfolioSlide?433:340,easing:"cubic-bezier(.14,.72,.24,1)"}).finished.then(()=>under.remove(),()=>under.remove());
  }
  if(page==="info34") brokerEnter(app.querySelector("main"),originMain,scroll);
  else menuMotion.run(app,originMain,scroll,originPage,page,false,reduced);
}
app.onclick = (e) => {
  const b = e.target.closest("button[data-go]");
  if (!b) return;
  const positionIndex = b.dataset.positionIndex;
  go(b.dataset.go, !!b.closest("nav"));
  if (page==="holdings" && b.matches(".ivSearchHoldings,.ivFilterHoldings")) {
    const control=app.querySelector(":scope > main .positionsTools "+(b.matches(".ivSearchHoldings")?"input":"select"));
    control?.focus({preventScroll:true});
    try { control?.showPicker?.(); } catch { /* Keyboard selection remains available. */ }
  }
  if (positionIndex !== undefined && page==="scenario" && !hide) {
    const stocks=app.querySelector('#scenarioEditor [name=mode][value=stocks]');
    if(!stocks.checked) stocks.click();
    const field=app.querySelectorAll('.scStock [name=value]')[Number(positionIndex)];
    if(field){
      field.focus({preventScroll:true});
      field.select();
      field.scrollIntoView({block:"center",behavior:"instant"});
    }
  }
};
let drag = null;
function release(commit = false) {
  if (!drag) return;
  const el = drag.el;
  const previousY = el.scrollTop;
  const under=drag.under;
  drag = null;
  if(under) {
    if(commit) under.remove();
    else {
      const hideLayer=under.animate([{transform:under.style.transform},{transform:"translateX(-25%)"}],{duration:180,easing:"ease-out"});
      hideLayer.finished.then(()=>under.remove(),()=>under.remove());
    }
  }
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
    menuMotion.stop();
    release();
    app.querySelector(".swipeUnder")?.remove();
    if (
      !stack.length || page==="info34" || document.querySelector("dialog[open]") ||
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
      const prev=stack.at(-1);
      if(!drag.under && prev?.parent && !prev.parent.isConnected) {
        const under=document.createElement("div");
        under.className="swipeUnder";
        under.inert=true;
        under.setAttribute("aria-hidden","true");
        under.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none";
        prev.parent.classList.remove("forward","backward","fade");
        prev.parent.querySelector(".revealRows")?.remove();
        under.append(prev.parent);
        drag.el.before(under);
        prev.parent.scrollTop=prev.scroll;
        drag.under=under;
      }
      if(drag.under)drag.under.style.transform="translateX("+Math.min(0,Math.max(-25,(dx/app.clientWidth-1)*25))+"%)";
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
  if (e.key === "Escape" && !document.querySelector("dialog[open]") && stack.length) go("back");
};
function updateGreeting() {
  const title = app.querySelector(".dashboard header h1, .welcome h1");
  if (title) title.textContent = page === "start" ? welcomeGreeting() : greeting();
}
document.addEventListener("visibilitychange", updateGreeting);
window.addEventListener("pageshow", updateGreeting);
setInterval(updateGreeting, 30000);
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
    "Finny Bank. Skip introduction",
  );
  splash.innerHTML = '<div class="launchMark"><div></div><div></div></div>';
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
    .register("./sw.js", {updateViaCache:"none"})
    .catch(() => console.warn("Offline cache unavailable"));
