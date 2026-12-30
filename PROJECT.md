# Pages r37 · Welcome, accounts and brokerage

Built from 514a978. Retains the supplied four Sans weights, Finny branding, preview notice, inactive sign-in fields, Menu editor and existing data. The welcome panel and shortcuts move down to the reference positions on screens with a 34 px bottom inset. Matched sky colors, compact header pattern, account card depth and separators, tab icons, brokerage selectors and list typography. The visual controls retain their sizes with expanded touch targets. The Home indicator area remains clear of text. The offline cache and modified asset URLs advance together.

## Acceptance and evidence

Mobile WebKit and Chromium at 430 × 932 with simulated 59/34 px insets produced 1290 × 2796 screenshots. Largest absolute edge differences in selected corresponding text and icon regions were 1.0 CSS px for the welcome preview (13), 1.7 for the dashboard (26), 0.7 for expanded accounts (8) and 1.0 for the brokerage overview (9). The shared navigation is separate. All five icon outlines measured within 1 px at their outer edges. The two-line caption ends 4–5 px above the reference to keep the text clear of the lower inset. Masked fields, device chrome, different names, wording, values, artwork and full photographic fidelity are excluded from those results. The brokerage reference was a recorded frame. Private reference material stays outside the site and repository.

Run tests/visual37.py with the site URL for the four main layouts. Run tests/upgrade37.py from the repository root to replace the r36 cache locally and verify saved edits offline. Previous upgrade scripts apply to historical releases. With the loopback URL run fonts36.py, portfolio34.py, scenario.py, direct_history.py, public_preview.py, gestures31.py, motion35.py and wordmark.py under tests. All passed locally. Independent touch checks passed in both engines including navigation at shorter heights, edge taps, checking detail and holdings. Closely matched text bounds do not establish identical rendering or timing on physical iPhones.

Verify public main, Pages build, served bytes and the four hosted views after release. Keep saved edits if cache recovery is needed. No new paid infrastructure. Compute and hosting charges remain unmeasured.

# Historical Pages r36 · Bundled typography and Menu

Based on 68286ba. The supplied Sans light, regular, semibold and bold WOFF2 files are served unchanged under fonts/ with CSS weights 300, 400, 600 and 700. The owner of this project confirmed permission to distribute these four files on public GitHub and Pages. No other supplied artwork, font family, record or screenshot is added. The Finny wordmark remains an SVG. Earlier local appearance settings still restore the landscape. The UI no longer depends on browser-stored font data. Lato is absent from preloads, active styles and the r36 offline manifest. The old asset URLs remain for compatibility.

Accounts no longer has a What-if label. Menu has the indicator and What-if balances editor. The Menu row identifies a 5× starting total or saved edits. Detail indicators remain. Scenario storage, checking history and positions are unchanged.

Run Python Playwright tests/fonts36.py, tests/portfolio34.py, tests/scenario.py, tests/public_preview.py, tests/direct_history.py, tests/gestures31.py, tests/wordmark.py and tests/motion35.py with the local server root as the URL argument. Run tests/upgrade36.py from this directory for the warm r35 to r36 worker replacement and offline saved-edit check. Previous named upgrades document older releases. Test clean and returning clients separately. A family name alone is insufficient evidence. Verify the four file digests and loaded weights, the absence of a dashboard badge after saving and reopening, Menu accessibility and unchanged account totals.

Local results include independent synthetic Menu navigation checks, typography checks at 430 × 932, 375 × 812 and 320 × 568 in WebKit and Chromium and a large-value stress test. The same 57 selected text and icon regions across eight redacted frames remained within 2 CSS px at the primary size. Those checks do not establish pixel parity or physical device performance. Local captures supersede r35 typography evidence. After publication verify Pages bytes, fonts, editing and Menu against the deployed revision. Retain saved inputs if a forward cache fix is needed. No new paid infrastructure. Compute and hosting costs unmeasured.

