# thangldw.github.io

Personal portfolio and application catalog of Thang Luu, served as a static site by GitHub Pages.
There is no build step and no runtime dependency. Node scripts only check and synchronize files.

- Production: <https://thangldw.github.io/>
- Branch: `master`, published from the repository root by GitHub Pages (`_config.yml` keeps sources, scripts, tests and Markdown out of the published tree)

## Routes

| Route | Content | Source |
| --- | --- | --- |
| `/` | Profile, contact, ink-drawn city and five areas of work | `index.html`, `js/homepage.js`, `js/hero-graph.mjs`, `js/home-city.mjs` |
| `/apps/` | Index of every project with a reading pane; `?group=` opens the first project of a group | `apps/index.html`, `js/apps-catalog.js`, `js/projects-data.json` |
| `/community/` | Security reports and merged pull requests, one repository at a time | `community/index.html`, `js/community-section.mjs` |
| `/japan-pr-guide/` | Standalone Japan HSP (Kodo) and permanent-residence planning tool (generated) | `_sources/japan-pr-guide/` |
| `/404.html` | Building lot with a crane; links the main pages and suggests the closest real route | `404.html`, `css/404.css`, `js/not-found.mjs` |

Browser apps Igo (`/igo/`), BizRoll (`/bizroll/`), JetRise (`/jetrise/`), Blue Strait (`/bluestrait/`), Stormfinal (`/stormfinal/`) and Hinata (`/hinata/`)
are published from their own repositories under the same origin. Desktop apps (Kowairo, KakeFlow, Macinity, Thrum) and
tools link to their GitHub repositories or releases from the catalog.
The 404 page suggests their routes for mistyped addresses; the Cloudflare Workers study apps are linked from the catalog.
Redirect stub pages are not allowed: link to the canonical route. Old `/#apps` and `/#community`
links are forwarded by `js/homepage.js`, and `js/legacy-route-redirect.js` forwards retired `/cert/` routes from the 404 page.

## Repository layout

```text
.
├── index.html, apps/, community/, 404.html     Pages that carry the shared shell
├── japan-pr-guide/                             Generated Japan Kodo & PR Guide (do not edit by hand)
├── _sources/japan-pr-guide/                    React/Vite source of the Japan Kodo & PR Guide
├── css/                                        tokens.css, site-shell.css, support-dialog.css, route styles
├── js/                                         Shared behaviour, locales, project data
├── shared/shell.mjs                            Canonical header and footer markup
├── scripts/sync-shell.mjs                      Shell sync and asset version stamping
├── scripts/check-links.mjs                     External link check (local, needs network)
├── tests/site.test.mjs                         Structural tests (node:test)
├── assets/                                     Social images, QR images, self-hosted fonts and licenses
├── DESIGN.md                                   Design system contract
├── _config.yml                                 Jekyll excludes for the published tree
└── robots.txt, sitemap.xml
```

## Shared shell

`shared/shell.mjs` holds the single copy of the header and footer. `scripts/sync-shell.mjs` writes it into every
page listed in `shellPages` (`localized` variant, with the language button, on Home, Apps, Community and 404; `plain` on Japan Kodo & PR Guide)
and appends a content-hash `?v=` to every `/css` and `/js` reference, including module imports, so a changed file
always gets a new URL.

```sh
node scripts/sync-shell.mjs          # write changes
node scripts/sync-shell.mjs --check  # fail if anything would change (used by npm test)
```

Run it after editing `shared/shell.mjs`, any file under `css/` or `js/`, or after rebuilding the Japan Kodo & PR Guide.

## Development and verification

Requirements: Node 22 and any static server. Serve over HTTP because the catalog loads JSON at runtime.

```sh
python3 -m http.server 4173
npm test
```

`npm test` runs `tests/site.test.mjs`: shell and version sync, local `href`/`src` resolution, sitemap entries,
detection of unreferenced CSS/JS, CSP compliance (no inline styles or scripts), catalog schema and the 404 suggestions.
There is no hosted CI, so run it before every push.
Before pushing, also open Home, Apps, Community and any changed route in light and dark themes and at mobile width.

