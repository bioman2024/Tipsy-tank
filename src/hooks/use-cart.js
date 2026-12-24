import { useEffect, useState } from 'react';
import { readCart } from '@/lib/cart-store';

export function useCart() {
  const [items, setItems] = useState(() => readCart());
  useEffect(() => {
    const refresh = () => setItems(readCart());
    window.addEventListener('cartUpdated', refresh); // this tab
    window.addEventListener('storage', refresh); // other tabs
    return () => {
      window.removeEventListener('cartUpdated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return items;
}
