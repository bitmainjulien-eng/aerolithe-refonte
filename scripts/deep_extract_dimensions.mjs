import fs from 'node:fs';
import path from 'node:path';

const dataPath = path.join(process.cwd(), 'src', 'data', 'scraped_aerolithe.json');
const raw = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&eacute;/g, 'é')
    .replace(/&egrave;/g, 'è')
    .replace(/&ecirc;/g, 'ê')
    .replace(/&agrave;/g, 'à')
    .replace(/&acirc;/g, 'â')
    .replace(/&ocirc;/g, 'ô')
    .replace(/&ucirc;/g, 'û')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&rsquo;/g, '’')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripTags(html) {
  if (!html) return '';
  return decodeEntities(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\/li>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'fr-FR,fr;q=0.9',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Find all dimension-like substrings in text for inspection
function findDimensionSnippets(text) {
  const snippets = new Set();
  const patterns = [
    /(?:dimension|taille|mesure|encombrement|surface|espace|diam[eè]tre|longueur|largeur|hauteur|profondeur)[^\n.;]{0,100}/gi,
    /\b\d+(?:[.,]\d+)?\s*(?:m|cm|mm)?\s*[x×*]\s*\d+(?:[.,]\d+)?(?:\s*(?:m|cm|mm))?(?:\s*[x×*]\s*\d+(?:[.,]\d+)?\s*(?:m|cm|mm)?)?/gi,
    /\b(?:L|l|H|Ø|diam[eè]tre)\s*[:=]?\s*\d+(?:[.,]\d+)?\s*(?:m|cm)\b/gi,
    /\b\d+(?:[.,]\d+)?\s*(?:m[eè]tres?|m2|m²|cm)\b/gi,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(text)) !== null) {
      snippets.add(m[0].trim());
    }
  }
  return [...snippets];
}

async function main() {
  const results = [];
  const BATCH = 15;

  for (let i = 0; i < raw.products.length; i += BATCH) {
    const slice = raw.products.slice(i, i + BATCH);
    await Promise.all(
      slice.map(async (prod) => {
        if (!prod.url) return;
        try {
          const html = await fetchText(prod.url);

          // PrestaShop 1.7 embeds full JSON in data-product="..."
          let dataProd = null;
          const dpMatch = html.match(/data-product="([^"]+)"/i);
          if (dpMatch) {
            try {
              dataProd = JSON.parse(decodeEntities(dpMatch[1]));
            } catch {
              // ignore parse error
            }
          }

          const fullDescText = dataProd
            ? stripTags(dataProd.description || '')
            : stripTags((html.match(/<div[^>]*class="product-description"[^>]*>([\s\S]*?)<\/section>/i) || [])[1] || '');
          const shortDescText = dataProd
            ? stripTags(dataProd.description_short || '')
            : stripTags((html.match(/<div[^>]*id="product-description-short-\d+"[^>]*>([\s\S]*?)<\/div>/i) || [])[1] || '');
          const features = dataProd && Array.isArray(dataProd.features) ? dataProd.features : [];
          const attachments = dataProd && Array.isArray(dataProd.attachments) ? dataProd.attachments : [];

          // Also check data-sheet dl in HTML
          const dlMatches = [...html.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi)].map(
            (m) => `${stripTags(m[1])}: ${stripTags(m[2])}`
          );

          const combinedText = [
            prod.name,
            shortDescText,
            fullDescText,
            features.map((f) => `${f.name}: ${f.value}`).join(' | '),
            dlMatches.join(' | '),
          ].join('\n');

          const snippets = findDimensionSnippets(combinedText);

          results.push({
            id: prod.id,
            name: prod.name,
            categories: prod.categories,
            url: prod.url,
            features,
            dlMatches,
            attachments: attachments.map((a) => ({ name: a.name, url: a.url })),
            snippets,
            shortDescText,
            fullDescText,
          });
        } catch (err) {
          results.push({
            id: prod.id,
            name: prod.name,
            categories: prod.categories,
            url: prod.url,
            error: err.message,
            snippets: [],
          });
        }
      })
    );
    console.log(`Processed ${Math.min(i + BATCH, raw.products.length)}/${raw.products.length}`);
  }

  const outFile = path.join(process.cwd(), 'scripts', 'dimension_audit.json');
  fs.writeFileSync(outFile, JSON.stringify(results, null, 2), 'utf-8');

  const withSnippets = results.filter((r) => r.snippets && r.snippets.length > 0);
  console.log(`\nSaved audit to ${outFile}`);
  console.log(`Items with dimension/unit mentions on aerolithe.net: ${withSnippets.length}/${results.length}`);
}

main();
