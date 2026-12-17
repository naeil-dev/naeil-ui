import { test, expect } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { measureNaeilPage } from '../src/components/naeil-page-measure';
import { assessNaeilPage } from '../bin/conformance-runtime.mjs';
const exec = promisify(execFile);
const route = (service: string, locale = 'en', suffix = '') => `/iframe.html?id=brand-naeilserviceshell--${service}&viewMode=story&shellLocale=${locale}${suffix}`;
async function cli(origin: string, routes: string[], extra: string[] = []) {
  try {
    const result = await exec(process.execPath, ['bin/naeil-ui-conformance.mjs', '--service', 'estimate', '--url', origin, '--routes', routes.join(','), ...extra], {cwd: process.cwd(), timeout: 90000});
    return {...result, code: 0};
  } catch (error) {
    const failure = error as {code: number; stdout: string; stderr: string};
    return failure;
  }
}
for (const locale of ['ko', 'ja', 'en']) test(`runtime CLI measures real shell / ${locale}`, async ({baseURL}) => {
  test.setTimeout(90000);
  const result = await cli(baseURL!, [route('estimate', locale), route('estimate', locale, '&shellLong')]);
  expect(result.code, result.stdout + result.stderr).toBe(0);
  expect(result.stdout).toContain('8 checks, 0 failures');
  expect(result.stdout).toMatch(/Pretendard|Noto Sans JP/);
  expect(result.stdout).toContain('1440×900');
  expect(result.stdout).toContain('390×844');
});
test('runtime CLI enforces route-specific no-footer and reports actual divergence', async ({baseURL}) => {
  test.setTimeout(90000);
  const login = route('estimate', 'en', '&noFooter');
  const accepted = await cli(baseURL!, [route('estimate'), login], ['--no-footer', login]);
  expect(accepted.code, accepted.stdout + accepted.stderr).toBe(0);
  const rejected = await cli(baseURL!, [login]);
  expect(rejected.code, rejected.stdout + rejected.stderr).toBe(1);
  expect(rejected.stdout).toContain('footer count: 0');
  const broken = await cli(baseURL!, [route('runtime-violation')]);
  expect(broken.code, broken.stdout + broken.stderr).toBe(1);
  expect(broken.stdout).toContain('body font-size: 14');
});
test('runtime CLI swaps page rhythm for workspace assertions on --workspace routes', async ({baseURL}) => {
  test.setTimeout(120000);
  const deck = (suffix = '') => `/iframe.html?id=brand-naeilserviceshell--deck-workspace-layout&viewMode=story&shellLocale=ko${suffix}`;
  // Includes the server-rendered island variant (display:contents wrapper + .ui-workspace-body).
  const accepted = await cli(baseURL!, [deck(), deck('&island')], ['--service', 'deck', '--workspace', `${deck()},${deck('&island')}`]);
  expect(accepted.code, accepted.stdout + accepted.stderr).toBe(0);
  expect(accepted.stdout).toContain('8 checks, 0 failures');
  // Not recorded as a workspace: page rhythm applies and the layout mismatch is reported.
  const unmarked = await cli(baseURL!, [deck()], ['--service', 'deck']);
  expect(unmarked.code, unmarked.stdout + unmarked.stderr).toBe(1);
  expect(unmarked.stdout).toContain('shell layout: workspace (expected page)');
  // A page-layout screen recorded as a workspace fails the other way.
  const page = route('estimate');
  const wrong = await cli(baseURL!, [page], ['--workspace', page]);
  expect(wrong.code, wrong.stdout + wrong.stderr).toBe(1);
  expect(wrong.stdout).toContain('shell layout: page (expected workspace)');
  // Panels that do not scroll push the page past the viewport.
  const overflow = deck('&workspaceOverflow');
  const scrolled = await cli(baseURL!, [overflow], ['--service', 'deck', '--workspace', overflow]);
  expect(scrolled.code, scrolled.stdout + scrolled.stderr).toBe(1);
  expect(scrolled.stdout).toContain('page scroll height');
});
test('real shell login pages need an explicit runtime account exception', async ({baseURL}) => {
  test.setTimeout(90000);
  const login=route('estimate','en','&shellAuth=out&noFooter&loginPage');
  const accepted=await cli(baseURL!,[login],['--no-footer',login,'--no-account',login]);
  expect(accepted.code,accepted.stdout+accepted.stderr).toBe(0);
  const rejected=await cli(baseURL!,[login],['--no-footer',login]);
  expect(rejected.code).toBe(1); expect(rejected.stdout).toContain('header account count: 0');
});
test('exported measurement function is serializable and observes DOM changes', async ({page}, info) => {
  await page.goto(route('estimate'));
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(async () => assessNaeilPage(await page.evaluate(measureNaeilPage), {service: 'estimate'})).toEqual([]);
  await page.evaluate(() => {
    document.body.style.fontSize = '14px';
    document.querySelector('main')!.append(Object.assign(document.createElement('div'), {hidden: true}));
  });
  const values = await page.evaluate(measureNaeilPage);
  expect(values.renderedFonts.status).toBe('not measured');
  await info.attach('page-measurements', {body: JSON.stringify(values), contentType:'application/json'});
  // Firefox can return 95.999969px after the frame adds a fractional flex size.
  // Keep the same sub-pixel tolerance as the frame/chrome geometry assertions.
  expect(values.contentFooter).toBeGreaterThanOrEqual(95.5); // hidden trailing elements cannot hide the final content block
  expect(assessNaeilPage(values, {service: 'estimate'})).toContain('body font-size: 14 (expected 16)');
});

