// Isometric ink drawing shared by the home page city and the 404 building site. Every face gets a
// class (top, left, right, pane, shade, wire); css/city.css decides the ink, so themes need no redraw.
const NS = 'http://www.w3.org/2000/svg';
const COS = Math.cos(Math.PI / 6);
const f = n => n.toFixed(1);

export const el = (name, attrs = {}, parent) => {
 const node = document.createElementNS(NS, name);
 for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
 parent?.append(node);
 return node;
};

// Helpers for a grid of `S` pixels per unit with its origin at (ox, oy): x runs down-right, y down-left, z up.
export function pen(S, ox, oy) {
 const P = (x, y, z = 0) => [ox + (x - y) * COS * S, oy + (x + y) * .5 * S - z * S];
 const at = (cx = 0, cy = 0) => {
  const L = (x, y, z = 0) => P(cx + x, cy + y, z);
  const d = (list, close = '') => list.map((p, i) => (i ? 'L' : 'M') + L(...p).map(f).join(' ')).join('') + close;
  const poly = (parent, list, cls) => el('path', { d: d(list, 'Z'), class: cls }, parent);
  const line = (parent, list, cls = 'wire') => el('path', { d: d(list), class: cls }, parent);
  const box = (parent, x, y, z, w, dp, h) => {
   const g = el('g', {}, parent), X = x + w, Y = y + dp, Z = z + h;
   poly(g, [[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], 'left');
   poly(g, [[X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z]], 'right');
   poly(g, [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], 'top');
   return g;
  };
  const cylinder = (parent, x, y, z, r, h, bands = 0) => {
   const g = el('g', {}, parent), [cx2, by] = L(x, y, z), ty = L(x, y, z + h)[1], rx = r * Math.SQRT2 * COS * S, ry = r * Math.SQRT2 * .5 * S;
   el('path', { d: `M${f(cx2 - rx)} ${f(ty)}V${f(by)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx2 + rx)} ${f(by)}V${f(ty)}Z`, class: 'left' }, g);
   for (let b = 1; b <= bands; b++) { const yy = f(by - h * S * b / (bands + 1)); el('path', { d: `M${f(cx2 - rx)} ${yy}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx2 + rx)} ${yy}`, class: 'wire' }, g); }
   el('ellipse', { cx: f(cx2), cy: f(ty), rx: f(rx), ry: f(ry), class: 'top' }, g);
   return g;
  };
  // Windows on the two visible walls of a box, laid out on the box's own grid.
  const windows = (parent, x, y, z, w, dp, rows, cols) => {
   const gx = (w - cols * .22) / (cols + 1), gy = (dp - cols * .22) / (cols + 1);
   for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lo = z + .25 + r * .46, hi = lo + .32, a = x + gx + c * (.22 + gx), b = y + gy + c * (.22 + gy), X = x + w + .01, Y = y + dp + .01;
    poly(parent, [[a, Y, hi], [a + .22, Y, hi], [a + .22, Y, lo], [a, Y, lo]], 'pane');
    poly(parent, [[X, b, hi], [X, b + .22, hi], [X, b + .22, lo], [X, b, lo]], 'pane');
   }
  };
  // Flat shadow a box throws to the lower right.
  const shadow = (parent, x, y, w, dp, h, z = .2) => {
   const s = h * .55, k = s * .35, X = x + w, Y = y + dp;
   return poly(parent, [[x, Y, z], [x, y, z], [x + s, y - k, z], [X + s, y - k, z], [X + s, Y - k, z], [X, Y, z]], 'shade');
  };
  return { L, d, poly, line, box, cylinder, windows, shadow };
 };
 return { P, at };
}

// Matrices that lay flat content on the wall facing down-left.
export const wallMatrix = ([x, y]) => `matrix(${COS.toFixed(4)} .5 0 1 ${f(x)} ${f(y)})`;
export const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
