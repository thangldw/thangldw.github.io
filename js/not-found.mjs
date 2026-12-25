// 404 page: an empty building lot. Each press of the button lets the crane add a floor. The page also
// suggests the closest real address. Requested paths only ever reach the page through textContent.
import { el, pen, stillMotion, wallMatrix } from './ink-draw.mjs?v=28fc52d9';
import { bindLocaleSwitch } from './site-locale.mjs?v=f63150a3';

export const routes = [
  ['/', 'Home'],
  ['/apps/', 'Apps'],
  ['/community/', 'Open-source contributions'],
  ['/japan-pr-guide/', 'Japan Kodo & PR Guide'],
  ['/igo/', 'Igo'],
  ['/bizroll/', 'Bizroll'],
  ['/jetrise/', 'JetRise'],
  ['/bluestrait/', 'Blue Strait'],
  ['/stormfinal/', 'Stormfinal'],
  ['/hinata/', 'Hinata'],
];

const slug = path => path.toLowerCase().replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

// The nearest route to a mistyped path, or null when nothing is close enough to suggest.
export function closest(path) {
  const wanted = slug(path).split('/')[0];
  if (!wanted) return null;
  let best = null;
  for (const [route] of routes.slice(1)) {
    const name = slug(route);
    const score = name.startsWith(wanted) || wanted.startsWith(name) ? 0 : distance(wanted, name);
    if (score <= Math.max(2, Math.floor(name.length / 4)) && (!best || score < best.score)) best = { route, score };
  }
  return best?.route ?? null;
}

const copy = {
  en: { title: 'Nothing is built here yet.', lead: 'This address is an empty lot. These ones are open:', add: 'Add a floor', clear: 'Clear the lot', near: 'Did you mean', links: ['Home', 'Apps', 'Community'], alt: 'An ink drawing of a crane on a building lot with a 404 sign', skip: 'Skip to content', page: 'Page not found' },
  vi: { title: 'Chỗ này chưa xây gì cả.', lead: 'Địa chỉ này còn là lô đất trống. Mấy chỗ sau đã mở cửa:', add: 'Xây thêm một tầng', clear: 'Dỡ ra xây lại', near: 'Có phải bạn tìm', links: ['Trang chủ', 'Ứng dụng', 'Cộng đồng'], alt: 'Bản vẽ nét mực một cần cẩu trên lô đất trống có biển 404', skip: 'Đến nội dung chính', page: 'Không tìm thấy trang' },
  ja: { title: 'ここにはまだ何も建っていません。', lead: 'この番地は空き地です。こちらは営業中です。', add: 'もう1階建てる', clear: '更地に戻す', near: 'お探しは', links: ['ホーム', 'アプリ', 'コミュニティ'], alt: '404の看板が立つ空き地とクレーンの線画', skip: '本文へスキップ', page: 'ページが見つかりません' },
  zh: { title: '这里还什么都没盖。', lead: '这个地址是一块空地。这几处已经开放：', add: '再盖一层', clear: '拆掉重来', near: '你要找的是', links: ['首页', '应用', '社区'], alt: '空地上的吊车和 404 告示牌的线描画', skip: '跳到正文', page: '找不到页面' }
};

const FLOORS = 5;

