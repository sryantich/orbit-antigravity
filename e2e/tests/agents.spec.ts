import { test, expect } from '@playwright/test';

test.describe('Agent Management', () => {
  test.beforeEach(async ({ page }) => {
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

  test('should display agents on dashboard', async ({ page }) => {
    await page.route('**/api/agents**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          agents: [
            {
              id: 'agent-1',
              name: 'Feature Agent',
              status: 'RUNNING',
              instance: { id: 'inst-1', name: 'Workspace 1' },
              artifacts: [],
            },
            {
              id: 'agent-2',
              name: 'Bug Fix Agent',
              status: 'AWAITING_APPROVAL',
              instance: { id: 'inst-1', name: 'Workspace 1' },
              artifacts: [{ id: 'art-1' }],
            },
          ],
        }),
      });
    });

    await page.goto('/');

    await expect(page.getByText('Feature Agent')).toBeVisible();
    await expect(page.getByText('Bug Fix Agent')).toBeVisible();
  });

  test('should show awaiting approval badge', async ({ page }) => {
    await page.route('**/api/agents**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          agents: [
            {
              id: 'agent-1',
              name: 'Waiting Agent',
              status: 'AWAITING_APPROVAL',
              instance: { id: 'inst-1', name: 'Test' },
              artifacts: [{ id: 'art-1' }],
            },
          ],
        }),
      });
    });

    await page.goto('/');

    await expect(page.getByText('AWAITING_APPROVAL')).toBeVisible();
  });

  test('should dispatch new agent', async ({ page }) => {
    await page.route('**/api/instances', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          instances: [{ id: 'inst-1', name: 'Dev Workspace', status: 'RUNNING', agents: [] }],
        }),
      });
    });

    await page.route('**/api/agents', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ agents: [] }),
        });
      } else if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            agent: {
              id: 'new-agent',
              name: 'New Task',
              status: 'PENDING',
            },
          }),
        });
      }
    });

    await page.goto('/spawn');

    // Select instance
    await page.selectOption('select[name="instanceId"]', 'inst-1');

    // Fill agent details
    await page.fill('input[name="name"]', 'Build Feature X');
    await page.fill('textarea[name="prompt"]', 'Implement a new feature that does X');

    await page.click('button[type="submit"]');

    await expect(page.getByText(/dispatched|created/i)).toBeVisible({ timeout: 5000 });
  });
});
