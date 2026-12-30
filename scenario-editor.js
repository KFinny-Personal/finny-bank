// The rendered controls own the draft. Only Apply and Reset touch session state.
const scenarioEditor = (() => {
  const attr = value => String(value ?? "").replaceAll("&","&amp;").replaceAll('"',"&quot;")
    .replaceAll("<","&lt;").replaceAll(">","&gt;");
  const amount = (name,value,placeholder="Unchanged") =>
    '<span class="scAmount"><span aria-hidden="true">$</span><input type="text" inputmode="decimal" autocomplete="off" ' +
    'name="' + name + '" value="' + attr(value) + '" placeholder="' + placeholder + '"></span>';
  const stockRow = ({symbol="",value=""} = {}) =>
    '<div class="scStock"><label>Ticker<input type="text" name="symbol" autocapitalize="characters" spellcheck="false" ' +
    'autocomplete="off" placeholder="ABC" value="' + attr(symbol) + '"></label>' +
    '<label>Value in USD' + amount("value",value,"0.00") + '</label>' +
    '<button type="button" data-scenario="remove" aria-label="Remove stock"><svg viewBox="0 0 24 24" ' +
    'aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">' +
    '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg></button></div>';

  function sync(editor) {
    const mode = editor.querySelector('[name="mode"]:checked').value;
    const rows = editor.querySelectorAll(".scStock");
    const hasStocks = [...rows].some(row => [...row.querySelectorAll("input")].some(input => input.value.trim()));
    const factor = editor.querySelector('[name="factor"]').value;
    editor.querySelector(".scTarget").hidden = mode !== "target";
    editor.querySelector(".scFactor").hidden = mode !== "factor";
    editor.querySelector(".scBase").hidden = hasStocks;
    editor.querySelector(".scStockBase").hidden = !hasStocks;
    editor.querySelector(".scStockHelp").textContent = mode === "stocks"
      ? "The portfolio equals the sum of these positions."
      : "Optional. A target or multiplier scales each position in proportion to its value.";
    for (const button of editor.querySelectorAll("[data-factor]"))
      button.setAttribute("aria-pressed", Number(factor) === Number(button.dataset.factor));
    rows.forEach((row,index) => {
      row.querySelector("button").setAttribute("aria-label","Remove stock " + (index+1));
    });
  }

  function readDraft(editor) {
    const read = (name,root=editor) => root.querySelector('[name="' + name + '"]').value.trim();
    const mode = editor.querySelector('[name="mode"]:checked').value;
    const stocks = [...editor.querySelectorAll(".scStock")].map(row => ({
      symbol:read("symbol",row).toUpperCase(),value:read("value",row)
    })).filter(row => row.symbol || row.value);
    return {
      cash:[0,1,2].map(idx => read("cash" + idx)), mode, stocks,
      target:mode === "target" ? read("target") : "",
      factor:mode === "factor" ? read("factor") : "",
      base:mode === "factor" && !stocks.length ? read("base") : ""
    };
  }

  document.addEventListener("input", event => {
    const editor = event.target.closest("main #scenarioEditor");
    if (!editor) return;
    editor.querySelector(".scError").hidden = true;
    sync(editor);
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("main #scenarioEditor button");
    if (!button) return;
    const editor = button.closest("#scenarioEditor");
    const error = editor.querySelector(".scError");
    const action = button.dataset.scenario;
    error.hidden = true;
    if (action === "apply" || action === "reset") {
      try {
        if (action === "reset") scenario.reset();
        else scenario.apply(readDraft(editor));
      } catch (problem) {
        error.textContent = problem.message || "Review your entries and try again.";
        error.hidden = false;
        error.focus({preventScroll:true});
        error.scrollIntoView({block:"center"});
        return;
      }
      go("home");
      return;
    }
    if (action === "add") {
      const list = editor.querySelector(".scStocks");
      list.insertAdjacentHTML("beforeend",stockRow());
      list.lastElementChild.querySelector("input").focus();
    } else if (action === "remove") {
      const row = button.closest(".scStock");
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      (next?.querySelector("input") || editor.querySelector('[data-scenario="add"]')).focus();
    } else if (button.dataset.factor) {
      editor.querySelector('[name="factor"]').value = button.dataset.factor;
    }
    sync(editor);
  });

  return function scenarioEditor() {
    const draft = scenario.draft();
    const root = document.createElement("div");
    root.id = "scenarioEditor";
    const options = [["target","Target"],["factor","Multiplier"],["stocks","Stocks"]];
    root.innerHTML =
      '<h1>What-if balances</h1><p>Finny Bank preview · Changes last until you reset or exit. Your records stay unchanged.</p>' +
      '<section><h2>Cash balances</h2><p>Enter amounts in USD. Leave a field blank to keep its original balance.</p>' +
      [0,1,2].map(index => '<label class="scLine"><span>' +
        String(accounts[index] || "Cash account " + (index+1)).replaceAll("<","&lt;").replaceAll(">","&gt;") +
        '</span>' + amount("cash"+index,draft.cash[index]) + '</label>').join("") +
      '</section><section><h2>Portfolio</h2>' +
      '<div class="scMethods" role="radiogroup" aria-label="Portfolio method">' +
      options.map(([mode,title]) => '<label><input type="radio" name="mode" value="' + mode + '"' +
        (draft.mode === mode ? ' checked' : '') + '><span>' + title + '</span></label>').join("") +
      '</div><label class="scLine scTarget"><span>Target value</span>' + amount("target",draft.target) + '</label>' +
      '<div class="scFactor"><div class="scBase"><label class="scLine"><span>Starting value</span>' +
        amount("base",draft.base,"Enter amount") + '</label><p>Without a portfolio balance, enter a starting value or add stocks below.</p></div>' +
      '<p class="scStockBase">The multiplier uses the sum of your stock values as its starting point.</p>' +
      '<div class="scChoices"><button type="button" data-factor="5">5×</button>' +
      '<button type="button" data-factor="7">7×</button>' +
      '<label>Custom multiplier<input type="text" name="factor" inputmode="decimal" autocomplete="off" value="' +
      attr(draft.factor) + '" placeholder="Factor"></label></div></div>' +
      '<h3>Stock positions</h3><p class="scStockHelp"></p><div class="scStocks">' +
      draft.stocks.map(stockRow).join("") + '</div><button type="button" data-scenario="add">+ Add stock</button>' +
      '<p>Price history is unavailable. These values show a snapshot only.</p></section>' +
      '<p role="alert" tabindex="-1" class="scError" hidden></p><div class="scActions">' +
      '<button type="button" data-scenario="reset">Reset</button>' +
      '<button type="button" data-scenario="apply">Apply</button></div>';
    sync(root);
    return root.outerHTML;
  };
})();
