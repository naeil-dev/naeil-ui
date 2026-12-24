// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async 'research-process'(page, part) {
    const lit = () => part.locator('i[data-on=true]').count();
    assert.equal(await lit(), 46, 'the first finding covers 46 pages');
    await part.getByRole('radio').first().focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await lit(), 36, 'the arrow key moves to the next finding');
    await part.getByRole('radio').last().click();
    assert.equal(await lit(), 2, 'a click picks a finding');
  },
  async 'version-history'(page, part) {
    const previous = part.getByRole('button', { name: '이전 판' });
    await previous.focus();
    await page.keyboard.press('Enter');
    await part.getByText('쓰지 않는 옛 메뉴 부품').waitFor();
    for (let i = 0; i < 6; i++) await previous.click();
    await part.getByText('npm에 처음 올렸어요').waitFor();
    assert.equal(await previous.getAttribute('aria-disabled'), 'true');
  },
};
export default checks;
