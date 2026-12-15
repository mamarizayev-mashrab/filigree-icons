/**
 * `preview.html` yasaydi: barcha ikonlar haqiqiy o'lchamda (16px) va kattalashtirilgan holda,
 * to'q va yorug' fonda. Brauzerda ochib ko'rish uchun.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const iconsDir = join(process.cwd(), 'icons');
const files = (await readdir(iconsDir)).filter((f) => f.endsWith('.svg')).sort();

const cells = await Promise.all(
  files.map(async (f) => {
    const svg = await readFile(join(iconsDir, f), 'utf8');
    const uri = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    return `<figure><img src="${uri}" width="16" height="16"><img src="${uri}" width="48" height="48" class="big"><figcaption>${f.replace('.svg', '')}</figcaption></figure>`;
  })
);

const html = `<!DOCTYPE html>
<html lang="uz"><head><meta charset="utf-8"><title>Piksel Icon Theme — preview</title>
<style>
  body { font: 12px system-ui, sans-serif; margin: 0; }
  section { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; padding: 16px; }
  .dark { background: #1e1e1e; color: #ccc; } .light { background: #f3f3f3; color: #333; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .big { image-rendering: pixelated; }
  h2 { margin: 0; padding: 12px 16px 0; font-size: 14px; }
</style></head><body>
<div class="dark"><h2>Dark (${files.length} ta)</h2><section>${cells.join('')}</section></div>
<div class="light"><h2>Light</h2><section>${cells.join('')}</section></div>
</body></html>`;

await writeFile(join(process.cwd(), 'preview.html'), html, 'utf8');
console.log(`✔ preview.html (${files.length} ikon)`);
