import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import * as server from '../base44/functions/createCheckout/checkout.js';
import { handleWebhook, verifySignature } from '../base44/functions/stripeWebhook/webhook.js';
import { cartTotals } from '../src/lib/cart-math.js';

const PRODUCTS = [
  { id: 'a', name: 'Kit A', price: 38, is_sellable: true },
  { id: 'b', name: 'Kit B', price: 20, is_sellable: false },
];
const ENV = {
  CHECKOUT_ENABLED: 'true', STRIPE_SECRET_KEY: 'test-key', SITE_URL: 'https://shop.example/',
  SHIPPING_COUNTRIES: 'US, CA', STRIPE_WEBHOOK_SECRET: 'test-secret',
};
const env = (overrides = {}) => (name) => ({ ...ENV, ...overrides })[name];
const post = (body, headers) => new Request('https://fn.example', { method: 'POST', body, headers });

function checkout(items, overrides) {
  const calls = [];
  const deps = {
    env: env(overrides),
    base44: { asServiceRole: { entities: { Product: { list: async () => PRODUCTS } } } },
    fetch: async (url, init) => {
      calls.push(new URLSearchParams(init.body));
      return Response.json({ url: 'https://checkout.stripe.com/x' });
    },
  };
  return server.handleCheckout(post(JSON.stringify({ items })), deps).then((response) => ({ response, calls }));
}

test('checkout charges the stored price and ignores a price sent by the browser', async () => {
  const { response, calls } = await checkout([{ product_id: 'a', quantity: 1, price: 0.01 }]);
  assert.equal(response.status, 200);
  assert.equal(calls[0].get('line_items[0][price_data][unit_amount]'), '3800');
  assert.equal(calls[0].get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '999');
  assert.equal(calls[0].get('shipping_address_collection[allowed_countries][1]'), 'CA');
  assert.equal(calls[0].get('cancel_url'), 'https://shop.example/Cart');
});

test('checkout never reaches Stripe for bad carts, unsellable items or missing setup', async () => {
  const bad = [[], null, [{ product_id: 'zzz', quantity: 1 }], [{ product_id: 'b', quantity: 1 }],
    ...[0, -1, 1.5, 11, '2'].map((quantity) => [{ product_id: 'a', quantity }]),
    [{ product_id: 'a', quantity: 1 }, { product_id: 'a', quantity: 1 }]];
  for (const items of bad) {
    const { response, calls } = await checkout(items);
    assert.equal(response.status, 400, JSON.stringify(items));
    assert.equal(calls.length, 0);
  }
  for (const key of ['CHECKOUT_ENABLED', 'STRIPE_SECRET_KEY', 'SITE_URL', 'SHIPPING_COUNTRIES']) {
    const { response, calls } = await checkout([{ product_id: 'a', quantity: 1 }], { [key]: undefined });
    assert.equal(response.status, 503, key);
    assert.equal(calls.length, 0);
  }
});

test('cart page and server agree on shipping', async () => {
  for (const quantity of [1, 2]) {
    const { calls } = await checkout([{ product_id: 'a', quantity }]);
    const cents = Number(calls[0].get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'));
    assert.equal(cents, Math.round(cartTotals([{ price: 38, quantity }]).shipping * 100));
  }
});

const sign = (body, t, secret = ENV.STRIPE_WEBHOOK_SECRET) =>
  `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;

test('webhook signature rejects tampering, wrong secret, old and missing headers', async () => {
  const good = sign('{}', 1000);
  assert.equal(await verifySignature('{}', good, ENV.STRIPE_WEBHOOK_SECRET, 1000), true);
  assert.equal(await verifySignature('{ }', good, ENV.STRIPE_WEBHOOK_SECRET, 1000), false);
  assert.equal(await verifySignature('{}', sign('{}', 1000, 'other'), ENV.STRIPE_WEBHOOK_SECRET, 1000), false);
  assert.equal(await verifySignature('{}', good, ENV.STRIPE_WEBHOOK_SECRET, 2000), false);
  assert.equal(await verifySignature('{}', null, ENV.STRIPE_WEBHOOK_SECRET, 1000), false);
  assert.equal(await verifySignature('{}', good, undefined, 1000), false);
});

test('webhook records a paid order once, skips unpaid ones and asks for a retry on failure', async () => {
  const orders = [];
  const session = {
    id: 'cs_1', payment_status: 'paid', amount_total: 4799, currency: 'usd', livemode: false,
    customer_details: { email: 'buyer@example.com', name: 'Buyer' },
    collected_information: { shipping_details: { name: 'Buyer', address: { country: 'US' } } },
    line_items: { data: [{ description: 'Kit A', quantity: 1, amount_total: 3800 }] },
  };
  const send = (reply) => {
    const body = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_1' } } });
    return handleWebhook(post(body, { 'stripe-signature': sign(body, Math.floor(Date.now() / 1000)) }), {
      env: env(),
      base44: { asServiceRole: { entities: { Order: {
        filter: async (q) => orders.filter((o) => o.stripe_session_id === q.stripe_session_id),
        create: async (o) => orders.push(o),
      } } } },
      fetch: async () => reply,
    });
  };
  assert.equal((await send(Response.json({}, { status: 500 }))).status, 500);
  assert.equal((await send(Response.json({ ...session, payment_status: 'unpaid' }))).status, 200);
  assert.equal(orders.length, 0);
  await send(Response.json(session));
  await send(Response.json(session));
  assert.equal(orders.length, 1);
  assert.equal(orders[0].total, 47.99);
  assert.equal(orders[0].is_test, true);
});

test('every entity declares access rules and only Product is publicly readable', () => {
  const admin = { user_condition: { role: 'admin' } };
  for (const file of readdirSync('base44/entities')) {
    const { name, rls } = JSON.parse(readFileSync(`base44/entities/${file}`, 'utf8'));
    assert.deepEqual(rls.read, name === 'Product' ? true : admin, name);
    assert.deepEqual(rls.create, ['ContactMessage', 'Waitlist'].includes(name) ? true : admin, name);
    assert.deepEqual([rls.update, rls.delete], [admin, admin], name);
  }
});
