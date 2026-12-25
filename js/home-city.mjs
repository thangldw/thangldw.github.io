// The five districts of the hero city: a button per district and one panel that shows what sits
// behind the selected one. Clicking a building in the picture selects its district too; the
// buttons are the keyboard and screen-reader path. `index.html` ships the English default.
import { locales } from './home-locales.mjs?v=0e7331b0';

const GITHUB = 'https://github.com/thangldw/';
const ADVISORIES = '/community/#advisory-docling';
// Where each link of a district goes; `null` writes an email that starts with the questions worth answering.
const LINKS = [[null], [null, '/apps/', '/community/'], [null, `${GITHUB}ragops`], [null], [null, ADVISORIES]];
export const DEFAULT = 2;

export function buttons(copy, current) {
 return copy.heroCallouts.map(([title, sub], i) => `<button type="button" class="district" data-district="${i}" aria-controls="districtPanel" aria-expanded="${i === current}"><b>${title}</b><em>${sub}</em></button>`).join('');
}

function mailto({ mail }, subject) {
 const body = [mail.hello, ...mail.ask.map((question, i) => `${i + 1}. ${question} `), ''].join('\r\n\r\n');
 return `mailto:thangldw@gmail.com?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`;
}

export function panel(copy, i) {
 const { title, text, gets, getsTitle, proof, links, subject } = copy.districts[i], labels = copy.districtLabels;
 const actions = links.map((label, q) => `<a href="${LINKS[i][q] ?? mailto(labels, subject)}">${label}</a>`).join('');
 return `<div class="district-copy"><h2>${title}</h2><p>${text}</p><p class="district-links">${actions}</p></div>`
  + `<div class="district-offer"><h3>${getsTitle || labels.gets}</h3><ul>${gets.map(item => `<li>${item}</li>`).join('')}</ul><p><b>${labels.proof}</b>${proof}</p></div>`;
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
  figure.dispatchEvent(new CustomEvent('districtchange', { detail: i }));
  // On phones the panel opens right under its button; wider layouts place it with CSS.
  box.querySelector(`button[data-district="${i}"]`).after(panelNode);
 }
 const pick = event => event.target.closest?.('[data-district]:not(#districtPanel)');
 figure.addEventListener('click', event => { const hit = pick(event); if (hit) select(Number(hit.dataset.district)); });
 for (const [type, on] of [['mouseover', true], ['mouseout', false]]) {
  figure.addEventListener(type, event => { const hit = pick(event); if (hit) all(hit.dataset.district).forEach(node => node.classList.toggle('is-hover', on)); });
 }
 picture.addEventListener('citybuilt', () => select(current));
 document.addEventListener('homelocale', event => {
  copy = event.detail.copy;
  const focused = document.activeElement?.closest?.('#districts button')?.dataset.district;
  box.querySelectorAll('button').forEach(node => node.remove());
  box.insertAdjacentHTML('afterbegin', buttons(copy, current));
  select(current);
  if (focused) box.querySelector(`button[data-district="${focused}"]`).focus();
 });
}
