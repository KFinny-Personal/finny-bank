# Finny Bank

[Open Finny Bank](https://kfinny-personal.github.io/finny-bank/)

Choose **Open accounts → Cash Accounts**, then either checking account. Tap a charge for details and use Back or swipe from the left edge. **See all transactions** opens the complete list. No access file, password or sign-in is required.

**Investments → brokerage account → See all holdings** opens the searchable holdings list. Tap a row, then **Edit What-if balances** to jump to its value. **Subaccounts** also shows individual positions and brokerage cash. These rows are a breakdown of one portfolio. They do not represent separate legal accounts.

The starting portfolio is a public **5× What-if** snapshot. Quantities, market values and available unrealized gains are scaled. Share prices are fixed per unit. Quantities and gains change proportionally when a position is edited. Missing quotes, shares and historical series remain unavailable. A multiplier uses the recorded portfolio size as 1× and allocates the result across the current weights. Reset restores the 5× starting view and resets cash overrides too. Local edits take precedence on reopen.

**Menu → What-if balances** lets you adjust cash amounts, the portfolio target, a multiplier or individual stock values. Tap **Apply** to save in this browser or Home Screen app. Sign-off, reopening and reload keep those edits. Return to **Menu** to check the What-if status or edit again. **Reset** clears the saved changes and restores the starting values. Leaving the editor without applying discards the draft.

The regular preview stores those inputs in local site storage. They stay on this device, visible to anyone who can open the same browser profile. Clearing site data removes the edits. Other devices, browsers and the Home Screen installation can have separate storage. The older private link keeps edits in memory only. A checking account’s **Details** tab shows hypothetical cash by posting date. Historical stock prices and live quotes are unavailable.

This website and repository are public. The two checking exports are represented by 1,076 posted transactions with dates, amounts, source rows and shortened descriptions. Anyone with the URL can read or copy them. The offline cache retains this public data. Hiding amounts only changes the display. The portfolio symbols, scaled quantities and values are public and scaling is reversible. Source recordings, original export files, access keys and private credit reports are excluded. The dashboard starts with the original Finny preview’s sample balances. A dash means a value is unavailable. Net activity is not an account balance.

An older encrypted link remains compatible. Keep any complete access link private. Exit clears in-memory access to that snapshot. Prior published Git history is unchanged.

Finny Bank is an independent interface preview. Credential labels are inert. Deposit and Pay & Transfer are static previews. No bank, camera, authentication or money movement is connected. Market charts are fictional. The preview loads its four Sans weights directly from the site and caches them for offline use. The supplied Wells Fargo Sans font files are copyright 2012 Wells Fargo Bank, N.A. All rights reserved. They are separate from the Lato license and the Finny Bank identity.

Run from this directory with `python3 -m http.server 48431 --bind 127.0.0.1`. Use Python Playwright with WebKit and Chromium for the current checks in PROJECT.md.
