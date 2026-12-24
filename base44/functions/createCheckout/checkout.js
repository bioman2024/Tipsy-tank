// Prices, names and availability come from the Product records, never the browser.
export const FREE_SHIPPING_OVER = 75;
export const FLAT_SHIPPING = 9.99;
const MAX_QUANTITY = 10;
const MAX_LINES = 20;

export class CheckoutError extends Error {}

export function buildSessionParams(items, products, config) {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) {
    throw new CheckoutError('Your cart is empty or too large.');
  }

  const params = new URLSearchParams({
    mode: 'payment',
    success_url: `${config.siteUrl}/OrderConfirmed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.siteUrl}/Cart`,
  });
  const seen = new Set();
  let subtotal = 0;

  items.forEach((item, i) => {
    const product = products.find((p) => p.id === item?.product_id);
    if (!product || seen.has(product.id)) throw new CheckoutError('Your cart has an unknown item.');
    seen.add(product.id);
    if (product.is_sellable !== true) {
      throw new CheckoutError(`${product.name} is not available to order yet.`);
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
      throw new CheckoutError(`Quantity must be between 1 and ${MAX_QUANTITY}.`);
    }
    const cents = Math.round(product.price * 100);
    if (!Number.isInteger(cents) || cents <= 0) throw new Error(`Bad price on product ${product.id}`);

    subtotal += cents * item.quantity;
    params.set(`line_items[${i}][quantity]`, String(item.quantity));
    params.set(`line_items[${i}][price_data][currency]`, 'usd');
    params.set(`line_items[${i}][price_data][unit_amount]`, String(cents));
    params.set(`line_items[${i}][price_data][product_data][name]`, product.name);
  });

  const shipping = subtotal > FREE_SHIPPING_OVER * 100 ? 0 : Math.round(FLAT_SHIPPING * 100);
  const rate = 'shipping_options[0][shipping_rate_data]';
  params.set(`${rate}[type]`, 'fixed_amount');
  params.set(`${rate}[display_name]`, shipping ? 'Shipping' : 'Free shipping');
  params.set(`${rate}[fixed_amount][amount]`, String(shipping));
  params.set(`${rate}[fixed_amount][currency]`, 'usd');
  config.countries.forEach((country, i) => {
    params.set(`shipping_address_collection[allowed_countries][${i}]`, country);
  });
  if (config.automaticTax) params.set('automatic_tax[enabled]', 'true');
  return params;
}

export function readConfig(env) {
  const config = {
    secretKey: env('STRIPE_SECRET_KEY'),
    siteUrl: env('SITE_URL')?.replace(/\/+$/, ''),
    countries: (env('SHIPPING_COUNTRIES') || '').split(',').map((c) => c.trim()).filter(Boolean),
    automaticTax: env('STRIPE_AUTOMATIC_TAX') === 'true',
  };
  const ready = env('CHECKOUT_ENABLED') === 'true'
    && config.secretKey && config.siteUrl && config.countries.length > 0;
  return ready ? config : null;
}

export async function handleCheckout(req, { env, base44, fetch }) {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
  const config = readConfig(env);
  if (!config) return Response.json({ error: 'Checkout is not available yet.' }, { status: 503 });

  try {
    const body = await req.json().catch(() => null);
    const products = await base44.asServiceRole.entities.Product.list();
    const params = buildSessionParams(body?.items, products, config);
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    const session = await response.json();
    if (!response.ok) throw new Error(`Stripe ${response.status}: ${session.error?.code || session.error?.type}`);
    return Response.json({ url: session.url });
  } catch (error) {
    if (error instanceof CheckoutError) return Response.json({ error: error.message }, { status: 400 });
    console.error('createCheckout failed:', error.message);
    return Response.json({ error: 'Could not start checkout. You have not been charged.' }, { status: 502 });
  }
}
