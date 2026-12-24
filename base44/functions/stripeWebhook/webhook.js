const TOLERANCE_SECONDS = 300;

// Stripe's documented scheme: HMAC-SHA256 of "<timestamp>.<raw body>".
export async function verifySignature(body, header, secret, now = Date.now() / 1000) {
  const pairs = (header || '').split(',').map((part) => part.trim().split('='));
  const timestamp = pairs.find(([key]) => key === 't')?.[1];
  if (!secret || !timestamp || !(Math.abs(now - Number(timestamp)) <= TOLERANCE_SECONDS)) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const data = encoder.encode(`${timestamp}.${body}`);
  for (const [name, hex] of pairs) {
    if (name !== 'v1' || !/^[0-9a-f]{64}$/.test(hex)) continue;
    const signature = Uint8Array.from(hex.match(/../g), (byte) => parseInt(byte, 16));
    if (await crypto.subtle.verify('HMAC', key, signature, data)) return true;
  }
  return false;
}

export function toOrder(session) {
  const shipping = session.collected_information?.shipping_details || session.shipping_details;
  return {
    stripe_session_id: session.id,
    customer_email: session.customer_details?.email || '',
    customer_name: shipping?.name || session.customer_details?.name || '',
    shipping_address: shipping?.address || {},
    items: session.line_items.data.map((line) => ({
      name: line.description,
      quantity: line.quantity,
      amount: line.amount_total / 100,
    })),
    total: session.amount_total / 100,
    currency: session.currency,
    is_test: !session.livemode,
    status: 'paid',
  };
}

export async function handleWebhook(req, { env, base44, fetch }) {
  const body = await req.text();
  if (!(await verifySignature(body, req.headers.get('stripe-signature'), env('STRIPE_WEBHOOK_SECRET')))) {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(body);
  const relevant = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
  if (!relevant.includes(event.type)) return Response.json({ received: true });

  try {
    const id = encodeURIComponent(event.data.object.id);
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}?expand[]=line_items`, {
      headers: { Authorization: `Bearer ${env('STRIPE_SECRET_KEY')}` },
    });
    if (!response.ok) throw new Error(`Stripe ${response.status}`);
    const session = await response.json();
    // Delayed payment methods complete first and are paid later.
    if (session.payment_status !== 'paid') return Response.json({ received: true });

    const orders = base44.asServiceRole.entities.Order;
    const existing = await orders.filter({ stripe_session_id: session.id });
    if (existing.length === 0) await orders.create(toOrder(session));
    return Response.json({ received: true });
  } catch (error) {
    // A non-2xx reply makes Stripe retry, so a paid order is not lost.
    console.error('stripeWebhook failed:', error.message);
    return Response.json({ error: 'Order not recorded' }, { status: 500 });
  }
}
