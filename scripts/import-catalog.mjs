// Usage: npm run catalog:import [-- <folder holding Product_export.csv and its images>]
// Reads the backup, never modifies it, and writes gitignored preview data.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toProducts } from './catalog.mjs';

const source = process.argv[2] || '.local-backup/drive';
const target = '.local-backup/public/offline-catalog';

const files = new Set(readdirSync(source));
const { products, missing } = toProducts(readFileSync(join(source, 'Product_export.csv'), 'utf8'), files);

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
for (const url of products.flatMap((p) => p.image_urls)) {
  const file = url.split('/').pop();
  copyFileSync(join(source, file), join(target, file));
}
writeFileSync(join(target, 'catalog.json'), JSON.stringify(products, null, 2));

console.log(`Imported ${products.length} products.`);
for (const p of products) console.log(`  ${p.name}: ${p.image_urls.length || 'NO'} image(s)`);
if (missing.length) console.log(`Referenced but not in ${source}:\n  ${missing.join('\n  ')}`);
