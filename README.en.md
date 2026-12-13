# adhd-me · Daily Planner

[中文](README.md) · **[English](README.en.md)**

[![GitHub](https://img.shields.io/badge/GitHub-hooooolea%2Fadhd--me-181717?style=flat-square&logo=github)](https://github.com/hooooolea/adhd-me)
[![GitHub stars](https://img.shields.io/github/stars/hooooolea/adhd-me?style=flat-square&label=stars)](https://github.com/hooooolea/adhd-me)
[![Online](https://img.shields.io/badge/online-Cloudflare%20Pages-2ea44f?style=flat-square)](https://plan.ejuerz.com/)
[![release](https://img.shields.io/badge/release-v1.2.5-111?style=flat-square)](https://github.com/hooooolea/adhd-me/releases/tag/v1.2.5)
[![macOS](https://img.shields.io/badge/macOS-app-111?style=flat-square&logo=apple)](#macos-desktop-app)
[![License: MIT](https://img.shields.io/badge/license-MIT-2ea44f?style=flat-square)](LICENSE)

A day-per-page, notebook-style planner with five sections — **Time / Goals / Motivation / To-Do / Happiness** — plus a date archive and appearance settings. Local-first: stays on your device until you sign in, then syncs to your own Supabase cloud.

Current version: **v1.2.5** (web v56 / Mac app v56) · [Changelog](CHANGELOG.md)

Source / GitHub: <https://github.com/hooooolea/adhd-me> · [MIT License](LICENSE)

<p align="center"><img src="screenshots/en-main.png" alt="Desktop (English)" width="560"></p>

**Contents**: [Quick start](#quick-start) · [Features](#features) · [Usage](#usage) · [Mobile layout](#mobile-layout) · [macOS desktop app](#macos-desktop-app) · [Project structure](#project-structure) · [Development & publishing](#development--publishing) · [Data & backup](#data--backup) · [Known limitations](#known-limitations) · [Roadmap](#roadmap)

## Quick start

### Online

<https://plan.ejuerz.com/>

### Local

Requires Python 3:

```bash
cd adhd-me
python3 -m http.server 8000
# open http://127.0.0.1:8000
```

Open it through an `http://` local server; CSP blocks external scripts under `file://`.

### Phone / iOS

### Add to the iPhone / iPad Home Screen (recommended)

1. Open <https://plan.ejuerz.com/> in **Safari**
2. Tap the Share button → **Add to Home Screen**
3. Open it from the Home Screen — it runs standalone without Safari chrome

- The first open needs a connection; after the service worker caches the app, it works offline.
- Data starts in Safari/PWA storage on that iPhone; sign in with email in Settings to sync it to Supabase across devices.
- To switch devices: sign in with the same email, or **Export all (.json)** / import.
- Fonts: iOS does not have the macOS Kaiti/Hannotate system fonts. Pick the bundled **Brush** font for a consistent look; other choices may fall back.
- Safari may zoom the page when focusing an input whose font size is below 16px.

### Using it directly in Safari

You can skip installing and use it in Safari, but there is no standalone window and clearing Safari data is more likely to erase entries. Installing to the Home Screen and exporting backups is safer.

## macOS desktop app (build from source)

> The Mac app embeds its web assets and does not auto-update from the live site; rebuild or replace the app after web changes, or download the latest release.

```bash
bash mac/build.sh
open "mac/adhd-me.app"
```

Requires Xcode Command Line Tools (`swiftc`). On first launch, if macOS blocks it, right-click the app and choose **Open**.

## Features

### Five sections

| Section | What it is for |
| --- | --- |
| **Time** | Time + task + periods, e.g. `9:50 马原 3`. 24-hour input, auto-sorted, can be checked off |
| **Goals** | Countable goals (e.g. "5 new words", tap `＋1`) or check-in goals (e.g. "drink water") |
| **Motivation** | One line of motivation for the day |
| **To-Do** | A simple task list with checkboxes |
| **Happiness** | Small good things from today |

### Everyday interactions

- **One page per day** — move to the previous/next day or jump back to today; each day has its own data.
- **Migration** — tap `→` on a single item to move it to another day; use **Migrate** next to the To-Do title to select several at once. The original page keeps an `→ 3-4` trace, and the target day shows "migrated from x-x".
- **Quick capture** — press the `＋` button in the bottom-right corner or hit `N`, type one line, and send it to today's To-Do or Happiness.
- **Daily template** — save a day as a template, then apply it to a blank day in one click. You can also enable "apply automatically when opening a blank day".
- **Date archive** — days with entries have a dot in the left calendar; click one to go back to that day. A recent-days list sits below it.
- **Language** — switch between Chinese and English in Settings; buttons, hints and dialogs follow.
- **Account & sync** — sign up / sign in with email and password to sync to Supabase; offline use still works without signing in.
- **Launch animation** — the adhd-me wordmark rises letter by letter on a soft watercolor wash before the planner fades in.

### Appearance

- **Paper** — grid / lined / dotted / cream / kraft / aged. All six are generated with CSS + SVG, no image assets.
- **Grain** — a procedural paper grain you can toggle, plus an optional uploaded texture overlay.
- **Fonts** — body and heading fonts are configured separately.
  - Body: Hand / Sans / Serif / Round / Mono / Xingkai / Hannotate / HanziPen / Baoli / Weibei / Brush
  - Heading: Same as body / Xingkai / Hannotate / HanziPen / Baoli / Weibei / English script / Brush
- **Desktop text** is larger by default; mobile text is compacted to fit the two-column layout.

<p align="center"><img src="screenshots/settings.png" alt="Appearance & settings" width="560"></p>

## Usage

### Daily flow

1. Open the app — it shows today. Plan time blocks under **Time** and note errands under **To-Do**.
2. Tap `＋1` or check items in **Goals** to track your small targets.
3. Write a line to yourself in **Motivation** and note good things in **Happiness**.
4. Move unfinished items with **Migration**; the original page keeps a trace.

### Migration

- **Single item**: tap `→` on a time entry or task, pick a date, done.
- **Batch**: **Migrate** next to the To-Do title → tick the items → pick a date → migrate.
- Migration traces are kept, so you can see what keeps getting pushed.

### Quick capture

- Tap `＋` in the bottom-right corner, or press `N` (it does not trigger while typing in an input).
- Press Enter to send it to To-Do; or click **Add to Happiness**.

### Daily template

- Settings → Daily template → **Save today as template**.
- On another day, click **Apply to today**, or enable **Apply automatically when opening a blank day**.

### Backup

- Settings → Account: sign up / sign in with email and password; confirm the email once after signing up.
- After sign-in, the current data syncs to Supabase; use the same email on another device.
- If signed out or offline, data stays local and uploads after you sign in.
- Editing on multiple devices at once is whole-document last-write-wins for now.

- Settings → Data backup:
  - **Export all (.json)** — a full backup for moving or reinstalling.
  - **Export this day (.md)** — export the current page as Markdown.
  - **Import backup** — restore a previously exported `.json` (this overwrites current data).

## Mobile layout

- **Portrait**: two columns, same as desktop — Time / To-Do on the left, Goals / Motivation / Happiness on the right, with dividers at desktop-like proportions.
- **Landscape**: still two columns; each column is split into a top and bottom half and fills the screen.
- On phones the text is compacted, the periods column is hidden, and long titles can be scrolled horizontally in their input.

| Portrait | Landscape |
| --- | --- |
| <img src="screenshots/portrait-en.png" alt="Portrait" width="220"> | <img src="screenshots/landscape-en.png" alt="Landscape" width="340"> |

## macOS desktop app

> The app embeds its web assets; after web changes, rebuild or replace the app. It ignores the WebView cache on launch and shows the current web version at the bottom of Settings.

Implemented in `mac/MenuBarPlanner.swift` (Swift + WKWebView).

- A standard macOS window with **red / yellow / green** buttons: close, minimize, resize. Window size and position are remembered.
- **Side tab**: menu **adhd-me → Collapse to side** or `⌘⇧L` collapses the window into a tab. It first picks the left or top edge from the window position; drag it to any edge and it snaps and remembers where it was. The tab has its own Pin button; `⌘⇧P` also toggles whether it stays on top. Click the tab to expand.

<p align="center"><img src="screenshots/side-tab.png" alt="Side tab" width="56"></p>
- **Mini window**: menu **adhd-me → Mini window** or `⌘⇧M` shrinks it to the bottom-right corner, always on top, showing only the To-Do list. Press again to expand.
- Closing the window quits the app; click the Dock icon to reopen it.
- The **Edit** menu is present, so `⌘C / ⌘V / ⌘Z` work in inputs.
- The web assets are bundled inside the app, so it can be moved to `/Applications`; it does not depend on the repository path and avoids macOS privacy prompts for Desktop files.
- The app runs a tiny static server on `127.0.0.1:17865` so browser storage is stable.
- Data lives in the app's own WebKit storage and survives restarts. This is separate from your browser storage; use export/import to move data.

## Project structure

```text
.
├── index.html              # page structure
├── styles.css              # layout, paper, fonts, mobile
├── app.js                  # dates, five sections, migration, templates, backup, storage
├── mac/
│   ├── MenuBarPlanner.swift # desktop shell (Swift + WKWebView)
│   ├── AppIcon.icns         # app icon
│   └── build.sh             # packaging script
├── tests/run.js            # 66 UI tests (jsdom)
├── package.json            # npm test
├── .github/workflows/      # tests + Cloudflare Pages deploy
├── design/                 # icon / social-preview sources
├── scripts/                 # version sync, web build
├── docs/                    # manual verification, v1.2 roadmap
├── screenshots/            # README images
├── README.md               # Chinese
├── README.en.md            # English
└── .gitignore              # ignores the packaged .app, etc.
```

## Development & publishing

### Edit the site

Edit `index.html` / `styles.css` / `app.js` and open it through a local server to preview changes.

### Rebuild the macOS app

```bash
bash mac/build.sh
```

The script recompiles Swift, copies the web assets into the app, and ad-hoc signs it. Run it again after changing the web files.

### Run tests

```bash
npm install
npm test
bash tests/browser-smoke.sh   # needs local Chrome (optional)
```

### Publish to Cloudflare Pages

```bash
bash scripts/build-web.sh
wrangler pages deploy dist --project-name adhd-me --branch main
```

Live at <https://plan.ejuerz.com/> (Cloudflare Pages custom domain is active).

Auto-deploy is enabled: `.github/workflows/deploy-cloudflare.yml` builds and deploys on push to `main`; it can also be started manually from Actions.

### Publish to GitHub Pages

Pages is enabled for this repository (`main` branch, root). To update:

```bash
git add -A
git commit -m "update"
git push
```

Pages rebuilds automatically in about a minute. After changing styles or scripts, run:

```bash
bash scripts/bump-version.sh        # auto +1
bash scripts/bump-version.sh 46     # or pick a version
```

It syncs the `?v=N` query in `index.html` with `CACHE` / `CORE` in `sw.js`; CI runs `--check` to catch drift.

## Account & sync

<p align="center"><img src="screenshots/auth.png" alt="Sign-in screen" width="420"> <img src="screenshots/auth-mobile.png" alt="Mobile sign-in" width="150"></p>

<p align="center"><img src="screenshots/guest-warning.png" alt="Guest mode warning" width="420"></p>

- **Local storage**: always writes to this browser; guests and signed-out users can save.
- **Cloud storage**: the adhd-me Supabase project; only syncs after sign-in.
- Settings → Account: sign up / sign in with email and password; confirm the email once.
- After sign-in, data syncs to Supabase (one JSON row per user, isolated by RLS); use the same email on another device.
- Signed out or offline, data stays local and uploads after sign-in; “Guest mode (local storage)” is remembered.
- **Guest mode**: local only, never synced to the cloud; a warning appears before entering and a “Guest · local · sign in” chip sits above the sidebar footer. Clearing site data loses it.
- Forgot password / resend confirmation are available; the recovery link opens an in-app “set a new password” panel.
- Switching accounts backs up and clears the old local data before loading the new account; old data is never uploaded to the new account.
- Multi-device edits are whole-document last-write-wins; per-item merging is planned.
- CSP is enabled; cloud config lives in `config.js` (public anon key); schema in `supabase/migrations/`.

## Data & backup

- Data starts in the browser's `localStorage` and works offline.
- After sign-in it syncs to Supabase (one JSON row per user, isolated by RLS).
- To move devices: sign in with the same email, or export/import a backup.
- Multi-device edits are whole-document last-write-wins; per-item merging is planned.
- Export a JSON file occasionally and keep it somewhere safe.

## Known limitations

- Without signing in, data is local only.
- Multi-device edits are whole-document, not per-item merge.
- Auth/sync E2E is currently manual; jsdom cannot cover real email/Supabase.
- Supabase free-tier email has rate limits and inactive projects may pause.
- Cloudflare Pages and GitHub Pages are separate origins with separate local data/sessions.
- Clearing browser data will lose local entries — keep backups.
- The artistic fonts rely on macOS system fonts; iPhone / Android may not have them and will fall back to regular fonts.
- On phones the two-column layout uses small type and hides the periods column.

## Roadmap

- Editable cover / signature title (a handwriting logo on a colored background)
- Month view and streak stats
- Focus timer (Pomodoro)
- More cross-platform fonts (Long Cang, HanziPen, ...)
- AI review: after sign-in, analyze completion and procrastination patterns from cloud data and suggest next steps (future)

## Notes

A personal project, released under the MIT license. Source: <https://github.com/hooooolea/adhd-me>. Feel free to fork it for your own use.
