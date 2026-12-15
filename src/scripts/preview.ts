/**
 * Generates `preview.html`: every icon at actual size (16px) and enlarged,
 * on a dark and a light explorer background (light themes use the `_light` variants).
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { lightSuffix } from '../core/constants';

const iconsDir = join(process.cwd(), 'icons');
const svgs = new Map<string, string>();
for (const f of (await readdir(iconsDir)).filter((f) => f.endsWith('.svg')).sort()) {
  svgs.set(f.slice(0, -4), await readFile(join(iconsDir, f), 'utf8'));
}
const names = [...svgs.keys()].filter((n) => !n.endsWith(lightSuffix));

const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const cells = (light: boolean) =>
  names
    .map((n) => {
      const src = uri((light && svgs.get(n + lightSuffix)) || svgs.get(n)!);
      return `<figure><img src="${src}" width="16" height="16"><img src="${src}" width="40" height="40"><figcaption>${n}</figcaption></figure>`;
    })
    .join('');

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Icon preview</title>
<style>
  body { font: 12px system-ui, sans-serif; margin: 0; }
  section { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; padding: 16px; }
  .dark { background: #1e1e1e; color: #ccc; } .light { background: #f8f8f8; color: #333; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  figcaption { max-width: 104px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  h2 { margin: 0; padding: 12px 16px 0; font-size: 14px; }
</style></head><body>
<div class="dark"><h2>Dark (${names.length} icons)</h2><section>${cells(false)}</section></div>
<div class="light"><h2>Light</h2><section>${cells(true)}</section></div>
</body></html>`;

await writeFile(join(process.cwd(), 'preview.html'), html, 'utf8');
console.log(`✔ preview.html (${names.length} icons)`);
