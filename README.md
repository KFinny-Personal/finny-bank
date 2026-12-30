# Finny Bank

Private checking history for two exported accounts. This is a snapshot for December 30, 2025 through December 29, 2026. There is no bank connection. Net activity sums the signed transactions. Neither file supplies a balance.

Run `node preview.cjs` from this folder and open [the local app](http://127.0.0.1:48322/). The dashboard opens automatically. Exit returns to the welcome screen. Reload opens the dashboard again. **The repository, its history and offline cache contain unencrypted transactions.** Keep the repository private and avoid public hosting. Anyone with access can read the records.

Checking 1 uses Checking.csv. Checking 2 uses Checking-2.csv. Open either account for recent activity, totals and the full list. Activity combines both accounts. Settings controls masking and motion. The optional local appearance files remain outside version control.

## Verification

With Python Playwright, WebKit and Chromium installed, run `python3 tests/import_check.py /folder/with/exports` from the repository root. Run `python3 tests/upgrade_test.py` in a full clone. Older synthetic screen tests and screenshots apply only to the historical demo. See [project evidence](PROJECT.md).

The portable landscape and app symbol are original. Icons use [Lucide](Lucide-LICENSE.txt). Portable typography uses locally bundled [Lato](Lato-LICENSE.txt) in weights 400, 600 and 700 with system fallbacks.
