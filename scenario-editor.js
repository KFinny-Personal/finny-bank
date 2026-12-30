// The rendered controls own the draft. Only Apply and Reset change saved amounts.
const scenarioEditor = (() => {
  const attr = value => String(value ?? "").replaceAll("&","&amp;").replaceAll('"',"&quot;")
    .replaceAll("<","&lt;").replaceAll(">","&gt;");
  function placeholderFor(i){
    const value=i===3?scenario.baseline():profile.values[i];
    return profile.preview && Number.isSafeInteger(value) ? (value/100).toFixed(2) : "Unchanged";
  }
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
    if(scenario.isPortfolio){
      editor.querySelector(".scStocks").hidden=mode!=="stocks";
      editor.querySelector('[data-scenario="add"]').hidden=mode!=="stocks";
      editor.querySelector("h3").hidden=mode!=="stocks";
    }
    const hasStocks = [...rows].some(row => [...row.querySelectorAll("input")].some(input => input.value.trim()));
    if(mode==="factor" && !hasStocks && !editor.querySelector('[name="base"]').value && profile.values[3]==null){
      const target=editor.querySelector('[name="target"]').value;
      if(target && editor.dataset.mode==="target") editor.querySelector('[name="base"]').value=target;
    }
    editor.dataset.mode=mode;
    const factor = editor.querySelector('[name="factor"]').value;
    editor.querySelector(".scTarget").hidden = mode !== "target";
    editor.querySelector(".scFactor").hidden = mode !== "factor";
    editor.querySelector(".scBase").hidden = hasStocks;
    editor.querySelector(".scStockBase").hidden = !hasStocks;
    editor.querySelector(".scStockHelp").textContent = scenario.isPortfolio
      ? mode==="stocks" ? "Edit a position or brokerage cash. The portfolio total updates automatically."
        : mode==="factor" ? "5× restores the starting portfolio size. Your current allocation sets each position’s share."
        : "The target is split across your positions in proportion to their values."
      : mode === "stocks"
      ? "The portfolio equals the sum of these positions."
      : "Optional. A target or multiplier scales each position in proportion to its value.";
    for (const button of editor.querySelectorAll("[data-factor]"))
      button.setAttribute("aria-pressed", Number(factor) === Number(button.dataset.factor));
    const output=editor.querySelector(".scPreview");
    try {
      const result=scenario.calculate(readDraft(editor));
      const entered=result.values.slice(0,3).map((v,i)=>v??(i===3?scenario.baseline():profile.values[i])).filter(Number.isSafeInteger);
      const total=entered.reduce((a,b)=>a+b,0);
      const lines=[];
      if(entered.length) lines.push((entered.length===3?"Cash total":"Cash subtotal")+" · "+price(total/100));
      if(result.values[3]!=null) lines.push("Portfolio · "+price(result.values[3]/100));
      output.textContent=lines.join("\n");
    } catch { output.textContent=""; }
    output.hidden=!output.textContent;
    rows.forEach((row,index) => {
      row.querySelector("button").setAttribute("aria-label","Remove stock " + (index+1));
    });
  }

  // A rounded display allocation must not become a new set of weights
  // merely because the user inspected the Stocks tab.
  const projections = new WeakMap();
  function readDraft(editor, modeOverride) {
    const read = (name,root=editor) => root.querySelector('[name="' + name + '"]').value.trim();
    const mode = modeOverride || editor.querySelector('[name="mode"]:checked').value;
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
    if(scenario.isPortfolio && event.target.name==="mode"){
      if(event.target.value==="stocks"){
        const previous=readDraft(editor,editor.dataset.mode);
        try {
          const {holdings}=scenario.calculate(previous);
          editor.querySelectorAll(".scStock [name=value]").forEach((field,k)=>{
            if(holdings[k])field.value=(holdings[k].cents/100).toFixed(2);
          });
          projections.set(editor,{previous,shown:JSON.stringify(readDraft(editor).stocks)});
        } catch { /* Keep editable values if the other mode has incomplete inputs. */ }
      } else {
        const saved=projections.get(editor);
        if(saved && JSON.stringify(readDraft(editor).stocks)===saved.shown){
          editor.querySelectorAll(".scStock [name=value]").forEach((field,k)=>{
            field.value=saved.previous.stocks[k]?.value || "";
          });
        }
        projections.delete(editor);
      }
    }
    editor.querySelector(".scError").hidden = true;
    sync(editor);
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("main #scenarioEditor button:is([data-scenario],[data-factor])");
    if (!button) return;
    const editor = button.closest("#scenarioEditor");
    if (hide && button.dataset.scenario!=="reset") return;
    const error = editor.querySelector(".scError");
    const action = button.dataset.scenario;
    error.hidden = true;
    if (action === "apply" || action === "reset") {
      try {
        if (action === "reset") scenario.reset();
        else {
          const draft=readDraft(editor);
          const saved=projections.get(editor);
          const unchanged=saved && JSON.stringify(draft.stocks)===saved.shown;
          scenario.apply(unchanged ? {...saved.previous,cash:draft.cash} : draft);
        }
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
      if(editor.querySelector('[name="mode"]:checked').value==="target" && !editor.querySelector('[name="target"]').value.trim())
        editor.querySelector('[name="mode"][value="stocks"]').checked=true;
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
    if(hide) return '<div id="scenarioEditor"><h1>What-if balances</h1><p>Amounts are hidden. Show them to edit your balances.</p>'+button("hide","Show amounts","scReveal")+'<p role="alert" tabindex="-1" class="scError" hidden></p><button type="button" data-scenario="reset">Reset</button></div>';
    const draft = scenario.draft();
    const root = document.createElement("div");
    root.id = "scenarioEditor";
    const options = [["target","Target"],["factor","Multiplier"],["stocks","Stocks"]];
    root.innerHTML =
      '<h1>What-if balances</h1><p>' + (profile.preview
        ? 'Apply saves your changes in this browser or installed app until you choose Reset. Your records stay unchanged.'
        : 'Changes last until you exit or reload. Your records stay unchanged.') + '</p>' +
      '<section><h2>Cash balances</h2><p>Enter amounts in USD. Leave a field blank to keep its original balance.</p>' +
      [0,1,2].map(index => '<label class="scLine"><span>' +
        String(accounts[index] || "Cash account " + (index+1)).replaceAll("<","&lt;").replaceAll(">","&gt;") +
        '</span>' + amount("cash"+index,draft.cash[index],placeholderFor(index)) + '</label>').join("") +
      '</section><section><h2>Portfolio</h2>' +
      '<div class="scMethods" role="radiogroup" aria-label="Portfolio method">' +
      options.map(([mode,title]) => '<label><input type="radio" name="mode" value="' + mode + '"' +
        (draft.mode === mode ? ' checked' : '') + '><span>' + title + '</span></label>').join("") +
      '</div><label class="scLine scTarget"><span>Target value</span>' + amount("target",draft.target,placeholderFor(3)) + '</label>' +
      '<div class="scFactor"><div class="scBase"><label class="scLine"><span>Starting value</span>' +
        amount("base",draft.base,placeholderFor(3)) + '</label><p>Leave blank to use the original portfolio value.</p></div>' +
      '<p class="scStockBase">'+(scenario.isPortfolio?'Multipliers use the recorded total as 1×.':'The multiplier uses the sum of your stock values as its starting point.')+'</p>' +
      '<div class="scChoices"><button type="button" data-factor="5">5×</button>' +
      '<button type="button" data-factor="7">7×</button>' +
      '<label>Custom multiplier<input type="text" name="factor" inputmode="decimal" autocomplete="off" value="' +
      attr(draft.factor) + '" placeholder="Factor"></label></div></div>' +
      '<h3>Stock positions</h3><p class="scStockHelp"></p><div class="scStocks">' +
      draft.stocks.map(stockRow).join("") + '</div><button type="button" data-scenario="add">+ Add stock</button>' +
      '<p>Price history is unavailable. These values show a snapshot only.</p></section>' +
      '<output class="scPreview" aria-live="polite"></output>' +
      '<p role="alert" tabindex="-1" class="scError" hidden></p><div class="scActions">' +
      '<button type="button" data-scenario="reset">Reset</button>' +
      '<button type="button" data-scenario="apply">Apply</button></div>';
    sync(root);
    return root.outerHTML;
  };
})();
