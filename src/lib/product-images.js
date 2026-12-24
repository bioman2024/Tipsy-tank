// A product only shows images that are recorded on the product itself.
// There is deliberately no stock-photo fallback.
export function getProductImages(product) {
  if (!product) return [];
  const urls = [...(product.image_urls || []), product.image_url].filter(Boolean);
  return [...new Set(urls)];
}
