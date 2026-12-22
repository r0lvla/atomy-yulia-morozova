/**
 * Fetches all public products from www.atomy.ru/search/searchGoodsList in a single gentle request
 * and writes clean normalized JSON to src/data/catalog.json.
 * Usage: npm run catalog:update
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/catalog.json');
const ENDPOINT = 'https://www.atomy.ru/search/searchGoodsList?sortType=POPULAR&pageIdx=1&rowsPerPage=350';

// Official Atomy Rus top-level category IDs for exact categorization (overrides empty breadcrumbs)
const DISP_CATEGORIES = [
  { id: 'health', dispCtgNo: '2411002249', label: 'Здоровье' },
  { id: 'beauty', dispCtgNo: '2411002248', label: 'Красота' },
  { id: 'personal', dispCtgNo: '2411002247', label: 'Личная гигиена' },
  { id: 'living', dispCtgNo: '2411002246', label: 'Товары для жизни' },
  { id: 'food', dispCtgNo: '2411002245', label: 'Продукты питания' },
  { id: 'azamall', dispCtgNo: '2602003555', label: 'Аза Молл' },
  { id: 'other', dispCtgNo: '2411002244', label: 'Другое' },
];

async function fetchCategorySkuMap() {
  const skuToCat = new Map();
  for (const cat of DISP_CATEGORIES) {
    const url = `https://www.atomy.ru/search/searchGoodsList?sortType=POPULAR&pageIdx=1&rowsPerPage=200&dispCtgNo=${cat.dispCtgNo}`;
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AtomyCatalogUpdater/1.0)',
          'Accept': 'text/html,application/xhtml+xml',
        },
      });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = [...html.matchAll(/\/product\/([A-Z]\d{4,6})/gi)];
      for (const m of matches) {
        const sku = m[1].toUpperCase();
        if (!skuToCat.has(sku)) {
          skuToCat.set(sku, cat.id);
        }
      }
    } catch {
      // Keep breadcrumb fallback on transient errors
    }
  }
  return skuToCat;
}

function mapCategory(categoryPath = '', name = '') {
  const top = (categoryPath.split('>')[0] || '').trim().toUpperCase();
  if (top.includes('ХЕМОХИМ') || top.includes('ЗДОРОВ')) return 'health';
  if (top.includes('КРАСОТ')) return 'beauty';
  if (top.includes('ЛИЧНАЯ ГИГИЕНА') || top.includes('ГИГИЕН')) return 'personal';
  if (top.includes('ТОВАРЫ ДЛЯ ЖИЗНИ') || top.includes('ЖИЗНИ')) return 'living';
  if (top.includes('ПРОДУКТЫ ПИТАНИЯ') || top.includes('ПИТАН')) return 'food';
  if (top.includes('АЗА МОЛЛ')) return 'azamall';
  if (top.includes('КОРЗИНА ДОБРА')) {
    const n = name.toLowerCase();
    if (/кофе|лапш|капуст|чай|печень/.test(n)) return 'food';
    if (/паста|щетк|шампун|мыл|душ/.test(n)) return 'personal';
    if (/посуд|стирк|уборк|перчат/.test(n)) return 'living';
    if (/крем|маск|тонер|помад|туш|пенк|сыворот/.test(n)) return 'beauty';
    return 'health';
  }
  return 'other';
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

function parseIntClean(str = '') {
  const digits = String(str).replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function normalizeImageUrl(src = '') {
  if (!src) return '';
  if (src.startsWith('//')) return `https:${src}`;
  if (src.startsWith('/')) return `https://www.atomy.ru${src}`;
  return src;
}

function parseGoodsList(html) {
  const items = [];
  const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  let match;

  while ((match = liRegex.exec(html)) !== null) {
    const block = match[1];
    const clickMatch = block.match(/sendClickedGoods\s*\(([\s\S]*?)\)/i);

    let sku = '';
    let name = '';
    let guestPrice = 0;
    let memberPrice = 0;
    let categoryPath = '';

    if (clickMatch) {
      const strArgs = [];
      const argRe = /'([^']*)'|"([^"]*)"/g;
      let am;
      while ((am = argRe.exec(clickMatch[1])) !== null) {
        strArgs.push(decodeHtml(am[1] ?? am[2] ?? ''));
      }
      // Signature: (sku, name, guestPrice, memberPrice, memberPrice2, categoryPath, rank)
      if (strArgs.length >= 6) {
        sku = strArgs[0];
        name = strArgs[1];
        guestPrice = Math.round(Number(strArgs[2]) || 0);
        memberPrice = Math.round(Number(strArgs[3]) || 0);
        categoryPath = strArgs[5];
      }
    }

    if (!sku) {
      const hrefSku = block.match(/\/product\/([A-Z]\d{4,6})/i);
      if (hrefSku) sku = hrefSku[1].toUpperCase();
    }
    if (!sku) continue;

    // Exact title from <span class="title">
    const titleMatch = block.match(/<span class="title">([\s\S]*?)<\/span>/i);
    if (titleMatch) name = decodeHtml(titleMatch[1].replace(/<[^>]+>/g, ''));

    // Exact product photo inside <span class="img"><img src="..."></span> (NOT badge flag!)
    const imgMatch = block.match(/<span class="img">\s*<img[^>]+src="([^"]+)"/i)
      || block.match(/<img[^>]+src="(\/\/image\.atomy\.ru\/480_480\/[^"]+)"/i);
    const imageUrl = normalizeImageUrl(imgMatch?.[1] || '');

    // Exact guest/member prices fallback from DOM
    if (!guestPrice) {
      const gm = block.match(/gds-non-m[\s\S]*?prc_ori[^>]*><b>([\d\s\u00a0]+)<\/b>/i);
      if (gm) guestPrice = parseIntClean(gm[1]);
    }
    if (!memberPrice) {
      const mm = block.match(/gds-mem[\s\S]*?prc_ori[^>]*><b>([\d\s\u00a0]+)<\/b>/i);
      if (mm) memberPrice = parseIntClean(mm[1]);
    }

    // PV
    const pvMatch = block.match(/class="pv_ori">\s*<b>([\d\s\u00a0]+)<\/b>/i);
    const pv = pvMatch ? parseIntClean(pvMatch[1]) : 0;

    // Badges
    const badges = [];
    const flagAlts = [...block.matchAll(/class="gdsFlag[\s\S]*?<img[^>]+alt="([^"]+)"/gi)].map((m) =>
      m[1].toLowerCase()
    );
    if (flagAlts.some((a) => a.includes('halal') || a.includes('халял'))) badges.push('halal');
    if (flagAlts.some((a) => a.includes('корзина добра'))) badges.push('good_basket');

    // Popularity top-16 get subtle "best" badge
    const inStock = !/Распродано/i.test(block);
    const parts = categoryPath.split('>').map((s) => s.trim()).filter(Boolean);
    const subCategory = parts[1] ? parts[1].charAt(0) + parts[1].slice(1).toLowerCase() : '';

    items.push({
      sku,
      name: name || sku,
      category: mapCategory(categoryPath, name),
      subCategory,
      categoryPath,
      guestPrice,
      memberPrice,
      pv,
      imageUrl,
      badges,
      inStock,
    });
  }

  const seen = new Set();
  const deduped = items.filter((item) => {
    if (seen.has(item.sku)) return false;
    seen.add(item.sku);
    return true;
  });

  deduped.forEach((item, idx) => {
    if (idx < 12 && !item.badges.includes('best')) {
      item.badges.push('best');
    }
  });
  return deduped;
}

async function main() {
  console.log(`Fetching ${ENDPOINT} ...`);
  const res = await fetch(ENDPOINT, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; AtomyCatalogUpdater/1.0)',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'ru-RU,ru;q=0.9',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching catalog`);
  const html = await res.text();
  const products = parseGoodsList(html);
  if (!products.length) throw new Error('Parsed 0 products');

  // Enrich exact official category via dispCtgNo lists
  const skuToCat = await fetchCategorySkuMap();
  products.forEach((p) => {
    const mapped = skuToCat.get(p.sku.toUpperCase());
    if (mapped) p.category = mapped;
    // Also clean bogus breadcrumb artifacts like "," or "ВСЕ ТОВАРЫ"
    if (p.categoryPath === ',' || p.categoryPath.startsWith('ВСЕ ТОВАРЫ')) {
      p.categoryPath = '';
      p.subCategory = '';
    }
  });

  await fs.writeFile(OUT_FILE, JSON.stringify(products, null, 2), 'utf8');
  console.log(`Saved ${products.length} products to ${OUT_FILE}`);

  const stats = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const topRaw = products.reduce((acc, p) => {
    const t = (p.categoryPath.split('>')[0] || 'EMPTY').trim();
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});
  const zeroPrice = products.filter((p) => p.memberPrice === 0).length;
  const noImg = products.filter((p) => !p.imageUrl).length;
  console.log('Mapped categories:', stats);
  console.log('Raw top categories:', topRaw);
  console.log(`Zero price: ${zeroPrice} | Missing img: ${noImg}`);
  console.log('In stock:', products.filter((p) => p.inStock).length, '| Sold out:', products.filter((p) => !p.inStock).length);
  console.log('Sample:', JSON.stringify(products.slice(0, 3), null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
