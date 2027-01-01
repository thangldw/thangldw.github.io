// Apps page: all projects listed by group, with a screenshot and description of the chosen one beside them.
// Page chrome (document language, title, theme label, skip link) is owned by homepage.js.
import { locales } from './home-locales.mjs?v=2a351d53';
import { projectTranslations } from './project-translations.mjs?v=922bbe17';
import { readingPane, wide } from './reading-pane.mjs?v=5834de6a';
import { bindLocaleSwitch } from './site-locale.mjs?v=f63150a3';

const copy = {
 en: {"intro":"Tools, utilities, study apps and games I built. The engineering tools link to their source and README on GitHub or Hugging Face.","loading":"Loading projects…","failed":"Projects could not be loaded.","retry":"Try again","source":"View source","model":"View on Hugging Face","open":"Open app","names":["Engineering","Utilities","Learning","Games and experiments"]},
 vi: {"intro":"Công cụ, tiện ích, ứng dụng học tập và trò chơi do tôi xây dựng. Các công cụ kỹ thuật liên kết thẳng tới mã nguồn và README trên GitHub hoặc Hugging Face.","loading":"Đang tải dự án…","failed":"Không tải được danh sách dự án.","retry":"Thử lại","source":"Xem mã nguồn","model":"Xem trên Hugging Face","open":"Mở ứng dụng","names":["Kỹ thuật","Tiện ích","Học tập","Trò chơi và thử nghiệm"]},
 ja: {"intro":"自作のツール、ユーティリティ、学習アプリ、ゲーム。エンジニアリング系ツールはGitHubまたはHugging FaceのソースとREADMEに直接リンクしています。","loading":"読み込み中…","failed":"プロジェクトを読み込めませんでした。","retry":"再試行","source":"ソースを見る","model":"Hugging Faceで見る","open":"アプリを開く","names":["エンジニアリング","ユーティリティ","学習","ゲームと実験"]},
 zh: {"intro":"我构建的工具、实用程序、学习应用和游戏。工程类工具直接链接到 GitHub 或 Hugging Face 上的源码和 README。","loading":"正在加载项目…","failed":"无法加载项目列表。","retry":"重试","source":"查看源码","model":"在 Hugging Face 查看","open":"打开应用","names":["工程","实用工具","学习","游戏与实验"]}
};
const groups = ['engineering', 'utilities', 'learning', 'experiments'];
// Projects with a screenshot in assets/shots/; the others show their name.
const shots = new Set(['ragops', 'mandarin-tone-model', 'maintainer-desk', 'proofline', 'fumint', 'kakeflow', 'japan-pr-guide', 'macinity', 'thrum', 'kowairo', 'bjt', 'igo', 'claude-cert', 'it-cert', 'pmp', 'biz-cert', 'jetrise', 'bizroll', 'bluestrait', 'stormfinal', 'hinata']);
const mouse = matchMedia('(hover: hover)');
const section = document.getElementById('apps');
const library = document.getElementById('catalog');
const status = document.getElementById('projectCount');
const requested = new URLSearchParams(location.search).get('group');
let lang = 'en', state = 'loading', projects = [], chosen = 'ragops', pane = null, resting = 0;

const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const description = p => projectTranslations[lang]?.[p.id] || p.description;

// One line of the index: a project, or a family of projects that share it (`catalogFamily`).
function entriesOf(group) {
 const entries = new Map();
 for (const project of projects.filter(p => p.catalogGroup === group)) {
  const title = project.catalogFamily || project.title;
  if (!entries.has(title)) entries.set(title, { title, members: [] });
  entries.get(title).members.push(project);
 }
 const lead = entry => entry.members.some(p => p.catalogLead) ? 0 : 1;
 return [...entries.values()].sort((a, b) => lead(a) - lead(b) || a.title.localeCompare(b.title, 'en', { numeric: true, sensitivity: 'base' }));
}

function preview(view, entry) {
 const project = entry.members.find(p => p.id === chosen) || entry.members[0];
 chosen = project.id;
 const c = copy[lang], host = new URL(project.href, location.href).hostname;
 const action = make('a', { className: 'pane-link', href: project.href, textContent: host === 'github.com' ? c.source : host === 'huggingface.co' ? c.model : c.open });
 action.setAttribute('aria-label', `${action.textContent}: ${project.title}`);
 view.replaceChildren(
  shots.has(project.id) ? make('img', { src: `/assets/shots/${project.id}.webp`, width: 1200, height: 750, alt: '' }) : make('div', { className: 'no-shot', textContent: project.title }),
  make('h3', { textContent: project.title }), make('p', { textContent: description(project) }), action);
 view.firstChild.setAttribute('aria-hidden', 'true');
 if (entry.members.length < 2) return;
 const picker = make('div', { className: 'family' }, ...entry.members.map(member => {
  const button = make('button', { type: 'button', textContent: member.title.replace(entry.title, '').trim() });
  button.setAttribute('aria-pressed', member === project);
  button.addEventListener('click', () => { chosen = member.id; preview(view, entry); view.querySelector('.family [aria-pressed=true]').focus(); });
  return button;
 }));
 picker.setAttribute('role', 'group');
 picker.setAttribute('aria-label', entry.title);
 view.firstChild.after(picker);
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
  for (const entry of entriesOf(id)) {
   const family = entry.members.length > 1;
   const link = family ? make('button', { type: 'button', className: 'line' }, entry.title, make('span', { textContent: entry.members.length }))
    : make('a', { className: 'line', href: entry.members[0].href, textContent: entry.title });
   const at = order.push(entry) - 1;
   lines.push(link);
   list.append(make('li', {}, link));
   // Open once the pointer rests on a line, so crossing other lines on the way to the pane keeps it.
   link.addEventListener('mousemove', () => { clearTimeout(resting); if (wide.matches && mouse.matches) resting = setTimeout(() => pane.open(at), 70); });
   link.addEventListener('mouseleave', () => clearTimeout(resting));
   link.addEventListener('focus', () => { if (wide.matches) pane.open(at); });
   // Without a mouse the first tap shows the description; the link inside it opens the app.
   link.addEventListener('click', event => {
    if (wide.matches && mouse.matches && !family) return;
    event.preventDefault();
    clearTimeout(resting);
    if (!wide.matches) return pane.toggle(at);
    pane.open(at);
    if (family) view.querySelector('.family [aria-pressed=true]').focus();
   });
  }
  index.append(make('section', {}, make('h2', { textContent: c.names[i] }), list));
 });
 library.replaceChildren(split);
 const first = !pane;
 pane = readingPane(split, lines, view, i => preview(view, order[i]));
 if (first && groups.includes(requested)) chosen = entriesOf(requested)[0].members[0].id;
 if (wide.matches || (!first && reopen)) pane.open(order.findIndex(entry => entry.members.some(p => p.id === chosen)));
}

wide.addEventListener('change', () => { if (!pane) return; if (wide.matches && pane.current < 0) pane.open(0); pane.place(); });
bindLocaleSwitch(language => { lang = language; render(); });
try {
 await window.portfolioProjectsReady;
 projects = [...window.portfolioProjects].sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true, sensitivity: 'base' }));
 state = 'ready';
} catch { state = 'error'; }
render();
