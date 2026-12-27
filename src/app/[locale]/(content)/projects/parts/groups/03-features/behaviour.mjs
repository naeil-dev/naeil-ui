// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

async function until(check, message) {
  for (let i = 0; i < 100; i++) { if (await check()) return; await new Promise(r => setTimeout(r, 100)); }
  assert.fail(message);
}

const checks = {
  async 'feature-tabs'(page, part) {
    await part.getByRole('tab', { name: '주제·자료' }).press('ArrowRight');
    await until(async () => await part.getByRole('tab', { name: '방식', exact: true }).getAttribute('aria-selected') === 'true', 'the arrow key did not select the next tab');
    await part.getByRole('tab', { name: '한도' }).click();
    assert.match(await part.getByRole('tabpanel').innerText(), /토론에 쓸 양/);
  },
  async 'feature-accordion'(page, part) {
    const join = part.getByRole('button', { name: '새 관점을 받아들여요' });
    await join.focus();
    await page.keyboard.press('Enter');
    assert.equal(await join.getAttribute('aria-expanded'), 'true');
    assert.equal(await part.locator('[aria-expanded=true]').count(), 1);
    assert.equal(await part.locator('img[alt*="합류 제안"]:visible').count(), 1);
  },
  async 'feature-list-visual'(page, part) {
    await part.locator('ol').scrollIntoViewIfNeeded();
    await until(async () => await part.locator('ol li[data-on=true]').count() === 4, 'the points did not all light up');
  },
  async 'feature-icon-grid'(page, part) {
    await part.getByRole('button', { name: '저장' }).click();
    await part.getByRole('button', { name: '저장했어요' }).waitFor();
    await part.getByRole('switch').click();
    assert.equal(await part.getByRole('switch').getAttribute('aria-checked'), 'false');
    await part.getByRole('combobox').click();
    await page.getByRole('option', { name: 'English' }).click();
    assert.match(await part.getByRole('combobox').innerText(), /English/);
    await part.getByRole('button', { name: '열어 보기' }).click();
    await page.getByRole('dialog').getByRole('button', { name: '닫기' }).first().click();
    await until(async () => await page.getByRole('dialog').count() === 0, 'the dialog did not close');
  },
  async 'feature-carousel'(page, part) {
    const place = part.locator('[aria-live]');
    const count = await part.locator('li').count();
    if (count <= 2) { // nothing to turn: every card is in full view
      assert.equal(await part.getByRole('button').count(), 0);
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      for (const card of await part.locator('li').all()) { const box = await card.boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= width, 'a card is cut off'); }
      return;
    }
    await part.getByRole('button', { name: '다음 카드' }).click();
    await until(async () => await place.innerText() === `2 / ${count}`, 'the button did not move one card');
    await page.waitForTimeout(700);
    const list = part.getByRole('list', { name: /^(읽는|맞춰 쓰는) 방법$/ });
    const left = await list.evaluate(node => node.scrollLeft);
    await list.press('ArrowRight');
    await until(() => list.evaluate((node, from) => node.scrollLeft > from, left), 'the arrow key did not scroll');
    for (let i = 0; i < count; i++) { const next = part.getByRole('button', { name: '다음 카드' }); if (await next.isEnabled()) await next.press('Enter'); await page.waitForTimeout(900); }
    assert.equal(await place.innerText(), `${count} / ${count}`);
    assert.ok(await part.getByRole('button', { name: '다음 카드' }).isDisabled());
    const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    assert.equal(await focused(), '이전 카드', 'at the end the focus should move to the other arrow');
    for (let i = 1; i < count; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(900); }
    assert.equal(await place.innerText(), `1 / ${count}`);
    assert.equal(await focused(), '다음 카드', 'at the start the focus should move back');
  },
  async 'feature-stack'(page, part) {
    const cards = part.locator('ol > li');
    await cards.nth(3).evaluate(node => scrollTo(0, node.parentElement.getBoundingClientRect().bottom + scrollY - node.offsetHeight - parseFloat(getComputedStyle(node).top)));
    await page.waitForTimeout(200);
    const tops = await cards.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top));
    assert.ok(tops.every((top, i) => top >= 0 && (!i || Math.abs(top - tops[i - 1] - 76) < 2)), `bands should stay in a pile: ${tops}`);
  },
  async 'feature-scroll-swap'(page, part) {
    const steps = part.locator('ol > li');
    for (const i of (await steps.all()).keys()) {
      await steps.nth(i).evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await until(async () => await steps.nth(i).getAttribute('data-now') === 'true', `step ${i + 1} did not become current`);
      if (await part.locator('[aria-hidden] [data-now]').count()) assert.equal(await part.locator('[aria-hidden] [data-now=true]').count(), 1);
      else await until(async () => (await steps.locator('a').evaluateAll(links => links.map(link => getComputedStyle(link.parentElement.parentElement).opacity))).every((opacity, at) => opacity === (at === i ? '1' : '0')), `only figure ${i + 1} should show`);
    }
  },
  async 'scene-fullbleed'(page, part) {
    const scale = () => part.locator('div:has(> img)').evaluate(node => node.getBoundingClientRect().width / innerWidth);
    await part.evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY - innerHeight * 0.3));
    await page.waitForTimeout(200);
    const early = await scale();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    assert.ok(early < 0.9 && await scale() > 0.95, `the scene should grow to full width: ${early}`);
  },
  async 'agent-ready'(page, part) {
    await part.getByRole('button', { name: '입력', exact: true }).click();
    await part.getByRole('button', { name: '복사' }).click();
    await until(async () => await part.getByRole('status').innerText() === '복사했어요', 'no copy message');
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /docs\/components\/input\.md/);
    await part.getByLabel('이름').fill('내일');
  },
};
export default checks;
