---
version: alpha
colors:
  canvas: "#ffffff"
  text: "#23291f"
  muted: "#535e4b"
  accent: "#965025"
  border: "#d1d7c9"
  control: "#e9ede3"
  canvas-dark: "#11150e"
  text-dark: "#e5e6df"
  muted-dark: "#b9bdb5"
  accent-dark: "#e69d6b"
  border-dark: "#32382d"
  control-dark: "#20261c"
  support: "#b83a06"
typography:
  body: {fontFamily: "Inter", fontSize: "14px", lineHeight: "1.5"}
  prose: {fontFamily: "Inter", fontSize: "16px", lineHeight: "1.6"}
  caption: {fontFamily: "Inter", fontSize: "12px", lineHeight: "1.5"}
  logo: {fontFamily: "Inter", fontSize: "22px", lineHeight: "1"}
rounded:
  control: "6px"
  dialog: "12px"
spacing:
  small: "8px"
  medium: "16px"
  large: "24px"
components:
  logo: {typography: "logo"}
  icon-button: {height: "36px"}
  touch-button: {height: "44px"}
---

## Overview

Thang Luu's homepage is the visual reference for a multilingual Data/AI/FDE portfolio and its application catalog. The interface should feel restrained, readable, and deliberate. The signature is the `t>` mark (favicon and Japan guide header); the content carries the identity. Avoid ornamental gradients, decorative panels, and a competing visual system per route.

Official site design system (ownership model B): **`css/tokens.css` is the canonical runtime source**. This document mirrors accepted values and explains their purpose. `css/site-shell.css` owns reusable logo and control recipes. `css/support-dialog.css` owns the shared support overlay. Route CSS owns composition and responsive placement, and consumes tokens rather than another palette or type scale.

## Colors

The light and dark values above map respectively to `--color-canvas`, `--color-text`, `--color-text-body`, `--color-accent`, `--color-border`, and `--color-surface-subtle`. Light is the homepage default; dark is an explicit action. `--color-support` is a deliberately stable orange action with white text in both themes, distinct from the inline accent. Success, warning, danger, information, and data series retain their established semantic roles in the same file.

No route declares raw palette values. Root token specificity also protects the contract against historical tokens embedded in generated application CSS. Shared hover, active, focus-visible, selected, and disabled states use semantic control tokens.

## Typography

The self-hosted Inter family is declared once as `--font-family-ui`, with legacy font names adapting to it. Japanese and Simplified Chinese use `--font-jp-sans` and `--font-cn-sans` with explicit script-capable system fallbacks.

The complete scale lives under `--text-*`. Main portfolio body is 14px for compact desktop density; mobile prose is 16px. Caption is 12px; small supporting copy is 13px; titles use the registered 16–24px roles; display sizes use registered 26–56px roles. The application catalog uses the tokenized fluid page title.

Family, size, line height, weight, and tracking are independent shared tokens. Use regular body, medium/semibold titles, and bold brand text. Text reflows naturally; do not shrink or clip essential copy just to suppress scrolling at zoom.

## Layout

Portfolio pages (Home, `/apps/`, `/community/`, 404): one centered column (1120px content, 56/32/20px gutters). The `.site-header` and the opening section share one cool paper colour that runs edge to edge; the rest of the page is white. The header is plain text: the name, Apps · Community, a coffee cup for support, one language button with a list, and the theme toggle; it is static at ≤720px. Home puts the headline, biography and contact beside `js/hero-graph.mjs` (an ink-drawn city of five districts, static under `prefers-reduced-motion`), then five district buttons and the panel of the chosen one (`js/home-city.mjs`): the client's problem as the heading, one line per stage the client may be in (starting, building, stuck, handing over), the sectors worked in, one checkable fact, and a text link to an email with the first questions filled in (the Email beside the biography is the only filled button). `/apps/` and `/community/` are an index with a reading pane (`js/reading-pane.mjs`): everything is listed at once, the chosen entry opens beside the list, or under its line below 900px. Section headings are sentence case without eyebrow labels.

The `--space-*` tokens preserve accepted spacing while removing local literals; semantic legacy spacing aliases remain supported. Dimensions that express a layout (column width, breakpoint, or frame maximum) can stay route-specific. Pages with a floating support action must keep the bottom-right safe area clear of essential links. Home (header) places the trigger inline through `#supportSlot` instead, so they have no floating action. There is one trigger: with a `#supportSlot` (Home, product pages, 404 and Japan PR Guide headers) it sits in that slot at full size, and at ≤720px `js/support-dialog.js` turns it into a compact 44px icon button fixed to the bottom-right corner (`.support-compact-trigger`, label kept for assistive tech) with the footer padded clear of it. Pages without a slot keep the legacy floating button. Portfolio subpages, case studies, and product introductions use the opt-in `css/compact-footer.css` layout: a centered signature with the page or app name, the current year, and the English line “thang. crafted with care. stay steadfast, stay free”. Portfolio pages use the same floating support button as Japan PR Guide. Load the shared support stylesheet and script and let the script mount the button directly on the page body.

## Ink theme

Home, `/apps/`, `/community/` and 404 load `css/city.css` after the shared sheets. The look is an architect's drawing: one deep blue ink (`#14243d`) on cool paper (`#eceff2`) and white, hairline rules, 4px corners, medium-weight headings, no gradients, glows or shadows. Dark reverses it: `#eaf0f6` ink on `#18212d` paper over `#111821`. The only strong colour is the inked-in part of a drawing (`--on-top`, `--on-left`, `--on-right`), which marks the selected district or the floors that have been built.

