// Built-site acceptance for project discovery and the Co-STORM-Lab showcase.
// Usage: SHOWCASE_BASE=http://127.0.0.1:3311 node scripts/showcase-acceptance.mjs
//   SHOWCASE_BROWSERS=chromium,firefox,webkit (default all three)
//   SHOWCASE_CHANNEL=chrome  optional Chromium channel (H.264 playback, screenshots)
//   SHOWCASE_EVIDENCE=test-results/showcase (report and screenshots)
// Without SHOWCASE_BASE it serves the existing `.next` build with `next start`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { showcases } from '../src/app/[locale]/(content)/projects/showcases.ts';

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

// Approved Korean draft → sentences, as rendered (usage marks removed, "title: body" split).
const sentences = text => text.replace(/\s+/g, ' ').trim().split(/(?<=[.?!])\s+(?=\S)/).map(x => x.trim()).filter(Boolean);
const approved = readFileSync('docs/showcase/co-storm-lab-approved-ko.txt', 'utf8').split('\n').filter(Boolean).flatMap(line => {
  line = line.replace(/^\(작게\) /, '').replace(/^· /, '').replace(/^\d\. /, '').replace(/^← /, '');
  const m = line.match(/^([^:"]+): (.+)$/);
  return m && !line.startsWith('질문:') ? [m[1], ...sentences(m[2])] : sentences(line);
});
const permittedExtras = ['영상 속 장면은 다른 예시입니다.', '보고서 화면 시안 · 다른 주제의 예시'];

const report = { base, startedAt: new Date().toISOString(), browsers: {}, failures: [] };
const check = async (name, fn) => {
  try { return await fn(); } catch (error) { report.failures.push({ name, error: String(error.message || error).slice(0, 2000) }); console.error('FAIL', name, error.message); }
};

async function open(browser, { locale, width, theme, path, reducedMotion = 'no-preference' }) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion });
  await context.addCookies([{ name: 'naeil_theme_v1', value: theme, url: base }]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + prefix(locale) + path);
  await page.waitForLoadState('networkidle');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light'), theme);
  return { context, page, errors };
}

