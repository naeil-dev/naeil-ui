// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async statement(page, part) {
    const lit = () => part.locator('h2 > span > span').evaluateAll(words => new Set(words.map(word => getComputedStyle(word).color)).size);
    await part.evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY + node.offsetHeight * 0.18));
    await page.waitForTimeout(300);
    assert.ok(await lit() > 1, 'words should be at different brightness halfway');
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    assert.equal(await lit(), 1, 'every word should be lit at the end');
  },
  async 'use-cases'(page, part) {
    if (await part.locator('ul > li').count() <= 3) { // nothing to turn: every card is in full view
      assert.equal(await part.getByRole('button').count(), 0);
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      for (const card of await part.locator('ul > li').all()) { const box = await card.boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= width, 'a card is cut off'); }
      return;
    }
    const list = part.getByRole('list', { name: '쓰는 때' });
    const left = () => list.evaluate(node => node.scrollLeft);
    await part.getByRole('button', { name: '다음 카드' }).click();
    await page.waitForTimeout(800);
    const first = await left();
    assert.ok(first > 200, 'the button should move one card');
    // One card reaches the end at 1440, so the keys are checked on the way back.
    await list.press('ArrowLeft');
    await page.waitForTimeout(800);
    assert.ok(await left() < first, 'arrow keys should scroll the strip');
    const back = part.getByRole('button', { name: '이전 카드' });
    if (await back.isEnabled()) { await back.press('Enter'); await page.waitForTimeout(800); }
    assert.ok(await left() < 5, 'the back button should return to the first card');
  },
};
export default checks;