# Historical Pages r35 · Brokerage, holdings and checking history

Built from 8a5e490 on the existing Pages branch. Use Accounts → Investments → brokerage → See all holdings. The pinned What-if text describes the 5× scenario. Menu → What-if balances edits the scenario and individual positions have a scoped shortcut. No changes to checking.js, positions-data.js, account mapping, or storage keys. Checking shows the first 30 matches and keeps the full lists. Daily summaries use only the selected account's entries. The chart traces the visible shape and supplies no invented historical prices, performance or income. Trading and funding are disabled. Lato Light uses the existing OFL license.

Acceptance covers presentation at 430 × 932 with 3× captures and simulated 59/34 insets. The nav sits 7 px above the reference to keep both label lines clear. The list retains its search header while scrolling. The Back and Close controls stay usable with reduced motion. No native authentication, device or display-density qualification is implied.

From this directory run node tests/storage.cjs and node tests/scenario_math.cjs. Start a loopback HTTP server and pass its root URL with a trailing slash to tests/portfolio34.py, tests/scenario.py, tests/motion35.py, tests/gestures31.py, tests/direct_history.py and tests/wordmark.py. Run tests/upgrade35.py to check the local warm-cache transition from r34. The older upgrade tests remain historical. With the app or data changed, rerun these checks and refresh the corresponding screenshots. Keep recording comparisons local. Recheck the deployed worker and assets against the authorized main revision. For recovery ship a reviewed forward fix with a new cache identifier and keep saved inputs intact.

Local evidence includes 57 matching text and icon regions per engine over eight redacted frames, and an independent 1,812 checks across WebKit and Chromium using isolated fixtures. The recording cannot validate each stock detail, system bars or real hardware. Production screenshots, original source media and comparison images remain outside this repository. No new paid services. Runtime and hosting charges unmeasured.

# Historical Pages r34 · Brokerage positions and launch safe area

Base 4e80b70 includes upstream artwork changes. The app uses the independent white Finny preview artwork from fde4caf at separate paths. Welcome requests black-translucent status chrome, colors the launch surface and uses safe-area insets. Native status rendering still needs physical device verification.

The default public portfolio is a 5× What-if scenario from recorded holdings (overview around 46–52 s, holdings around 52–55 and 58–62 s, stock detail around 56–57 s). The reconciled brokerage breakdown takes precedence over the different dashboard value. Eleven stocks and one cash position total $444,366.00. The lowest-value stock has a visible value but no verifiable quantity, per-share price or gain. No separate child account list was observed. Subaccounts is an alternate position list. No personal identifiers, activity screenshots, statements or original footage are included in this change.

Publish only the approved scaled snapshot and application files. Inputs stay in site storage. The existing private-link route gets no public holdings. Test each position, both entry points, scroll return, cents, reset, masking, noncompounding and persistence. Run tests/portfolio34.py, tests/public_preview.py, tests/wordmark.py, tests/scenario.py, tests/gestures31.py and tests/direct_history.py against loopback with a trailing slash. Run python3 tests/upgrade34.py with 4e80b70 in Git history to check offline r33 upgrades. Run node tests/storage.cjs and node tests/scenario_math.cjs for isolated failures. Check Pages bytes and rerun portfolio and welcome tests against the deployed revision. Repair with follow-up commits. No new paid service. Runtime cost unknown.

# Historical Pages r33 · Saved What-if inputs

Based on bfda0ac. Supersedes the r32 default badge and session-only behavior for the regular Accounts route. No default dashboard tag. Edited views retain the pinned What-if marker. Apply stores only the editor input in versioned site storage. Account entry validates the draft and recomputes totals in cents. Sign off clears runtime state. Reset removes the saved draft. Private-link views remain memory-only. Imported history and the starting figures are unchanged. Client data never needs a Git operation.

