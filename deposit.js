function depositView() {
  const steps = [
    ["Choose a destination", "This example uses a fictional checking account. No account is connected."],
    ["Check the amount", "The sample check shows $125.00. The written amount is one hundred twenty-five dollars."],
    ["Review both sides", "A mobile deposit usually includes images of the front and back. This demo uses an illustration and never opens your camera."],
    ["Review the deposit", "The example pairs $125.00 with the fictional checking account. The walkthrough ends here. Nothing is submitted."]
  ];
  return `<section class="deposit-demo" aria-label="Mobile deposit demo">
    <div class="deposit-example">
      <span>Fictional demo</span>
      <h2>Deposit a check</h2>
      <svg viewBox="0 0 320 138" role="img" aria-label="Sample check for $125.00, void">
        <rect width="320" height="138" rx="10" fill="#f7f3ee"/>
        <g stroke="#605452" fill="none" stroke-width="1.25">
          <path d="M14 31V17h14m264 0h14v14m0 76v14h-14m-264 0H14v-14"/>
          <rect x="30" y="26" width="260" height="86" rx="3" stroke="#c8bfb6" fill="#fff"/>
          <path stroke="#aaa19b" d="M44 62h158M44 78h230M44 97h68m91 0h71M234 42h40"/>
          <rect x="211" y="48" width="63" height="18" rx="2" stroke="#aaa19b"/>
          <path d="M44 40h39" stroke="#c30825" stroke-width="3"/>
        </g>
        <g font-weight="700" text-anchor="middle">
          <text x="242" y="61" font-size="12" fill="#312d2c">$125.00</text>
          <text x="137" y="76" font-size="22" transform="rotate(-10 137 70)" fill="#a81c34" letter-spacing="3">VOID</text>
        </g>
      </svg>
      <p>Explore a sample deposit. No photos, uploads or money movement.</p>
    </div>
    <h3>How it works</h3>
    <div class="deposit-steps">${steps.map(([label, text], index) =>
      `<details${index === 0 ? " open" : ""}><summary><span>${index + 1}</span>${label}</summary><p>${text}</p></details>`
    ).join("")}</div>
  </section>`;
}
