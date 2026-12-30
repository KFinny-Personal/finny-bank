// Static, read-only illustrations. No banking controls or account data.
function previewHeading(title, caption, withInfo = false) {
  const info = '<svg aria-hidden="true" viewBox="0 0 22 22" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="9"/><path d="M10 10h1v6m-1-9h2"/></svg>';
  return `<div class="previewHeading"><h1>${title}${withInfo ? info : ""}</h1>
    <small>Finny Bank preview · ${caption}</small></div>`;
}

function depositView() {
  const photo = label => `<div><div class="checkSide">
    <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none">
      <path d="M3 6h4l2-2h6l2 2h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/>
      <circle cx="12" cy="13" r="4"/><path d="M4 9h2"/>
    </svg></div>${label}</div>`;
  return previewHeading("Mobile Deposit", "Deposits unavailable", true) +
    `<section class="depositPreview" aria-label="Deposit preview" aria-disabled="true">
      <div class="depositTo">To<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor"><path d="m3 7 7 7 7-7"/></svg></div>
      <div class="depositAmount">Amount<span>$0.00</span></div>
      <div class="depositPhotos">Photos <span aria-hidden="true">ⓘ</span>
        <div>${photo("Front of check")}${photo("Back of check")}</div>
      </div>
      <p>This preview can’t take photos, accept checks or deposit money. No account is connected.</p>
      <div class="depositActions"><span>Cancel</span><span>Deposit</span></div>
    </section>`;
}

function paymentView() {
  const options = [
    ["Transfer", '<circle cx="23" cy="20" r="13.5"/><path d="M1 14h10M4 20h5M7 26h4M23 11v2m0 14v2m4-14c-1-2-8-3-8 1 0 5 8 2 8 7 0 4-7 4-9 1"/>'],
    ["Send money", '<path d="M3 17 36 5l-8 30-9-11-7 5 1-8Zm10 4L36 5M19 24 36 5"/>'],
    ["Pay bills", '<path d="M7 3h26v24l-9 10H7Zm17 34V27h9M12 9h15M12 15h15M17 20v2m0 9v2m3-10c-1-2-6-2-6 1s6 1 6 4c0 3-5 3-7 1"/>'],
    ["Wire money", '<path d="M9 12h28v16H9ZM1 16h8m-6 4h6m-4 4h4m14-10v2m0 8v2m3-9c-2-2-6-1-6 1 0 3 6 1 6 4 0 2-4 3-6 1"/>'],
    ["Pay card", '<rect x="3" y="9" width="34" height="22" rx="3"/><path d="M7 17h3M7 22h13"/>'],
    ["Transfer internationally", '<circle cx="20" cy="20" r="15"/><ellipse cx="20" cy="20" rx="7" ry="15"/><path d="M7 13h26M5 20h30M7 27h26"/>'],
    ["Transfer assets", '<circle cx="21" cy="15" r="9"/><path d="M21 10v1m0 8v1m2-8c-2-2-5 0-4 2s5 0 4 3c0 2-3 2-4 1M4 24h7l5 3h6c3 0 3 4 0 4h-9m10-1 10-8c2-2 5 0 3 2L25 35H10l-6-4"/>']
  ];
  const tiles = options.map(([label, paths]) => `<li><span><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths}</svg></span>${label}</li>`).join("");
  return previewHeading("Pay &amp; Transfer", "Payments and transfers unavailable") +
    `<section class="paymentPreview" aria-label="Payment preview" aria-disabled="true">
      <ul>${tiles}</ul>
      <h2>Finny Insights</h2>
      <div class="paymentInsights">
        <div>What's coming<br>up
          <svg viewBox="0 0 54 54" aria-hidden="true">
            <path fill="#ffcb5d" d="M3 38 19 17l31 27-9 6z"/>
            <g transform="rotate(21 27 27)">
              <path fill="#d6c9fa" d="M10 11h31v30H10z"/>
              <path fill="#ac99ec" d="M10 11h31v8H10zM41 11l8 22-8 8z"/>
              <path fill="none" stroke="#f8807d" d="M15 15V9a2 2 0 0 1 4 0v3m4 3V9a2 2 0 0 1 4 0v3m4 3V9a2 2 0 0 1 4 0v3"/>
              <path stroke="#b3a4ee" stroke-dasharray="5 3" d="M14 24h23m-23 6h23m-23 6h23"/>
            </g>
          </svg>
          <span>No activity</span>
        </div>
        <div>Your recurring<br>charges
          <svg viewBox="0 0 54 54" aria-hidden="true">
            <path fill="#9d58d8" d="M12 5v11l12-1-4-3q7-6 18 0-8-11-22-4zM42 49V38l-12 1 4 3q-7 6-18 0 8 11 22 4z"/>
            <circle cx="27" cy="27" r="11" fill="#ffb447"/>
            <path d="M19 35a11 11 0 0 1 16-16Z" fill="#ffd88b"/>
            <circle cx="27" cy="27" r="10" fill="none" stroke="#f6a247"/>
          </svg>
          <span>No activity</span>
        </div>
      </div>
    </section>`;
}
