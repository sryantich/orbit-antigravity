import { test, expect } from '@playwright/test';

/**
 * Full user journey E2E test
 * Tests the complete flow from login to artifact approval
 */
test.describe('Full User Journey', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.addInitScript(() => {
      localStorage.setItem(
        'orbit-auth',
        JSON.stringify({
          state: {
            user: { id: 'user-1', email: 'test@orbit.dev' },
            token: 'mock-jwt-token',
          },
          version: 0,
        })
      );
    });

    // Mock API endpoints
    await page.route('**/api/instances', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            instances: [
              {
                id: 'inst-1',
                name: 'Development Workspace',
                status: 'RUNNING',
                region: 'us-central1',
                agents: [],
              },
            ],
          }),
        });
      } else if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            instance: {
              id: 'inst-new',
              name: 'New Workspace',
              status: 'PROVISIONING',
              region: 'us-central1',
            },
          }),
        });
      }
    });

    await page.route('**/api/agents**', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            agents: [
              {
                id: 'agent-1',
                name: 'Feature Implementation',
                status: 'AWAITING_APPROVAL',
                instance: { id: 'inst-1', name: 'Development Workspace' },
                artifacts: [{ id: 'art-1' }],
              },
            ],
          }),
        });
      } else if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            agent: {
              id: 'agent-new',
              name: 'New Task',
              status: 'PENDING',
            },
          }),
        });
      }
    });

    await page.route('**/api/artifacts**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          artifacts: [
            {
              id: 'art-1',
              type: 'PLAN',
              status: 'PENDING',
              agent: { id: 'agent-1', name: 'Feature Implementation' },
            },
          ],
        }),
      });
    });

    await page.route('**/api/artifacts/art-1', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          artifact: {
            id: 'art-1',
            type: 'PLAN',
            status: 'PENDING',
            agentId: 'agent-1',
            content: {
              title: 'Implementation Plan',
              steps: [
                { id: '1', description: 'Create user model', status: 'pending' },
                { id: '2', description: 'Add authentication', status: 'pending' },
              ],
              filesAffected: ['src/models/user.ts', 'src/auth.ts'],
            },
            agent: { id: 'agent-1', name: 'Feature Implementation' },
          },
        }),
      });
    });

    await page.route('**/api/agents/agent-1/approve', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, artifactId: 'art-1' }),
      });
    });
  });

  test('complete user journey: dashboard → instances → dispatch → approve', async ({ page }) => {
    // Step 1: Visit dashboard
    await page.goto('/');
    await expect(page).toHaveURL('/');

    // Verify dashboard shows agents
    await expect(page.getByText('Feature Implementation')).toBeVisible();
    await expect(page.getByText('AWAITING_APPROVAL')).toBeVisible();

    // Step 2: Navigate to instances
    await page.click('text=Instances');
    await expect(page).toHaveURL('/instances');
    await expect(page.getByText('Development Workspace')).toBeVisible();

    // Step 3: Navigate to spawn/dispatch page
    await page.click('text=New');
    await expect(page).toHaveURL('/spawn');

    // Step 4: Navigate to artifacts
    await page.click('text=Artifacts');
    await expect(page).toHaveURL('/artifacts');
    await expect(page.getByText('PLAN')).toBeVisible();

    // Step 5: View artifact detail
    await page.click('text=PLAN');
    await expect(page.getByText('Implementation Plan')).toBeVisible();
    await expect(page.getByText('Create user model')).toBeVisible();

    // Step 6: Approve artifact
    await page.click('button:has-text("Approve")');
    await expect(page.getByText(/approved|success/i)).toBeVisible({ timeout: 5000 });
  });

  test('navigation works correctly', async ({ page }) => {
    await page.goto('/');

    // Dashboard
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Instances
    await page.click('a[href="/instances"]');
    await expect(page).toHaveURL('/instances');

    // Settings
    await page.click('a[href="/settings"]');
    await expect(page).toHaveURL('/settings');

    // Back to Dashboard
    await page.click('a[href="/"]');
    await expect(page).toHaveURL('/');
  });

  test('handles 404 page', async ({ page }) => {
    await page.goto('/non-existent-page');

    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByText('Page Not Found')).toBeVisible();

    // Can navigate back
    await page.click('text=Go to Dashboard');
    await expect(page).toHaveURL('/');
  });

  test('responsive design works on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/');

    // Mobile navigation should work
    // (implementation depends on Layout component)
    await expect(page.locator('body')).toBeVisible();
  });
});
