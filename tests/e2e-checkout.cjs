// The normal (non-offline) site with checkout switched on. Base44 and Stripe
// are faked in the browser; any other outside request is blocked.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

const BASE = 'http://localhost:4180';
const PRODUCT = { id: 'a', name: 'Test Kit', slug: 'test', price: 38, category: 'kits', short_description: 'x' };

(async () => {
  const server = spawn('node_modules/.bin/vite', ['--port', '4180', '--strictPort'], {
    stdio: 'ignore',
    env: { ...process.env, VITE_CACHE_DIR: 'node_modules/.vite-checkout', VITE_STORE_OPEN: 'true', VITE_CHECKOUT_ENABLED: 'true', VITE_BASE44_APP_ID: 'test-app', VITE_BASE44_BACKEND_URL: BASE },
  });
  let browser;
  try {
    for (let i = 0; ; i++) {
      try { await fetch(BASE); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 250)); }
    }
    browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    const sent = [];
    const entityCalls = [];
    let reply = { status: 400, json: { error: 'Test Kit is not available to order yet.' } };
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.host === 'checkout.stripe.com') return route.fulfill({ contentType: 'text/html', body: '<h1>Fake Stripe</h1>' });
      if (url.pathname.startsWith('/api/')) {
        if (url.pathname.includes('/functions/createCheckout')) {
          sent.push(route.request().postDataJSON());
          return route.fulfill(reply);
        }
        if (url.pathname.includes('/entities/')) entityCalls.push(url.pathname);
        return route.fulfill({ json: url.pathname.includes('/entities/Product') ? [PRODUCT] : {} });
      }
      return url.origin === BASE || url.protocol === 'data:' ? route.continue() : route.abort();
    });

    await page.goto(`${BASE}/Shop`);
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await page.getByRole('link', { name: /Cart, 1 items/ }).or(page.getByRole('button', { name: 'Cart, 1 items' })).first().click();
    const checkout = page.getByRole('button', { name: 'Checkout', exact: true });
    await checkout.click();
    await page.getByText('Test Kit is not available to order yet.').first().waitFor();

    reply = { status: 200, json: { url: 'https://evil.example/pay' } };
    await checkout.click();
    await page.getByText('You have not been charged').first().waitFor();
    assert.ok(page.url().startsWith(BASE), 'must not follow a non-Stripe address');

    reply = { status: 200, json: { url: 'https://checkout.stripe.com/c/test' } };
    await checkout.click();
    await page.getByText('Fake Stripe').waitFor();
    assert.deepEqual(sent.at(-1), { items: [{ product_id: 'a', quantity: 1 }] });

    await page.goto(`${BASE}/OrderConfirmed`);
    await page.getByText('No order to show').waitFor();
    await page.getByRole('button', { name: 'Cart, 1 items' }).waitFor();
    await page.goto(`${BASE}/OrderConfirmed?session_id=cs_1`);
    await page.getByText('Thank you for your order').waitFor();
    await page.getByRole('button', { name: 'Cart, 0 items' }).waitFor();

    assert.deepEqual(entityCalls.filter((path) => !path.includes('/entities/Product')), [], 'cart must stay in the browser');
    console.log('ok - checkout enabled (faked backend)');
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
