// The five districts of the hero city: a button per district and one panel that shows what sits
// behind the selected one. Clicking a building in the picture selects its district too; the
// buttons are the keyboard and screen-reader path. `index.html` ships the English default.
import { locales } from './home-locales.mjs?v=c3761274';

const GITHUB = 'https://github.com/thangldw/';
const MAIL = 'https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=thangldw%40gmail.com';
// done (0), now (1) or next (2)
const ERA = [0, 0, 1, 1, 2];
const LINKS = [[MAIL], ['/apps/', '/community/'], [`${GITHUB}ragops`], [MAIL], [MAIL]];
const PRODUCTS = [[], [['KakeFlow', 'kakeflow', 800, 450], ['Fumint', 'fumint', 800, 500]], [['RAGOps', 'ragops', 800, 764]], [], []];
export const DEFAULT = 2;

export function buttons(copy, current) {
 return copy.heroCallouts.map(([title, sub], i) => `<button type="button" class="district" data-district="${i}" aria-controls="districtPanel" aria-expanded="${i === current}"><span class="district-no" aria-hidden="true">${i + 1}</span><span><small>${copy.heroEras[ERA[i]]}</small><b>${title}</b><em>${sub}</em></span></button>`).join('');
}

export function panel(copy, i) {
 const { text, items, links } = copy.districts[i];
 const list = PRODUCTS[i].length
  ? `<div class="district-products n${PRODUCTS[i].length}">${PRODUCTS[i].map(([name, id, w, h], q) => `<a href="${GITHUB}${id}"><img src="/assets/shots/${id}.webp" width="${w}" height="${h}" alt=""><span><b>${name}</b>${items[q]}</span></a>`).join('')}</div>`
  : `<ul class="district-items">${items.map(([name, note]) => `<li><b>${name}</b>${note}</li>`).join('')}</ul>`;
 return `<div class="district-copy"><h2>${copy.heroCallouts[i][0]}</h2><p>${text}</p><p class="district-links">${links.map((label, q) => `<a href="${LINKS[i][q]}">${label}</a>`).join('')}</p></div>${list}`;
}

const figure = globalThis.document?.getElementById('heroArt');
if (figure) {
 const picture = figure.querySelector('.hero-picture');
 const box = document.getElementById('districts');
 const panelNode = document.getElementById('districtPanel');
 let current = DEFAULT, copy = locales.en;

 const all = i => figure.querySelectorAll(`[data-district="${i}"]:not(#districtPanel)`);
 function select(i) {
  current = i;
  figure.querySelectorAll('[data-district]:not(#districtPanel)').forEach(node => {
   const on = Number(node.dataset.district) === i;
   if (node.matches('button')) node.setAttribute('aria-expanded', String(on));
   else node.classList.toggle('is-selected', on);
  });
  panelNode.dataset.district = i;
  panelNode.setAttribute('aria-label', copy.heroCallouts[i][0]);
  panelNode.innerHTML = panel(copy, i);
  // On phones the panel opens right under its button; wider layouts place it with CSS.
  box.querySelector(`button[data-district="${i}"]`).after(panelNode);
 }
 const pick = event => event.target.closest?.('[data-district]:not(#districtPanel)');
 figure.addEventListener('click', event => { const hit = pick(event); if (hit) select(Number(hit.dataset.district)); });
 for (const [type, on] of [['mouseover', true], ['mouseout', false]]) {
  figure.addEventListener(type, event => { const hit = pick(event); if (hit) all(hit.dataset.district).forEach(node => node.classList.toggle('is-hover', on)); });
 }
 picture.addEventListener('citybuilt', () => all(current).forEach(node => { if (!node.matches('button')) node.classList.add('is-selected'); }));
 document.addEventListener('homelocale', event => {
  copy = event.detail.copy;
  const focused = document.activeElement?.closest?.('#districts button')?.dataset.district;
  box.querySelectorAll('button').forEach(node => node.remove());
  box.insertAdjacentHTML('afterbegin', buttons(copy, current));
  select(current);
  if (focused) box.querySelector(`button[data-district="${focused}"]`).focus();
 });
}
