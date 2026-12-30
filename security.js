function securityView() {
  const shield = '<svg class="securityShield" viewBox="0 0 80 88" aria-hidden="true">' +
    '<path fill="#aaf6d2" d="M40 2Q56 12 77 15V41Q77 68 40 86Q3 68 3 41V15Q24 12 40 2Z"/>' +
    '<path fill="#60d8ab" d="M40 2Q56 12 77 15V41Q77 68 40 86Z"/>' +
    '<path d="m23 43 11 11 24-27" fill="none" stroke="#084b42" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const dial = '<svg class="securityArc" viewBox="0 0 430 271" aria-hidden="true">' +
    '<path fill="#103e3a" d="M-15 271a230 230 0 0 1 460 0Z"/>' +
    '<path fill="#15554b" d="M215 271-3 200A230 230 0 0 1 125 59Z"/>' +
    '<path fill="#0b4941" d="M215 271 305 59A230 230 0 0 1 433 200Z"/>' +
    '<path fill="#96f2ce" d="M215 271 111 21Q215-20 319 21Z"/>' +
    '<path d="M71 271a144 144 0 0 1 288 0" fill="#70daba"/><path d="M107 271a108 108 0 0 1 216 0" fill="#093e39"/>' +
    '<g fill="none" stroke="#b6f4da" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M48 163Q41 137 76 133Q79 164 51 161M46 167l19-21"/>' +
    '<rect x="351" y="141" width="25" height="21" rx="4"/><path d="M357 141v-7a7 7 0 0 1 14 0v7M364 148v7"/>' +
    '<path d="M26 226v-5q0-4 4-4h5M46 217h5q4 0 4 4v5M26 239v5q0 4 4 4h5M46 248h5q4 0 4-4v-5M34 227v3M47 227v3M35 237q5 6 11 0M40 228v5h-2"/>' +
    '</g></svg>';
  return '<div class="securityBody"><div class="securitySign">LAST SIGN ON<span>Preview only · No sign-in</span></div>' +
    '<section class="securityHero"><h1>Security Center</h1><p>Explore a sample security checkup</p>' +
    '<div class="securityPercent" aria-label="Example progress, zero percent complete">0<span>%</span><small>DONE</small></div></section>' +
    '<div class="securityDial">' + dial + shield +
    '<button type="button" class="securityDemo" aria-controls="securityTip" aria-expanded="false">Start checkup<small>Demo only</small></button></div>' +
    '<div class="securityLower"><details id="securityTip"><summary>Security tip' + i("chevron-right") +
    '</summary><p>Keep passwords and one-time codes private. Finny Bank is a preview and never asks for either.</p></details>' +
    '<p>Finny Bank preview · No security checks are run.</p></div></div>' +
    '<div class="securityOpening" aria-hidden="true">' + shield + '<span>Finny Bank preview</span></div>';
}

document.addEventListener("click", e => {
  const button = e.target.closest("main.securityPage .securityDemo");
  if (!button) return;
  const tip = button.closest("main").querySelector("#securityTip");
  tip.open = true;
  tip.querySelector("summary").focus({preventScroll:true});
  const still = document.body.classList.contains("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  tip.scrollIntoView({block:"center",behavior:still ? "instant" : "smooth"});
});
document.addEventListener("toggle", e => {
  if (e.target.id === "securityTip")
    e.target.closest("main")?.querySelector(".securityDemo")?.setAttribute("aria-expanded", e.target.open);
}, true);
