# Prototype 01 — Watch Experience Clone (English / Bahasa Indonesia)

A local reconstruction of the 3D watch showcase at
`https://prototype-01.homan628.workers.dev/en/watch/?view=front`, rebuilt with
only two languages:

- **English** — default (`/en/`, `/en/watch/`)
- **Bahasa Indonesia** — switchable (`/id/`, `/id/watch/`)

The existing Chinese and Japanese locales are removed. English is the default at
`/` and `/watch/`, and the language switcher lists English first.

## Run locally

```bash
npm install
npm start
```

Open **http://localhost:4173/** — it opens the English watch page. The
Indonesian version is at **http://localhost:4173/id/watch/**.

`public/` is already built and included, so `npm start` works without running
a build first. Rebuild after editing templates or translations:

```bash
npm run build
npm test
```

Environment variables: `PORT` (default `4173`) and `HOST` (default `0.0.0.0`).

## Routes

| Route | Result |
| --- | --- |
| `/` | `302` → `/en/watch/` (query string preserved) |
| `/watch/` | `302` → `/en/watch/` |
| `/en/` | English collection landing page |
| `/en/watch/` | English 3D watch experience (default front view) |
| `/id/` | Indonesian collection landing page |
| `/id/watch/` | Indonesian 3D watch experience |
| `/zh/*`, `/ja/*` | Redirected to the English watch page |

All watch deep links are preserved, including `view`, `band`, `tour`, `demo`,
`moon`, `age`, `part`, `pose`, `split` and `light=dark`.

## What is included

- **Full 3D watch experience** from the original page: the procedural Three.js
  watch, camera transitions, strap changes (leather / white gold bracelet),
  parts explorer, exploded assembly, crown and winding controls, demonstrations,
  lighting controls, image quality, clean PNG export, time controls, guided
  tour, share dialog with QR code, and fullscreen presentation mode.
- **Local date and time by default**: the watch opens on the device's current
  local day and time (timezone-aware wall clock), in both languages. **Waktu
  perangkat / Device time** resyncs to the current local clock, and **Atur
  ulang model / Reset model** returns to the local date and time. Demonstrations
  and manual date/time editing still work as before.
- **Complete Indonesian localization** of the watch bundle: 569 unique source
  strings covering 607 translation sites, written to match the original rather
  than copied word-for-word.
- **Localized hardware markings** on the dial/movement: Indonesian day and month
  abbreviations (`MIN SEN SEL RAB KAM JUM SAB`, `JAN MAR MEI JUL SEP NOV`) show
  on `/id/watch/`; English markings remain on `/en/watch/`.
- **Indonesian noun-phrase fixes** in generated part names, e.g. `Jarum hari`,
  `Subdial bulan`, `Poros pinion menit`, `Jam 12 · Batang ganda`,
  `Sambungan tengah 01 arah jam 12`.
- **Two-language language switcher** modal listing English first and Bahasa
  Indonesia second, with state-preserving links.
- **Collection landing pages** at `/id/` and `/en/` for the watch's back link:
  a localized hero with an edition switcher (leather / movement / bracelet),
  key specifications, and three view cards linking into the 3D experience.
- **First-visit tutorial**: a bilingual three-step guide opens automatically after
  the watch loads, once per browser (remembered in `localStorage`). It maps the
  four HUD areas, explains left-drag rotate, right-drag / Shift-drag pan, wheel /
  pinch zoom, double-click focus, crown and micro-rotor interactions, and
  keyboard shortcuts.

### Dark theme polish

Select **Pencahayaan studio / Studio lighting → Abu-abu arang / Charcoal** to
switch to the dark theme. `public/static/watch-theme.css` is loaded after the
original stylesheet and is scoped entirely to `body.night`, so the light theme
is unchanged. It:

- Fixes the original inherited dark-on-dark text bug (`:root` owned
  `color: var(--ink)` while night tokens lived on `body.night`) so body, HUD,
  drawer titles, controls, inputs and the top bar use the warm off-white ink.
- Brightens the secondary and tertiary text ramps for comfortable contrast on
  both the charcoal gradient and the drawer surface.
- Gives action buttons, inputs, selects, lists, sliders, calendar-lock notices,
  focus rings, swatches, timebar and zoom controls consistent dark surfaces and
  active states.
- Restyles the language and share dialogs to match the dark theme, including
  the URL field, QR frame and action buttons.

### Scope note

The request centered on the 3D watch URL. The watch page and the collection
entry pages are reconstructed; the original site's separate long-form film,
full photo gallery, PDF fitting book and other exhibition sections are not
included. The landing pages here are a new, lighter composition using the same
hero imagery and design language.

