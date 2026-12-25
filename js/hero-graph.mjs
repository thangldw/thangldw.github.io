// The home page city: five districts on one island, joined by data roads, drawn as an architect's ink
// drawing. Only the selected district is inked in. It draws itself once on load; then cars and one data
// route move, and the Physical AI & Security district has a scanning perimeter. Nothing moves under
// prefers-reduced-motion. Buttons and the detail panel live in js/home-city.mjs.
import { el, pen, stillMotion } from './ink-draw.mjs?v=28fc52d9';
import { locales } from './home-locales.mjs?v=42928ed7';

const S = 28;
const { P, at } = pen(S, 616, 250);
const DISTRICTS = [[-4, -4], [-4, 4], [0, 0], [4, -4], [4, 4]];
const ROADS = [
 [[-4, -2], [-4, 2]], [[-2, -4], [2, -4]], [[-2, 4], [2, 4]], [[4, -2], [4, 2]],
 [[-4, 0], [-2, 0]], [[0, -4], [0, -2]], [[2, 0], [4, 0]], [[0, 2], [0, 4]]
];
// The way data travels to each district; the data platforms themselves are fed from the customer's site.
const ROUTES = [
 [[4, -4], [-4, -4]], [[-4, -4], [-4, 4]], [[-4, -4], [-4, 0], [0, 0]], [[-4, -4], [4, -4]], [[-4, -4], [-4, 0], [4, 0], [4, 4]]
];

