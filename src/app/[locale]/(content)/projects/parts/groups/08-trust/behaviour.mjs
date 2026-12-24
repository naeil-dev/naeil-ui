// Run once per part by scripts/parts-check.mjs, with motion on.
const checks = {
  async footnotes(page, part) {
    await part.getByRole('link', { name: '3 조건 보기' }).press('Enter');
    await page.waitForURL(/#condition-3$/);
    await part.getByRole('link', { name: '3 숫자로 돌아가기' }).press('Enter');
    await page.waitForURL(/#claim-3$/);
  },
};
export default checks;
