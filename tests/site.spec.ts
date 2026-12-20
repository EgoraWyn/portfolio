import { expect, test, type Page } from '@playwright/test';

const ROUTES = ['/', '/work/', '/notes/', '/notes/staggered-enemy-ai/', '/about/', '/projects/limbival/', '/projects/unity-auto-reload/', '/projects/send-help/', '/projects/last-train/', '/projects/car-driving/', '/projects/do-you-even-love-me/'];

/** Collect console errors and uncaught exceptions for a page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test('landing renders headline, tiles and the first project scene', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('game programmer');
  await expect(page.locator('#rail .tile')).toHaveCount(7);
  await expect(page.locator('.scene.on .ttl')).toHaveText('Limbival');
  await expect(page.locator('#tag')).toHaveText('Currently — Limbival');
});

test('hovering another tile swaps the right-hand panel', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const before = await page.locator('#field').evaluate((el) => getComputedStyle(el).getPropertyValue('--c'));
  await page.locator('#rail .tile').nth(2).hover();
  await expect(page.locator('.scene.on .ttl')).toHaveText('Do You Even Love Me');
  await expect(page.locator('#tag2')).toHaveAttribute('href', 'https://egora.itch.io/do-you-even-love-me');
  await expect(page.locator('#cover')).toHaveAttribute('href', '/projects/do-you-even-love-me/');
  const after = await page.locator('#field').evaluate((el) => getComputedStyle(el).getPropertyValue('--c'));
  expect(after).not.toBe(before);
});

test('arrows beside the media and the keyboard step through projects', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('#field .fnext').click();
  await expect(page.locator('.scene.on .ttl')).toHaveText('Car Driving Project');
  await expect(page.locator('#rail .tile').nth(1)).toHaveClass(/\bon\b/);
  await page.locator('#field .fprev').click();
  await page.locator('#field .fprev').click();
  await expect(page.locator('.scene.on .ttl')).toHaveText('Unity Auto Reload');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.scene.on .ttl')).toHaveText('Limbival');
});

test('the Y2K skin shows the hovered project\'s tech panel', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/?skin=y2k');
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'y2k');
  await expect(page.locator('#field .pinfo:visible')).toHaveCount(1);
  await page.locator('#rail .tile').nth(1).hover();
  await expect(page.locator('#field .pinfo:visible .chips')).toContainText('Burst');
});

test('lab pages ignore the session skin and swap the project panel', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?skin=y2k');
  for (const path of ['/lab/y2k/', '/lab/aero/']) {
    await page.goto(path);
    await expect(page.locator('html')).not.toHaveAttribute('data-skin', /.+/);
    const doc = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    expect(doc).toBeLessThanOrEqual(0);
    await page.locator('#rail .tile').nth(2).hover();
    await expect(page.locator('.intro .pinfo:visible h2')).toHaveText('Do You Even Love Me');
  }
});

test('rail pagination moves to the next page of tiles', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await expect(page.locator('#rail .count')).toHaveText('1–4 of 7');
  await page.locator('#rail .next').click();
  await expect(page.locator('#rail .count')).toHaveText('4–7 of 7');
  await expect(page.locator('#rail .prev')).toBeEnabled();
});

test('every internal link on every page returns 200', async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const queue = ['/'];
  const seenPages = new Set<string>();
  const checked = new Map<string, number>();
  while (queue.length) {
    const path = queue.shift()!;
    if (seenPages.has(path)) continue;
    seenPages.add(path);
    await page.goto(path);
    const urls = await page.evaluate(() => [
      ...[...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map((a) => a.href),
      ...[...document.querySelectorAll<HTMLSourceElement>('video source[src]')].map((s) => s.src),
      ...[...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="canonical"]')].map((l) => l.href),
    ]);
    for (const raw of urls) {
      const u = new URL(raw, page.url());
      // Canonical points at SITE_URL; map it back onto the preview server.
      const isSite = u.origin === origin || u.hostname.endsWith('pages.dev');
      if (!isSite || u.protocol === 'mailto:') continue;
      const target = u.pathname;
      if (!checked.has(target)) {
        const res = await request.get(target);
        checked.set(target, res.status());
      }
      if (target.endsWith('/') && !seenPages.has(target)) queue.push(target);
    }
  }
  const broken = [...checked].filter(([, s]) => s !== 200);
  expect(broken, `broken links: ${JSON.stringify(broken)}`).toEqual([]);
  // Sanity: the crawl reached every known route.
  for (const r of ROUTES) expect(seenPages.has(r), `crawl missed ${r}`).toBe(true);
});

for (const route of ROUTES) {
  test(`no console errors on ${route}`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });
}

for (const width of [1920, 390]) {
  for (const route of ROUTES) {
    test(`no horizontal overflow at ${width}px on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width > 1000 ? 1080 : 844 });
      await page.goto(route, { waitUntil: 'networkidle' });
      // body has overflow-x:hidden as a guard; lift it so real overflow is measurable.
      await page.addStyleTag({ content: 'body{overflow-x:visible!important}' });
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  }
}

test('simulation controls change the attack-speed readout', async ({ page }) => {
  await page.goto('/notes/staggered-enemy-ai/');
  const atk = page.locator('[data-out="atk"]');
  const upd = page.locator('[data-out="upd"]');
  await expect(atk).toHaveText('25%');
  await page.locator('[data-seg="groups"] button', { hasText: '8' }).click();
  await expect(atk).toHaveText('13%');
  await expect(upd).toHaveText('8');
  await page.locator('[data-seg="groups"] button', { hasText: '1' }).click();
  await expect(atk).toHaveText('100%');
  await page.locator('[data-seg="groups"] button', { hasText: '4' }).click();
  await page.getByRole('button', { name: 'Timer fix' }).click();
  await expect(atk).toHaveText('100%');
  await expect(page.locator('[data-line]')).toHaveText('timer += now - lastTick;');
  await page.locator('#sim-n').fill('120');
  await expect(upd).toHaveText('30');
});

test('production build hides placeholders but keeps the draft flag', async ({ page }) => {
  await page.goto('/projects/limbival/');
  await expect(page.locator('[data-todo]')).toHaveCount(0);
  await expect(page.locator('.ph')).toHaveCount(0);
  await expect(page.locator('.band dl')).not.toContainText('[add]');
  await page.goto('/notes/staggered-enemy-ai/');
  await expect(page.locator('[data-todo]')).toHaveCount(0);
  await expect(page.locator('.note-flag')).toContainText('Draft note');
});

test('head has SEO and social tags', async ({ page }) => {
  await page.goto('/projects/limbival/');
  await expect(page).toHaveTitle('Limbival — Egora');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/projects\/limbival\/$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
});

test('tiles are keyboard reachable and show a focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('#rail .tile').nth(3).focus();
  await expect(page.locator('.scene.on .ttl')).toHaveText('Send Help');
  const outline = await page.locator('#rail .tile').nth(3).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});
