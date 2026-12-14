import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://www.aerolithe.net';

const CATEGORY_URLS = [
  { id: 'gonflables', slug: '3-3-structures-gonflables', label: 'Structures Gonflables' },
  { id: 'jeux-en-bois', slug: '6-jeux-en-bois', label: 'Jeux en Bois' },
  { id: 'roues', slug: '9-7-animations-a-roues', label: 'Animations à Roues' },
  { id: 'gourmands', slug: '17-gourmands', label: 'Gourmands' },
  { id: 'autres', slug: '10-autres-animations', label: 'Autres Animations' },
  { id: 'ateliers', slug: '12-ateliers-creatifs', label: 'Ateliers Créatifs' },
  { id: 'ateliers-noel', slug: '15-noel', label: 'Ateliers Noël' },
  { id: 'ateliers-marin', slug: '16-monde-marin', label: 'Ateliers Monde Marin' },
  { id: 'ateliers-halloween', slug: '25-halloween', label: 'Ateliers Halloween' },
  { id: 'bornes-photos', slug: '18-bornes-photos', label: 'Bornes Photos' },
  { id: 'petite-enfance', slug: '28-animations-petite-enfance', label: 'Petite Enfance' },
  { id: 'sports', slug: '26-sports', label: 'Sports' },
  { id: 'formules', slug: '11-nos-formules', label: 'Nos Formules' },
  { id: 'noel', slug: '19-tout-pour-noel', label: 'Tout pour Noël' },
  { id: 'vehicules', slug: '22-vehicules-avec-chauffeur', label: 'Véhicules avec chauffeur' },
  { id: 'escape-games', slug: '23-escape-games', label: 'Escape Games' },
  { id: 'son-mousse', slug: '31-son-mousse', label: 'Son & Mousse' },
  { id: 'aerospeed', slug: '21-les-animations-aerospeed-ips', label: 'AéroSpeed IPS' },
  { id: 'halloween', slug: '24-halloween', label: 'Halloween' },
  { id: 'nouveautes-2026', slug: '30-2026', label: 'Nouveautés 2026' },
  { id: 'nouveautes-2025', slug: '27-nouveautes-2025', label: 'Nouveautés 2025' },
  { id: 'nouveautes-2022', slug: '20-nouveautes-2022', label: 'Nouveautés 2022' },
  { id: 'recrutement', slug: '29-recrutement', label: 'Recrutement' },
  { id: 'promotions', slug: 'promotions', label: 'Promotions', isSpecial: true },
  { id: 'accueil', slug: '2-accueil', label: 'Catalogue Complet' },
];

function decodeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&euro;/g, '€')
    .replace(/&eacute;/g, 'é')
    .replace(/&egrave;/g, 'è')
    .replace(/&ecirc;/g, 'ê')
    .replace(/&agrave;/g, 'à')
    .replace(/&acirc;/g, 'â')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&ocirc;/g, 'ô')
    .replace(/&ucirc;/g, 'û')
    .replace(/&ugrave;/g, 'ù')
    .replace(/&icirc;/g, 'î')
    .replace(/&iuml;/g, 'ï')
    .replace(/&oelig;/g, 'œ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePrice(str) {
  if (!str) return null;
  const cleaned = str.replace(/\s/g, '').replace(/\u00a0/g, '').replace('€', '').replace(',', '.');
  const m = cleaned.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : null;
}

function extractProductsFromHtml(html) {
  const items = [];
  // PrestaShop 1.7 product miniature articles
  const articleRegex = /<article[^>]*class="[^"]*product-miniature[^"]*"[^>]*data-id-product="(\d+)"[^>]*>([\s\S]*?)<\/article>/gi;
  let match;
  while ((match = articleRegex.exec(html)) !== null) {
    const productId = match[1];
    const block = match[2];

    const titleMatch =
      block.match(/<h[23][^>]*class="[^"]*product-title[^"]*"[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i) ||
      block.match(/<a[^>]*class="[^"]*product-thumbnail[^"]*"[^>]*href="([^"]+)"/i);

    const url = titleMatch ? titleMatch[1] : '';
    const name = titleMatch && titleMatch[2] ? decodeHtml(titleMatch[2]) : '';

    // Image
    const imgMatch =
      block.match(/data-full-size-image-url="([^"]+)"/i) ||
      block.match(/<img[^>]*src="([^"]+)"/i);
    let image = imgMatch ? imgMatch[1] : '';
    if (image.includes('fr-default-')) image = '';

    // Price & regular price & discount
    const priceMatch = block.match(/<span[^>]*class="[^"]*\bprice\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const regPriceMatch = block.match(/<span[^>]*class="[^"]*regular-price[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const discountMatch = block.match(/<span[^>]*class="[^"]*discount-percentage[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const flagMatches = [...block.matchAll(/<li[^>]*class="[^"]*product-flag[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)].map((m) =>
      decodeHtml(m[1])
    );

    const priceTTC = priceMatch ? parsePrice(decodeHtml(priceMatch[1])) : null;
    const originalPriceTTC = regPriceMatch ? parsePrice(decodeHtml(regPriceMatch[1])) : null;
    const promoLabel = discountMatch ? decodeHtml(discountMatch[1]) : null;

    items.push({
      id: productId,
      name,
      url,
      image,
      priceTTC,
      originalPriceTTC,
      promoLabel,
      flags: flagMatches,
    });
  }
  return items;
}

