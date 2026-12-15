# Reporting Completeness Explorer

A lightweight DHIS2 web app for national and sub-national surveillance supervisors to monitor **reporting completeness and timeliness** of aggregate data sets, find where reports are missing or late, and decide where to follow up.

It runs entirely in the browser on top of the native DHIS2 Web API and Analytics. It needs no backend, stores no credentials and never writes data or metadata to the server.

![Overview](docs/screenshots/01-overview.jpg)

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

All figures come from the native DHIS2 reporting rate metrics (`EXPECTED_REPORTS`, `ACTUAL_REPORTS`, `ACTUAL_REPORTS_ON_TIME`, `REPORTING_RATE`, `REPORTING_RATE_ON_TIME`). These are based on data set completion registrations and organisation unit assignments, so the numbers match the built-in Reporting Rate Summary.

## Screenshots

| | |
|---|---|
| ![Trend](docs/screenshots/02-trend.jpg) | ![Performance table](docs/screenshots/03-performance-table.jpg) |
| **Reporting trend** | **Admin 1 performance table** |
| ![Heatmap](docs/screenshots/04-heatmap.jpg) | ![Watchlist](docs/screenshots/05-watchlist.jpg) |
| **Reporting consistency heatmap** | **Priority watchlist** |
| ![Quadrant](docs/screenshots/06-quadrant.jpg) | ![Drill-down](docs/screenshots/07-drilldown-admin2.jpg) |
| **Completeness vs timeliness** | **Drill-down to Admin 2** |

## Requirements

- DHIS2 **2.43** (the version it was developed for). It uses only stable Web API endpoints, so earlier 2.3x/2.4x versions will probably work too, but they have not been tested.
- Your user account needs:
  - the authority to install apps (*App Management*) in order to install it
  - read access to the data sets and organisation units you want to analyse
- Analytics tables must have been generated (*Data Administration → Analytics Tables*). Data registered after the last analytics run will not appear yet.

## Installation

### Option A: from the DHIS2 App Hub
1. In DHIS2, open **App Management**.
2. Go to **App Hub**, search for *Reporting Completeness Explorer* and click **Install**.

### Option B: upload the ZIP
1. Download [`dist/reporting-completeness-explorer-1.1.0.zip`](dist/reporting-completeness-explorer-1.1.0.zip) (click **Download raw file**), or build it yourself (see below).
2. In DHIS2, open **App Management → Manual install** (*Upload app* in older versions).
3. Select the ZIP file and upload it.
4. Reload DHIS2. Open **Reporting Completeness Explorer** from the app menu.

To upgrade, upload the newer ZIP. DHIS2 replaces the installed version. If the old version is still served, uninstall it first.

### Build the ZIP from source
```bash
git clone https://github.com/alkhshbia/Reporting-Completeness-Explorer.git
cd Reporting-Completeness-Explorer/src
zip -r ../reporting-completeness-explorer.zip manifest.webapp index.html app.js icon.svg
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

## Changelog
- **1.1.0**: Hierarchical drill-down, enhanced indicators, heatmap, priority watchlist, quadrant analysis, geographic ranking, per-data-set targets.
- **1.0.3**: The data set drives the period type automatically.
- **1.0.2**: Weekly periods with configurable start days.
- **1.0.1**: Robust API base URL discovery; independent metadata loading.
- **1.0.0**: First release.
