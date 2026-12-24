// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async faq(page, part) {
    const item = part.locator('details').nth(2);
    await item.locator('summary').press('Enter');
    assert.ok(await item.locator('p').isVisible(), 'pressing a question should open its answer');
  },
  async 'pricing:b'(page, part) {
    const paid = part.locator('[data-plan=paid]');
    const before = await paid.innerText();
    await part.getByRole('radio').first().press('ArrowRight');
    assert.notEqual(await paid.innerText(), before, 'the price should follow the period');
  },
  async ecosystem(page, part) {
    await part.getByRole('tab').first().focus();
    await page.keyboard.press('ArrowRight');
    // The tabs move focus in a timeout after the key, so wait for the panel instead of reading at once.
    await part.locator('[data-extra=locale]').waitFor({ state: 'visible', timeout: 3000 });
    assert.ok(!await part.locator('[data-extra=shell]').isVisible());
  },
  async templates(page, part) {
    await part.locator('[data-template=remind]').press('Enter');
    const sheet = part.locator('dl');
    assert.match(await sheet.innerText(), /예약 하루 전 알림을 보낼까/);
    assert.match(await sheet.innerText(), /6회/);
  },
  async downloads(page, part) {
    assert.equal(await part.getByText('지금 보는 기기').count(), 1, 'one device should be marked as mine');
    await part.getByRole('button', { name: /^휴대폰/ }).press('Enter');
    assert.equal(await part.locator('[data-now]').getAttribute('data-now'), 'phone');
  },
  async 'install-steps'(page, part) {
    await part.getByRole('radio').first().press('ArrowRight');
    assert.match(await part.locator('pre').first().innerText(), /^npm install/);
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await part.getByRole('button', { name: /^받아요/ }).press('Enter');
    await part.getByText('복사했어요').waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'npm install @naeil/ui');
  },
  async changelog(page, part) {
    assert.equal(await part.locator('button').count(), 15);
    await part.getByRole('button', { name: /^11월\s*16$/ }).press('Enter');
    assert.match(await part.locator('[aria-live]').innerText(), /0\.17\.0/);
  },
  async 'coverage-list'(page, part) {
    const count = async () => Number((await part.getByRole('status').innerText()).match(/\d+/)[0]);
    const all = await count();
    assert.equal(await part.locator('li').count(), all);
    await part.getByRole('textbox').fill('pdf');
    assert.equal(await count(), 2);
    await part.getByRole('radio', { name: '안 돼요' }).check();
    assert.equal(await count(), 1);
    await part.getByRole('textbox').fill('없는말');
    assert.ok(await part.getByText('목록에 없는 말이에요.', { exact: false }).isVisible());
  },
};
export default checks;
