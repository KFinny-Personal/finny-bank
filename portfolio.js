function portfolio() {
  const holdings = [
    ["Alpine Equity", "Domestic stocks", 15000.34, 970.04],
    ["Fjord Global", "International stocks", 8120.59, 311.28],
    ["Basin Bond", "Fixed income", 3028, -46.32],
  ];
  const total = holdings.reduce((sum, h) => sum + h[2], 0);
  const ranges = [
    [
      "1D",
      "Today",
      [
        0, 9, 5, -3, 11, 7, 15, 11, 9, 17, 20, 13, 16, 27, 23, 34, 29, 32,
        41.78,
      ],
    ],
    [
      "1W",
      "Past week",
      [
        0, 24, 70, 62, 85, 49, 35, 64, 32, -8, 21, -10, -28, -14, -39, -48, -20,
        -31, -24.63,
      ],
    ],
    [
      "1M",
      "Past month",
      [
        0, 40, 59, 23, 76, 100, 89, 53, 81, 64, 92, 145, 129, 187, 164, 207,
        214, 183, 205, 241.58,
      ],
    ],
    [
      "3M",
      "Past 3 months",
      [
        0, 180, 135, 117, 244, 316, 211, 283, 213, 329, 388, 342, 485, 431, 510,
        480, 574, 625, 553.12,
      ],
    ],
    [
      "1Y",
      "Past year",
      [
        0, -98, 58, 124, 302, 270, 451, 316, 478, 699, 621, 915, 887, 1043, 811,
        958, 1134, 1012, 1235,
      ],
    ],
  ];
  const signed = (n) => (hide || n < 0 ? "" : "+") + price(n);
  const change = (n, value) =>
    hide
      ? price(n)
      : `<span class="${n < 0 ? "pf-down" : "pf-up"}">${signed(n)} (${((100 * n) / (value - n)).toFixed(2)}%)</span>`;
  const chart = (idx) => {
    const [, period, values] = ranges[idx];
    const min = Math.min(...values),
      span = Math.max(...values) - min;
    const y = (n) => (116 - (104 * (n - min)) / span).toFixed(1);
    const points = values
      .map(
        (n, j) => `${(4 + (j * 292) / (values.length - 1)).toFixed(1)},${y(n)}`,
      )
      .join(" ");
    const gain = values[values.length - 1];
    return `<div class="pf-line"><strong>${change(gain, total)}</strong><span>${period}</span></div>
      <svg class="pf-plot" viewBox="0 0 300 132" aria-hidden="true">
        <defs><linearGradient id="pf-fill" x2="0%" y2="100%">
          <stop stop-color="#b2a4ed" stop-opacity=".72"/><stop offset="1" stop-color="#eae4ff" stop-opacity=".22"/>
        </linearGradient></defs>
        <path d="M4 22H296 M4 65H296 M4 108H296" stroke="#f6edee"/>
        <polygon points="4,130 ${points} 296,130" fill="url(#pf-fill)"/>
        <path d="M4 ${y(0)}H296" stroke="#a49fb6" stroke-dasharray="3 4"/>
        <polyline points="${points}" stroke="#7760c3" fill="none" stroke-linejoin="round"/>
        <circle cx="296" cy="${y(gain)}" r="4" fill="#674cb9"/>
      </svg>`;
  };
  const income = [22.19, 25.18, 23.64, 31.45, 28.3, 32.59];
  const bars = income
    .map((n, j) => {
      const now = new Date();
      const month = new Date(
        now.getFullYear(),
        now.getMonth() + j - 5,
        1,
      ).toLocaleString("en-US", { month: "short" });
      const h = (92 * n) / Math.max(...income);
      return `<div><svg class="pf-bar" viewBox="0 0 36 94" aria-hidden="true"><rect x="2" y="${94 - h}" width="32" height="${h}" rx="4"/></svg>${month}<small>${price(n)}</small></div>`;
    })
    .join("");
  return `<div class="pf-wrap">
    <section class="pf-panel"><h3>Performance</h3>
      <div class="pf-chart" aria-live="polite">${chart(2)}</div>
      <div class="pf-ranges" role="group" aria-label="Performance period">
      ${ranges.map(([r, period], j) => `<button type="button" data-pf="${j}" aria-label="${period}" aria-pressed="${j === 2}">${r}</button>`).join("")}
      </div>
      ${ranges.map((_, j) => `<template class="pf-view">${chart(j)}</template>`).join("")}
    </section>
    <section class="pf-panel"><div class="pf-line"><h3>Holdings</h3><span>Total gain / loss</span></div>
      ${holdings
        .map(
          ([name, type, value, gain]) => `<details class="pf-stock">
        <summary><span>${name}<small>${type}</small></span><span>${price(value)}<small>${change(gain, value)}</small></span></summary>
        <div class="pf-line">Cost basis <b>${price(value - gain)}</b></div>
        <div class="pf-line">Portfolio share <b>${hide ? "••••" : ((100 * value) / total).toFixed(1) + "%"}</b></div>
      </details>`,
        )
        .join("")}
    </section>
    <section class="pf-panel"><h3>Investment income</h3>
      <div class="pf-line"><strong>${price(income.reduce((a, b) => a + b, 0))}</strong>Last 6 months</div>
      <div class="pf-bars">${bars}</div>
    </section>
  </div>`;
}

document.addEventListener("click", (event) => {
  const selected = event.target.closest(".pf-ranges button[data-pf]");
  if (!selected) return;
  const panel = selected.closest(".pf-panel");
  const template =
    panel.querySelectorAll(".pf-view")[Number(selected.dataset.pf)];
  panel
    .querySelector(".pf-chart")
    .replaceChildren(template.content.cloneNode(true));
  panel
    .querySelectorAll("[data-pf]")
    .forEach((b) => b.setAttribute("aria-pressed", String(b === selected)));
});