for (const recovers of [true, false]) test(`artwork HTTP 403 retry ${recovers ? 'recovers' : 'remains a failure'}`, async ({page}) => {
  const {createServer} = await import('node:http');
  const {readFileSync} = await import('node:fs');
  const {observeArtworkResponses, waitForLiveArtwork} = await import('../scripts/live-artwork');
  let requests = 0;
  const server = createServer((_, response) => {
    requests++;
    if (!recovers || requests === 1) response.writeHead(403, {'retry-after':'0', 'cache-control':'no-store'}).end('Temporary challenge');
    else response.writeHead(200, {'content-type':'image/svg+xml'}).end(readFileSync('brand/naeil/1.1.1/icons/favicon.svg'));
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const address = server.address(); if (!address || typeof address === 'string') throw Error('No local server');
    const responses = observeArtworkResponses(page);
    await page.setContent(`<img src="http://127.0.0.1:${address.port}/art.svg">`);
    if (recovers) {
      await waitForLiveArtwork(page.locator('img'), responses);
      expect(await page.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      expect(requests).toBe(2);
    } else {
      await expect(waitForLiveArtwork(page.locator('img'), responses)).rejects.toThrow('HTTP 403 after 3 attempts');
      expect(requests).toBe(3);
    }
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); }
});

test('short and long shells pass; removing fill and overriding body line-height fail', async ({page}) => {
  async function open(suffix = '') {
    await page.goto(route('estimate', 'en', suffix));
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.evaluate(() => document.fonts.ready);
  }
  for (const suffix of ['', '&shellLong']) {
    await open(suffix);
    expect(assessNaeilPage(await page.evaluate(measureNaeilPage), {service:'estimate'})).toEqual([]);
  }
  await open();
  await page.addStyleTag({content: '.ui-service-shell { min-height: 0 !important; }'});
  expect(assessNaeilPage(await page.evaluate(measureNaeilPage), {service:'estimate'})).toEqual(expect.arrayContaining([expect.stringContaining('footer → viewport bottom')]));
  await open();
  await page.addStyleTag({content: 'body { line-height: 24px !important; }'});
  expect(assessNaeilPage(await page.evaluate(measureNaeilPage), {service:'estimate'})).toContain('body line-height: 24 (expected 25)');
  await open('&noFooter');
  await page.addStyleTag({content: '.ui-service-shell { min-height: 0 !important; }'});
  expect(assessNaeilPage(await page.evaluate(measureNaeilPage), {service:'estimate',noFooter:true})).toEqual(expect.arrayContaining([expect.stringContaining('main bottom')]));
});
