// Built-site acceptance for project discovery and the project pages (`pages` below).
// Usage: SHOWCASE_BASE=http://127.0.0.1:3311 node scripts/showcase-acceptance.mjs
//   Build with `next build --webpack`, as the live site does: the order of the style sheets can differ in the default build.
//   SHOWCASE_BROWSERS=chromium,firefox,webkit (default all three)
//   SHOWCASE_CHANNEL=chrome  optional Chromium channel (H.264 playback, screenshots)
//   SHOWCASE_ONLY='axe .* ko'  check names to run, to split a run into parallel parts
//   SHOWCASE_EVIDENCE=test-results/showcase (report and screenshots)
// Without SHOWCASE_BASE it serves the existing `.next` build with `next start`.
import { sortFixtureAttributes } from './fixture-html.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { filmsFor, showcases, stamp } from '../src/app/[locale]/(content)/projects/showcases.ts';

const slug = 'co-storm-lab';
const locales = ['en', 'ko', 'ja'];
const widths = [1440, 390];
const themes = ['light', 'dark'];
const evidence = resolve(process.env.SHOWCASE_EVIDENCE || 'test-results/showcase');
const browsers = (process.env.SHOWCASE_BROWSERS || 'chromium,firefox,webkit').split(',');
const messages = Object.fromEntries(locales.map(l => [l, JSON.parse(readFileSync(`messages/${l}.json`, 'utf8')).site.showcase]));
const nav = Object.fromEntries(locales.map(l => [l, JSON.parse(readFileSync(`src/naeil-locale/messages/${l}.json`, 'utf8')).naeil.header.nav]));
const cardBaseline = JSON.parse(readFileSync('scripts/showcase/naeil-ui-card.baseline.json', 'utf8'));
const prefix = locale => (locale === 'en' ? '' : '/' + locale);
mkdirSync(join(evidence, 'screens'), { recursive: true });

let server, base = process.env.SHOWCASE_BASE;
if (!base) {
  const port = 3300 + Math.floor(Math.random() * 500);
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
const timeoutMs = 120_000;
async function withTimeout(name, fn) {
  const timer = setTimeout(() => {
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
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion });
  await context.addCookies([{ name: 'naeil_theme_v1', value: theme, url: base }]);
  const page = await context.newPage();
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
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light'), theme);
  return { context, page, errors };
}

async function loadLazy(page) {
  await page.evaluate(async () => {
    // Pictures off to the side of a strip, or meant for the other width, would never load by scrolling down.
    for (const img of document.images) img.loading = 'eager';
    for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
    scrollTo(0, 0);
    await Promise.all([...document.images].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));
  });
}