Run node tests/storage.cjs and node tests/scenario_math.cjs for storage failures, isolation and arithmetic. Run tests/scenario.py, tests/direct_history.py and tests/public_preview.py against loopback with a trailing slash. Run python3 tests/upgrade33.py with bfda0ac in local history for cache replacement and offline reopen after Apply and Reset. Acceptance requires no default badge, an active What-if badge, successful close and restore, no draft leakage, no compounding, verified reset and no false success after storage failures. Verify hosted files and taps after deployment. Use a follow-up commit for any repair. No additional service or paid infrastructure. Agent and runtime costs unknown. The installation on physical hardware needs separate verification.

# Historical Pages r32 · What-if balances and Finny wordmark

The no-file public route uses earlier illustrative amounts from e7f6432 for missing values. The checking data file stays byte-identical to bb80775. A pinned label distinguishes sample balances and What-if mode. Menu opens the editor and the brokerage household view. Accounts no longer displays file names or an extra brokerage link. Session edits are held only in memory. Reset, sign-off and reload restore the starting values. Blank fields keep the original value. Hidden amounts also hide editor fields. Historical cash calculations remain hypothetical. No asset or historical stock prices are inferred.

Branch 45f0c43 was integrated with main through 2ef4943. Brand assets uploaded in the upstream uploads are preserved but unused. The separate Finny wordmark renders with its own white fill and 200px display width. User-interface files and the service worker use the r32 cache. Run tests/scenario.py, tests/wordmark.py, tests/direct_history.py and tests/menu_deposit.py with a trailing slash URL. Run tests/gestures31.py with the loopback URL, python3 tests/upgrade32.py and node tests/scenario_math.cjs locally. The upgrade test needs bb80775 in Git history.

Acceptance includes unchanged history, accounting in cents, no multiplier compounding, rollback on failed input, mask and reset, navigation, a visible white wordmark even without launch.css, and offline upgrade from r31. Check remote Pages bytes after pushing and preserve the branch on any divergence. Use a follow-up commit for repairs. No new paid services. Runtime cost unknown. Physical iPhone installation remains unverified.

# Historical local What-if review

Based on the verified public bb80775. Choose Open history → Menu → What-if balances. Scenario changes stay in memory and reset on Exit, Reset or reload. A single pinned What-if badge identifies affected screens. Enter each cash balance, then choose a target portfolio value, a multiplier or stock values. Missing amounts remain unavailable. Source files, transaction amounts, dates and net activity are unchanged.

Currency calculations use integer cents. Target allocations use proportional shares and largest remainders. Factors use the entered stock total, starting amount or source snapshot, never the previous result. The cash chart on each checking account’s Details tab shows a hypothetical path anchored on that account’s latest posting date and reverses later signed flows. The exports have no actual daily balances or investment history. Market research is an independent example.

Run tests/scenario.py against the local loopback server. Synthetic mobile WebKit and Chromium passed mode changes, custom multiplier, repeat multipliers, allocation rounding, per-stock edits, missing history, invalid input, cash by date, scroll, brokerage navigation, reset and sign-off. Direct history and offline checks also passed locally. Release 31 evidence applies only to that revision. See the separate Round-31 status for public deployment evidence. A physical phone pass and publication of this branch remain pending. No paid service was added. Compute cost unknown.

# Pages r31 · Direct checking and read-only navigation

Base e7f6432. Ordinary link loads the approved public checking activity with no access file. The exports map to Clear Access Banking (965) and Initiate Business Checking (111). A local comparison verified every source row, posted date, signed integer cent and assignment. Descriptions are shortened. Raw exports, account suffixes, snapshot-only balances, score, access keys, recordings and private assets stay out of the new public dataset. Preserve original files and earlier Git history. Exit clears optional private access. Public history is downloadable and cached.

Reference coverage includes all eight main Menu destinations, Explore, Legal, both checking paths, three posted details, one pending detail and first views of Deposit and Pay & Transfer. No actions on the latter. The supplied exports contain posted entries only. Financial controls and authentication are unavailable. Informational copies and market series are illustrative. Exact animation timings outside the recorded receipt reveals are estimates. Deep scrolling in Mirroring and installed Home Screen behavior are unverified.

