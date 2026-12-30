# Finny Bank · implementation and evidence

## State and authority

App candidate 12f6aef89028a9d561b75fb94ef1dfc572a4b627 on main. The following documentation and evidence commit leaves all runtime files unchanged. Synthetic shell digest c4a6a3731c70e673538a9b284482f6178072ebbbc40ffa90123d5f84f0c036af using tests/qa.py. Independent original identity, local data and demo entry. No sign-in, payment, transfer, biometric verification, personal details, deposit processing or bank connections. No hosted deployment or physical device changes. No source recording, recorded pixels, session resources or source HTML included.

Primary target is portrait iPhone 15 Pro Max simulated at 430 × 932 CSS pixels, DPR 3 and 1290 × 2796 PNG output. Insets injected into CSS at 59 top and 34 bottom. The physical display density, Dynamic Island, real onscreen keyboard, landscape, native history gestures, Home Screen installation and on-device performance are unverified. The separate 375 × 667 @2x journey and 320/375/430 stress matrix do not establish device behavior.

## Reference map

Local analysis decoded 2,601 frames from an 84.218 s recording. Container metadata reported 2,602. OpenCV and ffprobe both decoded 2,601. Presentation times increase from 0 to 84.201667 s with intervals of 0.016666–0.916667 s. Analysis used downsampled interframe differences, 142 blurred samples, sequential frame indexing and pixel bands. Timing ranges are approximate. No OCR or transcription of private values. Numeric comparisons use the same origin and scale.

| Recording seconds | State and interaction | Local equivalent and confidence |
|---|---|---|
| 0–0.93 | Dark recording lead-in | Omitted. OS launch time unavailable. |
| 0.93–1.92 | Background fades up, central mark, then mark fades | Cold .splash, original 144 px symbol at y238, 920 ms mark animation. 2.06 s overall reveal, skippable. Warm and reduced motion bypass it. |
| 1.92–3.02 | Scenery, system overlay appears around 2.55 | Landscape retained. No biometric prompt. |
| 3.02–5.24 | Greeting, lower panel, two tiles. System overlay recedes near 3.91 | Welcome, panel top 435 vs about 436, tiles top 758. Demo profile and entry replace authentication. Lower tile height follows the safe area. |
| 5.24–5.95 | Panel disappears, dashboard settles | Enter demo → home. Local fixtures omit network and authentication delays. |
| 5.95–7.84 | Stable account summary | home. Best direct match, measured below. |
| 7.97–8.57 | Group opens, rows and illustration settle | group0. First row y367 vs 367, second y456 vs about 458. Demo feature after the second row. |
| 8.57–9.80 | Scroll and compact header | home expanded. Header compacts at 38 px, threshold inferred. |
| 9.80–11.00 | Account slides in, placeholder rows resolve | acct0. Skip skeletons when local data are ready. |
| 11.00–13.35 | Balance, tabs and transaction list, scroll to shortcuts | acct0 panel 0, first five entries. Tab strip ends at y267 vs 268. Row pitch 82 vs about 82. |
| 13.35–14.00 | Deeper list slides in and loads | more0. Long list appearance approximated. |
| 14.00–18.50 | List scrolling, changes in row density | Activity and more0. Individual transaction detail is an inferred extension. |
| 18.50–21.57 | Return, scroll to account header | Back stack and restored scroll position. |
| 21.57–24.09 | Alternate tab, placeholder then card illustration | acct0 panel 2. Fictional card illustration, no card controls. |
| 24.09–26.91 | Return to expanded dashboard, scroll | home. Previous stack retained. |
| 26.91–30.54 | Another account, list reveal, deeper list and loading | Shared account panels and activity. Exact account mapping deliberately omitted. |
| 30.54–34.74 | Extended activity scroll | Local invented rows, no record-level reproduction. |
| 34.74–41.51 | Back twice, group switches and scrolling | Accounts → Investments. |
| 41.51–47.31 | Portfolio opens with prolonged placeholder state | acct2, no simulated network wait. |
| 47.31–52.46 | Holdings, lavender chart and teal bar chart scroll | Portfolio and Insights. Five ranges, holdings disclosures, income and allocation illustration. Chart order and values differ. |
| 52.46–62.36 | Dense lists, nested summary and actions | Holdings disclosures and allocation. Specific market/action screens unavailable or out of scope. |
| 62.36–70.58 | Return, additional rows and scrolling | Portfolio breakdown and restored tab state. Exact detail layouts unverified. |
| 70.58–78.07 | Chart and tab changes, brief overlay and return | Interactive ranges and details. Overlay behavior unclear and omitted. |
| 78.07–81.65 | Return through dashboard, lower cards and text | Account shortcuts and help. Marketing and institutional disclosures omitted. |
| 81.65–84.22 | Blank transition then deposit layout | Explore → Deposit guide. Illustration only, no forms, camera, uploads or submission. |

