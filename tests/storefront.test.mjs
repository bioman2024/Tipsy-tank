import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, toProducts } from '../scripts/catalog.mjs';
import { getProductImages, UNVERIFIED_IMAGES } from '../src/lib/product-images.js';
import { cartTotals } from '../src/lib/cart-math.js';
import { createOfflineClient } from '../src/api/offlineClient.js';

// Synthetic data only; the real catalog is never committed.
const CSV = [
  '"id","name","slug","price","short_description","intro","whats_in_box","perfect_for","category","image_urls","image_url","is_featured","created_by"',
  '"1","A, \'quoted\'","a","10","Line one","","[""x""]","","kits","[""https://h.example/p/a.png""]","","true","someone@example.com"',
  '"2","B","b","20","","","","","kits","","https://h.example/p/gone.png","false","someone@example.com"',
  '"3","C","c","30","","","","","kits","","","false","someone@example.com"',
].join('\r\n');

test('CSV parser handles quotes, commas, BOM and newlines in fields', () => {
  assert.deepEqual(parseCsv('\uFEFFa,b\r\n"1,""2""","x\ny"\r\n'), [['a', 'b'], ['1,"2"', 'x\ny']]);
});

test('import maps only real images, reports missing ones and drops account fields', () => {
  const { products, missing } = toProducts(CSV, new Set(['a.png']));
  assert.deepEqual(products.map((p) => p.image_urls), [['/offline-catalog/a.png'], [], []]);
  assert.deepEqual(missing, ['B: gone.png']);
  assert.equal(products[0].price, 10);
  assert.deepEqual(products[0].whats_in_box, ['x']);
  assert.ok(!JSON.stringify(products).includes('someone@example.com'));
});

test('import rejects a row without a usable price', () => {
  assert.throws(() => toProducts(CSV.replace('"a","10"', '"a","ten"'), new Set()), /price/);
});

test('images come only from the product, with no fallback', () => {
  assert.deepEqual(getProductImages({ image_urls: ['a', 'b'], image_url: 'a' }), ['a', 'b']);
  assert.deepEqual(getProductImages({ image_urls: [], image_url: 'c' }), ['c']);
  assert.deepEqual(getProductImages({ slug: 'starter-kit' }), []);
  assert.deepEqual(getProductImages(undefined), []);
});

test('unverified images are withheld wherever they are hosted', () => {
  for (const file of UNVERIFIED_IMAGES) {
    assert.deepEqual(getProductImages({ image_urls: [`/offline-catalog/${file}`], image_url: `https://h.example/p/${file}?v=1` }), []);
  }
  assert.deepEqual(getProductImages({ image_urls: ['/offline-catalog/new-photo.png'] }), ['/offline-catalog/new-photo.png']);
});

test('shipping is free only over 75 and never charged on an empty cart', () => {
  assert.equal(cartTotals([]).total, 0);
  assert.equal(cartTotals([{ price: 75, quantity: 1 }]).shipping, 9.99);
  assert.equal(cartTotals([{ price: 38, quantity: 2 }]).shipping, 0);
});

test('offline client keeps a cart locally and refuses to send messages', async () => {
  const data = new Map();
  const client = createOfflineClient({
    storage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) },
    loadCatalog: async () => [],
  });
  const { CartItem, ContactMessage } = client.entities;
  const item = await CartItem.create({ session_id: 's', product_id: '1', quantity: 1 });
  await CartItem.update(item.id, { quantity: 3 });
  assert.equal((await CartItem.filter({ session_id: 's' }))[0].quantity, 3);
  assert.deepEqual(await CartItem.filter({ session_id: 'other' }), []);
  await CartItem.delete(item.id);
  assert.deepEqual(await CartItem.filter({ session_id: 's' }), []);
  await assert.rejects(ContactMessage.create({}), /not sent/);
});
