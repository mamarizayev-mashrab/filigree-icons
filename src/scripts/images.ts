/**
 * Generates `images/icon.png` (Marketplace icon, 128×128) and `images/preview.png` (for the README)
 * from the vector icons, rasterized with resvg (deterministic on every platform).
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { lightSuffix } from '../core/constants';
import { loadGlyph } from '../vector/glyphs';
import { renderFolder } from '../vector/render';

const outDir = join(process.cwd(), 'images');
await mkdir(outDir, { recursive: true });

const png = (svg: string, width: number) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: width }, shapeRendering: 2 }).render().asPng();

// --- Marketplace icon: an open folder with the theme's symbol ---
await writeFile(join(outDir, 'icon.png'), png(renderFolder('#42a5f5', loadGlyph('ms:category'), true), 128));

// --- Preview: the same icons on a dark and a light explorer background ---
const iconsDir = join(process.cwd(), 'icons');
const shipped = new Map<string, string>();
for (const f of await readdir(iconsDir)) {
  if (f.endsWith('.svg')) shipped.set(f.slice(0, -4), await readFile(join(iconsDir, f), 'utf8'));
}

const wanted = [
  'typescript', 'javascript', 'tsx', 'python', 'java', 'kotlin', 'go', 'rust', 'c', 'cpp', 'csharp', 'php',
  'ruby', 'swift', 'dart', 'lua', 'elixir', 'haskell', 'scala', 'zig', 'html', 'css', 'scss', 'vue', 'svelte',
  'astro', 'json', 'yaml', 'toml', 'markdown', 'graphql', 'sql', 'shell', 'powershell', 'dockerfile', 'nix',
  'terraform', 'prisma', 'solidity', 'r', 'julia', 'ocaml', 'clojure', 'erlang', 'fortran', 'cobol', 'assembly',
  'npm', 'yarn', 'pnpm', 'bun', 'eslint', 'prettier', 'vite', 'webpack', 'tailwind', 'jest', 'vitest', 'babel',
  'git', 'github-actions', 'docker-compose', 'kubernetes', 'readme', 'license', 'changelog', 'env', 'image',
  'video', 'audio', 'font', 'archive', 'pdf', 'file',
  'folder', 'folder-src', 'folder-components', 'folder-test', 'folder-docs', 'folder-assets', 'folder-images',
  'folder-config', 'folder-scripts', 'folder-node', 'folder-github', 'folder-vscode', 'folder-dist', 'folder-public',
  'folder-api', 'folder-database', 'folder-styles', 'folder-utils', 'folder-hooks', 'folder-i18n',
].filter((n) => shipped.has(n));

const COLS = 16;
const SIZE = 32;
const GAP = 16;
const PAD = 32;
const rows = Math.ceil(wanted.length / COLS);
const panelW = PAD * 2 + COLS * SIZE + (COLS - 1) * GAP;
const panelH = PAD * 2 + rows * SIZE + (rows - 1) * GAP;

/** Nests an icon SVG at (x, y); its ids are made unique so icons don't share them. */
const nest = (svg: string, id: string, x: number, y: number) =>
  svg
    .replace(/id="(\w+)"/g, `id="${id}$1"`)
    .replace(/url\(#(\w+)\)/g, `url(#${id}$1)`)
    .replace(/href="#(\w+)"/g, `href="#${id}$1"`)
    .replace(/^<svg /, `<svg x="${x}" y="${y}" width="${SIZE}" height="${SIZE}" `);

const panel = (dark: boolean, offsetY: number) =>
  `<rect y="${offsetY}" width="${panelW}" height="${panelH}" fill="${dark ? '#1e1e1e' : '#f8f8f8'}"/>` +
  wanted
    .map((name, i) => {
      const svg = (!dark && shipped.get(name + lightSuffix)) || shipped.get(name)!;
      const x = PAD + (i % COLS) * (SIZE + GAP);
      const y = offsetY + PAD + Math.floor(i / COLS) * (SIZE + GAP);
      return nest(svg, `m${dark ? 'd' : 'l'}${i}`, x, y);
    })
    .join('');

const preview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${panelW} ${panelH * 2}">${panel(true, 0)}${panel(false, panelH)}</svg>`;
await writeFile(join(outDir, 'preview.png'), png(preview, panelW * 2));

console.log(`✔ images/icon.png, images/preview.png (${wanted.length} icons, ${panelW * 2}×${panelH * 4})`);
