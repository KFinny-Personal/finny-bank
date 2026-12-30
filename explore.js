// Artwork uses the same palette as the four dashboard product illustrations.
// The first four share productArt directly, so either grid can render alone.
const exploreProducts = [
  ["Checking", "Review sample balances and recent activity in Accounts."],
  ["Savings & CDs", "Compare accessible savings with fixed-term deposits."],
  ["Credit cards", "See a sample card balance in Accounts."],
  ["Mortgages", "Explore home purchases and refinancing."],
  ["Loans", "Explore fixed-term borrowing and repayment schedules.",
    `<rect x="6" y="6" width="34" height="42" rx="4" fill="#b7c8fa"/>
    <rect x="11" y="2" width="34" height="42" rx="4" fill="#7a65cc"/>
    <path d="M18 11h19M18 17h19M18 23h9" stroke="white" stroke-width="3" stroke-linecap="round"/>
    <circle cx="39" cy="36" r="12" fill="#f7ce5a" stroke="white"/>
    <path d="M42 31h-4a2.5 2.5 0 0 0 0 5h2a2.5 2.5 0 0 1 0 5h-4m3-12v14" stroke="#aa5a29" fill="none"/>`],
  ["Business", "Explore checking and savings for a small business.",
    `<path fill="#98b1f6" d="M6 18h40v28H6z"/><path fill="#584798" d="M11 26h16v13H11zM31 26h11v20H31z"/>
    <path fill="#f7ce5a" d="M7 6h38l6 11H1z"/>
    <path fill="#c53432" d="M1 17 7 6h8l-4 11q-5 9-10 0M21 17l1-11h8l1 11q-5 9-10 0M41 17 37 6h8l6 11q-5 9-10 0"/>
    <path fill="#f19b63" d="M11 17h10q-5 9-10 0M31 17h10q-5 9-10 0"/>`],
  ["Investing", "Explore sample holdings in the Investments group.",
    `<rect x="3" y="31" width="12" height="16" rx="2" fill="#b7c8fa"/>
    <rect x="20" y="23" width="12" height="24" rx="2" fill="#7a65cc"/>
    <rect x="37" y="14" width="12" height="33" rx="2" fill="#584798"/>
    <path d="M4 23 17 12l9 4L41 4m-8 0h8v7" stroke="#df7056" fill="none" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`],
  ["Offers", "There are no active offers in this preview.",
    `<path fill="none" stroke="#bd342e" stroke-width="4" d="M26 16C-1 15 16-11 26 16 35-11 53 15 26 16Z"/>
    <rect x="6" y="19" width="40" height="28" rx="3" fill="#f19b63"/>
    <rect x="3" y="14" width="46" height="10" rx="2" fill="#f7ce5a"/>
    <path fill="#c53432" d="M22 14h8v33h-8z"/>`],
  ["LifeSync®", "Explore how short-term goals and long-term plans fit together.",
    `<circle cx="24" cy="28" r="22" fill="#b7c8fa"/><circle cx="24" cy="28" r="15" fill="#7a65cc"/>
    <circle cx="24" cy="28" r="8" fill="#584798"/>
    <path stroke="white" stroke-width="3" d="M24 28 44 8"/><path fill="#df7056" d="m36 16 1-8 9-8v7h6l-8 9z"/>`],
  ["Make an appointment", "Scheduling is unavailable in this preview.",
    `<rect x="3" y="7" width="43" height="39" rx="5" fill="#b7c8fa"/>
    <path d="M3 19v-7q0-5 5-5h33q5 0 5 5v7Z" fill="#7a65cc"/>
    <path d="M13 4v8M35 4v8" stroke="#584798" stroke-width="5" stroke-linecap="round"/>
    <path d="M11 27h4m4 0h4m-12 9h4m4 0h4" stroke="#fff" stroke-width="4"/>
    <circle cx="39" cy="37" r="12" fill="#f7ce5a" stroke="white"/>
    <path d="M39 30v7l5 3" stroke="#9f4127" fill="none" stroke-linecap="round"/>`],
  ["My Tracker", "No applications are pending in this preview.",
    `<rect x="7" y="5" width="38" height="44" rx="4" fill="#7a65cc"/>
    <rect x="12" y="10" width="28" height="34" rx="2" fill="#e2e7fe"/>
    <rect x="17" y="2" width="18" height="11" rx="4" fill="#f19b63"/>
    <path d="m17 23 3 3 5-7m-8 16 3 3 5-7" stroke="#584798" fill="none"/>
    <path d="M29 23h7m-7 12h7" stroke="#98b1f6" stroke-width="3"/>`],
  ["Security Center", "Review privacy and security settings.",
    `<path fill="#7a65cc" d="M26 2q10 7 21 7 1 31-21 41Q4 40 5 9q11 0 21-7Z"/>
    <path fill="#584798" d="M26 2q10 7 21 7 1 31-21 41Z"/>
    <rect x="16" y="21" width="20" height="15" rx="3" fill="#f7ce5a"/>
    <path d="M20 21v-3a6 6 0 0 1 12 0v3" fill="none" stroke="white" stroke-width="3"/>
    <circle cx="26" cy="28" r="2.4" fill="#832541"/>`],
  ["Tax Center", "No tax documents are available in this preview.",
    `<path fill="#98b1f6" d="M7 2h24l11 11v34H7Z"/><path fill="#584798" d="M31 2v11h11Z"/>
    <path d="M13 13h12m-12 7h12m-12 7h7m-7 7h7" stroke="white" stroke-width="3"/>
    <rect x="25" y="20" width="24" height="30" rx="3" fill="#df7056"/>
    <path d="M29 26h16" stroke="#feeae6" stroke-width="5"/>
    <path d="M29 35h16M29 42h16" stroke="#f7ce5a" stroke-width="4" stroke-dasharray="4 2"/>`],
  ["Relief Center", "Explore support options for unexpected expenses.",
    `<path d="M26 16v25a6 6 0 0 0 12 0" fill="none" stroke="#584798" stroke-width="4" stroke-linecap="round"/>
    <path fill="#df7056" d="M2 28a24 24 0 0 1 48 0q-6-6-12 0-12-6-24 0-6-6-12 0Z"/>
    <path fill="#f7ce5a" d="M14 28Q15 7 26 4q11 3 12 24-12-6-24 0Z"/>`],
  ["Credit Close-Up", "No credit score is linked to this preview.",
    `<path fill="none" stroke="#ccc3fa" stroke-width="8" d="M6 35a21 21 0 1 1 40 0"/>
    <path fill="none" stroke="#50ba95" stroke-width="8" d="M6 35A21 21 0 0 1 37 10"/>
    <path fill="#584798" d="m23 25 18-11-12 17z"/><circle cx="26" cy="28" r="5" fill="#584798"/>
    <rect x="14" y="41" width="24" height="5" rx="2" fill="#7a65cc"/>`]
];

function exploreView() {
  const tile = (k) => {
    const [title, , drawing] = exploreProducts[k];
    const route = k === 11 ? "info30" : k === 14 && profile?.credit ? "infoCredit" : "explore" + k;
    const art = productArt[k] || '<svg viewBox="0 0 52 52" aria-hidden="true">' + drawing + '</svg>';
    const label = title.replace("&", "&amp;").replace("Make an ", "Make an<br>");
    return button(route, "<span>" + label + "</span>" + art, "exploreTile" + (k === 7 ? " offersTile" : ""), 'aria-label="' + title.replace("&", "&amp;") + '"');
  };
  const group = (title, first, count) =>
    '<section class="exploreGroup"><h2>' + title + '</h2><div class="exploreGrid">' +
    Array.from({length:count}, (_, k) => tile(first + k)).join("") + "</div></section>";
  return group("Banking &amp; Investing", 0, 8) + group("Services", 8, 7);
}

function exploreInfo(page) {
  const [title, description] = exploreProducts[Number(page.slice(7))];
  return [title, '<section class="card article"><h2>' + title.replace("&", "&amp;") + '</h2><p>' + description + '</p><small>Finny Bank preview</small></section>'];
}
