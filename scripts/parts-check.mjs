// Captures and checks the product-page parts at 1440/390, light/dark.
//   node scripts/parts-check.mjs --group 01-hero          one group (starts its own dev server)
//   node scripts/parts-check.mjs --part 11 --part 11b     only these parts
//   PARTS_BASE=http://127.0.0.1:3471 node scripts/parts-check.mjs --group 02-why   use a running server
//   --out <dir>       default test-results/parts; files go to <dir>/<group>/
//   --no-shots        checks only
// Per part and condition: it renders, no page error, no missing picture, nothing wider
// than the screen, axe finds nothing. A group's optional behaviour.mjs is run once per part.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const { values: args } = parseArgs({ options: {
  group: { type: 'string', multiple: true }, part: { type: 'string', multiple: true },
  out: { type: 'string', default: 'test-results/parts' }, 'no-shots': { type: 'boolean' },
} });
const root = 'src/app/[locale]/(content)/projects/parts';
const inventory = JSON.parse(readFileSync(join(root, 'inventory.json'), 'utf8'));
const path = '/ko/projects/parts';
const conditions = [1440, 390].flatMap(width => ['light', 'dark'].map(theme => ({ width, theme })));

let server, base = process.env.PARTS_BASE;
if (!base) {
  const port = 3500 + Math.floor(Math.random() * 400);
  base = `http://127.0.0.1:${port}`;
  server = spawn('node_modules/.bin/next', ['dev', '-p', String(port), '-H', '127.0.0.1'], {
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {
      ...process.env, NAEIL_PARTS_GALLERY: '1',
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:55431',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'fixture-anon',
    },
  });
  process.on('exit', () => server.kill());
  for (let i = 0; ; i++) {
    try { if ((await fetch(base + '/api/health')).status < 500) break; } catch { /* starting */ }
    assert.ok(i < 120 && server.exitCode === null, 'next dev did not start; if one already runs here, pass PARTS_BASE');
    await new Promise(r => setTimeout(r, 500));
  }
}

const failures = [];
const fail = (where, error) => { failures.push({ where, error }); console.error('FAIL', where, error); };
// The ordinary Chrome build plays the H.264 films; Playwright's own Chromium does not.
const browser = await chromium.launch({ channel: process.env.PARTS_CHANNEL || 'chrome' });

async function open(url, { width, theme, motion = 'reduce' }) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 600, hasTouch: width < 600, colorScheme: theme, reducedMotion: motion, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addCookies([{ name: 'naeil_theme_v1', value: theme, url: base }]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const response = await page.goto(base + url, { waitUntil: 'load' });
  assert.equal(response.status(), 200, url);
  return { context, page, errors };
}

// Which parts exist comes from the gallery itself, so a second layout ("11b") is included.
const index = await open(path, { width: 1440, theme: 'light' });
const built = await index.page.locator('[data-parts=all] [data-part]').evaluateAll(nodes => nodes.map(node => node.dataset.part));
await index.context.close();
const groupOf = label => inventory.parts[parseInt(label) - 1].group;
const wanted = built.filter(label => (!args.group || args.group.includes(groupOf(label))) && (!args.part || args.part.includes(label)));
for (const label of args.part ?? []) if (!built.includes(label)) fail(label, 'not built');
assert.ok(wanted.length, 'no built part matches');

const file = (label, { width, theme }) => join(resolve(args.out), groupOf(label), `${label.replace(/^\d+/, n => n.padStart(3, '0'))}-${inventory.parts[parseInt(label) - 1].id}-${width}-${theme}.png`);

