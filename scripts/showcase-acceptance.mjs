// Built-site acceptance for project discovery and the project pages (`pages` below).
// Usage: SHOWCASE_BASE=http://127.0.0.1:3311 node scripts/showcase-acceptance.mjs
//   Build with `next build --webpack`, as the live site does: the order of the style sheets can differ in the default build.
//   SHOWCASE_BROWSERS=chromium,firefox,webkit (default all three)
//   SHOWCASE_CHANNEL=chrome  optional Chromium channel (H.264 playback, screenshots)
//   SHOWCASE_ONLY='axe .* ko'  check names to run, to split a run into parallel parts
//   SHOWCASE_EVIDENCE=test-results/showcase (report and screenshots)
// Without SHOWCASE_BASE it serves the existing `.next` build with `next start`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { filmsFor, projectKeys, projectPath, showcases, stamp } from '../src/app/[locale]/(content)/projects/showcases.ts';

const slug = 'co-storm-lab';
const locales = ['en', 'ko', 'ja'];
const widths = [1440, 390];
const themes = ['light', 'dark'];
const evidence = resolve(process.env.SHOWCASE_EVIDENCE || 'test-results/showcase');
const browsers = (process.env.SHOWCASE_BROWSERS || 'chromium,firefox,webkit').split(',');
const messages = Object.fromEntries(locales.map(l => [l, JSON.parse(readFileSync(`messages/${l}.json`, 'utf8')).site.showcase]));
const nav = Object.fromEntries(locales.map(l => [l, JSON.parse(readFileSync(`src/naeil-locale/messages/${l}.json`, 'utf8')).naeil.header.nav]));
const prefix = locale => (locale === 'en' ? '' : '/' + locale);
mkdirSync(join(evidence, 'screens'), { recursive: true });

let server, base = process.env.SHOWCASE_BASE;
if (!base) {
  const port = +process.env.SHOWCASE_PORT;
  base = `http://127.0.0.1:${port}`;
  server = spawn('pnpm', ['exec', 'next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore', env: process.env });
  for (let i = 0; ; i++) {
    try { if ((await fetch(base + '/api/health')).status < 500) break; } catch { /* starting */ }
    assert.ok(i < 120, 'next start did not answer');
    await new Promise(r => setTimeout(r, 500));
  }
}

// Check every line, including the visual fragments, in order. No numeric exemptions.
const read = (key, locale) => JSON.parse(readFileSync(`src/app/[locale]/(content)/projects/${key}/${locale}.json`, 'utf8'));
const foreign = { ko: /[ぁ-ヿ]/, ja: /[ㄱ-ㆎ가-힣]/, en: /[ㄱ-ㆎ가-힣ぁ-ヿ一-鿿]/ };
// The pages of their own, with their sections in reading order. Keep in step with [slug]/*-page.tsx.
const pages = [
  { slug, tag: '', sections: ['hero-video', 'problem', 'flow-diagram', 'feature-scroll-swap', 'hero-result', 'feature-carousel', 'audience'] },
  { slug: 'jev', tag: 'jev ', sections: ['hero-video', 'problem', 'definition', 'feature-scroll-swap', 'single-quote', 'app', 'annotated-shot', 'use-cases'] },
].map(page => ({ ...page, path: `/projects/${page.slug}` }));
const perPage = pages.flatMap(target => locales.flatMap(locale => widths.map(width => ({ target, locale, width }))));
// The gallery's own tests of the parts people operate, run again on the finished page.
const groups = 'src/app/[locale]/(content)/projects/parts/groups';
const operate = Object.assign({}, ...await Promise.all(['01-hero', '02-why', '03-features', '04-how'].map(async group =>
  (await import(pathToFileURL(resolve(groups, group, 'behaviour.mjs')))).default)));
const flat = text => text.replace(/[\s\u200b]+/g, '');
const leaves = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(leaves);

const report = { base, startedAt: new Date().toISOString(), browsers: {}, failures: [] };
function finish() {
  report.finishedAt = new Date().toISOString();
  writeFileSync(join(evidence, 'report.json'), JSON.stringify(report, null, 2));
  server?.kill();
}

// Some Playwright calls have no deadline. A rejected promise alone would leave
// the stuck browser running, so save the evidence and stop the process on timeout.
const timeoutMs = 60_000;
let live = {};

const record = process.env.RECORD;
async function diagnose(name) {
  const rec = await import('./tmp-record.mjs');
  const cap = (p, ms, why) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(why)), ms))]).catch(e => 'ERROR ' + e.message.split('\n')[0]);
  const say = (k, v) => console.error('DIAG', name, k, typeof v === 'string' ? v : JSON.stringify(v));
  const { page, seen, step, browser, events, label, t0 } = live;
  say('page', [label, page?.url(), 'browser ' + browser?.version(), 'node ' + process.version, 'since open ' + (Date.now() - t0) + ' ms']); say('step', step);
  say('scroll and film notes', events);
  say('requests', [...seen ?? []].filter(([u]) => /webp|jpg|png|mp4|vtt|woff2/.test(u)));
  say('open requests', [...seen ?? []].filter(([, e]) => !/finished|failed/.test(e)));
  // The stacks come first: nothing else has touched the browser yet.
  const t = Date.now(); say('first stacks', rec.stacks(record, '1')); say('took', Date.now() - t + ' ms');
  await rec.pause(4000); say('second stacks', rec.stacks(record, '2', p => ['renderer', 'gpu-process', 'browser'].includes(p.type))); rec.machine(record); say('memory note [mark, phase, scrollTo, film ready, film network, pending, ms]', rec.notes());
  say('state', await cap(page?.evaluate(() => ({ note: [...window.__note ?? []].slice(0, 7), y: scrollY, images: [...document.images].filter(i => !i.complete).map(i => i.src) })), 8000, 'page does not answer') ?? 'no page');
  for (const m of ['Performance.getMetrics', 'Page.getLayoutMetrics', 'Page.getNavigationHistory']) say(m, await cap(page.context().newCDPSession(page).then(c => c.send(m)).then(x => JSON.stringify(x).slice(0, 900)), 6000, 'no answer'));
  say('server', await cap(fetch(base + '/api/health').then(r => String(r.status)), 8000, 'no answer'));
  // A healthy page in the same browser, idle, to compare the stacks with.
  say('other page', await cap(browser.newContext().then(async c => { const before = rec.family().map(p => p.pid); const p = await c.newPage(); await p.goto(base + '/ko/projects/co-storm-lab'); await p.waitForTimeout(1500); const l = rec.stacks(record, 'healthy', q => q.type === 'renderer' && !before.includes(q.pid)); return 'ok ' + l; }), 60000, 'no answer'));
}
async function withTimeout(name, fn) {
  const timer = setTimeout(async () => {
    await diagnose(name);
    const error = `Timed out after ${timeoutMs} ms`;
    report.failures.push({ name, error });
    console.error('FAIL', name, error);
    finish();
    process.exit(1);
  }, timeoutMs);
  try { return await fn(); } finally { clearTimeout(timer); }
}

