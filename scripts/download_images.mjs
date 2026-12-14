import fs from 'node:fs';
import path from 'node:path';

const dataPath = path.join(process.cwd(), 'src', 'data', 'scraped_aerolithe.json');
const mediaDir = path.join(process.cwd(), 'public', 'media', 'products');
fs.mkdirSync(mediaDir, { recursive: true });

const raw = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      Referer: 'https://www.aerolithe.net/',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) throw new Error('Too small');
  fs.writeFileSync(destPath, buf);
  return true;
}

async function main() {
  // 1. Download official logo
  try {
    await downloadFile(
      'https://www.aerolithe.net/img/aerolithe-animations-evenementielles-logo-1594384801.jpg',
      path.join(process.cwd(), 'public', 'media', 'aerolithe-logo.jpg')
    );
    console.log('[OK] Official logo downloaded');
  } catch (e) {
    console.log('[WARN] Logo download failed:', e.message);
  }

  let downloaded = 0;
  let missing = 0;
  const missingNames = [];

  const BATCH = 15;
  for (let i = 0; i < raw.products.length; i += BATCH) {
    const slice = raw.products.slice(i, i + BATCH);
    await Promise.all(
      slice.map(async (prod) => {
        const imgUrl = prod.image || (prod.gallery && prod.gallery[0]) || '';
        if (!imgUrl) {
          prod.localImage = '';
          missing++;
          missingNames.push(prod.name);
          return;
        }
        const filename = `p-${prod.id}.jpg`;
        const dest = path.join(mediaDir, filename);
        try {
          if (!fs.existsSync(dest)) {
            await downloadFile(imgUrl, dest);
          }
          prod.localImage = `/media/products/${filename}`;
          downloaded++;
        } catch (err) {
          prod.localImage = '';
          missing++;
          missingNames.push(`${prod.name} (${err.message})`);
        }
      })
    );
  }

  fs.writeFileSync(dataPath, JSON.stringify(raw, null, 2), 'utf-8');
  console.log(`\nDownloaded: ${downloaded}/${raw.products.length} product images`);
  console.log(`Missing/fallback: ${missing}`);
  if (missingNames.length) {
    console.log('Missing items:', missingNames.slice(0, 15));
  }
}

main();