async function loadLazy(page) {
  await page.evaluate(async () => {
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
  assert.equal(await description.innerText(), copy.how.steps.debate.title);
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
  await cards.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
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
    for (const [label, path] of [['showcase', `/projects/${slug}`], ['projects', '/projects']]) {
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
          assert.equal(html, cardBaseline[locale]);
          result.card[locale] = 'unchanged';
          const showcase = page.locator(`main a[href="${prefix(locale)}/projects/${slug}"]`);
          await showcase.waitFor();
          assert.match(await showcase.innerText(), new RegExp(messages[locale].projects[slug].promise.replace(/[.?]/g, '\\$&')));
          await checkProjectCatalog(page, locale, width, theme, name);
        }
        assert.deepEqual(errors, []);
        await context.close();
      });
    }
  }

  for (const locale of locales) {
    const ui = messages[locale].ui;
    await check(`${name} video ${locale}`, async () => {
      const { context, page, errors } = await open(browser, { locale, width: 1440, theme: 'light', path: `/projects/${slug}` });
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
        await captions.click();
        assert.equal(await captions.getAttribute('aria-pressed'), 'true');
        assert.equal(await video.evaluate(v => v.textTracks[0].mode), 'showing');
        await page.waitForFunction(() => document.querySelector('video[data-showcase-video]').textTracks[0].cues?.length === 14, null, { timeout: 10000 });
      }
      await page.getByText(ui.transcript).click();
      assert.equal(await page.locator('[data-showcase-controls] details p').count(), 14);
      assert.deepEqual(errors, []);
      await context.close();

      const reduced = await open(browser, { locale, width: 390, theme: 'dark', path: `/projects/${slug}`, reducedMotion: 'reduce' });
      const still = reduced.page.locator('video[data-showcase-video]');
      if (state.h264) {
        const start = reduced.page.getByRole('button', { name: `${ui.playVideo} 0:47` });
        await start.waitFor();
        const paused = await still.evaluate(v => ({ paused: v.paused, time: v.currentTime, controls: v.controls, poster: v.getAttribute('poster') }));
        assert.ok(paused.paused && paused.time === 0 && !paused.controls && paused.poster.endsWith(`/${locale}.jpg`), JSON.stringify(paused));
        await start.click();
        await reduced.page.waitForFunction(() => !document.querySelector('video[data-showcase-video]').paused, null, { timeout: 20000 });
        assert.equal(await start.count(), 0);
      }
      assert.deepEqual(reduced.errors, []);
      await reduced.context.close();
      result.video[locale] = { outcome, reducedMotion: state.h264 ? 'poster + play button, starts on click' : 'not playable in this build' };
    });
  }

  for (const width of widths) {
    await check(`${name} ko wrap ${width}`, async () => {
      const { context, page } = await open(browser, { locale: 'ko', width, theme: 'light', path: `/projects/${slug}`, reducedMotion: 'reduce' });
      await loadLazy(page);
      const found = await page.evaluate(() => {
        const bad = []; let checked = 0;
        for (const el of document.querySelectorAll('[data-showcase] :is(h1,h2,h3,p,figcaption)')) {
          if (el.closest('[data-showcase-controls]')) continue;
          checked++;
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let node; (node = walker.nextNode());) for (const m of node.data.matchAll(/\S+/g)) {
            const range = document.createRange(); range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
            if (new Set([...range.getClientRects()].map(r => Math.round(r.top))).size > 1) bad.push(m[0]);
          }
        }
        return { checked, split: bad };
      });
      result.wrap[width] = found;
      assert.ok(found.checked > 25);
      assert.deepEqual(found.split, []);
      await context.close();
    });
  }

  await check(`${name} ko text`, async () => {
    const { context, page } = await open(browser, { locale: 'ko', width: 1440, theme: 'light', path: `/projects/${slug}`, reducedMotion: 'reduce' });
    const text = await page.evaluate(() => {
      const copy = document.querySelector('[data-showcase]').cloneNode(true);
      copy.querySelectorAll('[data-showcase-controls], .sr-only').forEach(e => e.remove());
      // Phrase spans are inline-block; Firefox/WebKit innerText drops the space at their line break.
      copy.querySelectorAll('h1 span').forEach(e => e.replaceWith(e.textContent));
      copy.style.position = 'absolute'; document.body.append(copy);
      const value = copy.innerText; copy.remove(); return value;
    });
    const seen = text.split('\n').map(x => x.trim()).filter(Boolean).flatMap(sentences);
    const isFigure = x => /^\d+(\/\d+)?$/.test(x);
    const diff = { missing: approved.filter(x => !seen.includes(x)), extra: seen.filter(x => !approved.includes(x) && !isFigure(x)) };
    result.text = diff;
    assert.deepEqual(diff.missing, []);
    assert.deepEqual(diff.extra.sort(), [...permittedExtras].sort());
    await context.close();
  });

  if (name === 'chromium') {
    for (const locale of locales) for (const width of widths) for (const theme of themes) await check(`screens ${locale} ${width} ${theme}`, async () => {
      for (const [label, path] of [['showcase', `/projects/${slug}`], ['projects', '/projects']]) {
        const { context, page } = await open(browser, { locale, width, theme, path, reducedMotion: process.env.SHOWCASE_CHANNEL ? 'no-preference' : 'reduce' });
        await loadLazy(page);
        await page.evaluate(() => { const v = document.querySelector('video'); if (v && !v.paused) { v.pause(); v.currentTime = 1; } });
        await page.waitForTimeout(300);
        await page.screenshot({ path: join(evidence, 'screens', `${label}-${locale}-${width}-${theme}.png`), fullPage: true });
        await context.close();
      }
    });
  }
  await browser.close();
}

report.finishedAt = new Date().toISOString();
writeFileSync(join(evidence, 'report.json'), JSON.stringify(report, null, 2));
server?.kill();
console.log(JSON.stringify({ evidence, failures: report.failures.length, browsers: Object.fromEntries(Object.entries(report.browsers).map(([k, v]) => [k, { version: v.version, video: v.video, text: v.text }])) }, null, 1));
assert.equal(report.failures.length, 0, `${report.failures.length} showcase checks failed; see ${evidence}/report.json`);
