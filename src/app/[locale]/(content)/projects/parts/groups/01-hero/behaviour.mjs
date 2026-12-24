// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const playing = part => part.locator('video').evaluate(video => !video.paused && video.currentTime > 0);
async function until(check, message) {
  for (let i = 0; i < 100; i++) { if (await check()) return; await new Promise(r => setTimeout(r, 100)); }
  assert.fail(message);
}

const checks = {
  async 'hero-split'(page, part) {
    await part.locator('video').scrollIntoViewIfNeeded();
    await until(() => playing(part), 'loop did not start');
    await part.getByRole('button', { name: '영상 멈추기' }).click();
    await until(async () => !(await playing(part)), 'loop did not pause');
  },
  // The site's own film has the same buttons in every language, so the finished page passes their names.
  async 'hero-video'(page, part, ui = { soundOn: '소리 켜기', captions: '자막', pause: '일시 정지' }) {
    await until(() => playing(part), 'film did not start');
    await part.getByRole('button', { name: ui.soundOn }).click();
    assert.equal(await part.locator('video').evaluate(video => video.muted), false);
    await part.getByRole('button', { name: ui.captions }).press('Enter');
    assert.equal(await part.locator('video').evaluate(video => video.textTracks[0].mode), 'showing');
    await part.getByRole('button', { name: ui.pause }).press('Enter');
    await until(async () => !(await playing(part)), 'film did not pause');
  },
  // Only a page that folds the report has these buttons; showcase-acceptance.mjs counts them there.
  async 'hero-result'(page, part) {
    for (const button of await part.locator('button[aria-expanded]').all()) {
      const content = page.locator(`[id="${await button.getAttribute('aria-controls')}"] > *`);
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      assert.ok(await content.isHidden(), 'the content should start closed');
      await button.press('Enter');
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      assert.ok(await content.isVisible(), 'Enter should open the content');
      await button.press('Space');
      assert.ok(await content.isHidden(), 'Space should close it');
      await button.click();
      assert.ok(await content.isVisible(), 'a click should open it');
    }
  },
  async 'hero-input'(page, part) {
    const box = part.getByLabel('토론 기록에서 찾기').locator('input');
    const answer = part.locator('[aria-live]');
    for (const [question, expected] of [['C-UB를 바꿔야 하는 이유', /교체가 기본 방침/], ['아직 모르는 것', /미확정/], ['어떤 문서를 썼나요', /12곳/], ['C-U는 뭐예요', /UWB만/], ['점심 메뉴', /찾지 못했어요/]]) {
      await box.fill(question);
      await box.press('Enter');
      assert.match(await answer.innerText(), expected, question);
    }
  },
  async 'hero-live-demo'(page, part) {
    const shown = () => part.locator('[data-state=active] [data-on=true]').count();
    await part.getByRole('tablist').scrollIntoViewIfNeeded();
    await part.getByRole('tabpanel').evaluate(node => node.scrollIntoView({ block: 'center' }));
    await until(async () => await shown() === 3, 'the first demo did not finish');
    await part.getByRole('tab', { name: '단추' }).press('ArrowRight');
    await until(async () => await part.getByRole('tab', { name: '입력칸' }).getAttribute('aria-selected') === 'true', 'arrow key did not change the tab');
    await until(async () => await shown() === 3, 'the second demo did not finish');
  },
  async 'hero-install'(page, part) {
    await part.getByRole('radio', { name: 'pnpm' }).press('ArrowRight');
    await part.getByRole('button', { name: '복사' }).click();
    await until(async () => (await part.getByRole('status').innerText()) === '복사했어요', 'no copy message');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'npm install @naeil/ui');
  },
  async 'hero-chat'(page, part) {
    const shown = () => part.locator('li[data-on=true]').count();
    await part.locator('ol').scrollIntoViewIfNeeded();
    await until(async () => await shown() === 4, 'the conversation did not finish');
    await part.getByRole('button', { name: '처음부터 보기' }).click();
    assert.ok(await shown() < 4);
  },
};
export default checks;