const only = new RegExp(process.env.SHOWCASE_ONLY || '');
const check = async (name, fn) => {
  if (!only.test(name)) return;
  console.log('START', name);
  try { return await withTimeout(name, fn); } catch (error) { report.failures.push({ name, error: String(error.message || error).slice(0, 2000) }); console.error('FAIL', name, error.message); }
};

async function open(browser, { locale, width, theme, path, reducedMotion = 'no-preference', requests }) {
  const t0 = Date.now(), seen = new Map(), events = []; live = { browser, seen, events, t0, label: [locale, width, theme, path].join(' '), step: 'newContext' };
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion });
  await context.addCookies([{ name: 'naeil_theme_v1', value: theme, url: base }]);
  // The package references the canonical site artwork. Use the same local file for browser checks.
  await context.route('https://naeil.dev/images/whale.png', route => route.fulfill({ path: 'public/images/whale.png' }));
  live.step = 'newPage';
  const page = await context.newPage(); live.page = page; live.step = 'goto';
  for (const e of ['request', 'response', 'requestfinished', 'requestfailed']) page.on(e, r => seen.set(r.url(), (seen.get(r.url()) ?? '') + ' ' + e + '@' + (Date.now() - t0)));
  page.on('crash', () => events.push('crash')); page.on('console', m => events.push((Date.now() - t0) + ' ' + m.text().slice(0, 300)));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  if (requests) page.on('request', request => requests.push(new URL(request.url()).pathname));
  await page.goto(base + prefix(locale) + path);
  // Chrome can keep the MP4 request open for the entire looping film.
  // On that route wait for decoded media (or the error state) and loaded fonts.
  if (reducedMotion === 'no-preference' && pages.some(p => p.path === path)) {
    await page.waitForFunction(() => {
      const video = document.querySelector('video[data-showcase-video]');
      return video && (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA || video.error);
    }, null, { timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
  } else {
    await page.waitForLoadState('networkidle');
  }
  live.step = 'theme';
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light'), theme);
  live.step = 'opened';
  return { context, page, errors };
}

async function loadLazy(page) {
  live.step = 'loadLazy';
  await page.evaluate(async () => {
    // Silent notes: a marked block of memory, read from outside if the page freezes. [mark, phase, scrollTo, film ready, film network, pictures pending, performance.now]
    const note = window.__note = new Float64Array(512); { const v = document.querySelector('video'); note.set([1234567.0625, 1, 0, v ? v.readyState : -1, v ? v.networkState : -1, 0, performance.now()]); }
    // Pictures off to the side of a strip, or meant for the other width, would never load by scrolling down.
    for (const img of document.images) img.loading = 'eager';
    for (let y = 0; y < document.body.scrollHeight; y += 500) { note[1] = 2; note[2] = y; note[6] = performance.now(); scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
    scrollTo(0, 0); note[1] = 3; note[5] = [...document.images].filter(i => !i.complete).length;
    await Promise.all([...document.images].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));
    note[1] = 4;
  });
  live.step = 'after loadLazy';
}

async function checkProjectHead(page, key, locale, width) {
  const title = page.locator('main h1');
  assert.equal(await title.innerText(), messages[locale].projects[key].name);
  const dimensions = await title.evaluate(el => {
    const description = el.nextElementSibling;
    return [getComputedStyle(el).fontSize, getComputedStyle(el).fontWeight, getComputedStyle(description).fontSize];
  });
  assert.deepEqual(dimensions, [width === 390 ? (locale === 'ja' ? '30px' : '32px') : '60px', '600', width === 390 ? '18px' : '22px']);
  const header = await page.locator('[data-naeil-header]').boundingBox();
  assert.ok(Math.abs((await title.boundingBox()).y - header.y - header.height - 48) <= 1);
  if (key !== 'naeil-ui') {
    assert.equal(await page.locator('[data-showcase] > section:first-child img').count(), 0, 'film page head has an image');
    return;
  }
  assert.ok(await page.locator('main h1 + p').evaluate(async (p, desktop) => {
    await document.fonts.ready;
    const line = parseFloat(getComputedStyle(p).lineHeight), range = new Range();
    if (p.scrollWidth > p.clientWidth || (desktop && p.clientHeight > Math.ceil(line))) return false;
    return [...p.textContent.matchAll(/\S+/gu)].every(({ index, 0: word }) => {
      range.setStart(p.firstChild, index);
      range.setEnd(p.firstChild, index + word.length);
      return range.getBoundingClientRect().height < 1.5 * line;
    });
  }, width === 1440), 'design introduction wraps inside a word or onto a second desktop line');
  const image = page.locator('main section:first-child img').first();
  assert.equal(await image.getAttribute('alt'), '');
  assert.equal(await image.evaluate(async img => {
    await img.decode();
    const url = new URL(img.currentSrc);
    return url.searchParams.get('url') ?? url.pathname;
  }), showcases[key].iconSrc);
  const icon = await image.boundingBox();
  const size = width === 390 ? 160 : 224;
  assert.ok(icon.width === size && icon.height === size);
}

async function checkCards(cards, locale) {
  assert.equal(await cards.count(), projectKeys.length);
  const structures = await cards.evaluateAll(links => links.map(link => {
    const tree = el => [el.tagName, el.getAttribute('class'), [...el.children].map(tree)];
    const copy = link.cloneNode(true);
    copy.querySelector('img + span')?.remove(); // Only film posters have a play badge.
    return tree(copy);
  }));
  for (const [i, key] of projectKeys.entries()) {
    const card = cards.nth(i), project = messages[locale].projects[key], film = showcases[key].films?.[0];
    assert.deepEqual(structures[i], structures[0], key);
    assert.equal(await card.locator('h2').innerText(), project.name);
    const words = card.locator('p');
    assert.deepEqual((await words.allInnerTexts()).map(flat), [project.promise, project.subline].map(flat));
    assert.ok(await words.evaluateAll(lines => lines.every(p => p.clientHeight > 0 &&
      p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1)), 'card text clipped');
    assert.deepEqual(await card.locator('[data-slot="badge"]').allTextContents(), [project.status, project.access]);
    const image = card.locator('img');
    assert.equal(await image.getAttribute('src'), film ? showcases[key].media + '/' + locale + '.jpg' : showcases[key].iconSrc);
    const box = await image.boundingBox();
    assert.ok(box.width > 0 && Math.abs(box.height - box.width * 9 / 16) <= 1);
    assert.deepEqual(await card.locator('img + span').allTextContents(), film ? [stamp(Math.round(film.length))] : []);
  }
}

async function checkProjectCatalog(page, locale, width, theme, browser) {
  // Compare each surface to the registry, so two equally incomplete lists cannot pass.
  const slugs = projectKeys;
  const root = prefix(locale);
  const expected = slugs.map(key => root + projectPath(key));
  const paths = locator => locator.evaluateAll(links => links.map(a => a.getAttribute('href')));
  assert.deepEqual(await paths(page.locator('main a[href]')), expected, '/projects');
  if (width === 1440 && theme === 'light') {
    const xml = await (await page.request.get(base + '/sitemap.xml')).text();
    const urls = await page.evaluate(text => {
      const doc = new DOMParser().parseFromString(text, 'application/xml');
      return [...doc.querySelectorAll('loc')].map(loc => new URL(loc.textContent).pathname);
    }, xml);
    assert.deepEqual(urls.filter(path => path.startsWith(root + '/projects/') || path === root + '/design'), expected, 'sitemap');
  }
  const mobile = width === 390;
  await page.locator('[data-naeil-header]').getByRole('button', {
    name: mobile ? nav[locale].menu : nav[locale].projects, exact: true,
  }).click();
  const menu = page.locator(mobile ? '[data-slot="navigation-sheet"] section' : '[data-slot="navigation-popover"]');
  const link = menu.locator(`a[href="${prefix(locale)}/projects/${slug}"]`);
  await link.waitFor();
  const entries = menu.locator('a[href]');
  assert.deepEqual(await paths(entries), expected, mobile ? 'mobile menu' : 'desktop menu');
  assert.ok(await entries.evaluateAll(links => links.every((a, i) =>
    !i || a.getBoundingClientRect().top >= links[i - 1].getBoundingClientRect().bottom)), 'project order must be vertical');
  for (const [i, key] of slugs.entries()) {
    const entry = entries.nth(i), copy = messages[locale].projects[key];
    assert.equal(await entry.locator('.ui-navigation-title').innerText(), copy.name);
    const description = entry.locator('.ui-navigation-description');
    assert.equal(await description.innerText(), copy.menu ?? copy.promise);
    assert.ok(await description.evaluate(el => el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)) &&
      el.scrollWidth <= el.clientWidth), key + ' menu description wrapped or clipped');
    await entry.locator('img').evaluate(img => img.decode());
  }
  if (browser === 'chromium') {
    await menu.locator('img').evaluateAll(images => Promise.allSettled(images.map(img => img.decode())));
    await page.screenshot({ path: join(evidence, 'screens', `menu-${locale}-${width}-${theme}.png`), animations: 'disabled' });
  }
  await link.click();
  await page.waitForURL(base + prefix(locale) + '/projects/' + slug);
  await page.locator('[data-showcase]').waitFor();

  await page.goto(base + (root || '/'));
  const section = page.locator('#projects');
  await section.scrollIntoViewIfNeeded();
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), theme === 'dark');
  const cards = section.locator('a[href]');
  assert.deepEqual(await paths(cards), expected, 'home projects');
  assert.equal(await page.locator(`[data-naeil-footer] a[href="${root}/projects"]`).count(), 1);
  await page.evaluate(() => document.fonts.ready);
  // On a phone the last picture is still below the window; Firefox cannot decode a lazy picture before it loads.
  await cards.locator('img').evaluateAll(images => Promise.all(images.map(img => { img.loading = 'eager'; return img.decode(); })));
  for (const [i, key] of slugs.entries()) {
    const card = cards.nth(i), project = messages[locale].projects[key];
    assert.equal(await card.locator('h3').innerText(), project.name);
    const tags = key === 'naeil-ui' ? ['React', 'Tailwind', 'OKLCH'] : [project.status, project.access];
    assert.deepEqual(await card.locator('[data-slot="badge"]').allTextContents(), tags);
    if (key !== 'naeil-ui') {
      const description = card.locator('p');
      assert.equal(await description.innerText(), project.menu ?? project.promise);
      assert.ok(await description.evaluate(p => p.innerText.trim() && p.clientHeight <= Math.ceil(parseFloat(getComputedStyle(p).lineHeight))), 'home description wrapped');
    }
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'home overflow');
  await section.screenshot({ path: join(evidence, 'screens', `home-${browser}-${locale}-${width}-${theme}.png`), animations: 'disabled' });
  await section.locator(`a[href="${root}/projects/${slug}"]`).click();
  await page.waitForURL(base + root + '/projects/' + slug);
  await page.locator('[data-showcase]').waitFor();
  if (theme === 'light') {
    for (const [i, key] of slugs.entries()) {
      if (key !== slug) await page.goto(base + expected[i]);
      await checkProjectHead(page, key, locale, width);
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), 'https://naeil.dev' + expected[i]);
      const title = messages[locale].projects[key].name + ' — .naeil';
      assert.equal(title.match(/\.naeil/g).length, 1);
      assert.equal(await page.title(), title);
      for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]'])
        assert.equal(await page.locator(selector).getAttribute('content'), title);
    }
  }
}

