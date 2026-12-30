// Finny Bank What-if scenario. Values and quantities are already scaled 5×. Prices are per share.
const portfolioSeed = Object.freeze([
  {"symbol":"AAPL","name":"Apple Inc","kind":"stock","cents":19478850,"shares":567.235,"priceCents":34340,"gainCents":17718195,"dayCents":0},
  {"symbol":"BAC","name":"Bank of America Corp","kind":"stock","cents":13630975,"shares":2888.53,"priceCents":4719,"gainCents":8006695,"dayCents":0},
  {"symbol":"TSLA","name":"Tesla Inc","kind":"stock","cents":2881800,"shares":75.0,"priceCents":38424,"gainCents":2087850,"dayCents":0},
  {"symbol":"AMZN","name":"Amazon Com Inc","kind":"stock","cents":2739900,"shares":100.0,"priceCents":27399,"gainCents":1936720,"dayCents":0},
  {"symbol":"LUV","name":"Southwest Airlines Co","kind":"stock","cents":2236910,"shares":522.52,"priceCents":4281,"gainCents":841775,"dayCents":0},
  {"symbol":"HD","name":"Home Depot Inc","kind":"stock","cents":2230425,"shares":67.515,"priceCents":33036,"gainCents":1375480,"dayCents":0},
  {"symbol":"VZ","name":"Verizon Communications","kind":"stock","cents":931835,"shares":181.115,"priceCents":5145,"gainCents":88275,"dayCents":0},
  {"symbol":"GAP","name":"Gap Inc","kind":"stock","cents":174245,"shares":92.29,"priceCents":1888,"gainCents":46760,"dayCents":0},
  {"symbol":"FIG","name":"Figma Inc Cl A","kind":"stock","cents":70550,"shares":50.0,"priceCents":1411,"gainCents":-90820,"dayCents":0},
  {"symbol":"GME","name":"GameStop Corp Class A","kind":"stock","cents":52775,"shares":25.0,"priceCents":2111,"gainCents":-49050,"dayCents":0},
  {"symbol":"CASH","name":"Cash/Cash Alternative","kind":"cash","cents":7975,"shares":null,"priceCents":null,"gainCents":null,"dayCents":null},
  {"symbol":"BNKK","name":"Bonk Inc","kind":"stock","cents":360,"shares":null,"priceCents":null,"gainCents":null,"dayCents":null}
].map(Object.freeze));
