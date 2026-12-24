import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { clearCart } from '@/lib/cart-store';
import { createPageUrl } from '@/utils';

export default function OrderConfirmed() {
  const [searchParams] = useSearchParams();
  const returnedFromStripe = searchParams.has('session_id');

  useEffect(() => {
    if (returnedFromStripe) clearCart();
  }, [returnedFromStripe]);

  return (
    <div className="pt-40 pb-20 max-w-xl mx-auto px-6 text-center">
      <h1 className="text-4xl font-bold mb-4">
        {returnedFromStripe ? 'Thank you for your order' : 'No order to show'}
      </h1>
      <p className="text-gray-600 mb-8">
        {returnedFromStripe
          ? 'Your checkout is complete. If you have a question about it, send us a message.'
          : 'This page appears after checkout.'}
      </p>
      <Button asChild className="rounded-full" style={{ backgroundColor: '#00C2D1' }}>
        <Link to={createPageUrl(returnedFromStripe ? 'Contact' : 'Shop')}>
          {returnedFromStripe ? 'Contact us' : 'Go to the shop'}
        </Link>
      </Button>
    </div>
  );
}
