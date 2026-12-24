// The cart lives only in this browser. Nothing about it is sent to a server
// until the shopper starts checkout.
const KEY = 'tipsy_cart';
export const MAX_QUANTITY = 10;

export function readCart(storage = localStorage) {
  try {
    const items = JSON.parse(storage.getItem(KEY) || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function writeCart(items, storage) {
  storage.setItem(KEY, JSON.stringify(items));
  globalThis.window?.dispatchEvent(new CustomEvent('cartUpdated'));
}

export function setQuantity(productId, quantity, storage = localStorage) {
  const items = readCart(storage);
  writeCart(
    quantity <= 0
      ? items.filter((item) => item.product_id !== productId)
      : items.map((item) => item.product_id === productId
        ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }
        : item),
    storage
  );
}

export function addToCart(product, storage = localStorage) {
  const items = readCart(storage);
  const existing = items.find((item) => item.product_id === product.id);
  if (existing) return setQuantity(product.id, existing.quantity + 1, storage);
  writeCart([...items, {
    product_id: product.id,
    product_name: product.name,
    price: product.price,
    quantity: 1,
  }], storage);
}

export function clearCart(storage = localStorage) {
  writeCart([], storage);
}