`npm run check-links` asks every external link in `js/projects-data.json` whether it still answers and exits 1 on
a 4xx/5xx or unreachable link; `npm run check-links -- --all` also checks the links in the HTML pages. It needs network
access and is not part of `npm test`.


## Project catalog

`js/projects-data.json` is the only source of project metadata. `js/projects-data.js` validates it and exposes
`portfolioProjectsReady`; the Apps page renders after that promise resolves.

1. Keep `id` unique and stable.
2. Fill every required field and use an `https://` or root-relative destination.
3. Add translations for the card in `js/project-translations.mjs` (vi, ja, zh).
4. Optional: add a 1200×750 screenshot as `assets/shots/<id>.webp` and list the id in `shots` in `js/apps-catalog.js`.
5. Optional: `catalogLead` puts the line first in its group (one per group; the rest is alphabetical). Projects with the same
   `catalogFamily` share one line and are picked in the pane; their titles end with the family name.
6. Run `npm test` and check `/apps/` locally.

## Localization

Home, Apps, Community and 404 support EN, VI, JA and ZH. `js/site-locale.mjs` picks `?lang=`, then the visitor's own choice
(kept in `localStorage`), then the browser language, then English. Copy lives in `js/home-locales.mjs`, `js/not-found.mjs`,
`js/community-locales/` and `js/project-translations.mjs`. Product names and identifiers stay untranslated.

## Support dialog

`js/support-dialog.js` and `css/support-dialog.css` provide one shared dialog with a Ko-fi QR and link (global) and a VietQR bank-transfer QR
(Vietnam; any Vietnamese banking app or ShopeePay scans it, and it can be saved). Pages with `<div id="supportSlot">` in the header get an inline trigger; on narrow screens it becomes a compact
icon button. Pages without a slot get a floating button. Payment destinations must not change without the owner's approval.
The portfolio pages set `data-support="coffee"` on the slot: the trigger is a cup without a visible label, and the dialog shows one
payment method at a time (VietQR first in Vietnamese, Ko-fi first otherwise). Other sites keep the original dialog.
On phones the Ko-fi QR is hidden and only the Ko-fi button shows, because a page cannot scan its own QR.

Apps can call `window.thangSupport.prompt(context)` after a moment of value (a finished exam, a won game). It opens the
dialog at most once per calendar day per browser, with a "Don't remind me" button that stops prompts for good; the
trigger button always works. The script sends `support_open`, `support_click` and `support_prompt_mute` events to Umami
when the page already runs Umami (the portfolio), or when the embedding script tag has `data-analytics="umami"` (custom
events only, no page views). Do Not Track, Global Privacy Control and the key named in `data-analytics-optout-key` turn
events off.

## Japan Kodo & PR Guide

Source, tests and release instructions are in [`_sources/japan-pr-guide/README.md`](_sources/japan-pr-guide/README.md).
The generated route in `japan-pr-guide/` is produced by `npm run release:pages` in that directory.

## Security and privacy

- Content Security Policy: `style-src 'self'`; no inline styles or inline scripts on public pages.
- No secrets, credentials or private datasets in the repository. Fonts and assets are self-hosted.
- Catalog text is inserted with `textContent` or escaped before it reaches HTML.
- Analytics is the single shared `js/analytics.js`; it runs only on the production host.
- Jekyll (`_config.yml`) excludes `_sources/`, scripts, tests and Markdown from the published site. Nothing in the repository is private: the source is public on GitHub.

## Deployment and rollback

Push to `master`; GitHub Pages publishes the root. Verify production HTML and the changed routes once the Pages build
is `built`. To roll back, revert the focused commit and push.

## License

Apache License 2.0; see `LICENSE` and `NOTICE`. Fonts and icons keep their own licenses under `assets/fonts/licenses/`.
