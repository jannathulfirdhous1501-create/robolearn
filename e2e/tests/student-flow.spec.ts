
import { expect, test } from '@playwright/test';

test('student builds the blink circuit: wrong wire rejected, hint, correct wires, compile, run', async ({
  page,
}) => {
  // Capture browser logs for debugging
  page.on('console', (msg) => {
    console.log('BROWSER:', msg.text());
  });

  page.on('pageerror', (error) => {
    console.log('PAGE ERROR:', error.message);
  });

  // 1. Opening website redirects to the single common Login / Register page
  const email = `kid${Date.now()}@school.dev`;

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('tab', { name: 'Create Account' }).click();

  await page.getByLabel(/Full Name/).fill('Test Kid');
  await page.getByLabel(/Email Address/).fill(email);
  await page.getByLabel(/School \/ Institution/).fill('STEM Academy');
  await page.getByLabel(/Department/).fill('Robotics');
  await page.getByLabel(/Course \/ Program/).fill('B.Tech');
  await page.getByLabel(/Year \/ Grade Level/).fill('Year 1');
  await page.getByLabel(/^Password/).fill('password123');
  await page.getByLabel(/Confirm Password/).fill('password123');

  await page.getByRole('button', { name: 'Create Student Account' }).click();

  await expect(page).toHaveURL(/\/$/);

  // 2. Open Explore Projects and the Blink LED simulator without logging in again
  await page.getByRole('link', { name: /Explore Projects/i }).first().click();
  await page.getByRole('link', { name: /Blink an LED/ }).click();
  await page.getByRole('link', { name: /Circuit & Simulation/i }).first().click();

  const library = page.locator('li[draggable="true"]');

  await expect(library).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Hint' })).toBeVisible();

  // 3. Drag components into workspace
  const canvas = page.getByRole('img', {
    name: 'Circuit workspace',
  });

  await library
    .filter({ hasText: 'Arduino UNO' })
    .dragTo(canvas, {
      targetPosition: { x: 170, y: 120 },
    });

  await expect(page.getByText('uno', { exact: true })).toBeVisible();

  await library
    .filter({ hasText: 'Resistor' })
    .dragTo(canvas, {
      targetPosition: { x: 470, y: 60 },
    });

  await library
    .filter({ hasText: /^LED|LED •/ })
    .first()
    .dragTo(canvas, {
      targetPosition: { x: 620, y: 140 },
    });

  await expect(page.getByText('uno', { exact: true })).toBeVisible();
  await expect(page.getByText('resistor', { exact: true })).toBeVisible();
  await expect(page.getByText('led', { exact: true })).toBeVisible();

  await expect(page.locator('[data-pin="uno.D13"]')).toBeVisible();

  // Debug: check rendered pins
  console.log(
    'Rendered pins:',
    await page.locator('[data-pin]').evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-pin'))
    )
  );

  const pin = (ref: string) =>
    page.locator(`[data-pin="${ref}"]`);

  const status = page.getByRole('status').last();

  // 4. Test wrong wire
  await pin('uno.D13').click({ force: true });

  console.log('After first pin:', await status.textContent());

  await pin('led.Anode').click({ force: true });

  console.log('After second pin:', await status.textContent());

  await expect(status).toContainText('should not be connected');

  await expect(
    page.getByLabel('Connection progress')
  ).toHaveText('Connections 0/3');

  // 5. Test Hint
  await page.getByRole('button', { name: 'Hint' }).click();

  await expect(status).toContainText('Hint: join uno.D13');

  await expect(
    page.getByLabel('Connection progress')
  ).toHaveText('Connections 0/3');

  // 6. Connect correct wires
  const connections = [
    ['uno.D13', 'resistor.1'],
    ['resistor.2', 'led.Anode'],
    ['led.Cathode', 'uno.GND'],
  ];

  for (const [a, b] of connections) {
    await pin(a).click({ force: true });
    await pin(b).click({ force: true });
  }

  await expect(
    page.getByLabel('Connection progress')
  ).toHaveText('Connections 3/3');

  // 7. Compile code
  await page.getByRole('button', { name: 'Compile' }).click();

  await expect(
    page.getByText('Compiled with no errors.')
  ).toBeVisible();

  // 8. Run simulation
  await page.getByRole('button', { name: 'Run' }).click();

  await expect(
    page.getByRole('button', { name: 'Stop' })
  ).toBeVisible();
});

test('a student cannot open the admin portal', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('tab', { name: 'Create Account' }).click();

  await page.getByLabel(/Full Name/).fill('Nosy Kid');
  await page.getByLabel(/Email Address/).fill(`nosy${Date.now()}@school.dev`);
  await page.getByLabel(/School \/ Institution/).fill('STEM Academy');
  await page.getByLabel(/Department/).fill('Robotics');
  await page.getByLabel(/Course \/ Program/).fill('B.Tech');
  await page.getByLabel(/Year \/ Grade Level/).fill('Year 1');
  await page.getByLabel(/^Password/).fill('password123');
  await page.getByLabel(/Confirm Password/).fill('password123');

  await page.getByRole('button', { name: 'Create Student Account' }).click();

  await expect(page).toHaveURL(/\/$/);

  await page.goto('/admin');

  await expect(page).toHaveURL(/\/$/);
});
