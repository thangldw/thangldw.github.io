// Translations for the PR rows on the Community page.
// Page chrome (document language, title, meta) is owned by homepage.js.
import vi from './community-locales/vi.mjs?v=036ccdcd';
import ja from './community-locales/ja.mjs?v=d5bf0c07';
import zh from './community-locales/zh.mjs?v=af9c726b';
import { bindLocaleSwitch } from './site-locale.mjs?v=f63150a3';
import { readingPane, wide } from './reading-pane.mjs?v=5834de6a';

const messages = { en: {}, vi, ja, zh };
const bindings = [];

// Bind text nodes rather than elements so switching languages keeps links and
// the open state of individual engineering notes intact.
document.querySelectorAll('#community [data-copy]').forEach(el => {
  const node = el.firstChild;
  if (node) bindings.push({ key: el.dataset.copy, node, english: node.nodeValue });
});

bindLocaleSwitch(language => {
  const copy = messages[language];
  for (const { key, node, english } of bindings) node.nodeValue = copy[key] ?? english;
});

// Index + reading pane. Without JavaScript the index links jump to the sections below it.
const lines = [...document.querySelectorAll('#contributions .line')];
const repos = lines.map(line => document.querySelector(line.hash));
const pane = readingPane(document.getElementById('contributions'), lines, document.querySelector('#contributions .pane'), index =>
  repos.forEach((repo, i) => repo.classList.toggle('is-open', i === index)));

lines.forEach((line, index) => line.addEventListener('click', event => {
  event.preventDefault();
  wide.matches ? pane.open(index) : pane.toggle(index);
  history.replaceState(history.state, '', line.hash);
}));

// Links to a repository or to one entry open it.
function openTarget() {
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  const index = target ? repos.findIndex(repo => repo.contains(target)) : -1;
  if (index < 0) return false;
  if (target.matches('details')) target.open = true;
  pane.open(index);
  target.scrollIntoView({ block: 'nearest' });
  return true;
}
const start = () => pane.open(lines.findIndex(line => line.hash === '#repo-rea'));
if (!openTarget()) wide.matches ? start() : pane.close();
window.addEventListener('hashchange', openTarget);
wide.addEventListener('change', () => { if (wide.matches && pane.current < 0) start(); pane.place(); });
