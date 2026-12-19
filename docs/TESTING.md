# Release verification report — 1.1.1 candidate
Date: 2026-12-19
Source: GitHub main commit 7d5b251; candidate branch app-hub-approval-1.1.1.

## Actual results
| Check | Result |
|---|---|
| JavaScript parse: app and browser harness | PASS |
| Node VM assertions (10): monthly rollover, Monday week-year edge, Saturday date label, report arithmetic, weighted summary, null and zero handling | PASS |
| Manifest, ZIP contents and integrity | PASS (see package verification) |
| Automated browser smoke test | PASS: hosted GitHub Actions run 50477441945; synthetic fixture only |
| Five screenshot captures | PASS: artifact 17305881322 from hosted run 50477441945; ZIP integrity checked and five images visually reviewed |
| Live DHIS2 API | PASS (smoke): 2.43.3, revision 541f865, metadata and reporting analytics |
| DHIS2 2.43.3 global-shell integration and installation | PASS: exact candidate ZIP manually installed; app opened inside one global header |
| Prior DHIS2 versions | NOT RUN |
| Native Analytics API cross-check | PASS for one zero-received district sample only |
| Human QA signoff, nonzero live data, restricted-user testing and native Reporting Rate Summary comparison | PENDING |

The manifest floor remains 2.43, the targeted release series. The earliest and only exact release smoke-tested is 2.43.3; 2.43.0–2.43.2 and all prior series remain unverified. Full compatibility and stable-release approval require the remaining validation gates below.

## Reproduce tests and screenshots
From the repository root:
```sh
node --check src/app.js
node --check tests/browser-smoke.cjs
node tests/unit.cjs
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser-smoke.cjs
```
If a local Chromium binary is already installed, set CHROMIUM_PATH to its executable. Browser fixtures are served on loopback; no live DHIS2 data or credentials are used. The mock endpoint version string is fictional. The harness tests client behavior and captures five PNGs in docs/screenshots. Review each image for clipping, visible synthetic labeling and absence of operational information. Do not claim browser PASS unless the command exits successfully.

## Live validation checklist
- Install candidate on a controlled DHIS2 2.43 environment; record exact build, test date and tester.
- Launch from app menu, confirm global shell displays navigation once and app title appears only in content.
- Check API root discovery (including /api/apps), metadata accessibility and permissions for administrator and limited district account.
- Select actual monthly and supported weekly data sets. Check week IDs, dates and year boundaries against DHIS2 period selector; validate server calendar rules rather than assuming Gregorian.
- Compare expected, received, on-time, missing and late counts and rates against native Reporting Rate Summary at Admin 1, Admin 2 and reporting facility levels.
- Verify hierarchy scoping, drill-down, trends, heatmaps, watchlist, targets, zero/null behavior and CSV.
- Verify that the app makes no server writes, and confirm performance with large organisation unit hierarchies.
- Check deadline interpretation before use for escalation.
- Record anomalies, fix, retest and have a human QA reviewer sign off. Confirm copyright authorization before public release.

## CI
The candidate review branch includes a GitHub Actions workflow for running the same unit checks and browser harness on a hosted runner. The workflow uses only the synthetic API fixture; it does not access the live DHIS2 server. A successful run produces a screenshot artifact for review. A workflow definition alone is not proof of test completion.

### Hosted run 50477214533
Unit/syntax checks passed; Chromium installation succeeded. The browser harness reached the screenshot and drill-down stages, then failed on an incorrect test-side local-storage key. The assertion was revised to verify target persistence through the data-set selection UI. A fresh run is required; the initial run is not a browser pass.


### Hosted runs 50477325520 and 50477441945
Both runs passed the complete synthetic browser harness. The latter corrected the overview screenshot scroll position. Checks covered data-set switching, native-style reporting counts/rates, sorting, missing-vs-zero, heatmap, watchlist, hierarchy drill-down and back navigation, target persistence, CSV download and simulated API 404 handling. All five PNGs from artifact 17305881322 were reviewed and are included in the branch. SHA-256 of the downloaded screenshot artifact: 7137da63ebf8185a55129aa2eaa4274b9f41f379cae725f391a7de5bb90a5f8e.

[Successful workflow run](https://github.com/alkhshbia/Reporting-Completeness-Explorer/actions/runs/50477441945)

These results validate the app against a synthetic contract. The separate live smoke test below validates selected functionality on DHIS2 2.43.3.


## Live smoke test — 2026-12-19
- Environment: official Sierra Leone public demonstration server, https://play.im.dhis2.org/stable-2-43-3; /api/system/info returned version 2.43.3, revision 541f865, ISO calendar. Original requested 2.43.2.1 URL returned HTTP 404 and was not tested.
- Installed repository candidate v1.1.1 ZIP through App Management > Manual install; App Management displayed installed version 1.1.1. Launched via app management into the global shell; observed one navigation header and an app content heading.
- Real metadata: 19 supported monthly/weekly data sets and four configured organisation unit levels loaded; no organisation-unit-level HTTP 404.
- Child Health monthly June 2024 and June 2020: 13 districts loaded. Sorted ascending by expected reports; clicked district to drill down and verified 15 child units loaded with chiefdom level and parent scope selected. The displayed historical example showed explicit zero actual and on-time reports, not unavailable data.
- Independent native API sample: Child Health (BfMAe6Itzgt), June 2024 (202406), Bo (O6uvpzGd5pu). Native /api/analytics with dimensions dx (the five reporting metrics), pe and ou returned expected 126, actual 0, actual on time 0, reporting rate 0, reporting rate on time 0; these match the app. Missing = 126, late = 0. This is an independent direct endpoint comparison, not a native Reporting Rate Summary UI or nonzero-data verification.
- IDSR Weekly selected automatically generated Monday-start IDs and labels; 2026W50 (7–13 December) queried successfully with 12-week trend and 13 districts. IDSR Weekly (Start Wednesday) generated 2026WedW50 (9–15 December), automatically used weekly periods, and queried successfully with 52-week trend and 13 districts.
- Default current ART monthly summary returned no analytics and the app showed the explicit no-data message, not a metadata error.
- Remaining: human reviewer sign-off; limited district account permissions; compare nonzero counts and rates with native Reporting Rate Summary at multiple levels; validate alternate week starts and calendar boundaries on live servers, representative large hierarchies, deadline semantics, live CSV and all earlier patches if compatibility is to be claimed. Synthetic tests cover several of these UI cases but do not replace live tests.
- App Hub candidate remains Development; stable v1.1.0 not modified. Five synthetic screenshots only. No live operational screenshots were uploaded.