Explore, Menu, Help and Services also use earlier visual observations. Search results, settings, alerts, transaction detail and empty states are independent demo designs. No visual parity claim for unseen or ambiguous states.

## Acceptance and measurement

Frozen synthetic morning, Pacific time. Six locally generated WebKit baselines matched a second capture exactly. Reference comparisons are separate. Frame 314 at 6.618333 s was compared at native resolution with the WebKit dashboard. Only fixed perimeter bands were compared. Excluded interiors, copy, personal values, logos, icons and system chrome leave 14.047% of pixels. The diagnostic mean absolute channel difference was 6.465 on a 0–255 scale. This is not a whole-screen similarity score. The harness rejected a 9 px injected offset, missing input, blank frame and empty mask. Edge overlays and heatmaps remain outside Git.

| Component | Reference x,y,w,h in CSS px | WebKit | Verdict |
|---|---|---|---|
| Search surface | 16,178,356,34 | 16,178,356,34 | Within target, 44 px outer tap area |
| Cash group | 16,281,398,81 | 16,281,398,81 | Within target |
| Investment group | 16,393,398,82 | 16,393,398,81 | Within target |
| Credit group | 16,499,398,81 | 16,498,398,81 | Within target |
| Product grid | 16,604,398,131 | 16,603,398,130 | Within target |
| Score card | 16,748,398,84 | 16,747,398,84 | Within target |
| Bottom surface | 20,849,390,62 | 20,848,390,62 | Within target, tap regions end at y898 |

The 2 px position and 3 px size targets apply to corresponding geometry. Rounded edges and compression introduce about 1–2 px uncertainty. Ink bands are proxies, not exact font baselines. The greeting spans y126–148 vs 125–144. First account heading spans y303–315 vs 303–317. The account amount ends around y174 vs 183. Text, icon shapes, glass opacity and native shadow appearance are not exact. System fonts, teal accents and the original winter landscape remain distinct. The opening sky near x180,y100 measured #c7d1dc vs #c8d1dc. The dashboard background there measured #e5dfda vs #e9e6e1. Sampled account surfaces were white in both. The lower scenery and promotional artwork intentionally differ.

In both browsers sampled start/mid/end geometry was 81/475/507 px for expansion over 520 ms, 507/113/81 for collapse over 340 ms and x430/33/0 for forward navigation over 340 ms. These sample animation timelines, not display frame rates. In the recording expansion begins between 7.835 and 7.968 and the late illustration settles near 8.518. Its exact onset is uncertain. The deeper list transition near 13.35–13.70 is consistent with 340 ms to within 10%. Comparable midpoint landmarks for all transitions, exact easing and finger velocity are unavailable. No haptics or artificial loading delay.

## Workflow and remaining checks

Run the README checks after changes. Validate fixture → screen → navigation → offline shell → upgrade before replacing any baseline. CSS, icon, route, cache or fixture changes invalidate affected evidence. Increment the scoped service worker cache version with every shell change. Test a missing asset, retain the last working cache, then restore the asset and verify all URLs again. Preserve existing commits and unrelated caches. Revert via a new commit and bump cache version if needed. No release or account action follows automatically.

Repairs included a stale activity filter, narrow text wrapping, tab and search restoration, safe areas, a stale cache prefix, chart clicks and the expanding image. The first image sizing fix left 7 px of settling in WebKit. Fixed image dimensions eliminated the mismatch. WebKit screenshot automation injects a style that the app's strict policy rejects. Reproduced with an empty fixture. WebKit screenshots and console-checked interaction tests run separately. No policy relaxation. WebKit offline proof uses a stopped local server. Chromium also emulates offline. Drag injection is Chromium-only for native browser events. Synthetic touch events and animation timeline checks also run in WebKit.

No paid API calls, hosting deployment or paid services were added. Model, agent and existing subscription costs are unknown. Next verification is an authorized iPhone 15 Pro Max Home Screen run over a secure preview, including keyboard and browser edge competition. No such installation or hosting is implied.

## Final local evidence

[Proof directory](tests/proof) contains only local synthetic test results. Independent QA passed 33 Chromium and 28 WebKit checkpoints at 430 × 932, then the same counts at 375 × 667 for 122 total. The primary route inventory rendered 52 states in each browser, verifying screenshot dimensions, supplied insets, horizontal fit and end-of-scroll clearance. Direct route rendering is separate from journey testing. No unexpected external HTTP requests, page exceptions or blocked primary journey actions were observed. Additional checks passed for all five chart ranges, scroll threshold, filters, interrupted gestures, Escape, text stress at 150%, and four normal and interrupted cache upgrade scenarios. Contrast sampling covers solid backgrounds only. Cold entry was ready after 2118 ms in Chromium and 2164 ms in WebKit in the final local run. Warm reload took 24 and 38 ms respectively. These single observations are not performance guarantees.
