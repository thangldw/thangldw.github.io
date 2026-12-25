# Font Awesome subset source

| Field | Value |
| --- | --- |
| Product | Font Awesome Free 6.4.2 |
| Files | `../../fa-solid-subset.woff2` |
| Upstream release | <https://github.com/FortAwesome/Font-Awesome/tree/6.4.2> |
| License summary | <https://fontawesome.com/license/free> |
| Fonts | SIL Open Font License 1.1 |
| Icons | Creative Commons Attribution 4.0 International |
| CSS/code | MIT |
| Local use | Self-hosted subset declared by `css/icons.css` |
| Subsetting recipe | Solid: `fontTools.subset` over upstream `fa-solid-900.woff2` (npm `@fortawesome/fontawesome-free@6.4.2`) with the code points the site used at the time (`css/icons.css` now declares only the moon and sun), no layout features, WOFF2 output. |

Local file hash:

| File | SHA-256 |
| --- | --- |
| `fa-solid-subset.woff2` | `a8703019a0619abacd0215b479e7a0625b07da12080e5d4ce746b97d977f43a9` |

`OFL.txt` preserves the font license and reserved font name. `LICENSE.txt`
preserves the upstream component-level license summary, including the CC BY
4.0 terms for icon artwork and the MIT terms for code.