Acceptance at 430 × 932, DPR 3, injected 59/34 safe areas. Exercise tests/direct_history.py, public_preview.py, menu_deposit.py, routes31.py against the trailing-slash URL. tests/gestures31.py targets localhost with intercepted synthetic activity. Chromium uses touch input and WebKit replays DOM events for swipes. Local WebKit offline check stops the server. Chromium uses network emulation. Measured activity tab edges 276/341, first row end 477, row pitch 82, settled receipt amount center 223 and divider 308 CSS px. Receipt content may grow for long descriptions. Geometry does not establish font or device parity.

Recheck staged files, tests, deployed revision and cache after each release. Keep visual evidence and reference data outside Git. Use a new commit for recovery. An old Git revision cannot undo disclosure. No new paid service was added. Runtime and traffic costs are unknown.

# Pages r30 · Menu, Deposit and private access file

Based on debdd51. Uses the Finny SVG, locally loaded personal appearance, searchable menu and mock deposit. No credentials or check capture. The personal file is sensitive and excluded from Git along with its fonts and background. The public fallback uses Lato and the bundled landscape. Reload or exit clears access. Prior exposure of historical records remains unresolved.

WebKit and Chromium passed local menu, deposit, motion preference, encrypted exports, wrong-key and access file checks. At 430 × 932 the local appearance gave sampled Menu text bounds within 1 CSS px and welcome logo and field edges within 2 px. No physical phone or exact motion parity claim. Run tests/menu_deposit.py and tests/public_preview.py against a trailing-slash URL. Do not publish personal screenshots or access artifacts. No new paid service.

# Pages r29 · encrypted history

The history link supplies the decryption key via URL fragment. The public path keeps the preview. Never commit access links, QR images, keys, raw exports or decrypted responses. Local WebKit and Chromium checks verified both mappings, field equality, detail navigation, sign-off clearing and wrong-key rejection. Earlier published records remain in Git history. The access link grants access to anyone holding it. No new paid service. Physical iPhone unverified.

# Pages r28 · static sample dashboard

This release replaces the previous embedded checking page. It has no local reader, live account connection or transaction fixtures. Welcome controls are decorative except for preview navigation. Existing historical commits and prior downloads remain unchanged. This is a forward release and does not erase Git history. Do not roll back to an embedded-data build.

Run tests/public_preview.py with a trailing-slash static server URL. Local 430 × 932 touch tests passed in WebKit and Chromium, including account expansion, product links, search, masking and exit. Chromium passed offline reload. WebKit offline emulation raised an internal error, then a separate WebKit reload passed after stopping the HTTP server. No physical device verification. No new paid services. Earlier records below are historical.

# Automatic checking history

The dashboard opens directly with 1,076 transactions in an inert JSON block in index.html. The Git repository, clones, Git history and offline cache hold the unencrypted snapshot at the owner's request. Keep private. Exit is navigation only. No public deployment or paid services.

The tested upgrade snapshot SHA256 is d232cac9481f3326050d79649ba25ad3f7288e5fe15f76e41e40d9aa1782d445. Chromium and WebKit passed normal and interrupted cache upgrades from 1963013 and startup without a key, including reload with the server stopped. Tests at 430 × 932 CSS pixels and DPR 3 compared all rows to the CSVs, checked amounts, both accounts, details, search, filters, menu and exit/reentry. Physical iPhone behavior remains unverified. Previous locked build evidence below is historical.

# Private checking history

The current runtime replaces the synthetic dashboard data with a locked, encrypted snapshot. The original portfolio module is inactive. Historical records below predate this change and their visual acceptance is stale.

