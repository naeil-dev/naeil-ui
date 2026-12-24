// Run once per part by scripts/parts-check.mjs, with motion on.
import assert from 'node:assert/strict';

const checks = {
  async 'cta-input'(page, part) {
    const field = part.getByRole('textbox', { name: '어떤 부품이 필요하세요?' });
    await field.fill('토글');
    await part.getByRole('switch').click();
    assert.equal(await part.getByRole('switch').isChecked(), false, 'the sample is a working switch');
    assert.match(await part.getByRole('link').getAttribute('href'), /switch\.md$/);
    await field.fill('비행기');
    await part.getByText('찾지 못했어요').waitFor();
    await part.getByRole('button', { name: '탭', exact: true }).press('Enter');
    await part.getByRole('tab', { name: '근거' }).click();
    await part.getByText('근거가 여기에 보여요').waitFor();
  },
  async newsletter(page, part) {
    const sent = [];
    page.on('request', request => { if (request.method() !== 'GET') sent.push(request.url()); });
    const button = part.getByRole('button', { name: '소식 받기' });
    await button.click();
    await part.getByText('다시 확인해 주세요').waitFor();
    await part.getByRole('textbox').fill('name@example.com');
    await page.keyboard.press('Enter');
    await part.getByText('아무 데도 보내지 않았어요').waitFor();
    assert.equal(await part.getByRole('textbox').inputValue(), '');
    // Next's own dev-server reports are not the form.
    assert.deepEqual(sent.filter(url => !url.includes('/__next')), [], 'nothing may be sent');
  },
  async 'share-links'(page, part) {
    await part.getByRole('button', { name: '주소 복사' }).click();
    await part.getByRole('button', { name: '복사했어요' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'https://naeil.dev/ko/projects/co-storm-lab');
  },
};
export default checks;
