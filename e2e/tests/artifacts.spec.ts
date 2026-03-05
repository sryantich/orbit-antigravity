import { test, expect } from '@playwright/test';

test.describe('Artifact Review', () => {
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

  test('should display artifacts list', async ({ page }) => {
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
              agent: { id: 'agent-1', name: 'Feature Agent' },
            },
            {
              id: 'art-2',
              type: 'DIFF',
              status: 'APPROVED',
              agent: { id: 'agent-1', name: 'Feature Agent' },
            },
          ],
        }),
      });
    });

    await page.goto('/artifacts');

    await expect(page.getByText('PLAN')).toBeVisible();
    await expect(page.getByText('DIFF')).toBeVisible();
  });

  test('should display artifact detail', async ({ page }) => {
    await page.route('**/api/artifacts/art-1', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          artifact: {
            id: 'art-1',
            type: 'PLAN',
            status: 'PENDING',
            content: {
              title: 'Implementation Plan',
              steps: ['Create user model', 'Add authentication routes', 'Implement JWT tokens'],
            },
            agent: { id: 'agent-1', name: 'Feature Agent' },
          },
        }),
      });
    });

    await page.goto('/artifacts/art-1');

    await expect(page.getByText('Implementation Plan')).toBeVisible();
    await expect(page.getByText('Create user model')).toBeVisible();
  });

  test('should show diff viewer for DIFF artifacts', async ({ page }) => {
    await page.route('**/api/artifacts/art-2', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          artifact: {
            id: 'art-2',
            type: 'DIFF',
            status: 'PENDING',
            content: {
              filename: 'src/auth.ts',
              additions: 15,
              deletions: 3,
              hunks: [
                {
                  oldStart: 1,
                  newStart: 1,
                  content:
                    '+import { hash } from "bcrypt";\n-const pass = "plain";\n+const pass = await hash(input);',
                },
              ],
            },
            agent: { id: 'agent-1', name: 'Security Agent' },
          },
        }),
      });
    });

    await page.goto('/artifacts/art-2');

    await expect(page.getByText('src/auth.ts')).toBeVisible();
    await expect(page.getByText('+15')).toBeVisible();
    await expect(page.getByText('-3')).toBeVisible();
  });

  test('should approve artifact', async ({ page }) => {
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
            content: { title: 'Test Plan', steps: ['Step 1'] },
            agent: { id: 'agent-1', name: 'Test Agent' },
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

    await page.goto('/artifacts/art-1');

    await page.click('button:has-text("Approve")');

    await expect(page.getByText(/approved|success/i)).toBeVisible({ timeout: 5000 });
  });

  test('should reject artifact with feedback', async ({ page }) => {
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
            content: { title: 'Test Plan', steps: ['Step 1'] },
            agent: { id: 'agent-1', name: 'Test Agent' },
          },
        }),
      });
    });

    await page.route('**/api/agents/agent-1/reject', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, artifactId: 'art-1' }),
      });
    });

    await page.goto('/artifacts/art-1');

    await page.click('button:has-text("Reject")');

    // Fill feedback if modal appears
    const feedbackInput = page.getByPlaceholder(/feedback/i);
    if (await feedbackInput.isVisible()) {
      await feedbackInput.fill('Please use a different approach');
      await page.click('button:has-text("Submit")');
    }

    await expect(page.getByText(/rejected|success/i)).toBeVisible({ timeout: 5000 });
  });
});
