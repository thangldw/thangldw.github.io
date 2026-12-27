// Single source for the header and footer that Home, Apps, Community and Japan PR Guide share.
// `node scripts/sync-shell.mjs` writes these into the pages; `--check` fails when a page drifts.

const brand = '<a class="site-brand" href="/" aria-label="Thang Luu home"><span class="site-brand-mark" aria-hidden="true">t&gt;</span><span>Thang Luu</span></a>';
const nav = '<nav class="site-nav" aria-label="Site"><a href="/apps/" data-site-nav="apps">Apps</a><a href="/community/" data-site-nav="community">Community</a></nav>';
const languages = [['en', 'English'], ['vi', 'Tiếng Việt'], ['ja', '日本語'], ['zh-CN', '中文']];
const localeSwitch = `<div class="locale-switch" role="group" aria-label="Display language"><button type="button" class="lang-toggle" aria-expanded="false" aria-controls="langList" aria-label="EN, English">EN</button><div class="lang-list" id="langList" hidden>${languages.map(([tag, name]) => `<button type="button" data-lang="${tag.slice(0, 2)}" lang="${tag}" aria-pressed="${tag === 'en'}">${name}</button>`).join('')}</div></div>`;
const themeToggle = '<button type="button" class="site-theme-toggle" id="themeToggle" aria-label="Switch to dark theme"><i class="fa-solid fa-moon" aria-hidden="true"></i></button>';

// `localized` pages carry the language button (js/site-locale.mjs); `guide` leaves a slot that the Japan guide fills with
// the same button for its own three languages.
export function header(variant) {
  const lines = ['<header class="site-header home-header" id="siteHeader"><div class="site-shell-inner">', `  ${brand}${nav}`, '  <div class="header-actions">', `    <span id="supportSlot" data-support="coffee"></span>`];
  if (variant === 'localized') lines.push(`    ${localeSwitch}`);
  else lines.push('    <span id="langSlot"></span>');
  lines.push(`    ${themeToggle}`, '  </div>', '</div></header>');
  return lines.join('\n');
}

// The signature stays in English in every language, on one line.
export function footer() {
  return `<footer class="home-foot"><p class="footer-signature"><span>Crafted with care, stay steadfast, stay free</span> <span>© <a href="https://thangldw.github.io/">Thang Luu</a></span></p></footer>`;
}
