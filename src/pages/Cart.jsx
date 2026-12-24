import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import PhotoPlaceholder from '@/components/PhotoPlaceholder';
import { getProductImages } from '@/lib/product-images';
import { useCart } from '@/hooks/use-cart';
import { setQuantity, MAX_QUANTITY } from '@/lib/cart-store';
import { isOffline } from '@/lib/offline';
import { cartTotals, FREE_SHIPPING_OVER } from '@/lib/cart-math';

// Off unless the site is built with VITE_CHECKOUT_ENABLED=true. The server
// function has its own separate switch.
const checkoutEnabled = !isOffline && import.meta.env.VITE_CHECKOUT_ENABLED === 'true';

export default function Cart() {
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const savedItems = useCart();

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });
  // Show today's price; the server charges it too.
  const cartItems = savedItems.map((item) => {
    const product = products.find((p) => p.id === item.product_id);
    return product ? { ...item, product_name: product.name, price: product.price } : item;
  });
  const imageFor = (item) => getProductImages(products.find((p) => p.id === item.product_id))[0];

  const removeItem = (productId) => {
    setQuantity(productId, 0);
    toast({
      title: "Item removed",
      description: "The item has been removed from your cart.",
    });
  };

  const startCheckout = async () => {
    setIsRedirecting(true);
    try {
      const { data } = await base44.functions.invoke('createCheckout', {
        items: savedItems.map(({ product_id, quantity }) => ({ product_id, quantity })),
      });
      if (!data?.url?.startsWith('https://checkout.stripe.com/')) throw new Error('No checkout URL');
      window.location.assign(data.url);
    } catch (error) {
      setIsRedirecting(false);
      toast({
        title: "Checkout didn't start",
        description: error?.response?.data?.error || error?.data?.error
          || 'Please try again. You have not been charged.',
        variant: "destructive"
      });
    }
  };

  const { subtotal, shipping, total } = cartTotals(cartItems);

  return (
    <div className="pt-28 pb-20">
      {/* Hero */}
      <div className="bg-gradient-to-br from-cyan-50 via-white to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-bold"
          >
            Your <span className="gradient-text">Cart</span>
          </motion.h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#00C2D120' }}
            >
              <ShoppingBag className="w-12 h-12" style={{ color: '#00C2D1' }} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Looks like you haven't added any kits yet.</p>
            <Link to={createPageUrl('Shop')}>
              <Button 
                size="lg"
                className="rounded-full px-10"
                style={{ backgroundColor: '#00C2D1' }}
              >
                Start Shopping
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {cartItems.map((item) => (
                  <motion.div
                    key={item.product_id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="flex gap-3 sm:gap-6 p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm"
                  >
                    {/* Image */}
                    <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {imageFor(item) ? (
                        <img src={imageFor(item)} alt={item.product_name} className="w-full h-full object-cover" />
                      ) : (
                        <PhotoPlaceholder label="No photo" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">{item.product_name}</h3>
                      <p className="text-gray-500 text-sm mb-3">${item.price.toFixed(2)} each</p>
                      
                      <div className="flex items-center gap-4">
                        {/* Quantity controls */}
                        <div className="flex items-center bg-gray-100 rounded-full">
                          <Button
                            aria-label={`Decrease quantity of ${item.product_name}`}
                            variant="ghost"
                            size="icon"
                            className="rounded-full h-8 w-8"
                            onClick={() => setQuantity(item.product_id, item.quantity - 1)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantity || 1}</span>
                          <Button
                            aria-label={`Increase quantity of ${item.product_name}`}
                            disabled={item.quantity >= MAX_QUANTITY}
                            variant="ghost"
                            size="icon"
                            className="rounded-full h-8 w-8"
                            onClick={() => setQuantity(item.product_id, item.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <Button
                            aria-label={`Remove ${item.product_name}`}
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => removeItem(item.product_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="font-bold text-lg" style={{ color: '#00C2D1' }}>
                        ${(item.price * (item.quantity || 1)).toFixed(2)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <Link to={createPageUrl('Shop')} className="inline-flex items-center text-gray-500 hover:text-cyan-600 transition-colors mt-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sticky top-28">
                <h3 className="text-xl font-bold mb-6">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-sm text-gray-500 bg-gray-50 rounded-xl p-3">
                      Free shipping on orders over ${FREE_SHIPPING_OVER}.
                    </p>
                  )}
                  <div className="border-t pt-4 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span style={{ color: '#00C2D1' }}>${total.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  size="lg"
                  disabled={!checkoutEnabled || isRedirecting}
                  onClick={startCheckout}
                  className="w-full rounded-full py-6 text-lg font-semibold mb-4"
                  style={{ backgroundColor: '#00C2D1' }}
                >
                  {!checkoutEnabled ? 'Checkout not available yet' : isRedirecting ? 'Opening checkout...' : 'Checkout'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  {checkoutEnabled
                    ? 'You will pay on a secure page hosted by Stripe.'
                    : 'Online payment has not been set up. You will not be charged.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}