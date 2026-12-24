// Browser smoke test of the offline preview. Needs `npm run catalog:import`
// first and a Playwright install with Chromium (not a project dependency).
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { readFileSync, mkdirSync } = require('node:fs');

const PORT = 4179;
const BASE = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS_DIR;

// Claims that were removed because nothing supports them.
const REMOVED_CLAIMS = /10K\+|5K\+|4\.9|12,?847|Happy Builders|Customer Rating|Thousands of builders|Bottles Saved|Fish Safe\b|Fish love their new home|@tipsytank(?!\.com)|first Tipsy Tank!|maze extension is insane|Friends went crazy|Most people/i;
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

(async () => {
  const catalog = JSON.parse(readFileSync('.local-backup/public/offline-catalog/catalog.json', 'utf8'));
  const server = spawn('node_modules/.bin/vite', ['--mode', 'offline', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', env: { ...process.env, VITE_CACHE_DIR: 'node_modules/.vite-offline', VITE_STORE_OPEN: 'true' } });
  let browser;
  try {
    for (let i = 0; ; i++) {
      try { await fetch(BASE); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 250)); }
    }
    browser = await chromium.launch();
    if (SHOTS) mkdirSync(SHOTS, { recursive: true });

    for (const [device, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      const external = [];
      const errors = [];
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith(BASE) || url.startsWith('data:')) return route.continue();
        external.push(url);
        return route.abort();
      });
      page.on('pageerror', (e) => errors.push(e.message));

      for (const name of ['', 'Shop', 'HowItWorks', 'About', 'FAQ', 'Contact', 'Cart']) {
        await page.goto(`${BASE}/${name}`, { waitUntil: 'networkidle' });
        await page.locator('h1').first().waitFor();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${device} /${name} overflows by ${overflow}px`);
        if (name === 'FAQ') {
          for (const question of await page.locator('h3 button').all()) {
            await question.click();
            assert.doesNotMatch(await page.locator('main').innerText(), REMOVED_CLAIMS);
          }
        }
        assert.doesNotMatch(await page.locator('body').innerText(), REMOVED_CLAIMS, `${device} /${name}`);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-${name || 'Home'}.png`, fullPage: false });
      }

      await page.goto(`${BASE}/Shop`, { waitUntil: 'networkidle' });
      for (const product of catalog) await page.getByRole('heading', { name: product.name }).waitFor();
      // All three catalog images are unverified, so every product shows a placeholder.
      assert.equal(await page.getByRole('img', { name: 'Photo not yet available' }).count(), catalog.length);
      assert.equal(await page.locator('main img').count(), 0);
      if (SHOTS) {
        await page.waitForTimeout(800);
        await page.screenshot({ path: `${SHOTS}/${device}-Shop-all.png`, fullPage: true });
      }

      for (const product of catalog) {
        await page.goto(`${BASE}/product?slug=${product.slug}`, { waitUntil: 'networkidle' });
        await page.getByRole('heading', { level: 1, name: product.name }).waitFor();
        assert.equal(await page.getByRole('button', { name: `Enlarge image of ${product.name}` }).count(), 0, product.name);
        assert.doesNotMatch(await page.locator('body').innerText(), REMOVED_CLAIMS, product.name);
      }

      // Gallery and lightbox still work once a verified image exists (synthetic data).
      const fixture = await context.newPage();
      await fixture.route('**/offline-catalog/**', (route) => route.request().url().endsWith('.json')
        ? route.fulfill({ json: [{ id: 't', name: 'Test Item', slug: 'test', price: 1, category: 'kits', image_urls: ['/offline-catalog/synthetic.png'] }] })
        : route.fulfill({ contentType: 'image/png', body: PIXEL }));
      await fixture.goto(`${BASE}/product?slug=test`, { waitUntil: 'networkidle' });
      await fixture.getByRole('button', { name: 'Enlarge image of Test Item' }).click();
      await fixture.getByRole('dialog').waitFor();
      await fixture.keyboard.press('Escape');
      await fixture.getByRole('dialog').waitFor({ state: 'detached' });
      await fixture.close();

      const [first] = catalog;
      await page.goto(`${BASE}/product?slug=${first.slug}`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: /^Add to Cart –/ }).click();
      await page.getByRole('button', { name: 'Cart, 1 items' }).waitFor();
      await page.goto(`${BASE}/Cart`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: `Increase quantity of ${first.name}` }).click();
      await page.getByRole('button', { name: 'Cart, 2 items' }).waitFor();
      assert.ok(await page.getByRole('button', { name: 'Checkout not available yet' }).isDisabled());
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-Cart-filled.png` });
      await page.getByRole('button', { name: `Remove ${first.name}` }).click();
      await page.getByText('Your cart is empty').waitFor();

      await page.goto(`${BASE}/Contact`, { waitUntil: 'networkidle' });
      await page.getByLabel('Name').fill('Test');
      await page.getByLabel('Email').fill('test@example.com');
      await page.getByLabel('Message').fill('Test');
      await page.getByRole('button', { name: 'Send Message' }).click();
      await page.getByText('your message was not sent or saved', { exact: false }).first().waitFor();

      assert.deepEqual(external, [], `${device}: external requests attempted`);
      assert.deepEqual(errors, [], `${device}: page errors`);
      console.log(`ok - ${device}`);
      await context.close();
    }
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
