// Pure helpers for turning a Base44 Product CSV export into the offline catalog.

export function parseCsv(text) {
  const rows = [[]];
  let field = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (source[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',') { rows.at(-1).push(field); field = ''; }
    else if (char === '\n') { rows.at(-1).push(field); field = ''; rows.push([]); }
    else field += char;
  }
  if (field !== '' || rows.at(-1).length) rows.at(-1).push(field);
  return rows.filter((row) => row.length);
}

// Only storefront fields are copied; account fields (created_by etc.) are dropped.
const TEXT_FIELDS = ['id', 'name', 'slug', 'short_description', 'intro', 'category'];
const LIST_FIELDS = ['whats_in_box', 'perfect_for', 'image_urls'];

export function toProducts(csvText, availableFiles) {
  const [header, ...rows] = parseCsv(csvText);
  const missing = [];

  const products = rows.map((row) => {
    if (row.length !== header.length) throw new Error('Malformed CSV row');
    const source = Object.fromEntries(header.map((key, i) => [key, row[i]]));
    const product = Object.fromEntries(TEXT_FIELDS.map((key) => [key, source[key]]));
    for (const key of LIST_FIELDS) product[key] = source[key] ? JSON.parse(source[key]) : [];
    product.price = Number(source.price);
    if (!product.id || !product.slug || !Number.isFinite(product.price)) {
      throw new Error(`Product row is missing id, slug or price: ${source.name}`);
    }
    product.is_featured = source.is_featured === 'true';

    const remote = [...product.image_urls, source.image_url].filter(Boolean);
    product.image_urls = [];
    for (const url of remote) {
      const file = url.split('/').pop();
      if (availableFiles.has(file)) product.image_urls.push(`/offline-catalog/${file}`);
      else missing.push(`${product.name}: ${file}`);
    }
    return product;
  });

  return { products, missing };
}
