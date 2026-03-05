import { test, expect } from '@playwright/test';

test.describe('Instances Management', () => {
  test.beforeEach(async ({ page }) => {
    // Mock auth state
    await page.addInitScript(() => {
      localStorage.setItem(
        'orbit-auth',
        JSON.stringify({
          state: { user: { email: 'test@orbit.dev' }, token: 'mock-token' },
          version: 0,
        })
      );
    });
  });

  test('should display instances list', async ({ page }) => {
    // Mock API response
    await page.route('**/api/instances', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          instances: [
            { id: 'inst-1', name: 'Dev Workspace', status: 'RUNNING', agents: [] },
            { id: 'inst-2', name: 'Test Workspace', status: 'STOPPED', agents: [] },
          ],
        }),
      });
    });

    await page.goto('/instances');

    await expect(page.getByText('Dev Workspace')).toBeVisible();
    await expect(page.getByText('Test Workspace')).toBeVisible();
  });

  test('should show instance status badges', async ({ page }) => {
    await page.route('**/api/instances', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          instances: [{ id: 'inst-1', name: 'Running Instance', status: 'RUNNING', agents: [] }],
        }),
      });
    });

    await page.goto('/instances');

    await expect(page.getByText('RUNNING')).toBeVisible();
  });

  test('should navigate to spawn page', async ({ page }) => {
    await page.route('**/api/instances', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ instances: [] }),
      });
    });

    await page.goto('/instances');
    await page.click('text=New Instance');

    await expect(page).toHaveURL('/spawn');
  });

  test('should create new instance', async ({ page }) => {
    await page.route('**/api/instances', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ instances: [] }),
        });
      } else if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            instance: {
              id: 'new-inst',
              name: 'My New Workspace',
              status: 'PROVISIONING',
            },
          }),
        });
      }
    });

    await page.goto('/spawn');

    await page.fill('input[name="name"]', 'My New Workspace');
    await page.click('button[type="submit"]');

    // Should show success or redirect
    await expect(page.getByText(/provisioning|created/i)).toBeVisible({ timeout: 5000 });
  });
});