async function checkChoice(page, ui, films, requests) {
  const video = page.locator('[data-showcase-video]');
  const trigger = page.locator('[data-film-choice]');
  const items = page.getByRole('menuitemradio');
  const names = films.map(film => ui.filmMaker.replace('{model}', film.model));
  const summary = page.locator('[data-showcase] summary');
  const pause = page.getByRole('button', { name: ui.pause });
  const unrequested = film => assert.deepEqual(requests.filter(path => path.startsWith(film.base + '.')), []);
  // Switch and pause mid-film, once playback and the visible cue agree after seeking.
  // A streaming player need not report a buffered range covering the entire file.
  async function playFromMiddle() {
    await pause.waitFor();
    await video.evaluate(v => { v.currentTime = v.duration / 2; });
    await page.waitForFunction(() => {
      const v = document.querySelector('[data-showcase-video]');
      const cue = v.textTracks[0].activeCues?.[0];
      return !v.seeking && !v.paused && v.currentTime >= v.duration / 2 && cue &&
        document.querySelector('[data-showcase-captions]')?.textContent === cue.text;
    }, null, { timeout: 20000 });
  }
  // Compare document coordinates even if Playwright scrolls a control into view.
  const positions = () => page.evaluate(() => {
    const rect = el => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return [left + scrollX, top + scrollY, right + scrollX, bottom + scrollY].map(Math.round);
    };
    const box = selector => rect(document.querySelector(selector));
    return {
      title: box('[data-showcase] h1'), video: box('[data-showcase-video]'), summary: box('[data-showcase] summary'),
      // The maker grows to the left. Its chevron stays at the right edge.
      chevron: box('[data-film-choice] svg'),
      media: [...document.querySelectorAll('[data-showcase-controls] button:not([data-film-choice])')].map(rect),
    };
  });
  async function openList(index, keyboard = false) {
    const before = await positions();
    if (keyboard) await trigger.press('Enter');
    else await trigger.click();
    await items.first().waitFor();
    assert.deepEqual(await items.allTextContents(), names);
    assert.deepEqual(await page.getByRole('menuitemradio', { checked: true }).allTextContents(), [names[index]]);
    assert.deepEqual(await positions(), before);
    const size = await trigger.evaluate(el => getComputedStyle(el).fontSize);
    assert.ok(await items.evaluateAll((all, size) => all.every(el => {
      const style = getComputedStyle(el);
      const height = innerWidth === 390 ? 44 : parseFloat(style.getPropertyValue('--ui-control-height'));
      return style.fontSize === size && el.offsetHeight === height && el.scrollWidth <= el.clientWidth;
    }), size), 'menu rows match the trigger type size and the device target height');
  }
  async function closed(index, outline) {
    await items.first().waitFor({ state: 'hidden' });
    assert.equal(await trigger.textContent(), names[index]);
    assert.ok(await page.getByRole('button', { name: names[index], exact: true }).isVisible());
    if (outline === undefined) return;
    await trigger.and(page.locator(':focus')).waitFor({ timeout: 5000 });
    assert.equal(await trigger.evaluate(el => {
      const style = getComputedStyle(el);
      return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
    }), outline, 'only keyboard interaction leaves a focus ring');
  }

  await closed(0);
  films.slice(1).forEach(unrequested);
  await page.getByRole('button', { name: ui.soundOn }).click();
  await page.getByRole('button', { name: ui.captions }).click();
  await playFromMiddle();
  const playing = await positions();
  await openList(0);
  films.slice(1).forEach(unrequested);
  await items.nth(1).click();
  await closed(1, false);
  const next = films[1];
  await page.waitForFunction(src => {
    const v = document.querySelector('[data-showcase-video]');
    return v.currentSrc.endsWith(src) && !v.paused && v.currentTime > 0 && v.textTracks[0].cues?.length;
  }, next.base + '.mp4', { timeout: 10000 });
  assert.ok(await video.evaluate(v => v.currentTime < v.textTracks[0].cues[0].endTime), 'the next film starts on its first cue');
  assert.equal(await video.getAttribute('poster'), next.base + '.jpg');
  assert.equal(await video.locator('track').getAttribute('src'), next.base + '.vtt');
  assert.ok(await video.evaluate((v, length) => !v.muted && v.textTracks[0].mode === 'showing' && Math.abs(v.duration - length) < 0.05, next.length));
  assert.deepEqual(await video.evaluate(v => Array.from(v.textTracks[0].cues, cue => cue.text)), Object.values(next.transcript));
  const lines = () => page.locator('[data-showcase-controls] details p').evaluateAll(ps => ps.map(p => p.lastChild.textContent));
  assert.deepEqual(await lines(), Object.values(next.transcript));
  await playFromMiddle();
  assert.deepEqual(await positions(), playing);
  await pause.click();
  await page.getByRole('button', { name: ui.play, exact: true }).waitFor();
  const paused = await positions();
  // Main changes the play button's width on pause and removes it on the poster.
  const fixed = ({ title, video, summary, chevron }) => ({ title, video, summary, chevron });
  assert.deepEqual(fixed(paused), fixed(playing));
  await openList(1, true);
  await page.keyboard.press('Home');
  await items.first().and(page.locator(':focus')).waitFor({ timeout: 5000 });
  await page.keyboard.press('Enter');
  await closed(0, true);
  const start = page.getByRole('button', { name: ui.playVideo });
  await start.waitFor({ timeout: 5000 });
  assert.equal(await video.getAttribute('src'), films[0].base + '.mp4');
  assert.equal(await video.locator('track').getAttribute('src'), films[0].base + '.vtt');
  assert.deepEqual(await lines(), Object.values(films[0].transcript));
  assert.ok(await video.evaluate(v => v.paused && !v.muted && v.textTracks[0].mode === 'showing'));
  const poster = await positions();
  assert.deepEqual(fixed(poster), fixed(playing));
  films.slice(2).forEach(unrequested);
  const longest = names.reduce((best, label, i) => label.length > names[best].length ? i : best, 0);
  await openList(0);
  await items.nth(longest).click();
  await closed(longest, false);
  assert.deepEqual(await positions(), poster);
  assert.equal(await video.getAttribute('poster'), films[longest].base + '.jpg');
  await openList(longest);
  await page.keyboard.press('Escape');
  await closed(longest, false);
  // Starting with a pointer and finishing by keyboard should restore the ring.
  await openList(longest);
  await page.keyboard.press('Home');
  await items.first().and(page.locator(':focus')).waitFor({ timeout: 5000 });
  await page.keyboard.press('Enter');
  await closed(0, true);
  await openList(0, true);
  await items.nth(longest).click();
  await closed(longest, false);
  await summary.click();
  assert.deepEqual(await positions(), poster);
  assert.ok(await summary.evaluate(el => el.parentElement.querySelector('p').getBoundingClientRect().top >= el.getBoundingClientRect().bottom - 1));
  await summary.click();
  assert.deepEqual(await positions(), poster);
  await start.click();
  await pause.waitFor();
  assert.deepEqual(await positions(), playing);
}

