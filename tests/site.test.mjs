import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(join(root, file), 'utf8');
const guidePages = ['japan-pr-guide/index.html', 'japan-pr-guide/vi/index.html', 'japan-pr-guide/zh/index.html'];
const pages = ['404.html', 'index.html', 'apps/index.html', 'community/index.html', ...guidePages];

test('shared header, footer and asset versions are in sync', () => {
  try {
    execFileSync(process.execPath, [join(root, 'scripts/sync-shell.mjs'), '--check'], { encoding: 'utf8', stdio: 'pipe' });
  } catch (error) {
    assert.fail(`Run "npm run sync-shell".\n${error.stdout}`);
  }
});

// Project sites served from their own repositories under the same origin.
const projectSites = ['/igo/', '/bizroll/', '/jetrise/', '/bluestrait/', '/stormfinal/', '/hinata/'];

test('every local href and src resolves to a file', () => {
  const missing = [];
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/(?:href|src)="(\/[^"/][^"]*)"/g)) {
      if (projectSites.includes(url)) continue;
      const path = decodeURIComponent(url.split(/[?#]/)[0]);
      const target = path.endsWith('/') ? join(path, 'index.html') : path;
      if (!existsSync(join(root, target))) missing.push(`${page}: ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('sitemap lists only pages that exist', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/thangldw\.github\.io(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  assert.ok(urls.length > 0);
  // Project sites live in their own repositories on this host, like the exceptions in the link check above.
  for (const path of urls.filter(url => !projectSites.includes(url))) assert.ok(existsSync(join(root, path.endsWith('/') ? join(path, 'index.html') : path)), path);
});

test('every stylesheet and script is referenced', () => {
  const files = ['css', 'js', 'js/community-locales'].flatMap(dir =>
    readdirSync(join(root, dir)).map(name => `${dir}/${name}`).filter(file => statSync(join(root, file)).isFile()));
  const corpus = [...pages, ...files].map(read).join('\n');
  const unused = files.filter(file => !corpus.includes(`/${file}`) && !corpus.includes(`./${file.split('/').pop()}`) && !corpus.includes(`/${file.split('/').pop()}`));
  assert.deepEqual(unused, []);
});

test('pages follow the CSP: no inline styles or inline scripts', () => {
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(html, /\sstyle="/, `${page} has an inline style attribute`);
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].filter(m => !/application\/ld\+json/.test(m[1]));
    assert.equal(inline.length, 0, `${page} has an inline script`);
  }
});

test('shell pages carry the same landmarks', () => {
  for (const page of ['index.html', 'apps/index.html', 'community/index.html', 'japan-pr-guide/index.html', '404.html']) {
    const html = read(page);
    for (const needle of ['id="siteHeader"', 'id="supportSlot"', 'id="themeToggle"', 'class="home-foot"']) {
      assert.ok(html.includes(needle), `${page} is missing ${needle}`);
    }
  }
});

test('project catalog entries are complete and translated', async () => {
  const { projects } = JSON.parse(read('js/projects-data.json'));
  const { projectTranslations } = await import('../js/project-translations.mjs');
  const required = ['id', 'title', 'description', 'href', 'catalogGroup'];
  const ids = new Set();
  for (const project of projects) {
    for (const key of required) assert.ok(project[key] !== undefined && project[key] !== '', `${project.id}: missing ${key}`);
    assert.ok(!ids.has(project.id), `duplicate id ${project.id}`);
    ids.add(project.id);
    assert.match(project.href, /^(https:\/\/|\/)/, `${project.id}: href`);
    for (const lang of ['vi', 'ja', 'zh']) {
      assert.ok(projectTranslations[lang][project.id], `${project.id}: no ${lang} description`);
    }
  }
  for (const lang of Object.keys(projectTranslations)) {
    for (const id of Object.keys(projectTranslations[lang])) assert.ok(ids.has(id), `${lang} translates unknown project ${id}`);
  }
});

test('locale files define the same keys in every language', async () => {
  const { locales } = await import('../js/home-locales.mjs');
  const expected = Object.keys(locales.en).sort();
  for (const lang of ['vi', 'ja', 'zh']) assert.deepEqual(Object.keys(locales[lang]).sort(), expected, `home locale ${lang}`);

  const community = Object.fromEntries(await Promise.all(['vi', 'ja', 'zh'].map(async lang =>
    [lang, (await import(`../js/community-locales/${lang}.mjs`)).default])));
  const base = Object.keys(community.vi).sort();
  for (const lang of ['ja', 'zh']) assert.deepEqual(Object.keys(community[lang]).sort(), base, `community locale ${lang}`);
});

test('404 suggestions point at real pages and catch typos', async () => {
  const { routes, closest } = await import('../js/not-found.mjs');
  for (const [route] of routes.filter(([r]) => !projectSites.includes(r))) assert.ok(existsSync(join(root, route.endsWith('/') ? join(route, 'index.html') : route)), route);
  const html = read('404.html');
  for (const route of ['/', '/apps/', '/community/', '/japan-pr-guide/']) assert.ok(html.includes(`href="${route}"`), `404.html lacks ${route}`);
  assert.equal(closest('/app'), '/apps/');
  assert.equal(closest('/Apps/index.html'), '/apps/');
  assert.equal(closest('/communty/'), '/community/');
  assert.equal(closest('/bluestrt/'), '/bluestrait/');
  assert.equal(closest('/zzzzzzzz'), null);
  assert.equal(closest('/'), null);
});

test('sitemap lists every app served on this host', () => {
  const sitemap = read('sitemap.xml');
  const { projects } = JSON.parse(read('js/projects-data.json'));
  for (const { id, href } of projects) {
    const url = href.startsWith('/') ? `https://thangldw.github.io${href}` : href;
    if (url.startsWith('https://thangldw.github.io/')) assert.ok(sitemap.includes(`<loc>${url}</loc>`), `${id}: ${url} missing from sitemap.xml`);
  }
});

test('support dialog says the Vietnam QR works in any banking app, in every language', () => {
  const js = readFileSync(join(root, 'js/support-dialog.js'), 'utf8');
  assert.match(js, /class="support-bank-note"/);
  assert.equal(js.match(/\bbankNote: '/g)?.length, 4);
  assert.match(js, /class="support-link support-kofi-link" href="' \+ KOFI_URL \+ '"/);
});

test('every page uses the coffee cup and the ink theme', () => {
  for (const page of pages) {
    assert.ok(read(page).includes('id="supportSlot" data-support="coffee"'), page);
    assert.ok(read(page).includes('/css/city.css'), page);
  }
  assert.ok(read('japan-pr-guide/index.html').includes('<span id="langSlot"></span>'));
});

test('every district answers each stage and closes with a plain note', async () => {
  const { panel } = await import('../js/home-city.mjs');
  const { locales } = await import('../js/home-locales.mjs');
  for (const [lang, copy] of Object.entries(locales)) copy.districts.forEach((district, i) => {
    assert.equal(district.ways.length, copy.districtStages.names.length, `${lang} ${i}`);
    const html = panel(copy, i);
    assert.doesNotMatch(html, /undefined|<a /, `${lang} ${i}`);
    assert.ok(district.note, `${lang} ${i}`);
  });
});

test('home page ships the same English districts the script renders', async () => {
  const { buttons, panel, DEFAULT } = await import('../js/home-city.mjs');
  const { locales } = await import('../js/home-locales.mjs');
  const html = read('index.html').replaceAll(' &amp; ', ' & ');
  assert.ok(html.includes(buttons(locales.en, DEFAULT)), 'district buttons');
  assert.ok(html.includes(panel(locales.en, DEFAULT)), 'district panel');
});

test('the first visit follows the browser language', async () => {
  const { detectLocale } = await import('../js/site-locale.mjs');
  assert.equal(detectLocale(['vi-VN', 'en-US']), 'vi');
  assert.equal(detectLocale(['fr-FR', 'ja']), 'ja');
  assert.equal(detectLocale(['zh-TW']), 'zh');
  assert.equal(detectLocale(['fr-FR']), 'en');
  assert.equal(detectLocale([undefined]), 'en');
});

test('catalog screenshots exist and belong to a project', () => {
  const { projects } = JSON.parse(read('js/projects-data.json'));
  const listed = [...read('js/apps-catalog.js').match(/const shots = new Set\(\[(.*?)\]\)/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort();
  assert.deepEqual(readdirSync(join(root, 'assets/shots')).map(name => name.replace('.webp', '')).sort(), listed);
  for (const id of listed) assert.ok(projects.some(p => p.id === id), id);
});

test('each catalog group has one lead line, and a family stays in one group', () => {
  const { projects } = JSON.parse(read('js/projects-data.json'));
  const groups = Map.groupBy(projects, p => p.catalogGroup);
  for (const [group, list] of groups) {
    const leads = new Set(list.filter(p => p.catalogLead).map(p => p.catalogFamily || p.title));
    assert.equal(leads.size, 1, `${group}: ${[...leads]}`);
  }
  for (const [family, members] of Map.groupBy(projects.filter(p => p.catalogFamily), p => p.catalogFamily)) {
    assert.equal(new Set(members.map(p => p.catalogGroup)).size, 1, family);
    for (const { title } of members) assert.ok(title.endsWith(` ${family}`), `${title}: the picker shows the title without "${family}"`);
  }
});

test('community index counts match the entries it opens', () => {
  const html = read('community/index.html');
  const lines = [...html.matchAll(/class="line" href="#([^"]+)"[^>]*>[^<]*<span>(\d+)</g)];
  assert.equal(lines.length, html.match(/<section class="repo[ "]/g).length);
  for (const [, id, count] of lines) {
    const repo = html.split(`id="${id}"`)[1].split('</section>')[0];
    assert.equal(repo.match(/class="pr-row"/g).length, Number(count), id);
  }
});

test('each language of the Japan guide can be found by search engines', () => {
  const site = 'https://thangldw.github.io';
  const urls = guidePages.map(page => `${site}/${page.replace('index.html', '')}`);
  const titles = new Set();
  guidePages.forEach((page, i) => {
    const html = read(page);
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    assert.ok(html.includes(`<link rel="canonical" href="${urls[i]}" />`), page);
    for (const url of urls) assert.ok(html.includes(`hreflang="`) && html.includes(`href="${url}" />`), `${page}: ${url}`);
    assert.ok(read('sitemap.xml').includes(`<loc>${urls[i]}</loc>`), `${urls[i]} missing from sitemap.xml`);
    assert.equal(html.match(/<h1/g).length, 1, page);
    assert.ok(html.split('<main')[1].replace(/<[^>]+>/g, '').length > 800, `${page} has no readable text before scripts run`);
    assert.equal(JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1]).url, urls[i]);
    assert.ok(existsSync(join(root, html.match(/og:image" content="https:\/\/thangldw\.github\.io\/([^"]+)"/)[1])), page);
  });
  assert.equal(titles.size, guidePages.length);
});
