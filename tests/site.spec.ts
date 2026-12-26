import { expect, test, type Page } from '@playwright/test';

const ROUTES = ['/', '/work/', '/notes/', '/notes/staggered-enemy-ai/', '/about/', '/projects/limbival/', '/projects/unity-auto-reload/', '/projects/send-help/', '/projects/last-train/', '/projects/car-driving/', '/projects/do-you-even-love-me/', '/projects/nuri/', '/projects/metro-fps/', '/projects/high-race/', '/projects/mash-and-slash/', '/projects/pop-the-bubble/', '/projects/depotpipe/', '/projects/capsulekit/'];

/** Collect console errors and uncaught exceptions for a page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const panel = '.intro .pinfo:visible h2';

test('landing renders the name, pitch, tiles and the first project', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Egora');
  await expect(page.locator('.who')).toContainText('spring 2027 internship');
  await expect(page.locator('#rail .tile')).toHaveCount(9);
  await expect(page.locator(panel)).toHaveText('Limbival');
  await expect(page.locator('.intro .pinfo:visible .tech')).toContainText('22 limbs');
  await expect(page.locator('#tag')).toHaveText('Currently — Limbival');
  await expect(page.locator('html')).not.toHaveAttribute('data-skin', /.+/);
});

test('one screen with no page scroll on desktop', async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
  }
});

test('hovering another tile swaps the viewer and the project panel', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const before = await page.locator('#y2').evaluate((el) => getComputedStyle(el).getPropertyValue('--pc'));
  await page.locator('#rail .tile').nth(6).hover();
  await expect(page.locator(panel)).toHaveText('DepotPipe');
  await expect(page.locator('.intro .pinfo:visible a.btn').nth(1)).toHaveAttribute('href', 'https://github.com/EgoraWyn/depotpipe');
  await expect(page.locator('#cover')).toHaveAttribute('href', '/projects/depotpipe/');
  await expect(page.locator('#tag')).toHaveText('Tool — desktop app');
  const after = await page.locator('#y2').evaluate((el) => getComputedStyle(el).getPropertyValue('--pc'));
  expect(after).not.toBe(before);
});

test('arrows beside the media and the keyboard step through projects', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('#field .fnext').click();
  await expect(page.locator(panel)).toHaveText('High Race');
  await expect(page.locator('#rail .tile').nth(1)).toHaveClass(/\bon\b/);
  await page.locator('#field .fprev').click();
  await page.locator('#field .fprev').click();
  await expect(page.locator(panel)).toHaveText('Unity Auto Reload');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator(panel)).toHaveText('Limbival');
});

test('inner pages use the Y2K skin; the aero lab page swaps its panel', async ({ page }) => {
  await page.goto('/work/');
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'y2k');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab/aero/');
  await expect(page.locator('html')).not.toHaveAttribute('data-skin', /.+/);
  await page.locator('#rail .tile').nth(2).hover();
  await expect(page.locator(panel)).toHaveText('Car Driving Project');
});

test('phones show the trailer and its panel without the rail; arrows change project', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#rail')).toBeHidden();
  await expect(page.locator(panel)).toHaveText('Limbival');
  await page.locator('#field .fnext').click();
  await expect(page.locator(panel)).toHaveText('High Race');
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
  await expect(page.locator('.note-flag')).toContainText('illustrative');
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
  await page.locator('#rail .tile').nth(6).focus();
  await expect(page.locator(panel)).toHaveText('DepotPipe');
  const outline = await page.locator('#rail .tile').nth(6).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test('before/after slider moves with the keyboard', async ({ page }) => {
  await page.goto('/projects/mash-and-slash/');
  const cmp = page.locator('.cmp');
  await cmp.locator('input').focus();
  await page.keyboard.press('End');
  expect(await cmp.evaluate((el) => el.style.getPropertyValue('--x'))).toBe('100%');
});

test('Metro FPS stills change by themselves', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/projects/metro-fps/');
  const pics = page.locator('.slides img');
  await expect(pics.first()).toHaveClass(/\bon\b/);
  await expect(pics.nth(1)).toHaveClass(/\bon\b/, { timeout: 9000 });
  await expect(page.locator('.slides img.on')).toHaveCount(1);
});

test('every video address carries the version of its file', async ({ page }) => {
  for (const url of ['/', '/projects/last-train/', '/projects/do-you-even-love-me/', '/projects/limbival/']) {
    await page.goto(url);
    const srcs = await page.locator('video source').evaluateAll((els) => els.map((el) => el.getAttribute('src')!));
    expect(srcs.length).toBeGreaterThan(0);
    for (const src of srcs) expect(src).toMatch(/^\/media\/[a-z-]+\.(webm|mp4)\?v=[0-9a-f]{8}$/);
  }
});

test('tool pictures open on the page and close again', async ({ page }) => {
  await page.goto('/projects/limbival/');
  const box = page.locator('#zoom');
  for (const close of [() => page.keyboard.press('Escape'), () => page.locator('.zoom-x').click(), () => box.locator('img').click()]) {
    await page.locator('.toolshots a').first().click();
    await expect(box).toBeVisible();
    await expect(box.locator('img')).toHaveJSProperty('complete', true);
    await close();
    await expect(box).toBeHidden();
    await expect(page).toHaveURL(/\/projects\/limbival\/$/);
  }
});

test('CV links carry the version of their file and open', async ({ page, request }) => {
  await page.goto('/about/');
  const links = await page.locator('a[href*="/cv/"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
  expect(links.length).toBeGreaterThan(1);
  for (const href of links) {
    expect(href).toMatch(/^\/cv\/Ege-Mert-CV-(EN|TR)\.pdf\?v=[0-9a-f]{8}$/);
    expect((await request.get(href)).status()).toBe(200);
  }
});
