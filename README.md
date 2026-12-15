# Tips Manager

A private tip log for a phone. Pick a day, name up to six jobs, and enter what you made. Weekly, monthly, and yearly totals stay on the device.

The app is for tipped workers who still owe **state** income tax on tips. A federal deduction does not, by itself, remove the state tax. This list is a record-keeping aid, not tax advice. Rules change. Check your state revenue department before you file.

Reviewed against state conformity trackers through November 19, 2026.

## Features

- Dark calendar. Days you logged show a colored dot for each job.
- Six jobs: red, yellow, orange, green, blue, and purple. Rename them. Turn off the ones you do not use.
- Enter an amount as dollars, a dot, then cents (for example `54.25`).
- On open, start on today, or return to the day and month you last used.
- Analytics for one year at a time:
  - **Weekly** average of weeks that have tips, plus each week
  - **Monthly** average of months that have tips, plus each month
  - **Year** total for each job and the overall total
- Empty weeks and months are left out of the averages.
- Works offline after one online open. The site is only the installer.

## Where a state tip log still matters

Nine states do not tax wages at all, so there is no state tip tax to track: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming.

These states still taxed tip income on the state return as of that November 2026 review. Workers there get the most from a daily log, because the federal “no tax on tips” deduction does not wipe the state bill:

Alabama, Arkansas, California, Connecticut, Delaware, Illinois, Kansas, Kentucky, Louisiana, Maine, Maryland, Massachusetts, Minnesota, Mississippi, Missouri, Nebraska, New Jersey, North Carolina, Ohio, Oklahoma, Pennsylvania, Rhode Island, South Carolina, Utah, Vermont, Virginia, West Virginia, and Wisconsin.

Georgia offered only a partial break. New Mexico’s treatment was not confirmed in that review. Social Security and Medicare still apply to tips in every state.

States that had adopted a state-level tip deduction by then (so the state bill is smaller or gone) included Arizona, Colorado, the District of Columbia, Hawaii, Idaho, Indiana, Iowa, Michigan, Montana, New York, North Dakota, and Oregon.

## Install

The app is a website you add to the home screen. There is no store listing.

**Android (Chrome or Brave)**

1. Open [https://eruonen42.github.io/tips-manager/](https://eruonen42.github.io/tips-manager/) in Chrome or Brave.
2. Use the browser menu and choose **Add to Home screen** or **Install app**.
3. Open that icon once while online. After that it runs with no connection.
4. Tips saved in one browser are not visible in another.

**iPhone**

1. Open the same link in **Safari**, not Chrome. Chrome on an iPhone cannot reliably install it.
2. Tap **Share**, then **Add to Home Screen**.
3. Open the new icon once while online.
4. The home-screen app uses Safari’s storage. Amounts typed earlier in Chrome are not copied over.

iOS can delete data for a site that lives only in a browser tab and is left unused. The home-screen version is the one to keep.

## Privacy

- Amounts, job names, and the reopen setting are stored in the browser on that phone (`localStorage`).
- Nothing is sent to a server. There is no account and no analytics.
- The install QR code is only a picture of the page address. Scanning it does not identify you, and the app does not read or log scans.
- Uninstalling the home-screen icon, or clearing the site’s data in the browser, deletes the log. There is no remote backup.

## Support

If this app is useful, you can send a tip. These links only open the payment app. Tips Manager does not see who pays or how much.

- [Venmo](https://venmo.com/u/Jonathan-Farnham-5) (@Jonathan-Farnham-5)
- [PayPal](https://paypal.me/JonathanFarnham) (paypal.me/JonathanFarnham)
- [X](https://x.com/JonFarnham) (@JonFarnham). X Money has no public pay-me address. Open the profile and send from the Money tab, or scan the QR code on the profile.

## License

MIT. See [LICENSE](LICENSE).
