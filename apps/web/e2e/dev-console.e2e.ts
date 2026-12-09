import { expect, test } from '@playwright/test';

/**
 * Solid's development build (what `vite dev` serves, and so what this suite runs against)
 * throws REACTIVE_WRITE_IN_OWNED_SCOPE when a component body or computation writes a signal;
 * the production build skips the check. `bun test` resolves production conditions, so only a
 * browser pass over every route catches it: any console error or uncaught exception fails here.
 */
const ROUTES = [
  '/',
  '/login',
  '/register',
  '/downloads',
  '/account',
  '/armory',
  '/armory/character/Test',
  '/armory/guild/Test',
  '/auction',
  '/feed',
  '/not-a-route',
];

for (const route of ROUTES) {
  test(`${route} renders with a clean dev console`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));

    await page.goto(route);
    await page.waitForLoadState('networkidle');

    expect(problems).toEqual([]);
  });
}
