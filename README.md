# PinTracker

A small web app for logging peptide injections (date, medication, dose, site, notes), weight with BMI, and body measurements. It has no server and no build step. Your data stays in your phone's browser.

## Screens
A tab bar at the bottom switches between Home, Shots, Weight, Measure and Settings.

- **Home**: the landing page. One card each for shots (next due date and site, last shot, total shots, days since the last one, current dose), weight (current weight, change since the previous weigh-in, a small trend line, BMI, change since your first weigh-in) and measurements (waist, hip and chest with their change since your first entry). Tap a card to open its tab, or tap + to add an entry.
- **All Dose Logs** (home): a history of every shot, newest first and grouped by month, with titles numbered per medication ("4th Compounded Tirzepatide shot"). A banner at the top shows when the next shot is due and which site is next. Tap a shot to edit or delete it.
- **Log a Shot** (+): the form starts filled with today's date, your default medication and its dose, and the next site in your rotation. Picking a different medication fills in that medication's dose.
- **Weight**: date and weight in lb. Shows the current weight, BMI (calculated from your height in Settings), change since your first weigh-in, a trend chart (tap it to read a value), and every weigh-in with its change from the one before.
- **Measure**: tape measurements in inches for head, neck, shoulder, chest, waist, hip, arms, thighs and calves. Fill in only the ones you took. Pick a site to chart it and see its change since your first entry.
- **Lot # and compounded with**: every shot records the vial's lot number and what the medication is compounded with (e.g. glycine or B12). Compounded with defaults from the medication in Settings. The lot # carries over from your last shot of that medication until you change it. The doctor report lists every lot you've used and its dates, in case of a recall.
- **Side effects and appetite**: the shot form has quick-tap chips for common side effects, with "+ Other" to add your own, and a 1–5 appetite rating. You can edit a shot later in the week to add these. Manage the list in Settings.
- **Vials** (Settings → Vials): for compounded medication. Record the strength (mg/mL), vial size, what it's compounded with, lot number, pharmacy, date opened and use-by date. The shot form converts your dose into mL and units on a U-100 syringe, and tracks how much is left in the vial. Home warns you when about 2 doses remain or the use-by date is within a week.
- **Weight by dose**: the weight chart marks each dose change, and a table shows weight change and lb/week for each dose period.
- **Goal**: set a goal weight in Settings to see % of body weight lost, lb to go, a progress bar, and a projected date at your recent pace. The Measure page shows your waist-to-height ratio.
- **Doctor report** (Home → Doctor report): a printable summary with current medication and vial, dose history, weight and BMI change, measurements, side effects, recent doses, and your questions for the doctor. Print it, save it as a PDF, or share it as text.
- **Settings**:
  - Medications: name, default dose, and "prior shots", so numbering carries on from shots you took before using the app. The starred medication is the default.
  - Injection sites: the rotation order. Move sites up or down, rename, add or remove them. Renaming a medication or site also updates your past logs.
  - Days between shots: drives the "next shot due" banner.
  - Height: used to calculate BMI.
  - Starting weight (optional, with an optional date): your weight from before you began, for example before starting medication. Weight lost, % of body weight lost, goal progress and the doctor report all count from it. The report also shows how much you lost before your first dose, and how much since.
  - Export or import a JSON backup, or delete all data. If the app already has data, an import only adds entries that are missing (shots are matched by date and medication; weigh-ins and measurements by date) and keeps your settings.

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
