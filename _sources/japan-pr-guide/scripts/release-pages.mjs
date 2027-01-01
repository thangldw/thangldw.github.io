import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createServer } from "vite";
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
let html = readFileSync(index, "utf8");
if (!html.includes("<!-- language links -->")) throw new Error("index.html has lost its language links marker");
if (!html.includes("Content-Security-Policy")) html = html.replace(/(<meta charset="UTF-8" \/>\n)/, `$1    ${csp}\n`);
if (!html.includes("Content-Security-Policy")) throw new Error("Could not insert the Content-Security-Policy meta");

// One page per language, each with its own title, address and readable text, so search engines can list all three.
const SITE = "https://thangldw.github.io";
const vite = await createServer({ root, configFile: path.join(root, "vite.config.mjs"), appType: "custom", logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false } });
try {
  const { addressOf, LANGUAGES, staticPage } = await vite.ssrLoadModule("/src/static-page.jsx");
  const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const alternates = [...LANGUAGES.map(({ code, htmlLang }) => [htmlLang, code]), ["x-default", "en"]]
    .map(([tag, code]) => `<link rel="alternate" hreflang="${tag}" href="${SITE}${addressOf(code)}" />`).join("\n    ");
  for (const { code, copy, htmlLang } of LANGUAGES) {
    const url = SITE + addressOf(code);
    const { title, description } = copy.meta;
    const data = { "@context": "https://schema.org", "@type": "WebApplication", name: "Japan Kodo & PR Guide", url, description, inLanguage: htmlLang, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" }, author: { "@type": "Person", name: "Thang Luu", url: `${SITE}/` } };
    let page = html;
    const swap = (pattern, next) => {
      if (!pattern.test(page)) throw new Error(`index.html: nothing matches ${pattern}`);
      page = page.replace(pattern, () => next);
    };
    swap(/<html lang="[^"]*"/, `<html lang="${htmlLang}"`);
    swap(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
    swap(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(description)}" />`);
    swap(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
    swap(/<!-- language links -->/, `${alternates}\n    <script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`);
    swap(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escape(title)}" />`);
    swap(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escape(description)}" />`);
    swap(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
    swap(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${SITE}/assets/social-guide-${code}.jpg" />`);
    swap(/<main id="root" class="home"><\/main>/, `<main id="root" class="home">${staticPage(code)}</main>`);
    const file = path.join(pages, addressOf(code), "index.html");
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, page);
  }
} finally {
  await vite.close();
}
const keep = new Set([...previous, ...referencedAssets(index)]);
for (const name of readdirSync(assets)) {
  if (keep.has(name)) continue;
  rmSync(path.join(assets, name));
  console.log(`Removed stale asset: ${name}`);
}
console.log(`Generated Pages app: ${target}`);
