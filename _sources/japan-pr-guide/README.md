# Japan Kodo & PR Guide source

React 19 and Vite source of the HSP (Kodo) visa and permanent-residence planning tool published at
<https://thangldw.github.io/japan-pr-guide/>. The tool is a dated policy snapshot (review date: `POLICY_REVIEWED` in `src/domain/policy.js`), not a live government feed, and gives guidance only.

## Layout

| Path | Purpose |
| --- | --- |
| `src/domain/` | Scoring engine (`scoring.js`), question flow and answers (`answers.js`), purpose, route and past check (`goals.js`), document lists (`papers.js`), rule-change notices (`policy.js`), reference dates (`historical.js`), suggestions (`suggestions.js`) |
| `src/i18n/` | All interface text: `vi.js`, `en.js`, `zh.js` with identical keys (`i18n.test.js` enforces it) |
| `src/App.jsx`, `src/components/` | State and stages; question list, university search, past check, preparation and print sheet |
| `src/art.jsx` | Moku, the mountain, question icons and blossom stamps |
| `src/scoreDefinitions.js`, `src/data/innovativeAsia.js` | MOJ scoring definitions and the Innovative Asia partner-university list |
| `scripts/release-pages.mjs` | Copies the build into `../../japan-pr-guide/` with the portfolio shell |

## Commands

Requires Node 22.22.2 or newer (jsdom 31).

```sh
npm ci
npm run dev           # local dev server
npm test              # domain and UI tests (vitest)
npm run release:pages # tests, production build into dist/, then regenerate ../../japan-pr-guide/
```

After a release, from the repository root:

1. Run `node scripts/sync-shell.mjs` and `npm test`.
2. Check the route in a browser in both themes and at mobile width, then commit the source and generated output together.

The release script writes one page per language (`/`, `/vi/`, `/zh/`) with its own title, canonical address, language links and the text of `src/components/Guide.jsx`, so search engines can read it before the app starts. It inserts the Content Security Policy `<meta>` into `japan-pr-guide/index.html`, keeps the hashed assets of the previous release (so cached HTML still works during Pages propagation) and deletes anything older.

The app uses the fonts already on the device; the site header keeps the portfolio's Inter.
See [DESIGN.md](DESIGN.md) for the product contract.
