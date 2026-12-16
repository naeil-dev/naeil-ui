import { mkdtempSync, rmSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { assessNaeilPage, resolveConsumerPlaywright, checkRuntimeConformance } from "../../../../bin/conformance-runtime.mjs";
import type { NaeilPageMeasurements } from "../../../components/naeil-page-measure";
import { naeilIcons } from "../../../naeil-locale/icons.generated";
const roots: string[] = [];
afterEach(() => roots.splice(0).forEach(root => rmSync(root, {recursive: true, force: true})));
const passing = (): NaeilPageMeasurements => ({
  frameCount: 1, viewportHeight: 900, contentBottom: 1000, footerHeight: 100,
  footerBottom: 1196, footerViewportGap: -296, mainBottom: 1096,
  bodyLineHeight: 25, bodyFontFamily: 'Pretendard Variable',
  renderedFonts: {status: 'not measured', reason: 'Unit fixture, no browser'},
  mainCount: 1, ownedMainCount: 1, headerCount: 1, footerCount: 1, accountCount: 1,
  footerMetaTexts: [],
  headerTitle: 48, titleDescription: 12, contentFooter: 96,
  titleSize: 32, titleLineHeight: 42, titleWeight: 600, bodySize: 16, dark: true,
  pageHeaderContent: 32, url: 'https://estimate.example/settings',
  title: "Settings — .naeil estimate", icons: naeilIcons.links.map(link => ({...link})),
  layout: 'page', mainTop: 0, headerBottom: 65, scrollHeight: 1196, workspaceBarCount: 0, titleInWorkspaceBar: false, workspaceBarHeight: null,
});
const workspace = (): NaeilPageMeasurements => ({
  ...passing(), layout: 'workspace', contentBottom: 880, footerHeight: null, footerBottom: null, footerViewportGap: null,
  mainTop: 65, headerBottom: 65, mainBottom: 900, scrollHeight: 900, footerCount: 0, contentFooter: null,
  headerTitle: 16, titleDescription: null, pageHeaderContent: null, titleSize: 16, titleLineHeight: 25,
  workspaceBarCount: 1, titleInWorkspaceBar: true, workspaceBarHeight: 52, title: "Quarterly report — .naeil deck", url: 'https://deck.example/decks/1',
});
describe("runtime conformance measurements", () => {
  it('accepts a workspace route at desktop and mobile widths', () => {
    expect(assessNaeilPage(workspace(), {service: 'deck', workspace: true})).toEqual([]);
    // 390px: the page may scroll; main must still reach the viewport bottom.
    expect(assessNaeilPage({...workspace(), viewportHeight: 844, mainBottom: 1400, scrollHeight: 1400}, {service: 'deck', workspace: true, viewportWidth: 390})).toEqual([]);
    expect(assessNaeilPage({...workspace(), viewportHeight: 844, mainBottom: 600}, {service: 'deck', workspace: true, viewportWidth: 390})).toEqual([expect.stringContaining('main bottom')]);
  });
  it.each([
    ['mainTop', 113, 'header → main'], ['mainBottom', 850, 'main bottom → viewport bottom'], ['scrollHeight', 1200, 'page scroll height'],
    ['titleInWorkspaceBar', false, 'h1 in .ui-workspace-bar'], ['titleInWorkspaceBar', null, 'h1 in .ui-workspace-bar'],
    ['titleSize', 32, 'h1 font-size/line-height'], ['titleLineHeight', 29, 'h1 font-size/line-height'], ['titleWeight', 500, 'h1 weight'],
    ['workspaceBarHeight', 43.5, 'work bar height'], ['workspaceBarHeight', 64.5, 'work bar height'], ['workspaceBarHeight', null, 'work bar height'],
    ['footerCount', 1, 'footer count'], ['layout', 'page', 'shell layout'], ['bodySize', 14, 'body font-size'], ['dark', false, 'fresh html dark'],
  ])('rejects workspace %s = %s', (key, value, message) => {
    expect(assessNaeilPage({...workspace(), [key]: value}, {service: 'deck', workspace: true})).toContainEqual(expect.stringContaining(message));
  });
  it('accepts the bar height range and both title roles', () => {
    for (const workspaceBarHeight of [44, 52, 64]) expect(assessNaeilPage({...workspace(), workspaceBarHeight}, {service: 'deck', workspace: true})).toEqual([]);
    expect(assessNaeilPage({...workspace(), titleSize: 20, titleLineHeight: 29}, {service: 'deck', workspace: true})).toEqual([]);
  });
  it('rejects a workspace shell on a route not recorded with --workspace, and the reverse', () => {
    expect(assessNaeilPage(workspace(), {service: 'deck'})).toContainEqual(expect.stringContaining('shell layout: workspace (expected page)'));
    expect(assessNaeilPage({...passing(), title: 'Settings — .naeil deck'}, {service: 'deck', workspace: true})).toContainEqual(expect.stringContaining('shell layout: page (expected workspace)'));
  });
  it('rejects nonempty owned-shell footer meta while allowing absent/empty meta', () => {
    expect(assessNaeilPage({...passing(), footerMetaTexts: ['v1.2.3']}, {service: 'estimate'}))
      .toContain('footer meta must be empty on owned-service shells: ["v1.2.3"]');
    expect(assessNaeilPage({...passing(), footerMetaTexts: ['', ' \n ']}, {service: 'estimate'})).toEqual([]);
    expect(assessNaeilPage(passing(), {service: 'estimate'})).toEqual([]);
  });
  it('requires an account marker on desktop, allows mobile absence and recorded no-account routes', () => {
    const value={...passing(),accountCount:0};
    expect(assessNaeilPage(value,{service:'estimate',viewportWidth:1440})).toContain('header account count: 0 (expected at least 1)');
    expect(assessNaeilPage(value,{service:'estimate',viewportWidth:390})).toEqual([]);
    expect(assessNaeilPage(value,{service:'estimate',noAccount:true})).toEqual([]);
    expect(assessNaeilPage(passing(),{service:'estimate',noAccount:true})).toEqual([]);
  });
  it("accepts canonical measurements including Next query strings and extra sizes variants", () => {
    const value = passing();
    value.icons = value.icons.map(link => ({...link, href: `${link.href}?build=123`}));
    value.icons.push({...value.icons[1]});
    expect(assessNaeilPage(value, {service: 'estimate'})).toEqual([]);
  });
  it.each([
    ['frameCount', 0], ['bodyLineHeight', 24], ['mainCount', 2], ['ownedMainCount', 0], ['headerCount', 0], ['headerTitle', 47.4], ['headerTitle', null],
    ['titleDescription', 13], ['contentFooter', 95], ['contentFooter', null], ['footerCount', 0],
    ['titleSize', 24], ['titleLineHeight', 40], ['titleWeight', 500], ['bodySize', 14], ['dark', false],
    ['title', 'Wrong service'], ['icons', []], ['pageHeaderContent', 64],
  ])("rejects %s = %s", (key, value) => {
    expect(assessNaeilPage({...passing(), [key]: value}, {service: 'estimate'}).length).toBeGreaterThan(0);
  });
  it("accepts absent descriptions and half-pixel tolerances", () => {
    expect(assessNaeilPage({...passing(), titleDescription: null, pageHeaderContent: null, headerTitle: 48.5, contentFooter: 95.5}, {service: 'estimate'})).toEqual([]);
  });
  it("only accepts a missing footer on the explicitly declared route", () => {
    const value = {...passing(), footerCount: 0, contentFooter: null};
    expect(assessNaeilPage(value, {service: 'estimate'}).length).toBeGreaterThan(0);
    expect(assessNaeilPage(value, {service: 'estimate', noFooter: true})).toEqual([]);
    expect(assessNaeilPage(passing(), {service: 'estimate', noFooter: true}).length).toBeGreaterThan(0);
  });
  it('checks short-page fill independently of the actual footer position', () => {
    const value={...passing(), contentBottom:200, contentFooter:600, footerHeight:100, footerBottom:900, footerViewportGap:0};
    expect(assessNaeilPage(value,{service:'estimate'})).toEqual([]);
    // Removing fill leaves the nominal 96px gap but strands the footer above the bottom.
    expect(assessNaeilPage({...value,contentFooter:96,footerViewportGap:504},{service:'estimate'})).toEqual([expect.stringContaining('footer → viewport bottom')]);
    expect(assessNaeilPage({...value,contentFooter:95},{service:'estimate'})).toEqual([expect.stringContaining('at least 96px')]);
  });
  it('rejects a no-footer main that does not fill the viewport', () => {
    expect(assessNaeilPage({...passing(),footerCount:0,mainBottom:400},{service:'estimate',noFooter:true})).toEqual([expect.stringContaining('main bottom')]);
  });
  it.each([
    {rel: 'icon', href: '/other.svg', type: 'image/svg+xml', sizes: 'any'},
    {rel: 'icon', href: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 32x32'},
    {rel: 'icon', href: 'https://other.example/icon.svg', type: 'image/svg+xml', sizes: 'any'},
    {rel: 'icon', href: '/favicon.ico#v1', type: 'image/x-icon', sizes: '32x32'},
  ])("rejects an alternate icon or browser-preferred large ICO: %s", icon => {
    const value = passing(); value.icons.push(icon);
    expect(assessNaeilPage(value, {service: 'estimate'}).length).toBeGreaterThan(0);
  });
});
it.each([
  {cookies:[{}],origins:[]},
  {cookies:[],origins:[{origin:'not-a-url',localStorage:[]}]},
  {cookies:[],origins:[{origin:'https://estimate.example',localStorage:[{name:'session',value:1}]}]},
])('rejects malformed storage state before resolving or launching Playwright: %s', async state => {
  const root = mkdtempSync(join(tmpdir(), 'shell-invalid-state-')); roots.push(root);
  const path = join(root, 'state.json'); writeFileSync(path, JSON.stringify(state));
  await expect(checkRuntimeConformance({service:'estimate',url:'http://127.0.0.1:1',routes:['/'],app:root,storageState:path})).rejects.toThrow('Cannot read --storage-state');
});
it.each(["playwright", "@playwright/test"])("resolves %s from the consumer and returns an install hint when absent", async name => {
  const root = mkdtempSync(join(tmpdir(), 'shell-runtime-')); roots.push(root);
  await expect(resolveConsumerPlaywright(root)).rejects.toMatchObject({exitCode: 2, message: expect.stringContaining('pnpm add -D @playwright/test')});
  const require = createRequire(import.meta.url);
  mkdirSync(dirname(join(root, 'node_modules', name)), {recursive: true});
  const installed = name === 'playwright' ? createRequire(require.resolve('@playwright/test/package.json')).resolve('playwright/package.json') : require.resolve('@playwright/test/package.json');
  symlinkSync(dirname(installed), join(root, 'node_modules', name));
  expect((await resolveConsumerPlaywright(root)).chromium).toBeDefined();
});

it.each([
  [['--header', 'missing-colon'], '--header requires name:value'],
  [['--expect-status', '/unknown=404'], '--expect-status requires <listed-route>'],
  [['--expect-status', '/=invalid'], '--expect-status requires an HTTP status'],
  [['--expect-status', '/=200', '--expect-status', '/=404'], 'Duplicate --expect-status'],
  [['--allow-redirect', '/=https://other.example/'], '--allow-redirect target must be a local /path'],
  [['--workspace', '/unlisted'], 'Every --workspace route must be listed in --routes'],
  [['--storage-state', '/missing/fixture-state.json'], 'Cannot read --storage-state'],
])('rejects invalid runtime options before launching a browser: %s', (args, message) => {
  const result = spawnSync(process.execPath, ['bin/naeil-ui-conformance.mjs', '--service', 'estimate', '--url', 'http://127.0.0.1:1', '--routes', '/', ...args], {encoding:'utf8'});
  expect(result.status).toBe(1); expect(result.stderr).toContain(message);
});

it("rejects routes that normalize to a foreign origin before launching", async () => {
  await expect(checkRuntimeConformance({service:'estimate',url:'http://127.0.0.1:1',routes:['/\\foreign.example/escaped']})).rejects.toThrow('--routes requires');
});
