const supportTopics = [
  ["Contact Us", "For a question about an imported transaction, open the account and tap the transaction to see its details. This preview has no live support."],
  ["Make an Appointment", "Appointments are unavailable in the Finny Bank preview. No booking or contact information is needed."],
  ["Locations", "Finny Bank is a demo. It has no branches or ATMs and does not need your location."],
  ["Contact Us", "For a summary of the displayed holdings, open the investment group on the dashboard. This preview has no investment advisers."],
];

function supportView() {
  const link = (index) => button("support" + index, supportTopics[index][0], "supportLink");
  return '<div class="supportBody"><h1>Help &amp; Support</h1>' +
    '<section aria-labelledby="bankingHelp"><h2 id="bankingHelp">Banking</h2>' +
    link(0) + link(1) + link(2) + '</section>' +
    '<section aria-labelledby="investingHelp"><h2 id="investingHelp">Investing</h2>' +
    link(3) + '</section><small>Finny Bank preview</small></div>';
}

function supportInfo(page) {
  const topic = supportTopics[page.slice(7)];
  if (topic) return [topic[0], '<p>' + topic[1] + '</p>'];
}

const legalTopics = [
  ["Security, Privacy, Cookies & Legal", "Never enter a password, PIN or verification code in Finny Bank. This independent preview has no bank sign-in. Keep any private history link to yourself."],
  ["Notice of Data Collection", "The preview caches app files for offline use and remembers whether you’ve seen the introduction in this session. Applied What-if amounts and stock entries stay in this browser or installed app after sign-off. Choose Reset in What-if balances to remove them. Private history link edits last only for the session."],
  ["Do Not Sell or Share My Personal Information", "This example shows where a privacy choice would appear. It cannot submit a privacy request or change preferences with any company."],
  ["Online Access Agreement", "Finny Bank lets you explore a sample interface. No account opens and no agreement takes effect when you use this preview."],
  ["ESIGN Consent to Use Electronic Records and Signatures", "This preview cannot collect your signature or record consent to electronic delivery."],
  ["Inclusion & Accessibility", "Use the Back button instead of swiping. To reduce animation, open Profile & Settings and turn on Reduce motion."],
];

function openLegal() {
  if (document.querySelector("#legalSheet")) return;
  const opener = document.activeElement;
  const dialog = document.createElement("dialog");
  dialog.id = "legalSheet";
  dialog.setAttribute("aria-labelledby", "legalTitle");
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><path d="m5 2 6 6-6 6"/></svg>';
  dialog.innerHTML =
    '<div class="legalGrip"><button aria-label="Close" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round"><path d="M4 4l16 16M20 4 4 20"/></svg></button></div>' +
    '<div class="legalBody"><h2 id="legalTitle">Legal and privacy information</h2>' +
    '<div class="legalList">' + legalTopics.map(([title]) =>
      '<button><span>' + escapeText(title) + '</span>' + arrow + '</button>').join("") +
    '</div><div class="legalDetail" hidden><button>' + arrow + ' Back</button><h3></h3><p></p></div>' +
    '<small>Finny Bank preview</small></div>';
  const grip = dialog.querySelector(".legalGrip");
  const list = dialog.querySelector(".legalList");
  const detail = dialog.querySelector(".legalDetail");
  const body = dialog.querySelector(".legalBody");
  const still = () => document.body.classList.contains("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let selected, top, drag, closing = false;
  [...list.children].forEach((row, index) => {
    row.onclick = () => {
      selected = row;
      top = body.scrollTop;
      list.hidden = true;
      detail.hidden = false;
      detail.querySelector("h3").textContent = legalTopics[index][0];
      detail.querySelector("p").textContent = legalTopics[index][1];
      body.scrollTop = 0;
      detail.querySelector("button").focus({preventScroll: true});
    };
  });
  detail.querySelector("button").onclick = () => {
    detail.hidden = true;
    list.hidden = false;
    body.scrollTop = top;
    selected.focus({preventScroll: true});
  };
  function dismiss() {
    if (closing) return;
    closing = true;
    const finish = () => {
      dialog.close();
      dialog.remove();
      if (opener?.isConnected) opener.focus({preventScroll: true});
    };
    if (still()) return finish();
    dialog.animate([{transform: getComputedStyle(dialog).transform}, {transform: "translateY(105%)"}],
      {duration: 190, easing: "ease-in", fill: "both"}).finished.then(finish, finish);
  }
  dialog.onkeydown = e => {
    if (e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      dismiss();
    }
  };
  dialog.oncancel = e => { e.preventDefault(); dismiss(); };
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
  };
  grip.querySelector("button").onclick = dismiss;
  grip.onpointerdown = e => {
    if (!e.isPrimary || e.button || e.target.closest("button") || closing) return;
    grip.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, start: e.clientY};
  };
  grip.onpointermove = e => {
    if (drag?.id === e.pointerId && !still())
      dialog.style.transform = "translateY(" + Math.max(0, e.clientY - drag.start) + "px)";
  };
  grip.onpointerup = grip.onlostpointercapture = grip.onpointercancel = e => {
    if (drag?.id !== e.pointerId) return;
    const distance = e.clientY - drag.start;
    drag = null;
    if (e.type === "pointerup" && distance > 85) return dismiss();
    if (!still()) dialog.animate([{transform: dialog.style.transform || "none"}, {transform: "none"}],
      {duration: 160, easing: "ease-out"});
    dialog.style.transform = "";
  };
  document.body.append(dialog);
  dialog.showModal();
  if (!still()) dialog.animate([{transform: "translateY(105%)"}, {transform: "none"}],
    {duration: 275, easing: "cubic-bezier(.22,.78,.28,1)"});
}
