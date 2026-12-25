// Language of the portfolio pages: ?lang= in the address, then the visitor's own choice, then the
// browser's languages, then English. Also runs the single language button in the header.
const preference = 'portfolio.site.locale';
const supported = new Set(['en', 'vi', 'ja', 'zh']);

const labels = { en: ['EN', 'English'], vi: ['VI', 'Tiếng Việt'], ja: ['JA', '日本語'], zh: ['CN', '中文'] };

const store = name => { try { return globalThis[name]; } catch { return null; } };
const readFrom = name => { try { return store(name).getItem(preference); } catch { return null; } };

// The first supported language the browser asks for; zh-TW and zh-CN both count as zh.
export function detectLocale(languages) {
  return languages.map(tag => String(tag).toLowerCase().split('-')[0]).find(tag => supported.has(tag)) || 'en';
}

// The tab's language wins over the stored one, so a ?lang= link lasts for the visit without
// replacing the visitor's own choice.
function savedLocale() {
  return [readFrom('sessionStorage'), readFrom('localStorage')].find(value => supported.has(value)) || null;
}

function rememberLocale(language, chosen = false) {
  for (const name of chosen ? ['sessionStorage', 'localStorage'] : ['sessionStorage']) {
    try { store(name).setItem(preference, language); } catch { /* Keep the selection on this page. */ }
  }
}

function showCurrent(language) {
  document.querySelectorAll('.lang-list [data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
  const toggle = document.querySelector('.lang-toggle');
  if (!toggle) return;
  const [code, name] = labels[language];
  toggle.textContent = code;
  toggle.setAttribute('aria-label', `${code}, ${name}`);
}

let menuBound = false;
function bindMenu() {
  const box = document.querySelector('.locale-switch');
  if (menuBound || !box) return;
  menuBound = true;
  const toggle = box.querySelector('.lang-toggle');
  const list = box.querySelector('.lang-list');
  const options = [...list.querySelectorAll('button')];
  const open = value => { list.hidden = !value; toggle.setAttribute('aria-expanded', String(value)); };
  toggle.addEventListener('click', () => open(list.hidden));
  list.addEventListener('click', event => { if (event.target.closest('button')) { open(false); toggle.focus(); } });
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !list.hidden) { open(false); toggle.focus(); }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open(true);
    const index = options.indexOf(document.activeElement);
    options[index < 0 ? 0 : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length].focus();
  });
  box.addEventListener('focusout', event => { if (event.relatedTarget && !box.contains(event.relatedTarget)) open(false); });
  document.addEventListener('pointerdown', event => { if (!box.contains(event.target)) open(false); });
}

export function bindLocaleSwitch(draw, { updateUrl = false } = {}) {
  bindMenu();
  const render = language => { showCurrent(language); draw(language); };
  const requested = new URLSearchParams(location.search).get('lang');
  const saved = savedLocale();
  const restoringSession = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && supported.has(saved);
  let language = restoringSession ? saved : supported.has(requested) ? requested : saved || detectLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
  if (supported.has(requested) && !restoringSession) rememberLocale(language);

  function syncUrl() {
    const url = new URL(location.href);
    if (updateUrl || url.searchParams.has('lang')) {
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
    }
  }

  document.querySelectorAll('.lang-list button').forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.dataset.lang;
      if (!supported.has(selected)) return;
      language = selected;
      rememberLocale(language, true);
      syncUrl();
      render(language);
    });
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    // A cached page may predate a choice made elsewhere in this tab.
    const saved = savedLocale();
    if (supported.has(saved)) language = saved;
    syncUrl();
    render(language);
  });
  if (restoringSession) syncUrl();
  render(language);
}