function getMaxPage(html) {
  const pageMatches = [...html.matchAll(/[?&]page=(\d+)/g)].map((m) => Number(m[1]));
  return pageMatches.length ? Math.max(...pageMatches) : 1;
}

function extractCategoryIntro(html) {
  const m = html.match(/<div[^>]*id="category-description"[^>]*>([\s\S]*?)<\/div>/i);
  return m ? decodeHtml(m[1]) : '';
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'fr-FR,fr;q=0.9',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function main() {
  const productMap = new Map();
  const categoryStats = {};

  for (const cat of CATEGORY_URLS) {
    const firstUrl = `${BASE}/${cat.slug}`;
    try {
      const html1 = await fetchText(firstUrl);
      const maxPage = getMaxPage(html1);
      const intro = extractCategoryIntro(html1);
      let catCount = 0;

      for (let p = 1; p <= maxPage; p++) {
        const html = p === 1 ? html1 : await fetchText(`${firstUrl}?page=${p}`);
        const found = extractProductsFromHtml(html);
        catCount += found.length;

        for (const item of found) {
          const existing = productMap.get(item.id);
          if (!existing) {
            productMap.set(item.id, {
              ...item,
              categories: [cat.id],
            });
          } else {
            if (!existing.categories.includes(cat.id)) {
              existing.categories.push(cat.id);
            }
            if (!existing.image && item.image) existing.image = item.image;
            if (!existing.priceTTC && item.priceTTC) existing.priceTTC = item.priceTTC;
            if (!existing.originalPriceTTC && item.originalPriceTTC) {
              existing.originalPriceTTC = item.originalPriceTTC;
            }
            if (!existing.promoLabel && item.promoLabel) existing.promoLabel = item.promoLabel;
            for (const f of item.flags) {
              if (!existing.flags.includes(f)) existing.flags.push(f);
            }
          }
        }
      }

      categoryStats[cat.id] = { label: cat.label, count: catCount, pages: maxPage, intro };
      console.log(`[OK] ${cat.id}: ${catCount} items across ${maxPage} page(s)`);
    } catch (err) {
      console.error(`[ERR] ${cat.id} (${firstUrl}): ${err.message}`);
    }
  }

  // Also fetch Les Artistes editorial page
  let artistesIntro = '';
  try {
    const htmlArt = await fetchText(`${BASE}/13-les-artistes`);
    artistesIntro = extractCategoryIntro(htmlArt);
  } catch (e) {
    console.error('[ERR] 13-les-artistes:', e.message);
  }

  // Now fetch short description & details for all products in batches of 12
  const allProducts = [...productMap.values()];
  console.log(`\nTotal unique items found: ${allProducts.length}. Fetching product descriptions in batches...`);

  const BATCH = 12;
  for (let i = 0; i < allProducts.length; i += BATCH) {
    const slice = allProducts.slice(i, i + BATCH);
    await Promise.all(
      slice.map(async (prod) => {
        if (!prod.url) return;
        try {
          const html = await fetchText(prod.url);
          const shortMatch = html.match(/<div[^>]*id="product-description-short-\d+"[^>]*>([\s\S]*?)<\/div>/i);
          const descMatch = html.match(/<div[^>]*class="product-description"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
          const refMatch = html.match(/<span[^>]*itemprop="sku"[^>]*>([\s\S]*?)<\/span>/i);
          const ytMatch = html.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]+)/i);

          // Also collect all gallery image URLs
          const galleryMatches = [...html.matchAll(/data-image-large-src="([^"]+)"/gi)].map((m) => m[1]);

          prod.shortDesc = shortMatch ? decodeHtml(shortMatch[1]) : '';
          prod.fullDesc = descMatch ? decodeHtml(descMatch[1]).slice(0, 1200) : '';
          prod.sku = refMatch ? decodeHtml(refMatch[1]) : '';
          prod.youtubeId = ytMatch ? ytMatch[1] : null;
          prod.gallery = [...new Set(galleryMatches.filter((u) => !u.includes('fr-default-')))].slice(0, 6);
          if (!prod.image && prod.gallery.length > 0) prod.image = prod.gallery[0];
        } catch (err) {
          prod.shortDesc = '';
          prod.fullDesc = '';
        }
      })
    );
    if ((i + BATCH) % 48 === 0 || i + BATCH >= allProducts.length) {
      console.log(`  Fetched details: ${Math.min(i + BATCH, allProducts.length)}/${allProducts.length}`);
    }
  }

  const outPath = path.join(process.cwd(), 'src', 'data', 'scraped_aerolithe.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        scrapedAt: new Date().toISOString(),
        totalUnique: allProducts.length,
        categoryStats,
        artistesIntro,
        products: allProducts,
      },
      null,
      2
    ),
    'utf-8'
  );
  console.log(`\nSaved complete dataset to ${outPath}`);
}

main();
