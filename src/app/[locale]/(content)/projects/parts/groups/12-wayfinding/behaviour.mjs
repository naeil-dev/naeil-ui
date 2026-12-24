// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const current = locator => locator.locator('nav a[aria-current]').innerText();

const checks = {
  async announcement(page, part) {
    const news = part.getByRole('link', { name: /여러 칸을 나란히/ });
    assert.match(await news.getAttribute('href'), /releases\/tag\/v0\.22\.0$/);
    await part.getByRole('button', { name: '소식 닫기' }).click();
    await news.waitFor({ state: 'hidden' });
    const again = part.getByRole('button', { name: '소식 다시 보기' });
    await page.waitForFunction(() => document.activeElement?.textContent === '소식 다시 보기');
    await again.press('Enter');
    await news.waitFor();
  },
  async 'section-nav'(page, part) {
    const nav = part.getByRole('navigation');
    for (const name of ['공유', '전문가', '토론', '준비']) {
      await nav.getByRole('link', { name }).click();
      await page.waitForFunction(text => document.querySelector('[data-part] nav a[aria-current]')?.textContent === text, name);
      const bar = await nav.boundingBox();
      assert.ok(bar.y > 60 && bar.y < 200, `the strip stays at the top (${bar.y})`);
    }
    // Scrolling by hand moves the mark too.
    await part.getByRole('heading', { name: '오가는 말을 지켜봐요' }).evaluate(node => node.closest('article').scrollIntoView());
    await page.waitForFunction(() => document.querySelector('[data-part] nav a[aria-current]')?.textContent === '토론');
  },
  async 'side-index'(page, part) {
    assert.equal(await current(part), '읽는 문서');
    await part.getByRole('link', { name: '저장되는 것' }).click();
    await page.waitForFunction(() => document.querySelector('[data-part] nav a[aria-current]')?.textContent === '저장되는 것');
    const heading = await part.getByRole('heading', { name: '저장되는 것' }).boundingBox();
    assert.ok(heading.y > 64 && heading.y < 400, `the heading is not under the page header (${heading.y})`);
  },
  async breadcrumb(page, part) {
    assert.deepEqual(await part.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['/ko', '/ko/projects']);
  },
  async finder(page, part) {
    const left = part.getByRole('status');
    assert.match(await left.innerText(), /6/);
    await part.getByRole('radio', { name: '진행자와 전문가가 함께' }).check();
    assert.match(await left.innerText(), /2/);
    await part.getByRole('radio', { name: '직접 고를래요' }).check();
    assert.match(await left.innerText(), /1/);
    await part.getByText('전문가를 먼저 만들어 둬야 해요').waitFor();
    await part.getByRole('radio', { name: 'AI 하나가 혼자' }).check();
    assert.match(await left.innerText(), /2/, 'a new first answer clears the second');
    await part.getByRole('button', { name: '처음부터 다시' }).click();
    assert.match(await left.innerText(), /6/);
  },
  async 'ask-box'(page, part) {
    const field = part.getByRole('textbox');
    await field.fill('PDF도 읽나요?');
    await field.press('Enter');
    await part.getByText('파일을 올리지 않고 주소를 넣어요').waitFor();
    await field.fill('내일 비 와요?');
    await part.getByRole('button', { name: '묻기' }).click();
    await part.getByText('준비해 둔 답이 없어요').waitFor();
    await part.getByRole('button', { name: '중간에 끼어들 수 있나요?' }).click();
    await part.getByText('일찍 보고서를 받거나 멈출 수 있어요').waitFor();
  },
  async 'floating-button'(page, part) {
    const open = part.getByRole('button', { name: '설치하기' });
    await part.getByRole('switch').scrollIntoViewIfNeeded();
    const box = await open.boundingBox();
    assert.ok(box.y > 0 && box.y + box.height <= 900, 'the button comes along while scrolling');
    await open.click();
    await part.getByRole('button', { name: '복사', exact: true }).click();
    await part.getByRole('button', { name: '복사했어요' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'pnpm add @naeil/ui');
    await page.keyboard.press('Escape');
    await part.getByText('이 한 줄이면 설치돼요').waitFor({ state: 'hidden' });
    assert.ok(await open.evaluate(node => node === document.activeElement), 'focus returns to the button');
  },
};
export default checks;
