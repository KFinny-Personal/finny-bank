# Finny Bank

A fictional dashboard PWA for iPhone 15 Pro Max portrait. All amounts, names, holdings and transactions are invented. There is no sign-in, authentication, camera access, real service connection or money movement.

Run `node preview.cjs` here and open [the local demo](http://127.0.0.1:48322/). No application packages or build steps are required. The preview binds only to loopback. A private GitHub repository does not install a web app on an iPhone.

Tap the opening mark to skip the introduction, then **Continue**. Expand Cash accounts, choose Everyday Checking, open a transaction and use Back or swipe right from inside the left edge. Try Insights, switch ranges and expand a holding. Menu → Settings controls masking and motion. Exit clears the selections. A session flag prevents replay of the splash on warm reload.

## Verification

See [project status and evidence](PROJECT.md). The tests use Python 3, Playwright with Chromium and WebKit installed, Pillow, NumPy and OpenCV. Run from this directory. Use a full clone for the upgrade test.

- Run `python3 tests/qa.py` and `python3 tests/upgrade_test.py` for isolated local servers.
- With the preview running, run the scripts in tests named startup, routes, typography, interaction, reveal, checking and extended using Python.
- Run `python3 tests/layout.py`, then `python3 tests/baseline_check.py`. The six synthetic snapshots are machine-specific. Review any differences before accepting replacements. Never use real account screenshots as baselines.
- Private comparison is optional. Set QA_OUTPUT to an empty directory outside the checkout before running layout.py. Set RECORDING to the local original reference, then run `python3 tests/compare.py`. Use only the original 1290 × 2796 VFR input. Keep all diagnostic files outside Git.

The portable landscape and app symbol are original. Icons use [Lucide](Lucide-LICENSE.txt). Portable typography uses locally bundled [Lato](Lato-LICENSE.txt) in weights 400, 600 and 700 with system fallbacks.


## Local appearance

The two loopback previews on ports 48322 and 48329 can load an optional local-look.css with private fonts and a clean snow background. The private files stay outside version control, distributions and the service worker cache. Open /?portable on the preview server to compare the bundled assets. A fresh clone uses the bundled park illustration and Lato. The Finny Bank identity, fictional labels, red accents and gesture logic apply to both.

Return from Everyday Checking to see the expanded account rows. The suggestion can be dismissed. The account list offers a transaction filter. Opening a checking receipt hides the bottom navigation until return, while Activity retains its tabs. All details and amounts are fictional.