The tested upgrade snapshot SHA256 is e4175402f82939550e0fdb7dcee79baf3c1d41b9312b0ff1e317fd0860a433c7. Chromium and WebKit passed normal and interrupted cache upgrades from c2142ac. Both passed the import check at 430 × 932 CSS pixels, DPR 3, after the local server stopped. The test checks incorrect key recovery, all 1,076 rows against both CSVs, cents, per-account counts, details, filtering, search, navigation and lock. WebKit simulated offline mode prevented local file reads, so the offline check used a stopped server and cache reload. Physical iPhone behavior remains unverified.

Keep the key and raw CSVs outside Git. Restore access with the separate key after reload. No hosted deployment or paid services used. Next check is physical iPhone file selection.

## Historical evidence

# Finny Bank · implementation and evidence

## State and authority

App candidate c2142acdc370afa24f0383e49b87d8799d65fbc6 on main. The following documentation and evidence commit leaves all runtime files unchanged. Synthetic shell digest ea0272ccd68d1712867636f92d9310b9278c0abda03e4dba9dfe3c724a63a24e using tests/qa.py. Independent original identity, local data and demo entry. No sign-in, payment, transfer, biometric verification, personal details, deposit processing or bank connections. No hosted deployment or physical device changes. No source recording, recorded pixels, session resources or source HTML included.

Primary target is portrait iPhone 15 Pro Max simulated at 430 × 932 CSS pixels, DPR 3 and 1290 × 2796 PNG output. Insets injected into CSS at 59 top and 34 bottom. The physical display density, Dynamic Island, real onscreen keyboard, landscape, native history gestures, Home Screen installation and on-device performance are unverified. The separate 375 × 667 @2x journey and 320/375/430 stress matrix do not establish device behavior.

## Reference map

Local analysis decoded 2,601 frames from an 84.218 s recording. Container metadata reported 2,602. OpenCV and ffprobe both decoded 2,601. Presentation times increase from 0 to 84.201667 s with intervals of 0.016666–0.916667 s. Analysis used downsampled interframe differences, 142 blurred samples, sequential frame indexing and pixel bands. Timing ranges are approximate. No OCR or transcription of private values. Numeric comparisons use the same origin and scale.

| Recording seconds | State and interaction | Local equivalent and confidence |
|---|---|---|
| 0–0.93 | Dark recording lead-in | Omitted. OS launch time unavailable. |
| 0.93–1.92 | Background fades up, central mark, then mark fades | Cold .splash, original 144 px symbol at y238, 333 ms scenery rise and 220 ms mark fade beginning at 750 ms. 2.28 s overall reveal, skippable. Warm and reduced motion bypass it. |
| 1.92–3.02 | Scenery, system overlay appears around 2.55 | Landscape retained. No biometric prompt. |
| 3.02–5.24 | Greeting, lower panel, two tiles. System overlay recedes near 3.91 | Welcome, panel top 436 vs about 436, tiles top 753. Demo profile and entry replace authentication. Lower tile height follows the safe area. |
| 5.24–5.95 | Panel disappears, dashboard settles | Continue → home. Local fixtures omit network and authentication delays. |
| 5.95–7.84 | Stable account summary | home. Best direct match, measured below. |
| 7.97–8.57 | Group opens, rows and illustration settle | group0. First row y367 vs 367, second y456 vs about 458. Demo feature after the second row. |
| 8.57–9.80 | Scroll and compact header | home expanded. Header compacts at 38 px, threshold inferred. |
| 9.80–11.00 | Account slides in, placeholder rows resolve | acct0. Shimmer during the 340 ms push. Reduced motion skips it. |
| 11.00–13.35 | Balance, tabs and transaction list, scroll to shortcuts | acct0 panel 0, first five entries. Tab strip spans y267–333. The earlier estimate confused the top and bottom edges. Row pitch 82 vs about 82. |
| 13.35–14.00 | Deeper list slides in and loads | more0. Long list appearance approximated. |
| 14.00–18.50 | List scrolling, changes in row density | Activity and more0. See the separate receipt recording below. |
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

