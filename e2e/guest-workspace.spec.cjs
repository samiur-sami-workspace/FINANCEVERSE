const { test, expect } = require('@playwright/test');

test.describe('FINANCEVERSE guest workspace', () => {
  test('loads the sign-in landing page without a JavaScript page error', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto('/');
    await expect(page).toHaveTitle(/FINANCEVERSE/i);
    await expect(page.locator('#auth')).toBeVisible();
    await expect(page.getByRole('button', { name: /ENTER FULL DEMO WORKSPACE/i })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('guest can enter bilingual rules and continue to the dashboard', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /ENTER FULL DEMO WORKSPACE/i }).click();

    await expect(page.locator('#rules-screen')).toBeVisible();
    await expect(page.locator('#rulesEnglishContent')).toBeVisible();
    await page.getByRole('button', { name: /CONTINUE TO MAIN DASHBOARD/i }).click();

    await expect(page.locator('#app')).toBeVisible();
    await expect(page.locator('#overview')).toBeVisible();
    await expect(page.locator('#pageTitle')).toHaveText('Overview');
  });

  test('core navigation sections can be opened from the dashboard', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /ENTER FULL DEMO WORKSPACE/i }).click();
    await page.getByRole('button', { name: /CONTINUE TO MAIN DASHBOARD/i }).click();

    for (const [pageId, heading] of [
      ['market', 'Investment market'],
      ['exchange', 'Trading terminal'],
      ['portfolio', 'My portfolio'],
      ['corporate', 'Corporate finance'],
      ['valuation', 'Valuation lab'],
      ['cfo', 'CFO simulator'],
      ['crisis', 'CFO Crisis Lab'],
      ['ratios', 'Financial analysis'],
      ['academy', 'Academy & missions'],
      ['settings', 'Settings'],
    ]) {
      await page.locator(`button[data-page="${pageId}"]`).click();
      await expect(page.locator(`#${pageId}`)).toHaveClass(/active/);
      await expect(page.locator('#pageTitle')).toHaveText(heading);
    }
  });
});
