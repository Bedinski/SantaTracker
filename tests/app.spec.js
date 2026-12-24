const { test, expect } = require('@playwright/test');
const { createServer } = require('./server');
const { solve, settle, enter, solveOne, solveSet, openAt, savedLevel } = require('./helpers');

let errors;
test.beforeEach(({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
});
test.afterEach(() => expect(errors).toEqual([]));

async function openMenu(page) {
  await page.locator('#menuButton').tap();
  await expect(page.locator('#done')).toBeInViewport({ ratio: 1 }); // finished sliding up
}

test.describe('rainbow page', () => {
  test('starts empty and says SOON', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#answer')).toHaveText('SOON');
    await expect(page.locator('#count')).toHaveText('0 out of 10');
    await expect(page.locator('#message')).toHaveText('Sophia is a great listener and needs to continue being great!');
  });

  test('the menu raises and lowers the meter, and it is saved', async ({ page }) => {
    await page.goto('/');
    await openMenu(page);
    for (let i = 0; i < 3; i++) await page.locator('#up').tap();
    await page.locator('#down').tap();
    await expect(page.locator('#count')).toHaveText('2 out of 10');
    await page.locator('#done').tap();
    await expect(page.locator('#menu')).toBeHidden();
    await page.reload();
    await expect(page.locator('#count')).toHaveText('2 out of 10');
  });

  test('a full meter says SOPHIA CAN GET TOYS!, and stops at 10', async ({ page }) => {
    await openAt(page, '/', 9);
    await openMenu(page);
    await page.locator('#up').tap();
    await expect(page.locator('#answer')).toHaveText('YES');
    await expect(page.locator('#message')).toHaveText('SOPHIA CAN GET TOYS!');
    await expect(page.locator('#menu')).toBeHidden();
    await openMenu(page);
    await page.locator('#up').tap({ force: true });
    await expect(page.locator('#count')).toHaveText('10 out of 10');
  });

  test('the meter does not go below 0', async ({ page }) => {
    await page.goto('/');
    await openMenu(page);
    await page.locator('#down').tap({ force: true });
    await expect(page.locator('#count')).toHaveText('0 out of 10');
  });
});

test.describe('math page', () => {
  test('3 solved problems add 1 to the rainbow', async ({ page }) => {
    await openAt(page, '/', 5);
    await page.locator('#mathLabel').tap();
    await expect(page.locator('#problem')).not.toBeEmpty();
    await solveSet(page);
    await expect(page.locator('#finishMessage')).toHaveText('You made the rainbow grow!');
    await expect(page.locator('#count')).toHaveText('6 out of 10');
    await settle(page);
    await page.getByText('See my rainbow').tap();
    await expect(page.locator('#answer')).toHaveText('SOON');
    await expect(page.locator('#count')).toHaveText('6 out of 10');
  });

  test('a wrong answer earns nothing and shows dots to count', async ({ page }) => {
    await openAt(page, '/math.html', 5);
    const answer = solve(await page.locator('#problem').textContent());
    await enter(page, answer + 1);
    await expect(page.locator('#feedback')).toContainText('Not quite.');
    await expect(page.locator('#picture')).toBeVisible();
    await expect(page.locator('#stars')).toHaveAttribute('aria-label', '0 of 3 stars');
    await enter(page, answer);
    await expect(page.locator('#stars')).toHaveAttribute('aria-label', '1 of 3 stars');
    expect(await savedLevel(page)).toBe('5');
  });

  test('the dots to count add up to the answer', async ({ page }) => {
    await page.goto('/math.html');
    for (let i = 0; i < 4; i++) {
      const answer = solve(await page.locator('#problem').textContent());
      await enter(page, 99);
      const hint = await page.locator('#feedback').textContent();
      const dots = hint.includes('empty') ? '.empty' : hint.includes('left') ? '.one' : 'i';
      await expect(page.locator(`#picture ${dots}`)).toHaveCount(answer);
      await page.reload();
    }
  });

  test('leaving halfway keeps the stars', async ({ page }) => {
    await page.goto('/math.html');
    await solveOne(page);
    await page.goto('/');
    await page.goto('/math.html');
    await expect(page.locator('#stars')).toHaveAttribute('aria-label', '1 of 3 stars');
  });

  test('filling the rainbow with math says SOPHIA CAN GET TOYS!, and more math stays at 10', async ({ page }) => {
    await openAt(page, '/math.html', 9);
    await solveSet(page);
    await expect(page.locator('#finishMessage')).toHaveText('SOPHIA CAN GET TOYS!');
    await settle(page);
    await page.locator('#again').tap();
    await solveSet(page);
    expect(await savedLevel(page)).toBe('10');
  });

  test('double tapping Next does not skip the reward', async ({ page }) => {
    await page.goto('/math.html');
    for (let i = 0; i < 3; i++) {
      await solveOne(page);
      await settle(page);
      await page.locator('#next').dblclick();
    }
    await expect(page.locator('#finishView')).toBeVisible();
    await settle(page);
    await expect(page).toHaveURL(/math\.html$/);
  });
});

test('nothing is cut off on small and large phones', async ({ page }) => {
  for (const [width, height] of [[320, 568], [375, 667], [430, 932]]) {
    await page.setViewportSize({ width, height });
    for (const url of ['/', '/math.html']) {
      await page.goto(url);
      const last = page.locator(url === '/' ? '#mathLabel' : '#check');
      await expect(last).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  }
});

test('an open app picks up a newly published version and keeps the rainbow', async ({ page }) => {
  let published = false;
  const server = createServer((file, text) =>
    (published && file === 'app.js' ? text.replace(/const NOT_YET = .*/, "const NOT_YET = 'New version';") : text));
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    const url = `http://localhost:${server.address().port}/`;
    await page.goto(`${url}icons/icon-192.png`);
    await page.evaluate(() => localStorage.setItem('sophia-toy-meter', 4));
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    published = true;
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('#message')).toHaveText('New version');
    await expect(page.locator('#count')).toHaveText('4 out of 10');
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