Explore, Menu, Help and Services also use earlier visual observations. Search results, settings, alerts and empty states are independent demo designs. No visual parity claim for unseen or ambiguous states.

## Acceptance and measurement

Frozen synthetic morning, Pacific time. Six locally generated WebKit baselines matched a second capture exactly. Reference comparisons are separate. Frame 314 at 6.618333 s was compared at native resolution with the WebKit dashboard. Only fixed perimeter bands were compared. Excluded interiors, copy, personal values, logos, icons and system chrome leave 14.047% of pixels. The diagnostic mean absolute channel difference was 6.368 on a 0–255 scale. This is not a whole-screen similarity score. The harness rejected a 9 px injected offset, missing input, blank frame and empty mask. Edge overlays and heatmaps remain outside Git.

| Component | Reference x,y,w,h in CSS px | WebKit | Verdict |
|---|---|---|---|
| Search surface | 16,178,356,34 | 16,178,356,34 | Within target, 44 px outer tap area |
| Cash group | 16,281,398,81 | 16,281,398,81 | Within target |
| Investment group | 16,393,398,82 | 16,393,398,81 | Within target |
| Credit group | 16,499,398,81 | 16,498,398,81 | Within target |
| Product grid | 16,604,398,131 | 16,603,398,130 | Within target |
| Score card | 16,748,398,84 | 16,747,398,84 | Within target |
| Bottom surface | 20,849,390,62 | 20,848,390,62 | Within target, tap regions end at y898 |

The 2 px position and 3 px size targets apply to corresponding geometry. Rounded edges and compression introduce about 1–2 px uncertainty. Ink bands are proxies, not exact font baselines. The greeting spans y125–146 vs 125–144. First account heading spans y303–316 vs 303–317. The account amount ends around y187 vs 183. Text, icon shapes, glass opacity and native shadow appearance are not exact. The local preview uses supplied fonts and the recording’s snowy park. The opening sky near x180,y100 measured #c5ccdb vs #c8d1dc. The dashboard background there measured #e9e6e1 in both. Sampled account surfaces were white in both. The promotional artwork differs.

In both browsers sampled start/mid/end geometry was 81/475/507 px for expansion over 520 ms, 507/113/81 for collapse over 340 ms and x430/30/0 for forward navigation over 340 ms. These sample animation timelines, not display frame rates. In the recording expansion begins between 7.835 and 7.968 and the late illustration settles near 8.518. Its exact onset is uncertain. The deeper list transition near 13.35–13.70 is consistent with 340 ms to within 10%. Comparable midpoint landmarks for all transitions, exact easing and finger velocity are unavailable. No haptics or artificial loading delay.

## Paired review and scope

24 selected timestamps were paired with staged WebKit screenshots outside Git. The local viewer was checked in both engines. Masks obscure private and ambiguous fields, including account data. Geometry-only views cannot verify original text weight or copy. This is a sample of states, not an exhaustive match. See the map for unseen and inferred routes.

The current local preview uses a clean frame shortly after 2.13 s. The upper 59 CSS px are reflected sky, excluding device chrome. The central 144 px square at x143 y238.03 uses the sampled #c30825. The mark stays stationary. The recording has variable frame gaps and the animation curve is approximate. A pseudo-element animation initially removed the splash early. Only the final reveal now ends the introduction. An initial 2803 ms cold result under concurrent load exceeded the 2800 ms test target. The isolated run passed. A compact-header assertion also failed during the parallel run and passed twice on separate reruns.

Both browsers loaded the supplied regular serif and regular, semibold and bold sans faces at welcome on viewer revision 297556635f89. The local pack also defines light faces. The private preview files are ignored and are absent from the offline bundle and all Git evidence. The shipped shell uses Lato and the original illustration until distribution rights are verified. The six portable regression captures matched a repeat exactly. Prior proof folders cover earlier builds. Upgrade checks use prior main 28f7723 including a failed refresh and successful recovery of all 15 shell URLs.

