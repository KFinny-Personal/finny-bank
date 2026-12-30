const menuEntries = [
  ["Security Center", "Open Profile & Settings to hide amounts while you explore the preview. Finny Bank does not ask for a password or a verification code."],
  ["Card Settings", "Expand the credit card group on the dashboard to see a balance. Card activation and locking are unavailable in this preview."],
  ["Account Services", "Open an account group on the dashboard to see its accounts. This preview cannot change account details."],
  ["Statements & Documents", "Open an account to check for available history. Statements and tax documents are unavailable in this preview."],
  ["Brokerage Household View", "Expand the investment group on the dashboard for a balance overview. This preview does not link household members."],
  ["Estimated Net Worth", "Net worth is the value of what you own minus what you owe. The preview shows only selected balances, so it cannot give a complete estimate."],
  ["Market Research", "The dashboard shows a snapshot of investment balances. Live quotes and market reports are unavailable."],
  ["Help & Support", "Tap an account group to expand it. Tap the group again to close it. Choose Profile & Settings to hide amounts or reduce motion."],
  ["Share feedback", "This preview does not collect feedback. If you share a suggestion separately, describe the screen and what you expected. Leave out account information."],
  ["Legal and privacy information", "Finny Bank is an independent interface preview. It does not provide banking services or move money. This site displays public checking activity. Hide amounts only changes what you see."],
];

function menuInfo(page) {
  const entry = menuEntries[Number(page.slice(4)) - 30];
  if (entry) return [entry[0], '<p>' + entry[1] + '</p>'];
}

function menuBody() {
  const avatar = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="white" stroke-linecap="round"><circle cx="24" cy="18.5" r="5.4"/><path d="M14.5 35v-4q0-4.5 4.5-4.5h10q4.5 0 4.5 4.5v4"/></svg>';
  const profileButton = button("settings", avatar + '<span>Kyle<small>Profile &amp; Settings</small></span><b aria-hidden="true"></b>', "menuProfile");
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><path d="m5 2 6 6-6 6"/></svg>';
  const rows = menuEntries.map(([name], index) => {
    const title = name.replaceAll("&", "&amp;");
    if (index === 8) return button("info38", title, "menuFeedback");
    const subtitle = index === 0 ? '<small>Preview only · No sign-in required</small>' : '';
    return button("info" + (30 + index), '<span>' + title + subtitle + '</span>' + arrow,
      "menuItem" + (index === 0 ? " menuSecurity" : index === 9 ? " menuLegal" : ""));
  });
  const status = [];
  if (scenario.enabled) status.push("Edits applied");
  if (scenario.isPortfolio && balanceCents(3) === scenario.baseline()) status.push("5× portfolio total");
  const note = status.length ? "<small>" + status.join(" · ") + "</small>" : "";
  rows.splice(6, 0, button("scenario", "<span>What-if balances" + note + "</span>" + arrow, "menuItem menuScenario"));
  return profileButton + '<section class="menuSheet" aria-label="Menu">' + rows.join("") + '</section>';
}
