# thangldw.github.io

The personal site of Thang Luu: who I am, what I can help with, the apps I have built and the open-source work I
have contributed to. It is available in English, Vietnamese, Japanese and Chinese.

**Visit: <https://thangldw.github.io/>**

| Page | What is there |
| --- | --- |
| [Home](https://thangldw.github.io/) | A short biography and an ink-drawn city with five areas of work |
| [Apps](https://thangldw.github.io/apps/) | Engineering tools, utilities, study apps and games |
| [Community](https://thangldw.github.io/community/) | Merged pull requests, one repository at a time |
| [Japan Kodo & PR Guide](https://thangldw.github.io/japan-pr-guide/) | HSP points and permanent-residence planning for Japan |

The site is plain HTML, CSS and JavaScript. It has no build step and no runtime dependency; Node is only used for checks.
The Japan guide is the exception: it is a React app whose source is in [`_sources/japan-pr-guide/`](_sources/japan-pr-guide/README.md).

## Run it locally

You need Node 22 or newer and any static server. Working on the Japan guide needs Node 22.22.2 or newer.

```sh
python3 -m http.server 4173   # then open http://localhost:4173
npm test                      # structure, links between pages, translations, catalog
npm run check-links           # do the links in the app catalog still answer? (needs network)
```

There is no hosted CI, so run `npm test` before every push.

## Where things are

```text
index.html, apps/, community/, 404.html   The pages
css/  js/  assets/                        Styles, behaviour and text, images and fonts
shared/shell.mjs                          The one copy of the header and footer
scripts/                                  sync-shell.mjs and check-links.mjs
tests/site.test.mjs                       Everything npm test checks
_sources/japan-pr-guide/                  Source of the Japan guide
japan-pr-guide/                           Its generated output; do not edit by hand
DESIGN.md                                 Colours, type, layout and component rules
```

## Common changes

**After editing `css/`, `js/` or `shared/shell.mjs`**, run `npm run sync-shell`. It copies the header and footer into every
page and gives each changed file a new `?v=` address, so visitors never get an old copy.

**Add or edit an app**

1. Edit `js/projects-data.json`. Every app needs `id`, `title`, `description`, `href` and `catalogGroup`
   (`engineering`, `utilities`, `learning` or `experiments`).
2. Add the description in `vi`, `ja` and `zh` to `js/project-translations.mjs`.
3. Optional: save a 1200×750 screenshot as `assets/shots/<id>.webp` and add the id to `shots` in `js/apps-catalog.js`.
4. Optional: `catalogLead` puts an app first in its group, one per group. Apps with the same `catalogFamily` share one line, and
   their titles must end with the family name.
5. An app served from `thangldw.github.io` also needs a line in `sitemap.xml`.

**Edit text**

| Text | File |
| --- | --- |
| Home, header and the Community introduction | `js/home-locales.mjs` |
| Community entries | English in `community/index.html`, the rest in `js/community-locales/` |
| 404 page | `js/not-found.mjs` |

`index.html` also contains the English Home text for visitors without JavaScript. `npm test` fails if its five areas of work
differ from `js/home-locales.mjs`.

The first visit follows the browser language. After that the visitor's own choice is remembered, and `?lang=` overrides both.

## Files other sites depend on

BizRoll, Blue Strait, Igo and Hinata have their own repositories but load some files from here. Check those sites before
changing or removing any of these:

- `css/support-dialog.css`, `js/support-dialog.js` and `css/tokens.css`
- `assets/support-kofi.png` and `assets/support-shopeepay.jpg`

The support dialog opens from `<div id="supportSlot">`, or from a floating button on pages without one. Apps can call
`window.thangSupport.prompt(context)` after a good moment; it shows at most once a day and visitors can turn it off.
Payment destinations must not change without the owner's approval.

## Security and privacy

- The Content Security Policy allows no inline scripts or styles, and fonts and images are self-hosted.
- `js/analytics.js` runs only on the live site.
- Keep secrets and private data out of the repository: it is public.

## Publishing

GitHub Pages publishes `master` on every push; `_config.yml` keeps sources, scripts and tests off the site. To undo a release,
revert its commit and push.

## License

Apache License 2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE). Fonts and icons keep their own licenses, in
`assets/fonts/Inter-LICENSE.txt` and `assets/fonts/licenses/`.