async function checkProjectCatalog(page, locale, width, theme, browser) {
  // Compare each surface to the registry, so two equally incomplete lists cannot pass.
  const slugs = Object.keys(showcases);
  const root = prefix(locale);
  const expected = [...slugs.map(key => `${root}/projects/${key}`), `${root}/design`];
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
  const copy = messages[locale].projects[slug];
  assert.equal(await link.locator('.ui-navigation-title').innerText(), copy.name);
  const description = link.locator('.ui-navigation-description');
  assert.equal(await description.innerText(), copy.menu);
  assert.ok(await description.evaluate(el => el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight))), 'showcase description wrapped');
  await link.locator('img').evaluate(img => img.decode());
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
    const card = cards.nth(i);
    const project = messages[locale].projects[key];
    assert.equal(await card.locator('h3').innerText(), project.name);
    assert.deepEqual(await card.locator('[data-slot="badge"]').allTextContents(), [project.status, project.access]);
    assert.ok(await card.locator('p').evaluate(p => p.innerText.trim() && p.clientHeight <= Math.ceil(parseFloat(getComputedStyle(p).lineHeight))), 'home description wrapped');
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'home overflow');
  await section.screenshot({ path: join(evidence, 'screens', `home-${browser}-${locale}-${width}-${theme}.png`), animations: 'disabled' });
  await section.locator(`a[href="${root}/projects/${slug}"]`).click();
  await page.waitForURL(base + root + '/projects/' + slug);
  await page.locator('[data-showcase]').waitFor();
  if (width === 1440 && theme === 'light') {
    for (const [i, key] of slugs.entries()) {
      if (key !== slug) await page.goto(base + expected[i]);
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), 'https://naeil.dev' + expected[i]);
      assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'), messages[locale].projects[key].name + ' — .naeil');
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
  const browser = await type.launch(channel ? { channel } : {});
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
          // The naeil-ui card must stay exactly as it was before the showcase was added.
          const html = await page.locator('main a[href$="/design"]').evaluate(e => e.outerHTML);
          assert.equal(sortFixtureAttributes(html), sortFixtureAttributes(cardBaseline[locale]));
          result.card[locale] = 'unchanged';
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

  result.text = {};
  for (const { target, locale, width } of perPage) await check(`${name} ${target.tag}${locale} text ${width}`, async () => {
    const { page: pageText, labels: pageLabels } = read(target.slug, locale), { sections } = target;
    const { context, page } = await open(browser, { locale, width, theme: 'light', path: target.path, reducedMotion: 'reduce' });
    assert.doesNotMatch(await page.content(), /Co-STORM-Lab|이중 청구|통관|재시도 버튼|출시 사흘|3번 중 1번|6번 모두|release-report/);
    // Every sentence of the page file is on the page, in its own section, in the agreed order.
    const parts = page.locator('[data-showcase] > section');
    assert.equal(await parts.count(), sections.length);
    const seen = (await parts.evaluateAll(all => all.map(section => section.textContent))).map(flat);
    result.text[`${target.tag}${locale} ${width}`] = Object.fromEntries(sections.map((id, i) => [id, seen[i].length]));
    for (const [i, id] of sections.entries()) {
      const { paper, source } = pageLabels[id] ?? {};
      const extra = paper ? [paper.question, paper.open, source.name, source.text, ...Object.values(paper.rows).flatMap(row => [row.name, row.verdict, row.reason])] : [];
      const missing = [...leaves(pageText[id]), ...extra].filter(text => !text.startsWith('https://') && !seen[i].includes(flat(text)));
      assert.deepEqual(missing, [], id);
      assert.ok(await parts.nth(i).getByRole('heading', { level: i ? 2 : 1 }).first().isVisible(), id + ' heading');
    }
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
      const button = await choice.boundingBox(), transcript = await page.locator('[data-showcase] summary').boundingBox();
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
    const title = await page.locator('[data-showcase] h1').boundingBox();
    const film = await page.locator('[data-showcase-video]').boundingBox();
    assert.ok(title.y >= 0 && title.y + title.height <= film.y && film.y + film.height * 0.9 <= 900);
    if (films.length > 1) {
      const button = await choice.boundingBox();
      assert.ok(button.y >= film.y + film.height - 1 && button.y + button.height <= (width === 390 ? 844 : 900));
    }
    if (target.slug === 'jev') {
      const app = await parts.nth(sections.indexOf('app')).locator('img:visible').evaluateAll(all => all.map(i => ({ src: i.getAttribute('src'), end: i.closest('[data-kind]').getBoundingClientRect().bottom })));
      assert.ok(app.length === 3 && app.every(({ src }) => src.includes('-dark.')), 'three dark pictures on the night band');
      if (width !== 390) assert.ok(Math.abs(app[1].end - app[2].end) < 1, 'the shorter column is stretched');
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
    for (const locale of locales) for (const width of widths) for (const theme of themes) await check(`screens ${locale} ${width} ${theme}`, async () => {
      for (const [label, path] of [...pages.map(p => [p.tag ? p.slug : 'showcase', p.path]), ['projects', '/projects']]) {
        const { context, page } = await open(browser, { locale, width, theme, path, reducedMotion: process.env.SHOWCASE_CHANNEL ? 'no-preference' : 'reduce' });
        await loadLazy(page);
        await page.evaluate(() => { const v = document.querySelector('video'); if (v && !v.paused) { v.pause(); v.currentTime = 1; } });
        await page.waitForTimeout(300);
        await page.screenshot({ path: join(evidence, 'screens', `${label}-${locale}-${width}-${theme}.png`), fullPage: true });
        await context.close();
      }
    });
  }
  await withTimeout(`${name} browser.close`, () => browser.close());
}

finish();
console.log(JSON.stringify({ evidence, failures: report.failures.length, browsers: Object.fromEntries(Object.entries(report.browsers).map(([k, v]) => [k, { version: v.version, video: v.video, text: v.text }])) }, null, 1));
assert.equal(report.failures.length, 0, `${report.failures.length} showcase checks failed; see ${evidence}/report.json`);
