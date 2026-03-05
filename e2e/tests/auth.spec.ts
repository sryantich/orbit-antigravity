import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should show login page for unauthenticated users', async ({ page }) => {
    await page.goto('/');

    // Should see the Orbit logo/title
    await expect(page.getByRole('heading', { name: 'Orbit' })).toBeVisible();

    // Should see sign in button
    await expect(page.getByRole('link', { name: /sign in/i })).toBeVisible();
  });

  test('should redirect to Keycloak on sign in click', async ({ page }) => {
    await page.goto('/');

    // Click sign in
    const signInLink = page.getByRole('link', { name: /sign in/i });
    await signInLink.click();

    // Should redirect to auth endpoint
    await expect(page).toHaveURL(/\/api\/auth\/login/);
  });
});

test.describe('Dashboard (Authenticated)', () => {
  test.beforeEach(async ({ context }) => {
    // Set auth cookie for authenticated tests
    await context.addCookies([
      {
        name: 'orbit_token',
        value: 'test-jwt-token',
        domain: 'localhost',
        path: '/',
      },
    ]);
  });

  test('should show agent manager heading', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /agent manager/i })).toBeVisible();
  });

  test('should navigate to instances page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /instances/i }).click();

    await expect(page.getByRole('heading', { name: /instances/i })).toBeVisible();
  });

  test('should navigate to spawn agent page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /task/i }).click();

    await expect(page.getByRole('heading', { name: /deploy agent/i })).toBeVisible();
  });
});
