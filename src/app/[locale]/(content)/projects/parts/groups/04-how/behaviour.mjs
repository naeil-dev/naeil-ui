// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async 'steps-scroll'(page, part) {
    const current = () => part.locator('nav [aria-current]').innerText();
    assert.equal((await current()).trim(), '고르기');
    await part.getByRole('button', { name: '답하기' }).press('Enter');
    await page.waitForTimeout(1500);
    assert.equal((await current()).trim(), '답하기', 'the name should follow the scene on screen');
    await part.locator('[data-scene=file]').evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY - 200));
    await page.waitForTimeout(400);
    assert.equal((await current()).trim(), '가져가기', 'scrolling by hand should move it too');
  },
  async 'loop-diagram'(page, part) {
    const last = part.getByRole('button', { name: /되짚기/ });
    await last.scrollIntoViewIfNeeded();
    await page.waitForTimeout(6000);
    assert.equal(await last.getAttribute('aria-pressed'), 'true', 'the ring should light up to the last step');
    const answer = part.getByRole('button', { name: /^답하기/ });
    await answer.press('Enter');
    assert.equal(await answer.getAttribute('aria-pressed'), 'true');
    assert.equal((await part.locator('svg g[data-on=true]').textContent()).trim(), '답하기');
    await last.click();
    assert.equal(await last.getAttribute('aria-pressed'), 'true');
  },
  async 'layers-diagram'(page, part) {
    await part.getByRole('button', { name: /^결론/ }).press('Enter');
    assert.equal(await part.locator('svg [data-on=true]').getAttribute('data-plate'), 'conclusion');
    assert.ok(await part.getByText('가장 먼저 읽는 몇 문장이에요.').isVisible());
  },
  async 'exploded-view'(page, part) {
    const apart = () => part.locator('[inert]').evaluate(node => Number(getComputedStyle(node).getPropertyValue('--apart')));
    await part.evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY - innerHeight * .75));
    await page.waitForTimeout(200);
    const before = await apart();
    await part.evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY));
    await page.waitForTimeout(200);
    assert.ok(await apart() > before, 'scrolling should pull the sheets apart');
  },
  async 'annotated-shot'(page, part) {
    const spots = part.getByRole('button'), names = await part.locator('dt').allTextContents();
    assert.deepEqual(await spots.evaluateAll(all => all.map(spot => spot.getAttribute('aria-label'))), names);
    const open = () => part.locator('dl [data-on=true] dt').allInnerTexts();
    for (const [i, name] of names.entries()) { await spots.nth(i).press('Enter'); assert.deepEqual(await open(), [name]); }
    for (const [i, name] of names.entries()) { await spots.nth(i).click(); assert.deepEqual(await open(), [name]); }
  },
  async 'code-example'(page, part) {
    await part.getByRole('radio', { name: '위험' }).check();
    await part.getByRole('radio', { name: '작게' }).check();
    const result = part.getByRole('group', { name: '결과' }).getByRole('button');
    assert.equal(await result.getAttribute('data-variant'), 'destructive');
    await part.getByRole('button', { name: '복사' }).click();
    await part.getByText('복사했어요').waitFor();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(copied.includes('variant="destructive"') && copied.includes('size="sm"'), copied);
  },
  async 'screen-map'(page, part) {
    const opener = part.getByRole('button', { name: '방식 고르기 크게 보기' });
    await opener.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('heading', { name: '방식 고르기' }).waitFor();
    await dialog.getByRole('button', { name: '다음 화면' }).click();
    await dialog.getByRole('heading', { name: '전문가' }).waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    // The dialog hides a frame before it hands the focus back.
    await opener.evaluate(node => new Promise(done => { const end = Date.now() + 1000; (function look() { if (node === document.activeElement || Date.now() > end) done(); else requestAnimationFrame(look); })(); }));
    assert.ok(await opener.evaluate(node => node === document.activeElement), 'focus should return to the opened screen');
    await opener.click();
    await dialog.getByRole('button', { name: '앞 화면' }).press('Enter');
    await dialog.getByRole('heading', { name: '질문 적기' }).waitFor();
    await dialog.getByRole('button', { name: '닫기' }).first().click();
    await dialog.waitFor({ state: 'hidden' });
  },
};
export default checks;
