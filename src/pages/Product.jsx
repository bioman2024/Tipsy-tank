import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Check, ArrowLeft, AlertCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import ProductCard from '@/components/shop/ProductCard';
import { useToast } from '@/components/ui/use-toast';
import PhotoPlaceholder from '@/components/PhotoPlaceholder';
import { getProductImages } from '@/lib/product-images';
import { addProductToCart } from '@/lib/cart';
import ImageLightbox from '@/components/product/ImageLightbox';

export default function Product() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('slug');
  const { toast } = useToast();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // The component stays mounted when moving between related products.
  useEffect(() => {
    setSelectedImageIndex(0);
    setLightboxOpen(false);
  }, [slug]);

  const { data: products = [], isLoading, isError } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });

  const product = products.find(p => p.slug === slug);
  const relatedProducts = products.filter(p => p.slug !== slug).slice(0, 3);

  const handleAddToCart = async (prod) => {
    try {
      await addProductToCart(prod);
      toast({
        title: "Added to cart!",
        description: `${prod.name} has been added to your cart.`,
      });
    } catch {
      toast({
        title: "Oops!",
        description: "Could not add to cart. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-3xl" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 text-center py-20">
          <h1 className="text-2xl font-bold mb-4">{isError ? "We couldn't load this product" : 'Product not found'}</h1>
          <Link to={createPageUrl('Shop')}>
            <Button className="rounded-full" style={{ backgroundColor: '#00C2D1' }}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Shop
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const imageUrls = getProductImages(product);

  const handleLightboxNavigate = (direction) => {
    if (typeof direction === 'number') {
      setSelectedImageIndex(direction);
    } else if (direction === 'prev') {
      setSelectedImageIndex((prev) => (prev === 0 ? imageUrls.length - 1 : prev - 1));
    } else if (direction === 'next') {
      setSelectedImageIndex((prev) => (prev === imageUrls.length - 1 ? 0 : prev + 1));
    }
  };

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8"
        >
          <Link 
            to={createPageUrl('Shop')}
            className="inline-flex items-center text-gray-500 hover:text-cyan-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Shop
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          {/* Product Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative"
          >
            {imageUrls.length > 0 ? (
              <button
                onClick={() => setLightboxOpen(true)}
                aria-label={`Enlarge image of ${product.name}`}
                className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-cyan-50 to-purple-50 shadow-xl mb-4 w-full cursor-zoom-in hover:opacity-90 transition-opacity"
              >
                <img
                  src={imageUrls[selectedImageIndex] || imageUrls[0]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </button>
            ) : (
              <div className="aspect-square rounded-3xl overflow-hidden mb-4">
                <PhotoPlaceholder />
              </div>
            )}
            
            {/* Thumbnail Gallery */}
            {imageUrls.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {imageUrls.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index 
                        ? 'border-cyan-500 shadow-lg' 
                        : 'border-gray-200 hover:border-cyan-300'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            
            <Badge 
              className="absolute top-6 right-6 px-4 py-2 text-lg font-bold"
              style={{ backgroundColor: '#00C2D1' }}
            >
              ${product.price}
            </Badge>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:py-8"
          >
            <Badge variant="outline" className="mb-4 capitalize">
              {product.category?.replace('-', ' ') || 'Kit'}
            </Badge>
            
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              {product.name}
            </h1>
            
            <p className="text-xl text-gray-600 mb-6">
              {product.intro || product.short_description}
            </p>

            <Button
              size="lg"
              onClick={() => handleAddToCart(product)}
              className="w-full sm:w-auto rounded-full px-10 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 mb-8"
              style={{ backgroundColor: '#00C2D1' }}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Add to Cart – ${product.price}
            </Button>

            {/* What's In The Box */}
            {product.whats_in_box && product.whats_in_box.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5" style={{ color: '#00C2D1' }} />
                  What's In The Box
                </h3>
                <ul className="space-y-3">
                  {product.whats_in_box.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#00C2D1' }} />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Perfect For */}
            {product.perfect_for && product.perfect_for.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">Perfect For</h3>
                <ul className="space-y-3">
                  {product.perfect_for.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#8A2BE2' }} />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Safety Note */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                These kits are best suited for small species (like shrimp, snails, or nano fish) and larger multi-bottle setups. Always research appropriate tank size and stocking.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-8">
              You May Also Like
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((p, index) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProductCard product={p} onAddToCart={handleAddToCart} />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightboxOpen && (
          <ImageLightbox
            images={imageUrls}
            currentIndex={selectedImageIndex}
            onClose={() => setLightboxOpen(false)}
            onNavigate={handleLightboxNavigate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}