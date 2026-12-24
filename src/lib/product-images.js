// AI-generated listing images with third-party bottle branding and fish. They
// stay in the catalog and backup, but are not shown as product photography
// until the owner verifies or replaces them.
export const UNVERIFIED_IMAGES = [
  'b484e0d03_ChatGPTImageJan4202605_21_19AM.png',
  '6cd97123f_ChatGPTImageJan4202604_49_27AM.png',
  '55f117f36_ChatGPTImageJan4202604_42_05AM.png',
];

// A product only shows images recorded on the product itself.
// There is deliberately no stock-photo fallback.
export function getProductImages(product) {
  if (!product) return [];
  const urls = [...(product.image_urls || []), product.image_url].filter(Boolean);
  return [...new Set(urls)].filter(
    (url) => !UNVERIFIED_IMAGES.includes(url.split('?')[0].split('/').pop())
  );
}
