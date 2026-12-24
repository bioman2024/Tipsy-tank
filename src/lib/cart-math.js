export const FREE_SHIPPING_OVER = 75;
export const FLAT_SHIPPING = 9.99;

export function cartTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const shipping = items.length === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping };
}
