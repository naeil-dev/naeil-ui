// Throwaway: repeats the "screens" step of showcase-acceptance.mjs and records where it stops.
import { spawn, execSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { chromium } from '@playwright/test';
const seconds = +process.argv[2], LIMIT = 40000, out = 'test-results/hang'; mkdirSync(out, { recursive: true });
const note = x => { const s = new Date().toISOString() + ' ' + (typeof x === 'string' ? x : JSON.stringify(x)); console.log(s); appendFileSync(out + '/log.txt', s + '\n'); };
const sh = c => { try { return execSync(c, { encoding: 'utf8', timeout: 8000, maxBuffer: 1e8 }); } catch (e) { return 'failed: ' + e.message.slice(0, 200); } };
const port = 3300 + Math.floor(Math.random() * 500), base = `http://127.0.0.1:${port}`;
const server = spawn('pnpm', ['exec', 'next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore' });
for (let i = 0; i < 120; i++) { try { if ((await fetch(base + '/api/health')).status < 500) break; } catch {} await new Promise(r => setTimeout(r, 500)); }
const cap = (p, ms, why = 'HANG') => { let t; return Promise.race([p, new Promise((_, r) => { t = setTimeout(() => r(new Error(why)), ms); })]).finally(() => clearTimeout(t)); };
let browser = await chromium.launch(); note('browser ' + browser.version());
const end = Date.now() + seconds * 1000; let loads = 0, hangs = 0, slow = {};
const jobs = []; for (const locale of ['ko', 'en', 'ja']) for (const width of [1440, 390]) for (const theme of ['light', 'dark']) for (const path of ['/projects/co-storm-lab', '/projects/jev', '/projects']) jobs.push({ locale, width, theme, path });
while (Date.now() < end) for (const { locale, width, theme, path } of jobs) {
  if (Date.now() > end) break;
  let step = 'newContext', page, context; const req = new Map(), events = [], t0 = Date.now(), mark = s => { const t = Date.now(); slow[step] = Math.max(slow[step] || 0, t - (mark.t ?? t0)); mark.t = t; step = s; }; mark.t = t0;
  try {
    await cap((async () => {
      context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
      mark('addCookies'); await context.addCookies([{ name: 'naeil_theme_v1', value: theme, url: base }]);
      mark('route'); await context.route('https://naeil.dev/images/whale.png', r => r.fulfill({ path: 'public/images/whale.png' }));
      mark('newPage'); page = await context.newPage();
      for (const e of ['request', 'response', 'requestfinished', 'requestfailed']) page.on(e, r => { const u = r.url(); req.set(u, (req.get(u) ?? '') + ' ' + e + '@' + (Date.now() - t0)); });
      page.on('crash', () => events.push('crash')); page.on('pageerror', e => events.push('error ' + e.message)); page.on('console', m => events.push('console ' + m.text().slice(0, 200)));
      mark('goto'); await page.goto(base + (locale === 'en' ? '' : '/' + locale) + path);
      mark('networkidle'); await page.waitForLoadState('networkidle');
      mark('theme'); await page.evaluate(() => document.documentElement.classList.contains('dark'));
      mark('loadLazy'); await page.evaluate(async () => {
        window.__at = 'eager'; window.__late = 0; new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.tagName === 'IMG' || n.querySelector?.('img')) window.__late++; }).observe(document, { subtree: true, childList: true });
        for (const img of document.images) img.loading = 'eager';
        for (let y = 0; y < document.body.scrollHeight; y += 500) { window.__at = 'scroll ' + y; scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
        scrollTo(0, 0); window.__at = 'images';
        await Promise.all([...document.images].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; }))); window.__at = 'done';
      });
      mark('pause'); await page.evaluate(() => { const v = document.querySelector('video'); if (v && !v.paused) { v.pause(); v.currentTime = 1; } });
      mark('wait'); await page.waitForTimeout(300);
      mark('screenshot'); await page.screenshot({ path: '/tmp/shot.png', fullPage: true });
      mark('close'); await context.close(); mark('end');
    })(), LIMIT);
  } catch (error) {
    hangs++; note({ STOPPED: step, error: error.message.split('\n')[0], after: Date.now() - t0, loads, locale, width, theme, path, events });
    const state = page && await cap(page.evaluate(() => ({ at: window.__at, late: window.__late, ready: document.readyState, seen: document.visibilityState, fonts: document.fonts.status, images: [...document.images].map(i => [i.src, i.loading, i.complete, i.naturalWidth, i.checkVisibility(), i.isConnected]).filter(i => !i[2]) })), 8000, 'page does not answer').catch(e => e.message.split('\n')[0]);
    note({ state, asked: state?.images?.map(i => [i[0], req.get(i[0]) ?? 'NEVER SENT']) });
    note({ openRequests: [...req].filter(([, e]) => !/finished|failed/.test(e)) });
    for (const u of state?.images?.map(i => i[0]).slice(0, 2) ?? [base + '/api/health']) note('server says ' + await cap(fetch(u).then(r => r.status + ' ' + r.headers.get('content-length')), 8000, 'no answer').catch(e => e.message));
    const c2 = await cap(browser.newContext().then(async c => { const p = await c.newPage(); await p.goto(base + '/ko/projects/co-storm-lab'); await c.close(); return 'ok'; }), 15000, 'no').catch(e => e.message); note('a new page in the same browser: ' + c2);
    note(sh("ps -eo pid,ppid,stat,pcpu,time,wchan:24,args --sort=-pcpu | cut -c1-190 | head -25")); note(sh('free -m; cat /proc/loadavg; df -h /dev/shm | tail -1'));
    note(sh("for p in $(pgrep -f 'type=renderer|type=gpu-process'); do echo \"== $p $(tr '\\0' ' ' </proc/$p/cmdline | grep -o 'type=[a-z-]*' | head -1)\"; for t in /proc/$p/task/*; do echo \"$(cat $t/comm) $(cut -d' ' -f3,14,15 $t/stat 2>/dev/null) $(cat $t/wchan 2>/dev/null)\"; done | sort | uniq -c | sort -rn | head -12; done"));
    await cap(browser.close(), 10000, 'browser.close hangs').catch(e => note(e.message)); browser = await chromium.launch();
    if (hangs >= 4) break;
  }
  loads++;
}
note({ loads, hangs, slowestMs: slow }); server.kill(); process.exit(0);
