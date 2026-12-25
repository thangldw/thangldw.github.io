// "Index + reading pane" used by Apps and Community: every entry is listed, the chosen one opens beside
// the list, or right under its line on narrow screens.
export const wide = matchMedia('(min-width: 900px)');

export function readingPane(root, items, pane, render) {
 let current = -1;
 const place = () => { if (current >= 0) wide.matches ? root.append(pane) : items[current].after(pane); };
 const mark = index => {
  current = index;
  items.forEach((item, i) => i === index ? item.setAttribute('aria-current', 'true') : item.removeAttribute('aria-current'));
  pane.hidden = index < 0;
 };
 return {
  get current() { return current; },
  place,
  close: () => mark(-1),
  open(index) { if (index === current) return; mark(index); render(index); place(); },
  toggle(index) { index === current ? mark(-1) : this.open(index); }
 };
}
