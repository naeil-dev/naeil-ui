// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async 'before-after'(page, part) {
    const slider = part.getByRole('slider');
    const edge = () => part.locator('span:has(> i)').evaluate(node => node.getBoundingClientRect().left);
    const start = await edge();
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '51');
    assert.ok(await edge() > start, 'the key should move the edge');
    const box = await slider.boundingBox();
    const y = box.y + Math.min(box.height, 700) / 2;
    await page.mouse.move(await edge(), y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, y, { steps: 5 });
    await page.mouse.up();
    assert.ok(Number(await slider.inputValue()) < 30, 'dragging should move the edge');
    assert.ok(Math.abs(await edge() - (box.x + box.width * 0.2)) < 12, 'the edge should follow the pointer');
  },
  async versus(page, part) {
    await part.getByRole('button', { name: '기본 검토' }).click();
    assert.match(await part.locator('[aria-live]').innerText(), /한꺼번에/);
  },
  async 'model-lineup'(page, part) {
    await part.getByRole('button', { name: '누를 수 없을 때' }).click();
    assert.equal(await part.locator('li button:disabled').count(), 4);
    await part.getByRole('button', { name: '그림과 함께' }).click();
    assert.equal(await part.locator('li button svg').count(), 4);
  },
};
export default checks;