async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target.join(' ')).slice(0, 5) }));
}

for (const name of browsers) {
  const type = { chromium, firefox, webkit }[name];
  const channel = name === 'chromium' ? process.env.SHOWCASE_CHANNEL : undefined;
  let browser = await type.launch(channel ? { channel } : {});
  const result = report.browsers[name] = { version: browser.version(), channel: channel || null, axe: {}, video: {}, wrap: {}, text: null, card: {} };

  for (const locale of locales) for (const width of widths) for (const theme of themes) {
    for (const [label, path] of [...pages.map(p => [p.tag ? p.slug : 'showcase', p.path]), ['projects', '/projects']]) {
      await check(`${name} axe ${label} ${locale} ${width} ${theme}`, async () => {
        const { context, page, errors } = await open(browser, { locale, width, theme, path, reducedMotion: 'reduce' });
        await loadLazy(page);
        const violations = await axe(page);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'horizontal page overflow');
        result.axe[`${label} ${locale} ${width} ${theme}`] = violations.length;
        assert.deepEqual(violations, []);
        if (label === 'projects') {
          await checkCards(page.locator('main a[href]'), locale);
          result.card[locale] = 'shared structure';
          const showcase = page.locator(`main a[href="${prefix(locale)}/projects/${slug}"]`);
          await showcase.waitFor();
          assert.match((await showcase.innerText()).replaceAll('\u200b', ''), new RegExp(messages[locale].projects[slug].promise.replace(/[.?]/g, '\\$&')));
          await checkProjectCatalog(page, locale, width, theme, name);
        }
        assert.deepEqual(errors, []);
        await context.close();
      });
    }
  }

  for (const target of pages) for (const locale of locales) {
    const ui = messages[locale].ui, films = filmsFor(showcases[target.slug], locale, read(target.slug, locale));
    const [{ length }] = films;
    if (films.length > 1) for (const width of widths) await check(`${name} choice ${target.tag}${locale} ${width}`, async () => {
      const requests = [];
      const { context, page, errors } = await open(browser, { locale, width, theme: 'light', path: target.path, requests });
      try {
        if (await page.locator('[data-showcase-video]').evaluate(v => v.canPlayType('video/mp4; codecs="avc1.42E01E"'))) {
          await checkChoice(page, ui, films, requests);
          assert.deepEqual(errors, []);
        }
      } finally { await context.close(); }
    });
    await check(`${name} video ${target.tag}${locale}`, async () => {
      const { context, page, errors } = await open(browser, { locale, width: 1440, theme: 'light', path: target.path });
      const cueCount = Object.keys(read(target.slug, locale).transcript).length;
      const video = page.locator('video[data-showcase-video]');
      const state = await video.evaluate(v => ({ src: v.currentSrc || v.getAttribute('src'), track: v.querySelector('track').getAttribute('src'), lang: v.querySelector('track').srclang, muted: v.muted, loop: v.loop, h264: v.canPlayType('video/mp4; codecs="avc1.42E01E"') }));
      assert.ok(state.src.endsWith(`/${locale}.mp4`), state.src);
      assert.ok(state.track.endsWith(`/${locale}.vtt`));
      assert.equal(state.lang, locale);
      assert.ok(state.muted && state.loop);
      let outcome;
      if (state.h264) {
        await page.waitForFunction(() => { const v = document.querySelector('video[data-showcase-video]'); return !v.paused && v.currentTime > 0.2; }, null, { timeout: 20000 });
        outcome = 'autoplayed muted';
        await page.getByRole('button', { name: ui.pause }).click();
        assert.ok(await video.evaluate(v => v.paused));
        await page.getByRole('button', { name: ui.play, exact: true }).click();
        await page.waitForFunction(() => !document.querySelector('video[data-showcase-video]').paused);
      } else {
        // This browser build has no H.264 decoder: the page must say so instead of a dead player.
        await page.getByRole('alert').filter({ hasText: ui.error }).waitFor();
        outcome = 'no H.264 decoder; error message shown';
      }
      if (!outcome.startsWith('no')) {
        await page.getByRole('button', { name: ui.soundOn }).click();
        assert.equal(await video.evaluate(v => v.muted), false);
        await page.getByRole('button', { name: ui.soundOff }).click();
        assert.equal(await video.evaluate(v => v.muted), true);
        const captions = page.getByRole('button', { name: ui.captions });
        assert.equal(await page.locator('[data-showcase-captions]').count(), 0, 'no empty strip while captions are off');
        await captions.click();
        assert.equal(await captions.getAttribute('aria-pressed'), 'true');
        assert.equal(await video.evaluate(v => v.textTracks[0].mode), 'showing');
        await page.waitForFunction(count => document.querySelector('video[data-showcase-video]').textTracks[0].cues?.length === count, cueCount, { timeout: 10000 });
        const cues = await video.evaluate(v => Array.from(v.textTracks[0].cues, cue => cue.text));
        const lines = await page.locator('[data-showcase-controls] details p').evaluateAll(ps => ps.map(p => p.lastChild.textContent));
        assert.deepEqual(lines, cues);
        assert.ok(Math.abs(await video.evaluate(v => v.duration) - length) < 0.05);
        // While captions are on, the page shows them in a strip below the film.
        const strip = page.locator('[data-showcase-captions]');
        assert.equal(await strip.count(), 1);
        await page.waitForFunction(() => {
          const [cue] = document.querySelector('video[data-showcase-video]').textTracks[0].activeCues;
          const line = document.querySelector('[data-showcase-captions]');
          return cue && line.textContent === cue.text && line.scrollHeight <= line.clientHeight && line.getBoundingClientRect().top >= document.querySelector('video[data-showcase-video]').getBoundingClientRect().bottom - 1;
        }, null, { timeout: 5000 });
      }
      await page.getByText(ui.transcript).click();
      assert.equal(await page.locator('[data-showcase-controls] details p').count(), cueCount);
      assert.deepEqual(errors, []);
      await context.close();

      const reduced = await open(browser, { locale, width: 390, theme: 'dark', path: target.path, reducedMotion: 'reduce' });
      const still = reduced.page.locator('video[data-showcase-video]');
      if (state.h264) {
        const start = reduced.page.getByRole('button', { name: `${ui.playVideo} ${stamp(Math.round(length))}` });
        await start.waitFor();
        const paused = await still.evaluate(v => ({ paused: v.paused, time: v.currentTime, controls: v.controls, poster: v.getAttribute('poster') }));
        assert.ok(paused.paused && paused.time === 0 && !paused.controls && paused.poster.endsWith(`/${locale}.jpg`), JSON.stringify(paused));
        await start.click();
        await reduced.page.waitForFunction(() => !document.querySelector('video[data-showcase-video]').paused, null, { timeout: 20000 });
        assert.equal(await start.count(), 0);
      }
      assert.deepEqual(reduced.errors, []);
      await reduced.context.close();
      result.video[`${target.tag}${locale}`] = { outcome, reducedMotion: state.h264 ? 'poster + play button, starts on click' : 'not playable in this build' };
    });
  }

  for (const { target, locale, width } of perPage) {
    await check(`${name} ${target.tag}${locale} wrap ${width}`, async () => {
      const { context, page } = await open(browser, { locale, width, theme: 'light', path: target.path, reducedMotion: 'reduce' });
      await loadLazy(page);
      await page.locator('[data-showcase] summary').click();
      const found = await page.evaluate(() => {
        const bad = [], alone = []; let checked = 0;
        for (const el of document.querySelectorAll('[data-showcase] :is(h1,h2,h3,p,figcaption,figure span,figure strong,a)')) {
          if (!el.getClientRects().length) continue;
          checked++;
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          // Japanese carries its break points as zero width spaces, and may also break after punctuation. The film transcript is raw text, broken by the browser.
          const raw = document.documentElement.lang === 'ja' && el.closest('details');
          const english = document.documentElement.lang === 'en'; // "role-based" may break at its hyphen and a dash after it, "C-UB" may not
          const lines = []; // { top, bottom, text }; a smaller unit beside a large figure is on its line
          for (let node; (node = walker.nextNode());) {
            const range = document.createRange();
            for (const m of raw ? [] : node.data.matchAll(english ? /[^\s—-]+(?:-(?![a-z])[^\s—-]+)*[—-]?/g : /[^\s\u200b、。・：]+/g)) {
              range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
              if (new Set([...range.getClientRects()].map(r => Math.round(r.top))).size > 1) bad.push(m[0]);
            }
            for (const m of node.data.matchAll(/[\p{L}\p{N}]/gu)) {
              range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
              const { top, bottom } = range.getBoundingClientRect();
              const line = lines.find(l => Math.min(bottom, l.bottom) - Math.max(top, l.top) > Math.min(bottom - top, l.bottom - l.top) / 2);
              if (line) line.text += m[0]; else lines.push({ top, bottom, text: m[0] });
            }
          }
          if (lines.length > 1 && el.matches('h1,h2,h3,p,figcaption')) for (const { text } of lines) if (text.length === 1) alone.push(`${text} in ${el.textContent}`);
        }
        return { checked, split: bad, alone };
      });
      result.wrap[`${target.tag}${locale} ${width}`] = found;
      assert.ok(found.checked > 25);
      assert.deepEqual(found.split, []);
      assert.deepEqual(found.alone, [], 'one character alone on a line');
      await context.close();
    });
  }

  result.layout = {};
  const filmStarts = new Map();
  for (const target of pages) for (const locale of locales) await check(`${name} ${target.slug} ${locale} layout`, async () => {
    const { context, page } = await open(browser, { locale, width: 1440, theme: 'dark', path: target.path, reducedMotion: 'reduce' });
    try {
      for (const width of [390, 768, 1440, 1920]) {
        let first;
        for (const height of [700, 900, 1100]) {
          await page.setViewportSize({ width, height });
          const layout = await page.evaluate(async ids => {
            await document.fonts.ready;
            const box = el => {
              const { left, right, top, bottom } = el.getBoundingClientRect();
              return { left, right, top, bottom };
            };
            const content = el => {
              const { left, right } = box(el);
              const style = getComputedStyle(el);
              return { left: left + parseFloat(style.paddingLeft), right: right - parseFloat(style.paddingRight) };
            };
            const frame = document.querySelector('.ui-navigation-frame');
            const sections = [...document.querySelectorAll('[data-showcase] > section')];
            return {
              left: box(document.querySelector('[data-app-brand]')).left,
              right: box(frame).right - parseFloat(getComputedStyle(frame).paddingRight),
              header: box(document.querySelector('[data-naeil-header]')).bottom,
              footerGap: box(document.querySelector('[data-naeil-footer]')).top - box(sections.at(-1)).bottom,
              title: box(document.querySelector('[data-showcase] h1')),
              headerGap: parseFloat(getComputedStyle(sections[0]).getPropertyValue('--ui-page-header-gap')),
              description: box(sections[0].querySelector('.ui-page-description')),
              film: box(document.querySelector('[data-showcase-video]')),
              pictures: [...document.querySelectorAll('[data-showcase] > section:not(:first-child) img')].map(img => {
                const { width, height } = img.getBoundingClientRect();
                return { width, height, pixels: Number(img.getAttribute('width')), app: img.closest('section') === sections[ids.indexOf('app')] };
              }).filter(img => img.width > 0),
              sections: sections.slice(1).map((section, index) => {
                const id = ids[index + 1], inner = section.firstElementChild;
                // Full-bleed parts place their own inset on the heading, list or quote.
                const body = id === 'audience' ? inner.firstElementChild : id === 'use-cases' ? inner.querySelector('ul') : inner;
                return { id, frame: box(section), edges: content(body) };
              }),
            };
          }, target.sections);
          result.layout[`${target.slug} ${locale} ${width}x${height}`] = layout;
          const { left, right, header, title, headerGap, description, film, sections } = layout;
          const aligned = box => Math.abs(box.left - left) <= 1 && Math.abs(box.right - right) <= 1;
          assert.ok(aligned(title) && aligned(description) && aligned(film), JSON.stringify(layout));
          assert.ok(Math.abs(title.top - header - 48) <= 1);
          const gap = film.top - description.bottom;
          assert.ok(Math.abs(gap - headerGap) <= 1 && film.top < height, JSON.stringify({ gap, headerGap, film, description }));
          if (width === 1440) {
            const viewport = `${locale} ${width}x${height}`;
            if (filmStarts.has(viewport)) assert.equal(film.top, filmStarts.get(viewport), 'film jumps between pages');
            filmStarts.set(viewport, film.top);
          }
          assert.ok(Math.abs(layout.footerGap) <= 1, 'the last part meets the footer');
          assert.equal(sections.length, target.sections.length - 1);
          assert.ok(sections.every(s => Math.abs(s.frame.left) <= 1 && Math.abs(s.frame.right - left - right) <= 1), 'full-width bands');
          if (width === 390 || width === 768) {
            const inset = Math.max(20, (left + right) * 0.04);
            for (const { id, edges } of sections) {
              if (id === 'problem') continue; // This group has its own centred width.
              const end = width === 768 && id === 'use-cases' ? inset + 460 : left + right - inset;
              assert.ok(Math.abs(edges.left - inset) <= 1 && Math.abs(edges.right - end) <= 1, id + ' compact layout');
            }
          } else {
            assert.ok(sections.every(s => s.id === 'problem' || aligned(s.edges)), JSON.stringify(sections));
            // The original 1000px comparison group has a different split in each language.
            // Keep its measured crop sizes, including the naturally taller Japanese and English runs.
            if (target.slug === 'jev') {
              const crops = layout.pictures.filter(p => p.app);
              const expected = { ko: [537, 537, 444], ja: [515, 515, 465], en: [498, 498, 483] }[locale];
              assert.equal(crops.length, 3);
              assert.ok(crops.every((p, i) => Math.abs(p.width - expected[i]) <= 1), 'comparison crop width changed');
            }
            assert.ok(layout.pictures.every(p => p.app || p.pixels >= p.width * 1.4), 'app picture enlarged past its resolution');
          }
          if (width === 1440) {
            const appHeight = { ko: 750, ja: 787, en: 816 }[locale];
            assert.ok(layout.pictures.every(p => p.height <= (p.app ? appHeight : 760)), 'app picture taller than its original limit');
          }
          first ??= { title, description, film };
          assert.deepEqual({ title, description, film }, first, 'height changed the project head or film');
        }
      }
      if (target.slug === slug) for (const width of [1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const pair = page.locator('[data-showcase] > section').nth(target.sections.indexOf('feature-carousel'));
        const gaps = await pair.locator('li img:visible').evaluateAll(images => images.map(img =>
          img.closest('li').getBoundingClientRect().bottom - img.getBoundingClientRect().bottom));
        assert.ok(gaps.length === 2 && gaps.every(gap => gap <= 1), `card pictures end early at ${width}: ${gaps}`);
        assert.ok(await pair.locator('li img:visible').evaluateAll(images => images.every(img => {
          const frame = img.parentElement.getBoundingClientRect(), text = img.closest('li').querySelector('h3').getBoundingClientRect();
          return Math.abs(frame.left - text.left) <= 1 && Math.abs(frame.right - text.right) <= 1;
        })), `card frames must follow the text at ${width}`);
      }
    } finally { await context.close(); }
  });

  result.text = {};
  for (const { target, locale, width } of perPage) await check(`${name} ${target.tag}${locale} text ${width}`, async () => {
    const { page: pageText, labels: pageLabels } = read(target.slug, locale), { sections } = target;
    const { context, page } = await open(browser, { locale, width, theme: 'light', path: target.path, reducedMotion: 'reduce' });
    assert.doesNotMatch(await page.content(), /Co-STORM-Lab|이중 청구|통관|재시도 버튼|출시 사흘|3번 중 1번|6번 모두|release-report/);
    // The catalog supplies the first section. The storm body is metadata, checked below.
    const parts = page.locator('[data-showcase] > section');
    assert.equal(await parts.count(), sections.length);
    const seen = (await parts.evaluateAll(all => all.map(section => section.textContent))).map(flat);
    result.text[`${target.tag}${locale} ${width}`] = Object.fromEntries(sections.map((id, i) => [id, seen[i].length]));
    for (const [i, id] of sections.entries()) {
      if (id === 'definition') assert.equal(flat(await parts.nth(i).locator('h2').innerText()), flat(pageText[id].title));
      const { paper, source } = pageLabels[id] ?? {};
      const extra = paper ? [paper.question, paper.open, source.name, source.text, ...Object.values(paper.rows).flatMap(row => [row.name, row.verdict, row.reason])] : [];
      const copy = messages[locale].projects[target.slug];
      const sectionText = i ? pageText[id] : [copy.name, copy.promise, pageText[id]?.caption ?? ''];
      const missing = [...leaves(sectionText), ...extra].filter(text => !text.startsWith('https://') && !seen[i].includes(flat(text)));
      assert.deepEqual(missing, [], id);
      assert.ok(await parts.nth(i).getByRole('heading', { level: i ? 2 : 1 }).first().isVisible(), id + ' heading');
    }
    const copy = messages[locale].projects[target.slug];
    await checkProjectHead(page, target.slug, locale, width);
    const caption = pageText['hero-video']?.caption;
    assert.deepEqual((await parts.first().locator(':scope > p').allInnerTexts()).map(flat), caption ? [flat(caption)] : []);
    if (caption) assert.equal(await parts.first().locator(':scope > p').evaluate(p => getComputedStyle(p).marginTop), width === 390 ? '16px' : '8px');
    assert.equal(flat(await parts.first().locator('.ui-page-description').innerText()), flat(copy.promise));
    assert.equal(await parts.first().locator('[data-slot="badge"]').count(), 0);
    assert.equal(await page.locator('[data-showcase-video]').getAttribute('aria-label'), messages[locale].ui.video.replace('{name}', copy.name));
    if (target.slug === slug) assert.deepEqual((await parts.nth(sections.indexOf('hero-result')).getByRole('button', { expanded: false }).allInnerTexts()).map(flat), [pageText['hero-result'].sourceOpen, pageText['hero-result'].more].map(flat));
    // A part without its note leaves nothing behind.
    assert.equal(await page.locator('[data-showcase] :is(p, figcaption):empty').count(), 0, 'empty line');
    // Text, picture descriptions, control names and metadata are all in this language.
    const films = filmsFor(showcases[target.slug], locale, read(target.slug, locale));
    const choice = page.locator('[data-film-choice]');
    assert.equal(await choice.count(), films.length > 1 ? 1 : 0);
    if (films.length > 1) {
      const maker = messages[locale].ui.filmMaker.replace('{model}', films[0].model);
      assert.equal(await choice.textContent(), maker);
      assert.ok(await page.getByRole('button', { name: maker, exact: true }).isVisible());
      // Firefox can lose a fraction of a pixel when Playwright subtracts the two edge coordinates.
      const rect = el => el.getBoundingClientRect().toJSON();
      const button = await choice.evaluate(rect), transcript = await page.locator('[data-showcase] summary').evaluate(rect);
      assert.ok(button.height >= 44 && Math.abs(button.y - transcript.y) < 1 && button.height === transcript.height);
      assert.ok(width === 390 ? transcript.x + transcript.width <= button.x : button.x + button.width <= transcript.x);
    }
    const words = await page.evaluate(() => [document.title, document.querySelector('main').textContent,
      ...[...document.querySelectorAll('meta[content]')].map(m => m.content),
      ...[...document.querySelectorAll('main *')].flatMap(e => ['alt', 'aria-label', 'title', 'label'].map(a => e.getAttribute(a) ?? ''))]);
    assert.deepEqual(words.filter(word => foreign[locale].test(word)), [], 'another language');
    // Only the maker menu may name a film maker, even in hidden text or accessible names.
    words[1] = await page.locator('main').evaluate(main => {
      const copy = main.cloneNode(true);
      copy.querySelector('[data-film-choice]')?.remove();
      return copy.textContent;
    });
    for (const project of Object.values(showcases)) for (const film of project.films ?? [])
      if (film.model) assert.ok(!flat(words.join(' ')).toLowerCase().includes(flat(film.model).toLowerCase()), 'film maker outside the choice');
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]'])
      assert.equal(await page.locator(selector).getAttribute('content'), target.slug === slug ? pageText['hero-video'].body : messages[locale].projects[target.slug].subline, selector);
    await page.locator('[data-showcase] summary').click(); // measure the transcript as people read it, open
    if (target.slug === slug) assert.equal(await page.locator('[data-showcase] details').getByText('.naeil storm', { exact: true })
      .evaluate(el => getComputedStyle(el).whiteSpace), 'nowrap');
    assert.ok(await page.locator('[data-showcase] :is(p, h1, h2, figcaption)').evaluateAll(elements =>
      elements.every(el => {
        // Firefox counts the font's own box, which is taller than a heading's line in Japanese. That excess is empty space, not text.
        const range = document.createRange(); range.selectNodeContents(el);
        const box = Math.max(0, ...[...range.getClientRects()].map(rect => rect.height).filter(height => height < 2 * parseFloat(getComputedStyle(el).lineHeight)));
        const excess = Math.max(0, (box - parseFloat(getComputedStyle(el).lineHeight)) / 2);
        return el.scrollHeight <= el.clientHeight + 1 + excess && el.scrollWidth <= el.clientWidth + 1;
      })));
    const facts = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      return {
        h1: document.querySelectorAll('h1').length, sameIds: ids.filter((id, i) => ids.indexOf(id) !== i),
        eager: [...document.querySelectorAll('[data-showcase] > section:not(:first-child) img')].filter(i => i.loading !== 'lazy').map(i => i.src),
        moving: document.getAnimations().filter(a => a.playState === 'running').length,
      };
    });
    assert.deepEqual(facts, { h1: 1, sameIds: [], eager: [], moving: 0 });
    const shots = await page.locator('[data-showcase] :not([aria-hidden] *):is(img):visible').evaluateAll(all => all.map(i => i.getAttribute('src')));
    assert.deepEqual(shots.filter((src, i) => shots.indexOf(src) !== i), [], 'the same picture twice');
    await loadLazy(page);
    assert.deepEqual(await page.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src)), [], 'missing images');
    // Every address of the page file is a link, in order, and the way back to the list comes last.
    assert.deepEqual(await page.locator('[data-showcase] a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
      [...leaves(pageText).filter(text => text.startsWith('https://')), prefix(locale) + '/projects']);
    // Without motion every figure stands beside its own step.
    assert.ok(await parts.nth(sections.indexOf('feature-scroll-swap')).locator('li a').evaluateAll(links => links.every(a => a.checkVisibility({ opacityProperty: true }))), 'a figure is hidden');
    // The worries lie on each other, but never on each other's words.
    const covered = await parts.nth(sections.indexOf('problem')).locator('li').evaluateAll(items => items.filter(item => {
      item.scrollIntoView({ block: 'center', behavior: 'instant' });
      const range = document.createRange(); range.selectNodeContents(item);
      // The box of a tilted line has empty corners, so only another worry on top counts, not the page behind it.
      return [...range.getClientRects()].some(box => [.02, .25, .5, .75, .98].some(x => [.2, .8].some(y => {
        const top = document.elementFromPoint(box.x + box.width * x, box.y + box.height * y)?.closest('li');
        return top && top !== item;
      })));
    }).map(item => item.textContent));
    assert.deepEqual(covered, [], 'covered words');
    await page.evaluate(() => scrollTo(0, 0));
    // The controls follow the film even when its bottom is below the fold.
    if (films.length > 1) {
      const film = await page.locator('[data-showcase-video]').boundingBox();
      const button = await choice.boundingBox();
      assert.ok(button.y >= film.y + film.height - 1 && button.y + button.height <= film.y + film.height + 120);
      if (width === 390) assert.ok(button.y + button.height <= 844);
    }
    if (target.slug === 'jev') {
      const app = await parts.nth(sections.indexOf('app')).locator('img:visible').evaluateAll(all => all.map(i => ({ src: i.getAttribute('src'), end: i.closest('[data-kind]').getBoundingClientRect().bottom })));
      assert.ok(app.length === 3 && app.every(({ src }) => src.includes('-dark.')), 'three dark pictures on the night band');
      if (width !== 390) assert.ok(Math.abs(app[1].end - app[2].end) < 1, 'the shorter column is stretched');
      // Keep the original paired screenshots and the 1000px centred group, including the captured aspect ratios.
      const run = parts.nth(sections.indexOf('app')).locator('figure > div');
      assert.equal(await run.locator('[data-kind]').count(), 2);
      const group = await run.boundingBox();
      if (width === 1440) assert.ok(Math.abs(group.width - 1000) <= 1);
      const figure = await parts.nth(sections.indexOf('app')).locator('figure').boundingBox();
      assert.ok(Math.abs(group.x * 2 + group.width - (2 * figure.x + figure.width)) <= 1, 'comparison group centred in its figure');
      assert.equal(await parts.nth(sections.indexOf('annotated-shot')).locator('img:visible').count(), width === 390 ? 3 : 1, 'a phone shows one picture per note');
      const cards = await parts.nth(sections.indexOf('use-cases')).locator('li').evaluateAll(all => all.map(li => [...li.querySelectorAll('img')].filter(i => i.checkVisibility()).map(i => { const { top, height } = i.getBoundingClientRect(); return { top: Math.round(top), height: Math.round(height) }; })));
      assert.deepEqual(cards.map(shots => shots.length), [2, 2, 2], 'every card shows the text and its judgement');
      for (const i of [0, 1]) assert.equal(new Set(cards.map(shots => width === 390 ? shots[i].height : JSON.stringify(shots[i]))).size, 1, 'equal picture heights, side by side on one level');
    }
    await context.close();
  });

  for (const { target, locale, width } of perPage) await check(`${name} ${target.tag}${locale} controls ${width}`, async () => {
    const { sections } = target;
    const jobs = sections.filter(id => operate[id] && !(width === 390 && (id === 'feature-scroll-swap' || (id === 'annotated-shot' && target.slug === 'jev')))); // a phone shows every picture in place
    const failed = await Promise.all(jobs.map(async id => {
      const { context, page, errors } = await open(browser, { locale, width, theme: 'light', path: target.path });
      try {
        await operate[id](page, page.locator('[data-showcase] > section').nth(sections.indexOf(id)), id === 'hero-video' ? messages[locale].ui : undefined);
        assert.deepEqual(errors, []);
      } catch (error) { return `${id}: ${error.message.slice(0, 400)}`; } finally { await context.close(); }
    }));
    assert.deepEqual(failed.filter(Boolean), []);
    result.controls = { ...result.controls, [`${target.tag}${locale} ${width}`]: jobs };
  });

  for (const { target, locale, width } of perPage.filter(({ target }) => target.slug === 'jev')) await check(`${name} ${target.tag}${locale} links ${width}`, async () => {
    const { context, page, errors } = await open(browser, { locale, width, theme: 'light', path: target.path });
    // Other sites are answered here, so the check needs no network.
    await context.route(url => url.origin !== new URL(base).origin, route => route.fulfill({ contentType: 'text/html', body: '<title>elsewhere</title>' }));
    const links = page.locator('[data-showcase] a');
    for (let i = 0; i < await links.count(); i++) for (const way of ['mouse', 'keyboard']) {
      const link = links.nth(i), href = await link.getAttribute('href');
      if (way === 'mouse') {
        await link.evaluate(a => (a.closest('li') ?? a).scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForFunction(a => a.checkVisibility({ opacityProperty: true }), await link.elementHandle());
        assert.ok(await link.evaluate(a => a.getBoundingClientRect().height >= 44), href + ' is too small to touch');
        await link.click();
      } else {
        await link.focus();
        await page.waitForFunction(a => a === document.activeElement && a.checkVisibility({ opacityProperty: true }), await link.elementHandle());
        // Enter activates the link on keydown. Keep keyup out of the navigation
        // window where WebKit can stall in Input.dispatchKeyEvent.
        await page.keyboard.down('Enter');
      }
      await page.waitForURL(new URL(href, base).href); // the whole address: /projects/jev also starts with /projects
      if (way === 'keyboard') await page.keyboard.up('Enter');
      await page.goto(base + prefix(locale) + target.path, { waitUntil: 'load' });
    }
    assert.deepEqual(errors, []);
    await context.close();
  });

  if (name === 'chromium') {
    if (process.env.FRESH) { await browser.close(); browser = await type.launch({}); console.log('FRESH browser for screens'); }
    for (const locale of locales) for (const width of widths) for (const theme of themes) await check(`screens ${locale} ${width} ${theme}`, async () => {
      for (const [label, path] of [...pages.map(p => [p.tag ? p.slug : 'showcase', p.path]), ['projects', '/projects']]) {
        const { context, page } = await open(browser, { locale, width, theme, path, reducedMotion: process.env.SHOWCASE_CHANNEL ? 'no-preference' : 'reduce' });
        await loadLazy(page);
        await page.evaluate(() => { const v = document.querySelector('video'); if (v && !v.paused) { v.pause(); v.currentTime = 1; } });
        live.step = 'wait';
        await page.waitForTimeout(300);
        live.step = 'screenshot';
        await page.screenshot({ path: join(evidence, 'screens', `${label}-${locale}-${width}-${theme}.png`), fullPage: true });
        live.step = 'close';
        await context.close();
      }
    });
  }
  await withTimeout(`${name} browser.close`, () => browser.close());
}

finish();
console.log(JSON.stringify({ evidence, failures: report.failures.length, browsers: Object.fromEntries(Object.entries(report.browsers).map(([k, v]) => [k, { version: v.version, video: v.video, text: v.text }])) }, null, 1));
assert.equal(report.failures.length, 0, `${report.failures.length} showcase checks failed; see ${evidence}/report.json`);
