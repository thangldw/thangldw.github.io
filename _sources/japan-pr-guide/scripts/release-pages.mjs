import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(root, "../..");
if (!existsSync(path.join(pages, "js/support-dialog.js"))) throw new Error("Expected the portfolio Pages checkout");
const target = path.join(pages, "japan-pr-guide");
const assets = path.join(target, "assets");
const csp = `<meta http-equiv="Content-Security-Policy" content="default-src &#x27;self&#x27;; script-src &#x27;self&#x27; https://cloud.umami.is; style-src &#x27;self&#x27;; img-src &#x27;self&#x27; data:; font-src &#x27;self&#x27;; connect-src &#x27;self&#x27; https://cloud.umami.is https://gateway.umami.is; worker-src &#x27;self&#x27;; manifest-src &#x27;self&#x27;; object-src &#x27;none&#x27;; base-uri &#x27;self&#x27;; form-action &#x27;self&#x27;">`;

// Asset file names an index.html uses, directly or through url() in its CSS.
function referencedAssets(indexFile) {
  if (!existsSync(indexFile)) return new Set();
  const names = new Set();
  const collect = (text) => {
    for (const match of text.matchAll(/\/japan-pr-guide\/assets\/([\w.-]+)/g)) names.add(match[1]);
  };
  collect(readFileSync(indexFile, "utf8"));
  for (const name of [...names]) {
    const file = path.join(assets, name);
    if (name.endsWith(".css") && existsSync(file)) collect(readFileSync(file, "utf8"));
  }
  return names;
}

mkdirSync(target, { recursive: true });
// Keep the previous release's hashed assets so cached HTML stays valid during
// Pages propagation; anything older than that is removed below.
const previous = referencedAssets(path.join(target, "index.html"));
cpSync(path.join(root, "dist"), target, { recursive: true });
// Keep the site font loading policy (swap) when rebuilding the route.
for (const name of readdirSync(path.join(target, "assets"))) {
  if (!name.endsWith(".css")) continue;
  const css = path.join(target, "assets", name);
  writeFileSync(css, readFileSync(css, "utf8").replaceAll("font-display:optional", "font-display:swap"));
}
const index = path.join(target, "index.html");
const shell = `    <link rel="stylesheet" href="/css/icons.css?v=20260714" />\n    <link rel="stylesheet" href="/css/support-dialog.css?v=20261105-qr" />\n    <script defer src="/js/support-dialog.js?v=20261106-i18n"></script>\n`;
let html = readFileSync(index, "utf8").replace("  </head>", `${shell}  </head>`);
if (!html.includes("Content-Security-Policy")) html = html.replace(/(<meta charset="UTF-8" \/>\n)/, `$1    ${csp}\n`);
if (!html.includes("Content-Security-Policy")) throw new Error("Could not insert the Content-Security-Policy meta");
writeFileSync(index, html);
const keep = new Set([...previous, ...referencedAssets(index)]);
for (const name of readdirSync(assets)) {
  if (keep.has(name)) continue;
  rmSync(path.join(assets, name));
  console.log(`Removed stale asset: ${name}`);
}
console.log(`Generated Pages app: ${target}`);
