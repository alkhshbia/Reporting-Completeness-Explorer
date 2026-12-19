# Reporting Completeness Explorer

A lightweight DHIS2 web app for national and sub-national surveillance supervisors to monitor **reporting completeness and timeliness** of aggregate data sets, find where reports are missing or late, and decide where to follow up.

It runs entirely in the browser on top of the native DHIS2 Web API and Analytics. It needs no backend, stores no credentials and never writes data or metadata to the server.

**Release candidate:** synthetic browser checks and selected live smoke checks passed on DHIS2 2.43.3; awaiting full compatibility and human QA sign-off.

![Demonstration overview](docs/screenshots/01-overview.png)

## Features

- **Data set first.** You pick a data set, and the app reads its `periodType` and offers only compatible periods: Monthly and Weekly (Monday, Wednesday, Thursday, Friday, Saturday and Sunday start days).
- **Hierarchical drill-down.** Compare National → Admin 1 → Admin 2 → facility. Click any unit to see its children. The levels come from the server's `organisationUnitLevels`, so nothing is hard-coded.
- **Core indicators.** Expected, received, on-time, missing and late reports, plus completeness, timeliness, punctuality (on-time ÷ received) and change from the previous period in percentage points.
- **Trend chart** of completeness and timeliness over 6/12/24 months or 12/26/52 weeks.
- **Reporting consistency heatmap** that shows each unit by period, so you can tell one-off gaps from persistent silence.
- **Priority watchlist**, generated automatically. It flags units that are silent for 2 or more periods, have dropped 15 pp or more, have been below target for 3 periods, or show a large completeness–timeliness gap.
- **Missing and late reporting units** list.
- **Completeness vs timeliness quadrant** plotted against the targets.
- **Geographic priority ranking** sorted by the absolute number of missing reports.
- **Configurable targets for each data set.** These are saved in the browser and do not change DHIS2 metadata.
- **CSV export** of the performance table.

All figures come from the native DHIS2 reporting rate metrics (`EXPECTED_REPORTS`, `ACTUAL_REPORTS`, `ACTUAL_REPORTS_ON_TIME`, `REPORTING_RATE`, `REPORTING_RATE_ON_TIME`). These are based on data set completion registrations and organisation unit assignments, and should be cross-checked against the built-in Reporting Rate Summary before operational use.

## Screenshots

Five screenshots were captured from the app UI using a fully synthetic API fixture on GitHub Actions run 50477441945. The images were reviewed; names, figures and reporting units are fictional. Each screenshot visibly identifies the demonstration data. Do not submit the old operational screenshots. See [docs/TESTING.md](docs/TESTING.md) for reproduction.

| Screenshot | Demonstrated feature |
|---|---|
| [01-overview.png](docs/screenshots/01-overview.png) | Controls and summary indicators |
| [02-trend.png](docs/screenshots/02-trend.png) | Reporting trends |
| [03-admin2.png](docs/screenshots/03-admin2.png) | Geographical drill-down |
| [04-heatmap.png](docs/screenshots/04-heatmap.png) | Reporting consistency |
| [05-watchlist.png](docs/screenshots/05-watchlist.png) | Prioritization and follow-up |

Earlier operational screenshots are not approved for redistribution and have been removed from this candidate's current tree. Prior Git history may still contain them: repository owners should assess access and any necessary remediation.

## Requirements

- DHIS2 **2.43** is the intended minimum release series. The earliest and only exact release smoke-tested is **2.43.3 (revision 541f865)** on 19 December 2026. Earlier 2.43 patches and earlier series have not been validated; the candidate remains Development until full validation and human sign-off. See [test report](docs/TESTING.md) for the independent native API comparison and remaining gates.
- DHIS2 2.42 introduced the global shell. This app supplies only its in-content page title, not a local DHIS2 navigation header. Installation and global-shell launch with a single navigation header passed the live smoke check on 2.43.3.
- Your user account needs:
  - the authority to install apps (*App Management*) in order to install it
  - read access to the data sets and organisation units you want to analyse
- Analytics tables must have been generated (*Data Administration → Analytics Tables*). Data registered after the last analytics run will not appear yet.

## Installation

### Option A: from the DHIS2 App Hub (after approval and publication)
1. In DHIS2, open **App Management**.
2. Go to **App Hub**, search for *Reporting Completeness Explorer* and click **Install**.

### Option B: upload the ZIP
1. Download [`dist/reporting-completeness-explorer-1.1.1.zip`](dist/reporting-completeness-explorer-1.1.1.zip) (click **Download raw file**), or build it yourself (see below).
2. In DHIS2, open **App Management → Manual install** (*Upload app* in older versions).
3. Select the ZIP file and upload it.
4. Reload DHIS2. Open **Reporting Completeness Explorer** from the app menu.

To upgrade, upload the newer ZIP. DHIS2 replaces the installed version. If the old version is still served, uninstall it first.

### Build the ZIP from source
```bash
git clone https://github.com/alkhshbia/Reporting-Completeness-Explorer.git
cd Reporting-Completeness-Explorer/src
zip -r ../reporting-completeness-explorer.zip manifest.webapp index.html app.js icon.svg
cd ..
zip -j reporting-completeness-explorer.zip LICENSE
```
`manifest.webapp` must be at the root of the ZIP, not inside a sub-folder.

## Usage

1. **Data set.** Choose a monthly or weekly data set. The period type is detected and shown read-only.
2. **Reporting period.** The latest completed period is selected by default.
3. **Trend length.** Choose how many periods to include in the trend and heatmap.
4. **Comparison level / Geographical scope.** Choose the level to compare (for example Admin 1), and optionally restrict it to one parent unit.
5. **Targets.** Set completeness and timeliness targets for this data set. The default is 90%.
6. Click **Explore**.
7. Click any unit name to drill down a level. Use **Up one level** to go back.
8. Use **Export CSV** to download the performance table.

**Interpretation notes**
- Timeliness can never be higher than completeness. A large gap between them means reports arrive, but late.
- The most recent period may still be within its reporting deadline. Check this before you escalate watchlist findings.
- Grey heatmap cells mean no value came back from analytics. `0` means an explicit zero.
- Totals are shown only when every displayed unit returned counts.

## Repository layout
```
src/                 App source (packaged as-is; no build step)
  manifest.webapp    DHIS2 app manifest
  index.html         UI
  app.js             Application logic (vanilla JS, no dependencies)
  icon.svg           App icon
docs/screenshots/    Screenshots used here and on the App Hub
dist/                Ready-to-install ZIP packages
```

## Roadmap
- Submission delay curves from completion registration dates
- Choropleth maps using org unit geometry
- Deadline-aware overdue analysis
- Corrective action tracker (DHIS2 Data Store)
- Automated reminders and escalation
- Master Health Facility List / HeRAMS integration for surveillance coverage

## AI-assisted development and human oversight

AI tools have assisted software development, troubleshooting and technical documentation. The development team retains responsibility for planning and defining requirements, reviewing each implementation step, checking proposed code and documentation, and approving releases. Independent functional and integration testing, including comparison with native DHIS2 reporting statistics and independently calculated examples, is required; AI-generated outputs are not accepted as evidence of correctness on their own. The automated browser tests in this repository supplement, but do not replace, human review and live-server validation. The application itself does not send surveillance data to an AI service or use AI at runtime.

## License

BSD-3-Clause. See [LICENSE](LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
