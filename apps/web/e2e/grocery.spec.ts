import { test, expect } from '@playwright/test';
test('login then check grocery list item', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Fill Demo Credentials' }).click();
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL('/');
  await page.goto('/list');
  await expect(page.getByRole('heading', { name: 'Grocery List' })).toBeVisible();
});