async function check({ page, errors }, label, condition) {
  const where = `${label} ${condition.width} ${condition.theme}`;
  errors.length = 0;
  await page.goto(`${base}${path}?part=${label}`, { waitUntil: 'load' });
  {
    const part = page.locator(`[data-part="${label}"]`);
    // Changing the page before React takes over would look like a hydration error.
    await part.locator('section').first().evaluate(async node => { for (let i = 0; i < 200 && !Object.keys(node).some(key => key.startsWith('__react')); i++) await new Promise(r => setTimeout(r, 50)); });
    await page.addStyleTag({ content: '[data-naeil-header], nextjs-portal { visibility: hidden !important }' });
    // Scroll through once so lazy pictures load and on-screen effects reach their end.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 450) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
      scrollTo(0, 0);
      await document.fonts.ready;
      // A lazy picture beyond a sideways scroller would otherwise never load, and never settle.
      const pictures = [...document.images].filter(img => img.checkVisibility());
      for (const img of pictures) img.loading = 'eager';
      await Promise.race([Promise.all(pictures.map(img => img.decode().catch(() => {}))), new Promise(r => setTimeout(r, 8000))]);
    });
    const found = await part.evaluate(node => {
      const wide = [];
      for (const el of node.querySelectorAll('*')) {
        if (!el.checkVisibility()) continue;
        const { left, right, width } = el.getBoundingClientRect();
        if (width <= 1 || (right <= innerWidth + 1 && left >= -1)) continue;
        // Content inside a scroller or a deliberately cropped box does not widen the page.
        let parent = el.parentElement, clipped = false;
        while (parent && parent !== node) { if (getComputedStyle(parent).overflowX !== 'visible') { clipped = true; break; } parent = parent.parentElement; }
        if (!clipped) wide.push(`${el.tagName}.${el.className}`.slice(0, 80));
      }
      return {
        height: node.getBoundingClientRect().height, text: node.innerText.trim().length, wide: wide.slice(0, 5),
        pageWide: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        missing: [...node.querySelectorAll('img')].filter(img => img.checkVisibility() && !img.naturalWidth).map(img => img.src),
        posters: [...node.querySelectorAll('video')].filter(video => video.error).map(video => video.src),
      };
    });
    if (found.height < 80 || !found.text) fail(where, `empty: ${JSON.stringify(found)}`);
    if (found.wide.length || found.pageWide) fail(where, `wider than the screen: ${found.wide.join(', ')}`);
    if (found.missing.length || found.posters.length) fail(where, `missing media: ${[...found.missing, ...found.posters].join(', ')}`);
    const { violations } = await new AxeBuilder({ page }).include(`[data-part="${label}"]`).analyze();
    if (violations.length) fail(where, 'axe: ' + violations.map(v => `${v.id} (${v.nodes.slice(0, 3).map(n => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join('; ')})`).join(', '));
    if (!args['no-shots']) {
      const box = await part.boundingBox();
      const ruler = await page.evaluate(() => document.querySelector('main').getBoundingClientRect().right); // without the scrollbar gutter
      await page.screenshot({ path: file(label, condition), fullPage: true, animations: 'disabled', clip: { x: 0, y: box.y, width: ruler, height: box.height } });
    }
    if (errors.length) fail(where, `console: ${errors.join(' | ').slice(0, 400)}`);
  }
}

const behaviourJobs = [];
for (const group of new Set(wanted.map(groupOf))) {
  mkdirSync(join(resolve(args.out), group), { recursive: true });
  const script = join(root, 'groups', group, 'behaviour.mjs');
  if (!existsSync(script)) continue;
  // export default { "<inventory id>": async (page, part) => { ...assertions } }; runs with motion on.
  const { default: behaviours } = await import(pathToFileURL(resolve(script)));
  for (const label of wanted.filter(l => groupOf(l) === group)) {
    const run = behaviours[inventory.parts[parseInt(label) - 1].id + (label.endsWith('b') ? ':b' : '')];
    if (run) behaviourJobs.push([`${label} behaviour`, async () => {
      const { context, page, errors } = await open(`${path}?part=${label}`, { width: 1440, theme: 'light', motion: 'no-preference' });
      try { await run(page, page.locator(`[data-part="${label}"]`)); assert.deepEqual(errors, []); } finally { await context.close(); }
    }]);
  }
}
const started = Date.now(), total = wanted.length * conditions.length + behaviourJobs.length;
// One browser page per condition, so at most four parts render at the same time.
await Promise.all(conditions.map(async condition => {
  const tab = await open(`${path}?part=${wanted[0]}`, condition);
  for (const label of wanted) await check(tab, label, condition).catch(error => fail(`${label} ${condition.width} ${condition.theme}`, error.message.slice(0, 600)));
  await tab.context.close();
}));
await Promise.all([0, 1, 2].map(async () => {
  for (let job; (job = behaviourJobs.shift());) await job[1]().catch(error => fail(job[0], error.message.slice(0, 600)));
}));

if (!args['no-shots']) for (const group of new Set(wanted.map(groupOf))) {
  const dir = join(resolve(args.out), group);
  const shots = readdirSync(dir).filter(name => name.endsWith('.png')).sort();
  const labels = [...new Set(shots.map(name => name.slice(0, name.search(/-(1440|390)-/))))];
  const cell = (name, width) => shots.includes(name) ? `<img src="${pathToFileURL(join(dir, name))}" width="${width}">` : '';
  const html = `<style>body{font:600 22px system-ui;margin:24px;background:#d9dbe1;width:2060px}section{margin-bottom:36px}div{display:flex;gap:12px;align-items:flex-start;margin-top:8px}</style><h1>${inventory.groups.find(g => g.slug === group).name}</h1>`
    + labels.map(label => `<section>${label.replace(/^0+/, '')} ${inventory.parts[parseInt(label) - 1].name}<div>${cell(`${label}-1440-light.png`, 780)}${cell(`${label}-1440-dark.png`, 780)}${cell(`${label}-390-light.png`, 220)}${cell(`${label}-390-dark.png`, 220)}</div></section>`).join('');
  writeFileSync(join(dir, 'sheet.html'), html);
  const page = await browser.newPage({ viewport: { width: 2108, height: 1000 } });
  await page.goto(String(pathToFileURL(join(dir, 'sheet.html'))));
  await page.screenshot({ path: join(dir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 82 });
  await page.close();
}
await browser.close();
server?.kill();
console.log(`${wanted.length} parts, ${total} runs, ${Math.round((Date.now() - started) / 1000)}s, ${failures.length} failures${args['no-shots'] ? '' : `, captures in ${resolve(args.out)}`}`);
process.exitCode = failures.length ? 1 : 0;
