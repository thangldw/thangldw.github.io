// Apps page: all projects listed by group, with a screenshot and description of the chosen one beside them.
// Page chrome (document language, title, theme label, skip link) is owned by homepage.js.
import { locales } from './home-locales.mjs?v=42928ed7';
import { projectTranslations } from './project-translations.mjs?v=ace63592';
import { readingPane, wide } from './reading-pane.mjs?v=5834de6a';
import { bindLocaleSwitch } from './site-locale.mjs?v=f63150a3';

const copy = {
 en: {"intro":"Tools, utilities, study apps and games I built. The engineering tools link to their source and README on GitHub.","loading":"Loading projects…","failed":"Projects could not be loaded.","retry":"Try again","source":"View source","open":"Open app","names":["Engineering","Utilities","Learning","Games and experiments"]},
 vi: {"intro":"Công cụ, tiện ích, ứng dụng học tập và trò chơi do tôi xây dựng. Các công cụ kỹ thuật liên kết thẳng tới mã nguồn và README trên GitHub.","loading":"Đang tải dự án…","failed":"Không tải được danh sách dự án.","retry":"Thử lại","source":"Xem mã nguồn","open":"Mở ứng dụng","names":["Kỹ thuật","Tiện ích","Học tập","Trò chơi và thử nghiệm"]},
 ja: {"intro":"自作のツール、ユーティリティ、学習アプリ、ゲーム。エンジニアリング系ツールはGitHubのソースとREADMEに直接リンクしています。","loading":"読み込み中…","failed":"プロジェクトを読み込めませんでした。","retry":"再試行","source":"ソースを見る","open":"アプリを開く","names":["エンジニアリング","ユーティリティ","学習","ゲームと実験"]},
 zh: {"intro":"我构建的工具、实用程序、学习应用和游戏。工程类工具直接链接到 GitHub 上的源码和 README。","loading":"正在加载项目…","failed":"无法加载项目列表。","retry":"重试","source":"查看源码","open":"打开应用","names":["工程","实用工具","学习","游戏与实验"]}
};
const groups = ['engineering', 'utilities', 'learning', 'experiments'];
// Projects with a screenshot in assets/shots/; the others show their name.
const shots = new Set(['ragops', 'fumint', 'kakeflow', 'japan-pr-guide', 'macinity', 'thrum', 'bjt', 'igo', 'claude-cert', 'it-cert', 'pmp', 'biz-cert', 'jetrise', 'bizroll', 'bluestrait', 'stormfinal', 'hinata']);
const mouse = matchMedia('(hover: hover)');
const section = document.getElementById('apps');
const library = document.getElementById('catalog');
const status = document.getElementById('projectCount');
const requested = new URLSearchParams(location.search).get('group');
let lang = 'en', state = 'loading', projects = [], chosen = 'ragops', pane = null;

const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const description = p => p.localizedDescriptions?.[lang] || projectTranslations[lang]?.[p.id] || p.catalogDescription || p.description;

function preview(view, project) {
 const c = copy[lang], source = /^https:\/\/github\.com\//.test(project.href);
 const action = make('a', { className: 'pane-link', href: project.href, textContent: source ? c.source : c.open });
 action.setAttribute('aria-label', `${action.textContent}: ${project.title}`);
 view.replaceChildren(
  shots.has(project.id) ? make('img', { src: `/assets/shots/${project.id}.webp`, width: 1200, height: 750, alt: '' }) : make('div', { className: 'no-shot', textContent: project.title }),
  make('h3', { textContent: project.title }), make('p', { textContent: description(project) }), action);
 view.firstChild.setAttribute('aria-hidden', 'true');
}

function render() {
 const c = copy[lang];
 section.querySelector('[data-copy="intro"]').textContent = c.intro;
 library.setAttribute('aria-label', locales[lang].projects);
 status.textContent = state === 'ready' ? '' : state === 'error' ? c.failed : c.loading;
 if (state !== 'ready') {
  const box = make('div', { className: 'catalog-state' }, state === 'error' ? make('h2', { textContent: c.failed }) : c.loading);
  if (state === 'error') box.append(make('button', { type: 'button', className: 'ui-button', textContent: c.retry, onclick: () => location.reload() }));
  library.replaceChildren(box);
  return;
 }
 const reopen = !pane || pane.current >= 0;
 const index = make('div', { className: 'index' }), view = make('div', { className: 'pane', hidden: true }), split = make('div', { className: 'split' }, index, view), lines = [], order = [];
 groups.forEach((id, i) => {
  const list = make('ul');
  for (const project of projects.filter(p => p.catalogGroup === id)) {
   const link = make('a', { className: 'line', href: project.href, textContent: project.title });
   const at = order.push(project) - 1;
   lines.push(link);
   list.append(make('li', {}, link));
   link.addEventListener('mouseenter', () => { if (wide.matches && mouse.matches) pane.open(at); });
   link.addEventListener('focus', () => { if (wide.matches) pane.open(at); });
   // Without a mouse the first tap shows the description; the link inside it opens the app.
   link.addEventListener('click', event => {
    if (wide.matches && mouse.matches) return;
    event.preventDefault();
    wide.matches ? pane.open(at) : pane.toggle(at);
   });
  }
  index.append(make('section', {}, make('h2', { textContent: c.names[i] }), list));
 });
 library.replaceChildren(split);
 const first = !pane;
 pane = readingPane(split, lines, view, i => { chosen = order[i].id; preview(view, order[i]); });
 if (first && groups.includes(requested)) chosen = order.find(p => p.catalogGroup === requested).id;
 if (wide.matches || (!first && reopen)) pane.open(order.findIndex(p => p.id === chosen));
}

wide.addEventListener('change', () => { if (!pane) return; if (wide.matches && pane.current < 0) pane.open(0); pane.place(); });
bindLocaleSwitch(language => { lang = language; render(); });
try {
 await window.portfolioProjectsReady;
 projects = [...window.portfolioProjects, ...window.portfolioLearningCollections].sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true, sensitivity: 'base' }));
 state = 'ready';
} catch { state = 'error'; }
render();
