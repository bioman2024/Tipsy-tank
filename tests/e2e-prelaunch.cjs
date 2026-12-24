// The default build: a waitlist page with nothing for sale. Base44 is faked.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const BASE = 'http://localhost:4181';
const SHOTS = process.env.SHOTS_DIR;

(async () => {
  const env = { ...process.env, VITE_CACHE_DIR: 'node_modules/.vite-prelaunch', VITE_BASE44_APP_ID: 'test-app', VITE_BASE44_BACKEND_URL: BASE };
  delete env.VITE_STORE_OPEN;
  const server = spawn('node_modules/.bin/vite', ['--port', '4181', '--strictPort'], { stdio: 'ignore', env });
  let browser;
  try {
    for (let i = 0; ; i++) {
      try { await fetch(BASE); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 250)); }
    }
    browser = await chromium.launch();
    for (const [device, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      page.on('pageerror', (e) => console.error('page error:', e.message));
      const signups = [];
      const analytics = [];
      let fail = true;
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.pathname.startsWith('/api/')) {
          if (url.pathname.includes('analytics')) analytics.push(url.pathname);
          if (url.pathname.includes('/entities/Waitlist')) {
            if (fail) return route.fulfill({ status: 500, json: {} });
            signups.push(route.request().postDataJSON());
          }
          return route.fulfill({ json: {} });
        }
        return url.origin === BASE || url.protocol === 'data:' ? route.continue() : route.abort();
      });

      for (const path of ['', 'Contact', 'Privacy']) {
        await page.goto(`${BASE}/${path}`, { waitUntil: 'networkidle' });
        await page.locator('h1').waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${device} /${path} overflow`);
        assert.doesNotMatch(await page.locator('body').innerText(), /add to cart|checkout|within 24 hours|hello@/i);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/pre-${device}-${path || 'Home'}.png`, fullPage: true });
      }
      for (const path of ['Shop', 'Cart', 'Product?slug=starter-kit', 'FAQ']) {
        await page.goto(`${BASE}/${path}`);
        await page.getByText('Page Not Found').waitFor();
      }

      await page.goto(BASE);
      const join = page.getByRole('button', { name: 'Join the waitlist' });
      await page.getByLabel('Email').fill('Buyer@Example.com');
      await join.click();
      assert.equal(await page.getByRole('status').count(), 0, 'unanswered questions must block the form');
      await page.getByLabel('What would you want most?').selectOption('planted_bottle');
      await page.getByLabel('What would you pay').selectOption('35_to_44');
      await join.click();
      await page.getByRole('alert').getByText('did not go through').waitFor();
      fail = false;
      await join.click();
      await page.getByText('You are on the list').waitFor();
      assert.deepEqual(signups, [{ email: 'buyer@example.com', interest: 'planted_bottle', price: '35_to_44' }]);
      assert.deepEqual(analytics, [], 'privacy policy says analytics is off');
      console.log(`ok - prelaunch ${device}`);
      await context.close();
    }
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
