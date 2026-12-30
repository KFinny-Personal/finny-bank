// Read-only preview. The caller supplies a formatted, mask-aware amount.
function brokerView(state = "ready") {
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">' + path + '</svg>';
  const home = svg('<path d="M2 11 12 2l10 9M5 9v13h5v-8h4v8h5V9"/>');
  const bar = '<div class="brokerBar">' + button("home", home + "Accounts") +
    '<small>Finny Bank preview</small></div>';
  const tabs = [
    ["Overview", '<path d="M3 20h18M5 16l5-6 4 3 6-9M14 4h6v6"/>', 'data-broker="overview" aria-current="page"'],
    ["Portfolio", '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 12q10 3 20 0M12 12v4"/>', 'data-broker="portfolio"'],
    ["Trade", '<path d="M3 8h18l-5-5M21 16H3l5 5"/>', 'disabled'],
    ["Get Quote", '<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6M7 12l2-3 2 2 2-4"/>', 'disabled'],
    ["Menu", '<path d="M2 5h20M2 12h20M2 19h20"/>', 'data-go="menu"']
  ];
  const nav = '<div class="brokerNav" role="navigation" aria-label="Brokerage">' +
    tabs.map(([name, path, attrs]) => '<button type="button" ' + attrs + '>' +
      svg(path) + '<span>' + name + '</span></button>').join("") + '</div>';

  if (state === "loading" || state === "skeleton") {
    return bar + '<div class="brokerWait" role="status" aria-label="Loading overview" aria-busy="true">' +
      (state === "skeleton" ? '<div aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' : "") + '</div>';
  }
  const amount = brokerAmount();
  const cash = scenario.positions().find(item=>item.kind==="cash");
  const brokerCash = cash ? price(cash.cents/100) : "Unavailable";
  const displayed = amount == null || !String(amount).trim() || /NaN|Infinity/.test(String(amount)) ? "Unavailable" : escapeText(amount);
  return bar + `<div class="brokerOverview">
    <h1>Household View</h1>
    <details class="brokerSelector">
      <summary>All accounts</summary>
      <div>Brokerage account ••••</div>
    </details>
    <section class="brokerTotals" aria-label="Portfolio">
      <h2>Portfolio Total</h2>
      <div class="brokerValue">${displayed}</div>
      <div class="brokerChange">Day’s change unavailable</div>
      <div class="brokerQuote">Quote time unavailable</div>
    </section>
    <div class="brokerStripe">Brokerage account <span>••••</span></div>
    <details class="brokerBalance">
      <summary><span>balance details</span></summary>
      <div>Brokerage account <strong>${displayed}</strong></div>
      ${scenario.holdingsView()}
      <div>Brokerage cash <strong>${brokerCash}</strong></div>
    </details>
    <button type="button" class="brokerEdit" disabled>Edit Overview</button>
    <div class="brokerLegal">
      ${button("info39", "Legal and privacy information")}
      <details>
        <summary>Brokerage disclosures</summary>
        <p>Finny Bank does not offer brokerage services. This preview cannot place orders or request live quotes.</p>
      </details>
      <p>This overview is for demonstration only. No investments are offered.</p>
      <div>Not FDIC insured · No bank guarantee · May lose value</div>
    </div>
  </div>` + nav;
}

// Avoid fragment links. The app may reserve its URL fragment for access.
document.addEventListener("click", event => {
  const target = event.target.closest(".brokerPage [data-broker]");
  if (!target) return;
  const main = target.closest(".brokerPage");
  const portfolio = target.dataset.broker === "portfolio";
  const panel = main.querySelector(".brokerBalance");
  panel.open = portfolio;
  const focus = main.querySelector(portfolio ? ".brokerBalance summary" : "h1");
  if (!portfolio) focus.tabIndex = -1;
  focus.focus({preventScroll: true});
  if (portfolio) panel.scrollIntoView({block: "nearest"});
  else main.scrollTop = 0;
  main.querySelectorAll("[data-broker]").forEach(el => el.removeAttribute("aria-current"));
  target.setAttribute("aria-current", "page");
});

function brokerMotion(main, previous, scroll, exiting) {
  main.classList.remove("forward", "backward", "fade");
  if (!main.animate || (typeof reduced !== "undefined" && reduced) ||
      document.body.classList.contains("still") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Move only a disconnected, inert surface into the animation. Never put
  // previous account values, input fields or actionable controls back in view.
  let layer;
  if (previous && !previous.isConnected && previous.matches(exiting ? ".brokerPage" : ".dashboard,.menuPage")) {
    layer = document.createElement("div");
    layer.className = previous.className;
    layer.classList.remove("forward", "backward", "fade");
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;inset:0;overflow:hidden;pointer-events:none";
    layer.append(...previous.childNodes);
    layer.querySelectorAll("input,textarea,form,img").forEach(el => el.remove());
    layer.querySelectorAll("[data-go], [data-broker], [id]").forEach(el => {
      el.removeAttribute("data-go");
      el.removeAttribute("data-broker");
      el.removeAttribute("id");
    });
    if (exiting) {
      layer.querySelectorAll(".brokerValue,.brokerBalance strong").forEach(el => el.textContent = "••••••");
    } else {
      const text = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
      while (text.nextNode()) text.currentNode.data = text.currentNode.data.replace(/\S+/g, "••••");
    }
    if (exiting) {
      layer.style.zIndex = "7";
      main.after(layer);
    } else main.before(layer);
    layer.scrollTop = scroll;
  }
  if (exiting && !layer) return;
  const path = [{transform:"translateY(100%)"}, {transform:"translateY(0)"}];
  const animation = (exiting ? layer : main).animate(exiting ? path.reverse() : path, {
    duration: exiting ? 300 : 340,
    easing: exiting ? "cubic-bezier(.3,0,.58,1)" : "cubic-bezier(.2,.73,.26,1)",
    fill:"both"
  });
  const clear = () => {
    layer?.remove();
    animation.cancel();
  };
  animation.finished.then(clear, clear);
}

function brokerEnter(main, previous, scroll) { brokerMotion(main, previous, scroll, false); }
function brokerExit(main, previous, scroll) { brokerMotion(main, previous, scroll, true); }
