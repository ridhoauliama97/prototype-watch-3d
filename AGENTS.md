# Repository Guide

Local reconstruction of the Prototype 01 3D watch experience, localized for English (default) and Bahasa Indonesia. The deployable site is the checked-in `public/` directory; `server.mjs` serves and redirects it.

## Commands

- `npm start` (alias `npm run dev`) — serve existing `public/` at http://localhost:4173. `PORT` and `HOST` override defaults. No hot reload; rebuild after source edits.
- `npm run build` — regenerate `public/static/watch.js` and localized watch/landing HTML from `src/`.
- `npm run build:watch` — rebuild only `public/static/watch.js`.
- `npm run build:pages` — create an ignored `_site/` copy with `/prototype-watch-3d` base-path rewrites for the Pages artifact (`BASE_PATH` overrides the default).
- `npm test` — static/AST verification only (no browser or runtime checks). It does not build first, so run `npm run build && npm test` after source changes.
- No lint, typecheck, or browser-test scripts exist.

## Edit the right layer

Generated files (rebuild instead of editing):
- `public/static/watch.js` — built by `scripts/build-watch.mjs` from `src/vendor/watch.original.js`, `src/locales/id-watch.json`, and `src/locales/watch-copy-overrides.json`.
- `public/en|id/watch/index.html` and `public/en|id/index.html` — built by `scripts/build-pages.mjs` from `src/pages/watch.template.html`, `src/pages/home.template.html`, and inline copy/data in the script.

Hand-authored files live directly under `public/static/`: `watch.css`, `watch-theme.css`, `watch-tutorial.css`, `watch-tutorial.js`, `exhibition.css`, `landing.css`, `landing.js`. `public/index.html` and `public/watch/index.html` are hand-maintained static-host fallback redirects to `/en/watch/`; `server.mjs` handles redirects under Node.

## Localization and bundle gotchas

- `src/locales/id-watch.json` maps original English strings (the middle slot of the vendor's `[zh, en, ja]` lookups and `oe(zh, en, ja)` calls) to Indonesian. Keep dictionary keys exactly aligned with the vendor bundle: missing and extra keys both fail tests.
- `watch-copy-overrides.json` replaces English copy at build time while still looking up Indonesian by the original source key. Editing an original English string in the vendor or overrides usually requires updating its dictionary entry.
- `build-watch.mjs` rewrites the minified vendor bundle with exact string/regex anchors and throws when an anchor disappears. Preserve those guards; when updating the vendor bundle, update the anchors instead of skipping verification.
- The build emits only two-slot `[id, en]` / `oe(id, en)` lookups and an `en`/`id` registry. Tests reject `zh`/`ja` locale codes and CJK characters in `public/static/watch.js`.
- Several behaviors are patched directly in `build-watch.mjs`, not via the dictionary: compact view labels, Indonesian weekday/month markings, Indonesian noun-order fixes for generated part names, the local-device clock seed, and the local-time footer copy. Update both the patch and its assertions in `scripts/test-localization.mjs`.
- `scripts/test-localization.mjs` hard-codes counts (607 translation sites, 569 English source strings), exact generated snippets, and stylesheet order. Intentional bundle or copy changes require updating those expectations alongside the build output.
- `watch-theme.css` loads after `watch.css`; dark-theme rules must stay scoped to `body.night` (with `html:has(body.night)` where needed) so the light theme remains untouched.
- `watch-tutorial.css` and `watch-tutorial.js` provide the first-visit onboarding tutorial on both watch pages; they are hand-authored, not generated. The tutorial is gated by `localStorage["prototype-01-tutorial-seen-v1"]`, opens after the watch finishes loading, and uses bilingual copy from `COPY` in the script. Update both languages together and keep its script after `watch.js` in the watch template.
- `watch.template.html` carries the first-load performance path: it preloads `watch.js` and the four woff2 fonts, inlines critical loading-screen CSS, loads the external CSS non-blockingly (`preload` + `onload`), and defers both scripts. Keep these hints aligned with the actual asset filenames; `test-localization.mjs` asserts them.

## Deployment

`.github/workflows/deploy-pages.yml` deploys `_site/` from pushes to `main` to https://ridhoauliama97.github.io/prototype-watch-3d/. `scripts/build-github-pages.mjs` prefixes root-relative HTML/CSS URLs and rewrites the runtime navigation/share URL anchors in `_site/static/watch.js`; update those exact anchors if that generated bundle code changes. Keep `public/` root-based for local `npm start`.

## Routing

`server.mjs` owns dynamic routing: `/` and `/watch/` redirect to `/en/watch/` preserving query strings; `/en` and `/id` redirect to trailing-slash paths; `/zh/*` and `/ja/*` collapse to `/en/watch/`; extensionless paths map to `.html`; missing `/en/` or `/id/` landings fall back to that language's watch page. A routing change usually touches `server.mjs`, the static fallback files, template alternate links, and tests together.
