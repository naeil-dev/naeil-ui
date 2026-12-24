// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

async function until(check, message) {
  for (let i = 0; i < 100; i++) { if (await check()) return; await new Promise(r => setTimeout(r, 100)); }
  assert.fail(message);
}
const button = (scope, name) => scope.getByRole('button', { name });
/** Both states of a pause button, measured on the thing that moves. */
async function flows(part, selector) {
  const mover = part.locator(selector).first();
  const at = () => mover.evaluate(node => getComputedStyle(node).transform);
  const wait = () => new Promise(r => setTimeout(r, 300));
  let was = await at(); await wait();
  assert.notEqual(await at(), was, 'it does not move');
  await button(part, '흐름 멈추기').click();
  await button(part, '다시 흐르기').waitFor();
  await wait(); // let the paused style reach the screen before measuring
  was = await at(); await wait();
  assert.equal(await at(), was, 'it does not pause');
  await button(part, '다시 흐르기').click();
  await wait();
  assert.notEqual(await at(), was, 'it does not resume');
}

const checks = {
  async 'demo-video'(page, part) {
    const film = part.locator('video');
    const at = () => film.evaluate(video => video.currentTime);
    await button(part, '소리와 함께 재생').click();
    await until(async () => await at() > 0.2, 'the film did not start');
    assert.equal(await film.evaluate(video => video.muted), false);
    const scene = button(part, /앞의 답을 다시 물어요/);
    await scene.click();
    await until(async () => await at() >= 32.2, 'the scene did not open');
    await until(async () => await scene.getAttribute('aria-current') === 'true', 'the scene is not marked');
    await film.evaluate(video => video.pause());
  },
  async 'embedded-demo'(page, part) {
    await part.getByRole('radio', { name: '예약 하루 전 알림을 보낼까?' }).check({ force: true });
    await part.getByRole('heading', { level: 3, name: '예약 하루 전 알림을 보낼까?' }).waitFor();
    const result = part.locator('[aria-live]');
    const seen = new Set();
    for (const radio of (await part.getByRole('radio').all()).slice(2)) { await radio.check(); seen.add(await result.innerText()); }
    assert.equal(seen.size, 4, 'every method has its own picture and words');
    await button(part, '크게 열기').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio', { name: '전문가끼리 토론' }).check();
    await page.keyboard.press('Escape');
    await until(async () => await dialog.count() === 0, 'the dialog did not close');
  },
  async 'sample-dialogue'(page, part) {
    const lines = () => part.getByRole('tabpanel').innerText();
    const first = await lines();
    await part.getByRole('tab', { name: '정말 바꿔야 할까?' }).press('ArrowDown');
    await until(async () => await lines() !== first, 'the arrow key did not change the lines');
    await part.getByRole('tab', { name: '이대로 승인해도 될까?' }).click();
    assert.match(await lines(), /발언 1[12]/);
  },
  async 'sample-result'(page, part) {
    const more = part.locator('[data-note=next]');
    assert.equal((await more.boundingBox()).height, 0);
    await button(part, '보고서 더 펼치기').click();
    await until(async () => (await more.boundingBox()).height > 100, 'the report did not open');
    assert.equal(await more.evaluate(node => node.inert), false);
    await button(part, '보고서 접기').click();
    await until(async () => (await more.boundingBox()).height === 0, 'the report did not close');
  },
  async 'example-gallery'(page, part) {
    await part.getByRole('radio', { name: '모임' }).check({ force: true });
    assert.equal(await part.getByRole('listitem').count(), 1);
    await button(part, /아침 커피 모임/).click();
    const dialog = page.getByRole('dialog');
    await button(dialog, '다음 장').click();
    await button(dialog, '다음 장').click();
    assert.match(await dialog.innerText(), /3장 가운데 3장/);
    assert.equal(await button(dialog, '다음 장').isDisabled(), true);
  },
  'shot-wall': (page, part) => flows(part, '[inert] > div'),
  async 'photo-gallery'(page, part) {
    const picture = () => part.getByRole('img').first().getAttribute('alt');
    const first = await picture();
    await button(part, '다음 화면').click();
    await until(async () => await picture() !== first, 'the next screen did not show');
    await button(part, '이전 화면').click();
    await button(part, '이전 화면').click();
    assert.equal(await part.getByRole('radio', { name: '내려받기' }).isChecked(), true);
    await button(part, '내려받기 크게 보기').click();
    await page.getByRole('dialog').getByRole('img').waitFor();
  },
  async 'cast-picker'(page, part) {
    const names = new Set();
    for (const face of await part.locator('label').all()) { await face.click(); names.add(await part.getByRole('heading', { level: 3 }).innerText()); }
    assert.equal(names.size, 6);
  },
  async 'calculator'(page, part) {
    const slider = part.getByRole('slider');
    const answer = part.locator('output');
    assert.match(await answer.innerText(), /400,000/);
    await slider.press('ArrowLeft');
    assert.match(await answer.innerText(), /360,000/);
    assert.match(await part.locator('p[role=status]').innerText(), /넘어요/);
    await button(part, '처음 값으로').click();
    assert.match(await part.locator('p[role=status]').innerText(), /안에 들어와요/);
  },
  async 'audio-player'(page, part) {
    const sound = part.locator('audio');
    const at = () => sound.evaluate(audio => audio.currentTime);
    await part.getByRole('radio', { name: '마무리' }).check({ force: true });
    await button(part, '마무리 재생').click();
    await until(async () => await at() > 0.2, 'the sound did not start');
    await button(part, '마무리 멈추기').click();
    await part.getByRole('slider').fill('5');
    assert.ok(Math.abs(await at() - 5) < 0.2, 'the wave does not seek');
  },
  async 'toggle-compare'(page, part) {
    const dark = part.locator('[data-layer="dark"]');
    const edge = () => dark.evaluate(node => parseFloat(getComputedStyle(node).clipPath.match(/polygon\(([\d.]+)/)[1]));
    const first = await edge();
    await part.getByRole('button', { name: '어둡게' }).press('Enter');
    await until(async () => await edge() < first - 40, 'the dark screen did not take over');
    assert.equal(await part.getByRole('button', { name: '어둡게' }).getAttribute('aria-pressed'), 'true');
    await part.getByRole('button', { name: '밝게' }).click();
    await until(async () => await edge() === first, 'the light screen did not come back');
  },
  async 'live-data'(page, part) {
    const first = () => part.locator('ol li').first().innerText();
    await until(async () => /뒤/.test(await first()), 'no next sunset');
    const before = await part.locator('[data-light="dusk"]').getAttribute('d');
    // Three hours later the line has moved without a reload.
    await page.evaluate(() => { const now = Date.now; Date.now = () => now() + 3 * 3_600_000; });
    await until(async () => await part.locator('[data-light="dusk"]').getAttribute('d') !== before, 'the map did not move with the clock');
  },
  async 'prompt-examples'(page, part) {
    await button(part, /주간 회의를 글로 바꿔도 될까/).click();
    await until(async () => (await part.getByRole('status').innerText()) === '복사했어요', 'no copy message');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '주간 회의를 글로 바꿔도 될까?');
  },
  'marquee-text': (page, part) => flows(part, '[data-paused]'),
};
export default checks;
