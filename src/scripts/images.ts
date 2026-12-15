/**
 * `images/icon.png` (Marketplace ikoni, 128×128) va `images/preview.png` (README uchun) yasaydi.
 * Ikonlar piksel to'r bo'lgani uchun to'g'ridan-to'g'ri PNG'ga chiziladi — brauzer kerak emas.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { resolveDesigns } from '../design/buildIcons';
import { textToGrid } from '../design/font';
import { layersToPixels } from '../design/raster';
import { fileLayers, folderLayers } from '../design/render';
import { Canvas } from './png';

const outDir = join(process.cwd(), 'images');
await mkdir(outDir, { recursive: true });

// --- Marketplace ikoni: ko'k papka + "PX", 16×16 → 128×128 ---
const logo = new Canvas(128, 128);
logo.drawPixels(layersToPixels(folderLayers({ color: '#42a5f5', motive: { text: 'PX' } }, false)), 0, 0, 8);
await writeFile(join(outDir, 'icon.png'), logo.toPng());

// --- Preview: to'q va yorug' panel, barcha ikonlar 3× kattalikda ---
const { files, folders } = resolveDesigns();
const icons = [
  ...Object.keys(files)
    .sort()
    .map((n) => layersToPixels(fileLayers(files[n]))),
  ...Object.keys(folders)
    .sort()
    .map((n) => layersToPixels(folderLayers(folders[n], false))),
];

const SCALE = 3;
const CELL = 16 * SCALE;
const GAP = 16;
const PAD = 32;
const COLS = 18;
const rows = Math.ceil(icons.length / COLS);
const width = PAD * 2 + COLS * CELL + (COLS - 1) * GAP;
const gridHeight = rows * CELL + (rows - 1) * GAP;
const title = textToGrid('PIKSEL ICON THEME');
const subtitle = textToGrid(`${icons.length} ICONS`);
const headerHeight = 5 * 4 + 12 + 5 * 2 + 24; // sarlavha (4×) + oraliq + izoh (2×) + oraliq
const panelHeight = PAD * 2 + headerHeight + gridHeight;

const preview = new Canvas(width, panelHeight * 2);
const panels = [
  { bg: '#1e1e1e', fg: '#cfd8dc', top: 0 },
  { bg: '#f3f3f3', fg: '#455a64', top: panelHeight },
];
const textPixels = (grid: readonly string[], color: string) =>
  grid.map((row) => [...row].map((ch) => (ch === '#' ? color : null)));

for (const p of panels) {
  preview.fillRect(0, p.top, width, panelHeight, p.bg);
  preview.drawPixels(textPixels(title, p.fg), PAD, p.top + PAD, 4);
  preview.drawPixels(textPixels(subtitle, p.fg), PAD, p.top + PAD + 5 * 4 + 12, 2);
  icons.forEach((px, i) => {
    const x = PAD + (i % COLS) * (CELL + GAP);
    const y = p.top + PAD + headerHeight + Math.floor(i / COLS) * (CELL + GAP);
    preview.drawPixels(px, x, y, SCALE);
  });
}
await writeFile(join(outDir, 'preview.png'), preview.toPng());

console.log(`✔ images/icon.png (128×128), images/preview.png (${width}×${panelHeight * 2}, ${icons.length} ikon)`);