## Second recording and checking flow

The additional 1290 × 2796 recording produced 826 frames through 13.753333 s ignoring the edit list, and 825 through 13.736667 s with normal edits. 21 masked pairs use the first timeline. Presentation timestamps were read for each frame. No text recognition or real records were used. All comparisons remain outside the repository. WebKit captured the real app journey with animation sampling and staged scroll. Both WebKit and Chromium decoded both review files. Separate independent tap checks covered 27 WebKit and 28 Chromium steps on the primary profile. The first ledger row starts at y397 in both engines. The first row ink starts at y407, matching the reference, with 82 px row pitch.

| Opening, partial and settled frames | Observed / implemented reveal | Final action ink top, reference / WebKit |
|---|---|---|
| 50, 76, 110 | ~833 / 820 ms | 811 / 811 |
| 213, 238, 275 | ~817 / 820 ms | 792 / 791 |
| 425, 440, 480 | ~550 / 550 ms | 750 / 749 |

Ink edges are approximate proxies. Native load timing, scroll bounce, icons, font rendering and exact labels are unverified. Detail title ink starts near y119. Checking receipts hide bottom tabs. The amount enters immediately and supplemental fields appear with motion, without waiting on a server. Back samples at 162, 384, 542 and 613 show the outgoing view at about x322 after 100 ms. The return takes 433 ms, with a shorter 175 ms completion for a committed drag. The list restored y0 and y96 exactly. At 686 the promo begins near y537 versus y538. By 757 it disappears before scrolling. Dismissal is an inferred user action. At 810 the staged 356 px scroll gives y236 versus y234 on the second row, with later group offsets up to about 8 px. The requested red replacements also affect originally teal charts. Remote releases, authentication and physical device tests are outside this pass.

## Workflow and remaining checks

Run the README checks after changes. Validate fixture → screen → navigation → offline shell → upgrade before replacing any baseline. CSS, icon, route, cache or fixture changes invalidate affected evidence. Increment the scoped service worker cache version with every shell change. Test a missing asset, retain the last working cache, then restore the asset and verify all URLs again. Preserve existing commits and unrelated caches. Revert via a new commit and bump cache version if needed. No release or account action follows automatically.

Repairs included a stale activity filter, narrow text wrapping, tab and search restoration, safe areas, a stale cache prefix, chart clicks and the expanding image. The first image sizing fix left 7 px of settling in WebKit. Fixed image dimensions eliminated the mismatch. WebKit screenshot automation injects a style that the app's strict policy rejects. Reproduced with an empty fixture. WebKit screenshots and console-checked interaction tests run separately. No policy relaxation. WebKit offline proof uses a stopped local server. Chromium also emulates offline. Drag injection is Chromium-only for native browser events. Synthetic touch events and animation timeline checks also run in WebKit.

No paid API calls, hosting deployment or paid services were added. Model, agent and existing subscription costs are unknown. Next verification is an authorized iPhone 15 Pro Max Home Screen run over a secure preview, including keyboard and browser edge competition. No such installation or hosting is implied.

## Final local evidence

[Current proof](tests/proof/c2142ac) contains only local synthetic test results. Independent QA passed 33 Chromium and 28 WebKit checkpoints at 430 × 932, then the same counts at 375 × 667 for 122 total. The primary route inventory rendered 62 states in each browser, verifying screenshot dimensions, supplied insets, horizontal fit and end-of-scroll clearance. Direct route rendering is separate from journey testing. No unexpected external HTTP requests, page exceptions or blocked primary journey actions were observed. Additional checks passed for all five chart ranges, scroll threshold, filters, interrupted gestures, Escape, text stress at 150%, and four normal and interrupted cache upgrade scenarios. Contrast sampling covers solid backgrounds only. Cold entry was ready after 2427 ms in Chromium and 2521 ms in WebKit in the final local run. Warm reload took 43 and 59 ms respectively. These single observations are not performance guarantees.