const DRAW = [
 // Data platforms: a lake, an ETL plant, three warehouses, pipes and a dashboard.
 ({ L, box, cylinder, windows, shadow, line, poly }, g) => {
  box(g, -1.75, .05, .2, 1.95, 1.7, .06);
  for (const r of [.55, .3]) { const [x, y] = L(-.78, .9, .27); el('ellipse', { cx: x.toFixed(1), cy: y.toFixed(1), rx: (r * 34.3).toFixed(1), ry: (r * 19.8).toFixed(1), class: 'wire' }, g); }
  shadow(g, -1.7, -1.7, 1.25, 1.25, .75);
  box(g, -1.7, -1.7, .2, 1.25, 1.25, .75); windows(g, -1.7, -1.7, .2, 1.25, 1.25, 1, 3);
  box(g, -1.5, -1.5, .95, .3, .3, .22); box(g, -1, -1.45, .95, .25, .25, .32);
  for (const [x, y, h] of [[.35, -1.35, 1.5], [1.3, -1.35, 1.15], [1.3, -.35, .85]]) { shadow(g, x - .45, y - .45, .9, .9, h); cylinder(g, x, y, .2, .45, h, 2); }
  line(g, [[-.6, .4, .38], [-.6, -.35, .38], [.35, -.35, .38], [.35, -.9, .38]], 'thick');
  const Y = -1.85; poly(g, [[-1.45, Y, 2.05], [.25, Y, 2.05], [.25, Y, 1.3], [-1.45, Y, 1.3]], 'wire');
  [.3, .55, .4, .75, .6].forEach((h, i) => { const x = -1.2 + i * .3, z = 1.4 + h * .7; poly(g, [[x, Y, z], [x + .18, Y, z], [x + .18, Y, 1.4], [x, Y, 1.4]], 'pane'); });
 },
 // Software engineering: a studio, an editor wall, shipped containers and a row of checks.
 ({ box, windows, shadow, line }, g) => {
  shadow(g, -1.75, -1.75, 1.5, 1.3, 1.4);
  box(g, -1.75, -1.75, .2, 1.5, 1.3, 1.4); windows(g, -1.75, -1.75, .2, 1.5, 1.3, 2, 3); box(g, -1.55, -1.55, 1.6, .5, .4, .25);
  shadow(g, .05, -1.65, 1.7, .14, 1.5); box(g, .05, -1.65, .2, 1.7, .14, 1.5);
  [[.35, .9], [.55, 1.3], [.75, .7], [.95, 1.45], [1.15, 1], [1.35, .55]].forEach(([z, len], i) => { const x = .18 + (i % 3 === 1 ? .2 : 0); line(g, [[x, -1.498, z + .2], [x + len * .9, -1.498, z + .2]]); });
  for (const [x, y, z] of [[.25, .3, 0], [.25, .3, .42], [.25, 1.05, 0]]) {
   if (!z) shadow(g, x, y, 1.3, .6, .42);
   box(g, x, y, .2 + z, 1.3, .6, .4);
   for (let r = 1; r < 6; r++) line(g, [[x + r * .22, y + .61, .24 + z], [x + r * .22, y + .61, .56 + z]]);
  }
  [.45, .95, 1.45].forEach((y, i) => box(g, -1.55, y, .2, .32, .32, .35 + i * .12));
 },
 // Generative AI and RAG: the core tower with document stacks and a vector store.
 ({ L, box, cylinder, shadow }, g) => {
  cylinder(g, 0, 0, .2, 1.55, .12); shadow(g, -.7, -.7, 1.4, 1.4, 2.2, .32);
  for (let i = 0; i < 4; i++) box(g, -.7 + i * .04, -.7 + i * .04, .32 + i * .52, 1.4 - i * .08, 1.4 - i * .08, .44);
  for (const [x, y] of [[-1.75, .55], [-1.15, 1.25]]) { shadow(g, x, y, .65, .5, .45); for (let i = 0; i < 4; i++) box(g, x, y, .2 + i * .11, .65, .5, .08); }
  shadow(g, .9, .9, .7, .7, .7); cylinder(g, 1.25, 1.25, .2, .38, .7, 2);
  for (const [x, y] of [[1.2, -.25], [1.55, .2], [.75, .95]]) box(g, x, y, .2, .28, .28, .28);
 },
 // Forward deployed: the customer's head office, an annex, a plaza and the pod working beside them.
 ({ L, box, windows, shadow, line }, g) => {
  shadow(g, -1.75, -1.75, 1.45, 1.45, 2.8);
  box(g, -1.75, -1.75, .2, 1.45, 1.45, 2.8); windows(g, -1.75, -1.75, .2, 1.45, 1.45, 5, 3); box(g, -1.45, -1.45, 3, .85, .85, .14); line(g, [[-1.05, -1.05, 3.14], [-1.05, -1.05, 3.6]]);
  shadow(g, .05, -1.75, 1.6, 1.05, 1.1); box(g, .05, -1.75, .2, 1.6, 1.05, 1.1); windows(g, .05, -1.75, .2, 1.6, 1.05, 2, 4);
  shadow(g, .35, .35, 1.25, 1.25, .85); box(g, .35, .35, .2, 1.25, 1.25, .85);
  for (let i = 1; i < 4; i++) { line(g, [[.35, 1.61, .2 + i * .2], [1.6, 1.61, .2 + i * .2]]); line(g, [[1.61, .35 + i * .3, .25], [1.61, .35 + i * .3, 1]]); }
  box(g, -1.7, .45, .2, 1.4, 1.2, .04); box(g, -1.45, .7, .24, .7, .18, .14); tree(g, L(-.7, 1.3, .7), 1);
 },
 // Physical AI & Security: a sawtooth hall, silos, a checked line with two robot arms, and the perimeter.
 ({ L, d, poly, box, cylinder, shadow, line }, g, still) => {
  shadow(g, -1.8, -1.8, 2.4, 1.4, 1.4); box(g, -1.8, -1.8, .2, 2.4, 1.4, .9);
  for (let i = 0; i < 3; i++) { const a = -1.8 + i * .8, b = a + .8; poly(g, [[a, -.4, 1.1], [b, -.4, 1.1], [b, -.4, 1.55]], 'left'); poly(g, [[a, -1.8, 1.1], [a, -.4, 1.1], [b, -.4, 1.55], [b, -1.8, 1.55]], 'top'); poly(g, [[b, -1.8, 1.1], [b, -.4, 1.1], [b, -.4, 1.55], [b, -1.8, 1.55]], 'right'); }
  for (let i = 0; i < 4; i++) { const x = -1.65 + i * .55; poly(g, [[x, -.39, .4], [x + .35, -.39, .4], [x + .35, -.39, .85], [x, -.39, .85]], 'pane'); }
  box(g, -1.6, -1.65, 1.1, .28, .28, 1.05);
  for (const [x, y, h] of [[1, -1.35, 1.2], [1.55, -.8, .95]]) { shadow(g, x - .32, y - .32, .64, .64, h); cylinder(g, x, y, .2, .32, h, 1); }
  box(g, -1.8, .35, .2, 3.6, .7, .22); for (let i = 0; i < 12; i++) line(g, [[-1.75 + i * .3, .36, .43], [-1.75 + i * .3, 1.04, .43]]);
  for (let i = 0; i < 3; i++) box(g, -1.65 + i * 1.15, .5, .43, .38, .38, .3);
  line(g, [[.2, .35, .43], [.2, .35, 1.55]]); box(g, .05, .55, 1.45, .3, .3, .18);
  for (const [x, y, r] of [[1.35, -.05, .5], [-1, 1.6, -.45]]) {
   cylinder(g, x, y, .2, .28, .25); const joints = [[x, y, .45], [x, y, 1.25], [x + .05, y + r, 1.5], [x + .065, y + r * 1.3, 1]];
   line(g, joints, 'thick'); for (const j of joints) { const [cx, cy] = L(...j); el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 3.6, class: 'top' }, g); }
  }
  box(g, -1.6, 1.25, .2, .45, .35, .16); box(g, -1.5, 1.32, .36, .25, .2, .14);
  const guard = el('g', { class: 'guard' }, g), e = 2.05, ring = [[-e, -e], [e, -e], [e, e], [-e, e]];
  for (const [x, y] of ring) line(guard, [[x, y, .2], [x, y, 2.2]], 'fence');
  poly(guard, ring.map(p => [...p, .2]), 'fence'); const scan = poly(guard, ring.map(p => [...p, .2]), 'fence scan');
  if (!still) scan.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-2 * S}px)` }, { transform: 'translateY(0)' }], { duration: 4200, iterations: Infinity, easing: 'ease-in-out' });
 }
];

function tree(g, [x, y], size) { el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (10.2 * size).toFixed(1), class: 'top' }, g); }

function decorate(svg, cx, cy) {
 const { L, box, line, shadow } = at(cx, cy), g = el('g', {}, svg);
 const lamp = (x, y) => line(g, [[x, y, 0], [x, y, .8]]);
 const plant = (x, y, s = 1) => { shadow(g, x - .2, y - .2, .4, .4, .6 * s, 0); line(g, [[x, y, 0], [x, y, .35 * s]]); tree(g, L(x, y, .55 * s), s); };
 if (cx === -4) {
  for (const [x, y] of [[-1.65, -1.65], [.95, 1]]) { shadow(g, x, y, .7, .55, .95, 0); box(g, x, y, 0, .7, .55, .95); for (let r = 0; r < 4; r++) line(g, [[x + .1, y + .56, .18 + r * .2], [x + .6, y + .56, .18 + r * .2]]); }
  plant(1.3, -1.3); plant(-1.3, 1.35, .85); lamp(.65, -.65); lamp(-.65, .65);
 } else if (cy === -4) {
  plant(-1.35, 1.3, .9); plant(1.3, 1.3); lamp(-.65, -.65); lamp(.65, .65); shadow(g, -1.7, -1.7, .7, .7, .5, 0); box(g, -1.7, -1.7, 0, .7, .7, .5);
 } else {
  [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]].forEach(([x, y], i) => plant(x, y, i % 2 ? .85 : 1)); lamp(.65, -.65); lamp(-.65, .65);
 }
}

function build(label, still) {
 const svg = el('svg', { viewBox: '326 30 580 430', role: 'img', 'aria-label': label, class: 'ink' }), G = at();
 G.box(svg, -5.5, -5.5, -1.25, 11, 11, .8); G.box(svg, -6, -6, -.45, 12, 12, .45);
 const grid = el('g', { class: 'grid' }, svg);
 for (let i = -5; i <= 5; i++) { G.line(grid, [[i, -6], [i, 6]]); G.line(grid, [[-6, i], [6, i]]); }
 const roads = el('g', {}, svg);
 ROADS.forEach(([a, b], i) => {
  const w = .42, e = i < 4 ? w : 0;
  G.poly(roads, a[0] === b[0] ? [[a[0] - w, a[1] - e], [a[0] + w, a[1] - e], [b[0] + w, b[1] + e], [b[0] - w, b[1] + e]] : [[a[0] - e, a[1] - w], [b[0] + e, b[1] - w], [b[0] + e, b[1] + w], [a[0] - e, a[1] + w]], 'road');
 });
 const route = el('path', { class: 'route', pathLength: 1 }, roads), pulse = el('circle', { class: 'pulse', r: S / 6 }, roads);
 const cars = ROADS.map(([a, b], i) => {
  const down = a[0] === b[0], off = .17 * (i % 2 ? 1 : -1), [w, d] = down ? [.28, .5] : [.5, .28], [u, v] = [P(...a), P(...b)];
  return { node: G.box(roads, a[0] + (down ? off : 0) - w / 2, a[1] + (down ? 0 : off) - d / 2, .02, w, d, .2), dx: v[0] - u[0], dy: v[1] - u[1] };
 });
 const district = i => { const [x, y] = DISTRICTS[i], g = el('g', { 'data-district': i }, svg), tools = at(x, y); tools.box(g, -1.9, -1.9, 0, 3.8, 3.8, .2); DRAW[i](tools, g, still); };
 // Back to front.
 district(0); decorate(svg, -4, 0); decorate(svg, 0, -4); district(1); district(2); district(3); decorate(svg, 0, 4); decorate(svg, 4, 0); district(4);

 const follow = i => {
  const d = G.d(ROUTES[i]); route.setAttribute('d', d);
  if (still) return void pulse.remove();
  pulse.style.offsetPath = `path("${d}")`;
  for (const node of [route, pulse]) node.getAnimations().forEach(a => a.cancel());
  route.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], { duration: 900, easing: 'ease-in-out' });
  pulse.animate([{ offsetDistance: '0%', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .88 }, { offsetDistance: '100%', opacity: 0 }], { duration: 2600, delay: 700, fill: 'backwards', iterations: Infinity, easing: 'ease-in-out' });
 };
 return { svg, cars, follow };
}

// Every line is drawn from the back of the island to the front, then the faces fill in.
function drawIn(svg) {
 const nodes = [...svg.querySelectorAll('path:not(.route), ellipse, circle:not(.pulse)')].filter(n => !n.closest('.guard'));
 nodes.map(n => [n, n.getBBox().y / 480]).forEach(([n, y]) => {
  n.setAttribute('pathLength', 1);
  const a = n.animate([{ strokeDasharray: '0 1', fillOpacity: 0 }, { strokeDasharray: '1 0', fillOpacity: 0, offset: .7 }, { strokeDasharray: '1 0', fillOpacity: 1 }], { duration: 700, delay: 100 + y * 1000, easing: 'ease-out', fill: 'backwards' });
  a.onfinish = () => n.removeAttribute('pathLength');
  // A throttled tab must never be left with a half-drawn city.
  setTimeout(() => a.finish(), 2400);
 });
}

const figure = globalThis.document?.getElementById('heroArt');
if (figure) {
 const picture = figure.querySelector('.hero-picture');
 const still = stillMotion();
 const { svg, cars, follow } = build(locales.en.heroAlt, still);
 picture.replaceChildren(svg);
 figure.addEventListener('districtchange', event => follow(event.detail));
 picture.dispatchEvent(new CustomEvent('citybuilt'));
 document.addEventListener('homelocale', event => svg.setAttribute('aria-label', event.detail.copy.heroAlt));
 if (!still) {
  drawIn(svg);
  cars.forEach(({ node, dx, dy }, i) => node.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .88 }, { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`, opacity: 0 }], { duration: 3400 + (i % 3) * 700, delay: 1500 + (i % 4) * 520, iterations: Infinity, fill: 'backwards' }));
 }
}