## Project layout

```text
public/                       Generated static site (deployable as-is)
  id/, en/
    index.html                Localized collection landing pages
    watch/index.html          Localized 3D watch shell
  index.html, watch/          Static-host fallback redirects to /en/watch/
  static/
    watch.js                  Generated en/id bundle (English default; do not edit by hand)
    watch.css                 Original watch bundle stylesheet
    watch-theme.css           Dark theme contrast and component polish (scoped to body.night)
    watch-tutorial.css        First-visit tutorial dialog styles (light/dark)
    watch-tutorial.js         First-visit tutorial content, navigation, and localStorage gate
    exhibition.css            Original exhibition stylesheet (hero/landing reuse)
    landing.css, landing.js   Collection landing additions
    *.woff2                   Fonts
  plates/, mark.svg, social/  Imagery and favicon

src/
  vendor/watch.original.js    Original downloaded bundle used as build input
  locales/id-watch.json       569 Indonesian translations keyed by original English source
  locales/watch-copy-overrides.json
                              English copy replacements for behavior changes (local-time footer)
  pages/watch.template.html   Watch page template (id/en tokens)
  pages/home.template.html    Collection landing template

scripts/
  build-watch.mjs             Extracts and rebuilds the en/id watch bundle
  build-pages.mjs             Generates watch and landing HTML pages
  test-localization.mjs       Static + AST verification of the localization

server.mjs                    Zero-dependency static server with route redirects
```

## How the localization is built

The original watch bundle is a single minified file containing a Three.js build
and the application code. User-facing strings are either three-element
`[zh, en, ja][__prototypeLocale]` lookups or `oe(zh, en, ja)` calls.

`scripts/build-watch.mjs`:

1. Parses `src/vendor/watch.original.js` with Babel and finds every lookup
   (607 sites, 569 unique English strings).
2. Looks up each Indonesian translation in `src/locales/id-watch.json`.
3. Emits **two-slot** lookups (`[id, en]`) and `oe(id, en)` calls, dropping the
   original Chinese and Japanese slots entirely.
4. Applies English copy replacements from
   `src/locales/watch-copy-overrides.json` when behavior changes require new
   wording (for example, the time-control footer now describes the local-time
   default).
5. Replaces the locale registry with `k1=["en","id"]`,
   `E1={en:"English",id:"Bahasa Indonesia"}`, `em={en:"EN",id:"ID"}` and
   defaults unknown languages to English.
6. Seeds the default watch clock from the device's local wall-clock day/time
   instead of the original fixed studio date (`2027-09-15 22:08:37`), so the
   initial state, **Reset model**, and **Device time** all agree with local time.
7. Localizes compact view labels and the `Pl` / `wf` day-month arrays.
8. Reorders Indonesian part-name templates where the original English suffix
   concatenation would produce reversed phrases.
9. Re-parses and syntax-checks the generated bundle, verifying every translated
   slot against the dictionary and copy overrides.

`public/static/watch.js` is the generated output. Edit `src/locales/id-watch.json`
or the build script, then run `npm run build`.

To change landing copy, edit `scripts/build-pages.mjs` and re-run
`npm run build`.

## Verification

```bash
npm test
```

The test checks dictionary coverage, the absence of any `zh`/`ja` locale slots
or CJK characters in the generated bundle, every translated lookup against the
dictionary, copy overrides, the local-time clock seed and updated footer copy,
the Indonesian noun-order patches, localized dial markings, static page
metadata, the dark-theme stylesheet hookup, and required assets.

Runtime behavior (WebGL rendering, language switching, panels, guided tour,
straps, share dialog, mobile layout) was checked in headless Chrome against the
live original and the local clone.

## Deployment

GitHub Actions deploys the site to
https://ridhoauliama97.github.io/prototype-watch-3d/ on every push to `main`
(`.github/workflows/deploy-pages.yml`). The workflow builds and tests `public/`,
then runs `npm run build:pages` to create `_site/` with the `/prototype-watch-3d`
base path applied before uploading the Pages artifact.

`public/` remains root-based for local `npm start`; any static host can serve it
at the domain root. `public/index.html` and `public/watch/index.html`
redirect to `/en/watch/` when the Node server is not used. The included
`server.mjs` adds root and legacy-route redirects and content types for local
use.

## Provenance

Reconstructed from the live Prototype 01 site using REA (`capture_browser_scenario`)
to capture runtime screenshots, DOM, accessibility trees, storage state and network
inventory, plus the shipped static assets. Fonts, imagery and the original Three.js
application bundle remain the work of their original authors and are used here for
the requested local clone.
