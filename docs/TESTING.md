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
| Live DHIS2 API | BLOCKED: direct system/info HTTP request returned 404; no authenticated test completed |
| DHIS2 2.43 global-shell integration and installation | NOT RUN |
| Prior DHIS2 versions | NOT RUN |
| Human QA signoff and results comparison with native reporting summary | PENDING |

A stubbed/local test is not proof of DHIS2 release compatibility. The provisional manifest floor 2.43 expresses intent, not the earliest validated release. Before App Hub publication, verify the exact live instance version, installation, shell, API behavior, and native results; only then confirm or change minDHIS2Version.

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

These results validate the app against a synthetic contract, not a live DHIS2 release. Live compatibility and global-shell verification remain pending.