function buildLot(path) {
  const S = 34, { P, at } = pen(S, 300, 226), G = at();
  const svg = el('svg', { viewBox: '64 0 440 440', role: 'img', class: 'ink live' });
  const post = (x, y, h) => G.box(svg, x - .05, y - .05, 0, .1, .1, h);
  G.box(svg, 0, 0, -.4, 6, 6, .4);
  for (const [x, y] of [[.25, .25], [3, .25], [5.75, .25], [.25, 3], [.25, 5.75]]) post(x, y, .7);
  for (const z of [.35, .6]) G.line(svg, [[.25, 5.75, z], [.25, .25, z], [5.75, .25, z]]);
  // Tower crane: the mast stands behind the building, the jib reaches over it.
  const TOP = 6.1, y = 3;
  for (let i = 0; i < 8; i++) { const h = TOP / 8, z = i * h; G.box(svg, .55, y - .2, z, .4, .4, h); G.line(svg, [[.55, y + .2, z], [.95, y + .2, z + h]]); G.line(svg, [[.95, y + .2, z], [.95, y - .2, z + h]]); }
  G.box(svg, 1.4, 1.6, 0, 3, 3, .14);
  const floors = Array.from({ length: FLOORS }, (_, i) => {
    const z = .14 + i * .74, g = el('g', { class: 'is-selected' }, svg);
    G.box(g, 1.6, 1.8, z, 2.6, 2.6, .7); G.windows(g, 1.6, 1.8, z - .06, 2.6, 2.6, 1, 5);
    return g;
  });
  const [hx, base] = P(2.9, 3.1, 0), height = z => P(2.9, 3.1, z)[1];
  const cable = el('line', { x1: hx, x2: hx, y1: height(TOP), y2: height(TOP - .5), class: 'wire' }, svg), hook = G.box(svg, 2.8, 3, 0, .2, .2, .18);
  G.box(svg, -.9, y - .3, TOP - .35, .8, .6, .6); G.box(svg, -1, y - .12, TOP, 6, .24, .26);
  for (let i = 0; i < 12; i++) G.line(svg, [[-1 + i * .5, y + .12, TOP + (i % 2 ? .26 : 0)], [-.5 + i * .5, y + .12, TOP + (i % 2 ? 0 : .26)]]);
  G.box(svg, .5, y - .25, TOP + .26, .5, .5, .55); G.line(svg, [[4.6, y, TOP + .26], [.75, y, TOP + .8], [-.9, y, TOP + .26]]);
  // Sign with the address that was asked for.
  post(.8, 5.3, 1); post(2.6, 5.3, 1); G.box(svg, .55, 5.35, .55, 2.35, .08, 1.2);
  const sign = el('g', { transform: wallMatrix(P(.55, 5.43, 1.75)) }, svg);
  el('text', { x: 7, y: 25, class: 'sign-code' }, sign).textContent = '404';
  el('text', { x: 7, y: 36, class: 'sign-path' }, sign).textContent = path.length > 16 ? `${path.slice(0, 15)}…` : path;

  const still = stillMotion(), hang = offset => { cable.setAttribute('y2', base + offset); hook.setAttribute('transform', `translate(0 ${offset.toFixed(1)})`); };
  const up = height(TOP - .5) - base;
  let frame = 0;
  hang(up);
  return {
    svg,
    show(count, animate) {
      floors.forEach((floor, i) => floor.classList.toggle('is-out', i >= count));
      cancelAnimationFrame(frame);
      hang(up);
      if (!animate || still || !count) return;
      // Lower the new floor for a second, let go, and pull the hook back up.
      const down = height(.14 + count * .74) - base, floor = floors[count - 1], start = performance.now(), ease = t => t * t * (3 - 2 * t);
      const tick = now => {
        const t = Math.min(1, (now - start) / 1000), back = Math.min(1, Math.max(0, (now - start - 1100) / 550));
        hang(down + (up - down) * (t < 1 ? 1 - ease(t) : ease(back)));
        floor.setAttribute('transform', `translate(0 ${((up - down) * (1 - ease(t))).toFixed(1)})`);
        if (back < 1) frame = requestAnimationFrame(tick);
      };
      floors.forEach(node => node.removeAttribute('transform'));
      tick(start);
    }
  };
}

function start(root) {
  let path = location.pathname;
  try { path = decodeURIComponent(path); } catch { /* Show the address as it was typed. */ }
  const lot = buildLot(path), button = root.querySelector('.lot-button'), near = closest(path), hint = root.querySelector('.not-found-near');
  let count = 1, t = copy.en;
  root.querySelector('.not-found-scene').prepend(lot.svg);
  const label = () => { button.textContent = count === FLOORS ? t.clear : t.add; };
  const next = () => { count = count === FLOORS ? 0 : count + 1; lot.show(count, true); label(); };
  button.hidden = false;
  button.addEventListener('click', next);
  lot.svg.addEventListener('click', next);
  lot.show(count, true);
  bindLocaleSwitch(language => {
    t = copy[language];
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
    document.title = `404 — ${t.page}`;
    document.querySelector('.skip-link').textContent = t.skip;
    root.querySelector('h1').textContent = t.title;
    root.querySelector('.page-lead').textContent = t.lead;
    root.querySelectorAll('[data-link]').forEach((link, i) => { link.textContent = t.links[i]; });
    lot.svg.setAttribute('aria-label', t.alt);
    if (near) { hint.hidden = false; hint.replaceChildren(`${t.near} `, Object.assign(document.createElement('a'), { href: near, textContent: near }), '?'); }
    label();
  });
}

const root = globalThis.document?.querySelector('[data-not-found]');
if (root) start(root);
