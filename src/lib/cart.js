import { base44 } from '@/api/base44Client';

export async function addProductToCart(product) {
  const sessionId = localStorage.getItem('tipsy_session') || crypto.randomUUID();
  localStorage.setItem('tipsy_session', sessionId);

  const existing = await base44.entities.CartItem.filter({
    session_id: sessionId,
    product_id: product.id,
  });

  if (existing.length > 0) {
    await base44.entities.CartItem.update(existing[0].id, {
      quantity: (existing[0].quantity || 1) + 1,
    });
  } else {
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity: 1,
      session_id: sessionId,
    });
  }

  window.dispatchEvent(new CustomEvent('cartUpdated'));
}
