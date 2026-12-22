/**
 * Fetches official product details (summary, 1360px gallery, Russian infographic description images,
 * and 4-warehouse stock statuses МСК/ВЛД/НСК/ЯКТ) directly from www.atomy.ru/product/{SKU}
 * for every SKU in src/data/catalog.json, saving to public/data/details.json.
 *
 * Usage:
 *   node scripts/fetch-details.mjs          # fetch all 271 SKUs (gentle concurrency=6)
 *   node scripts/fetch-details.mjs --test   # quick test on 3 flagship SKUs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_FILE = path.resolve(__dirname, '../src/data/catalog.json');
const OUT_FILE = path.resolve(__dirname, '../public/data/details.json');
const IS_TEST = process.argv.includes('--test');
const CONCURRENCY = 6;

function normalizeUrl(u = '') {
  if (!u) return '';
  if (u.startsWith('//')) return `https:${u}`;
  return u;
}

function decodeHtml(str = '') {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDetailHtml(sku, html) {
  const metaDesc = decodeHtml(
    html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1] ||
      html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]*)"/i)?.[1] ||
      ''
  );

  // Extract gallery images strictly for this SKU (1360_1360 high-res)
  const galRe = new RegExp(`(?:https?:)?\\/\\/image\\.atomy\\.ru\\/1360_1360\\/RU\\/goods\\/${sku}\\/[^"'\\s()<>]+`, 'gi');
  const gallery = [...new Set([...html.matchAll(galRe)].map((m) => normalizeUrl(m[0])))];

  // Extract product description block images inside the detail section (editor/ infographics)
  // Scope to the product detail HTML block if present so we don't grab header/footer assets
  const detailStart = html.indexOf('warehouse-list');
  const detailScope = detailStart >= 0 ? html.slice(detailStart) : html;
  const edRe = /(?:https?:)?\/\/image\.atomy\.ru\/editor\/[^"'\s()<>]+\.(?:jpg|jpeg|png|webp)/gi;
  const editorImages = [...new Set([...detailScope.matchAll(edRe)].map((m) => normalizeUrl(m[0])))];

  // Fallback: if no editor/ matched in scoped slice, scan full HTML
  if (!editorImages.length) {
    const fullEd = [...new Set([...html.matchAll(edRe)].map((m) => normalizeUrl(m[0])))];
    editorImages.push(...fullEd);
  }

  // Parse 4-warehouse stock statuses (МСК, ВЛД, НСК, ЯКТ) from ul.warehouse-list
  const warehouses = {};
  const whBlock = html.match(/<ul[^>]*class="[^"]*warehouse-list[^"]*"[^>]*>([\s\S]*?)<\/ul>/i)?.[1] || html;
  for (const code of ['МСК', 'ВЛД', 'НСК', 'ЯКТ']) {
    const re = new RegExp(`${code}[\\s\\S]{0,140}?(В наличии|Распродано)`, 'i');
    const m = whBlock.match(re);
    if (m) warehouses[code] = /В наличии/i.test(m[1]);
  }

  // Extract any clean plain text paragraphs inside official product info area (if any)
  let summary = metaDesc;
  if (/^Atomy Russia\s*[—:-]\s*/i.test(summary)) {
    summary = summary.replace(/^Atomy Russia\s*[—:-]\s*/i, '').trim();
  }

  // Check if any product-level info table exists (e.g., volume, origin, shelf life)
  const specs = [];
  const rowRe = /<tr[^>]*>\s*<th[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/gi;
  let rm;
  while ((rm = rowRe.exec(detailScope)) !== null) {
    const k = decodeHtml(rm[1].replace(/<[^>]+>/g, ''));
    const v = decodeHtml(rm[2].replace(/<[^>]+>/g, ''));
    if (k && v && k.length < 60 && v.length < 300) {
      specs.push({ label: k, value: v });
    }
  }

  return {
    summary,
    gallery: gallery.slice(0, 8),
    editorImages,
    warehouses,
    specs: specs.slice(0, 12),
  };
}

async function fetchWithRetry(url, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AtomyDetailsSync/1.0)',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'ru-RU,ru;q=0.9',
        },
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw new Error('Unreachable');
}

async function main() {
  const catalog = JSON.parse(await fs.readFile(CATALOG_FILE, 'utf8'));
  const targets = IS_TEST ? catalog.filter((p) => ['R00505', 'R00227', 'R00001'].includes(p.sku)) : catalog;

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const results = {};
  let done = 0;
  let failed = 0;

  let idx = 0;
  async function worker() {
    while (idx < targets.length) {
      const current = targets[idx];
      idx += 1;
      const url = `https://www.atomy.ru/product/${encodeURIComponent(current.sku)}`;
      try {
        const html = await fetchWithRetry(url, 2);
        results[current.sku] = parseDetailHtml(current.sku, html);
      } catch (err) {
        failed += 1;
        console.warn(`FAIL ${current.sku}: ${err.message}`);
        results[current.sku] = {
          summary: '',
          gallery: current.imageUrl ? [current.imageUrl] : [],
          editorImages: [],
          warehouses: {},
          specs: [],
        };
      }
      done += 1;
      if (done % 25 === 0 || done === targets.length) {
        console.log(`Progress: ${done}/${targets.length} (failed: ${failed})`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, targets.length) }, () => worker()));

  if (IS_TEST) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  await fs.writeFile(OUT_FILE, JSON.stringify(results), 'utf8');
  const withEditor = Object.values(results).filter((d) => d.editorImages.length > 0).length;
  const withGallery = Object.values(results).filter((d) => d.gallery.length > 0).length;
  const withWh = Object.values(results).filter((d) => Object.keys(d.warehouses).length > 0).length;
  const withSpecs = Object.values(results).filter((d) => d.specs.length > 0).length;
  console.log(`DONE -> ${OUT_FILE}`);
  console.log({ total: targets.length, failed, withEditor, withGallery, withWh, withSpecs });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
