# PinTracker

A small web app for logging peptide injections: date, medication, dose (mg), injection site and notes. It has no server and no build step. Your data stays in your phone's browser.

## Screens
- **All Dose Logs** (home): a history of every shot, newest first and grouped by month, with titles numbered per medication ("4th Compounded Tirzepatide shot"). A banner at the top shows when the next shot is due and which site is next. Tap a shot to edit or delete it.
- **Log a Shot** (+): the form starts filled with today's date, your default medication and its dose, and the next site in your rotation. Picking a different medication fills in that medication's dose.
- **Settings** (gear):
  - Medications: name, default dose, and "prior shots", so numbering carries on from shots you took before using the app. The starred medication is the default.
  - Injection sites: the rotation order. Move sites up or down, rename, add or remove them. Renaming a medication or site also updates your past logs.
  - Days between shots: drives the "next shot due" banner.
  - Export or import a JSON backup, or delete all data.

## Hosting (GitHub Pages)
1. Repo **Settings → Pages → Build and deployment**: Source "Deploy from a branch", choose the branch and `/ (root)`.
2. Open the Pages URL on your iPhone in Safari, then **Share → Add to Home Screen**. It opens full-screen and works offline.

Always open the app from the Home Screen icon. Safari can clear data for sites you haven't visited in 7 days, but installed home-screen apps are exempt. Data in Safari and data in the installed app are stored separately. Export a backup from Settings now and then.

## Local preview
```
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Updating
After changing any file, bump `VERSION` in `sw.js` so installed copies pick up the update.