Drawings come from `js/ink-draw.mjs`: isometric boxes and cylinders whose faces carry the classes `top`, `left`, `right`, `pane`, `shade` and `wire`; the stylesheet colours them, so both themes use the same drawing. `assets/city.svg` is a still of the city for visitors without JavaScript. The favicon is `t>` in white and light blue on ink. The Japan guide does not load this theme and keeps the base palette below.

## Base palette (blue)

The Japan PR Guide header uses the `.resume-home` palette in `css/homepage.css`, which the ink theme repaints for the other pages. It overrides the core roles. The look is a blue `#3f57d1` brand on a warm cream canvas, white cards and tabs with large radii, thin warm borders and very light shadows. Pastel green, amber and red stay reserved as signal colors (ready, caution, risk), so the brand blue never reads as a status. Sister apps that adopt this look should copy these values.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#faf8f5` | `#12141c` |
| Card / raised surface | `#ffffff` | `#1a1d28` |
| Segmented track (`--track-bg`) / active tab | `#f4f2ee` / `#ffffff` | `#212536` / `#2d3247` |
| Text / body | `#1d2233` / `#4b5162` | `#e6e8f0` / `#b3b8c8` |
| Border / card border | `#e4e0d8` / `#ebe7e0` | `#2c3142` / `#2a2f40` |
| Accent, primary buttons, logo tile, hero banner | `#3f57d1` (white text 6.0:1) | `#9aa8f2` (text `#10153a`, 7.8:1) |
| Accent hover (`--brand-strong`) | `#3246b2` | `#b6c0f6` |
| Accent soft (hover fills) / chips | `#eef0fc` / `#f0f2fd` on `#3246b2` ink | `#232a4a` / `#222846` on `#c0c8f5` ink |
| Card hover border | `#c4ccf3` | `#4b5694` |

Translucent tiles on the blue banner use white at 12–18% alpha with white text. Signal tones (`--tone-{mint,mustard,rose}-{bg,line,ink,dot}`): ready/green `#f0faf3`/`#cdebd6`/`#2e7d46`/`#5ec269`, caution/amber `#fefaea`/`#f3e5b5`/`#8f6512`/`#e2b53e`, risk/red `#fcf2f2`/`#f4dada`/`#b04a4a`/`#d67272`. Neutral groups also use sky `#f4f9ff`/`#2f6aa3` and cream `#fffdf4`. Each ink meets WCAG AA on its fill; dark variants are in `css/homepage.css`. Cards use `--card-radius` (20px), segmented controls 16px tracks with 12px items, buttons 12–14px.

## Elevation & Depth

Content is mostly flat. Portfolio cards carry a 1px border and a very light shadow (`--card-shadow`), lifting on hover (`--card-lift`); the floating support dialog uses elevation. Reduced motion removes component transitions. Focus remains visible independently of elevation and color.

## Shapes

Controls use `--radius-control`; dialogs use `--radius-dialog`. The logo uses `--logo-radius`, with a 38px desktop mark and 32px mobile mark. Its text stays at 22px, with mark text at 15px/13px. No page invents a new logo size.

## Components

| Contract | Owner | Consumers |
| --- | --- | --- |
| Colors, type, spacing, shape, control/focus values | `css/tokens.css` | All public routes through the shared shell |
| Logo geometry and states | `.site-brand`, `.site-brand-mark` in `css/site-shell.css` | Home, Apps, Community, 404 and Japan PR Guide |
| Site navigation (Apps · Community) | `.site-nav` in `css/site-shell.css`; labels and `aria-current` from `js/site-shell.js` | Apps, Community, product introductions, 404 |
| Standard and icon controls | `.ui-button`, `.ui-icon-button`, shared legacy selectors in `css/site-shell.css` | Theme, locale and catalog filter controls; reusable on subsequent screens |
| Floating support and overlay | `css/support-dialog.css`, `js/support-dialog.js` | Home and existing public route integrations |

The logo never adopts link underline or changes its geometry on hover. Controls have hover, pressed, focus-visible and disabled recipes; keyboard/ARIA semantics remain the responsibility of runtime behavior. Touch controls are at least 44px high. Navigation links retain link semantics. Every theme toggle is `#themeToggle.site-theme-toggle` with a Font Awesome moon/sun icon that `js/site-shell.js` swaps; routes do not render their own glyph.

Across the shared shell, language selectors, theme toggles and lesson pagination use neutral text on a transparent background in both themes. On portfolio pages the language button shows the current code and the selected language is bold in its list. Hover and press add a neutral fill, and keyboard focus shows an outline.


Before release, run `npm test` and check rendered Home, Apps, Community and 404 in both themes and at mobile width by hand.

## Do's and Don'ts

- Use semantic tokens and the existing shared shell. Change the owner once, then verify every consumer.
- Keep layouts appropriate to their content; use the homepage's visual language, not its exact composition everywhere.
- Keep names and domain identifiers intact across localization.
- Do not copy theme palettes, logo rules, or button states into a route stylesheet.
- Do not hand-edit generated bundles (for example `japan-pr-guide/assets/`) or infer application state from a visual token.

## Mandatory inheritance contract

`css/site-shell.css` is the official public stylesheet entry point. It imports `css/tokens.css`, the sole owner of core design values. All public HTML pages load this entry point; route CSS consumes its custom properties and shared component classes through the CSS cascade. Do not copy the homepage stylesheet to create another design system, or import one route's layout into another route.

Authoring order is shared foundations and components, then route composition. A route may set columns, widths, breakpoints and content placement. It must not redefine core `--color-*`, typography, spacing, logo, radius, control-size or focus tokens. A new reusable visual variant must be added to the shared owner first. Legacy aliases may reference canonical tokens, but cannot become an independent source of core values.

Generated application assets keep their source ownership; migrate them in their source repository. Legacy route styles are compatibility debt, not an alternative standard; new or revised screens must use this contract.
