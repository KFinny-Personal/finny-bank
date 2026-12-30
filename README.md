# Finny Bank

[Open the preview](https://kfinny-personal.github.io/finny-bank/)

The standard public link uses fictional balances, notification counts and a sample credit score. Choose **Open preview** to explore the dashboard. The sign-in labels are static. There is no bank sign-in, biometric authentication or money movement.

The separate history link opens encrypted CSV history with **Open history**. Anyone with that complete link can read the snapshot. Keep it private. Exit clears the in-memory view. Reopen the original link to access it again. This does not remove data previously published in Git history.

Run locally with `node preview.cjs` and open http://127.0.0.1:48322/. The static site uses Lato and the bundled landscape. Historical test results refer to earlier builds.

### Home Screen history

Choose **Account history → Open access file** on the welcome screen or **Open access file** on a sample account. Select the personal Finny-Access.json file in Files. It grants access to the encrypted snapshot. Keep it separate from this repository. The app uses it in the browser. The appearance assets can persist on the device. Exit or reload clears the key and requires reopening the file or original private link. Menu → Account Services also leads to history. Deposit is a fictional walkthrough.
