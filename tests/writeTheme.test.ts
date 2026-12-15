import { cpSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { normalizeConfig } from '../src/core/config';
import { manifestFileName } from '../src/core/constants';
import type { Manifest } from '../src/core/models';
import { writeTheme } from '../src/runtime/writeTheme';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'filigree-'));
  // Custom icons are made from the shipped ones, as in the installed extension
  cpSync('icons', join(root, 'icons'), { recursive: true });
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const readManifest = (): Manifest =>
  JSON.parse(readFileSync(join(root, 'dist', manifestFileName), 'utf8'));
const customDirs = () => readdirSync(join(root, 'dist')).filter((f) => f.startsWith('custom-'));

// Real file I/O on ~1,600 icons: generous timeout for slow disks and virus scanners
describe('writeTheme', { timeout: 30_000 }, () => {
  it('default settings point at the bundled icons/ and create no custom folder', async () => {
    const r = await writeTheme(root, normalizeConfig({}));
    expect(r.iconBase).toBe('../icons/');
    expect(readManifest().iconDefinitions['file'].iconPath).toBe('../icons/file.svg');
    expect(customDirs()).toEqual([]);
  });

  it('a color change renders icons into a custom folder the manifest points at', async () => {
    const r = await writeTheme(root, normalizeConfig({ 'folders.color': '#ef5350' }));
    expect(customDirs()).toHaveLength(1);
    const dir = customDirs()[0];
    expect(r.iconBase).toBe(`./${dir}/`);
    const folderSvg = readFileSync(join(root, 'dist', dir, 'folder.svg'), 'utf8');
    expect(folderSvg).toContain('#ef5350');
    // every path in the manifest leads to an existing file
    for (const def of Object.values(readManifest().iconDefinitions)) {
      expect(existsSync(join(root, 'dist', def.iconPath)), def.iconPath).toBe(true);
    }
  });

  it('the manifest is not rewritten when nothing changed', async () => {
    const config = normalizeConfig({ opacity: 0.6 });
    expect((await writeTheme(root, config)).manifestChanged).toBe(true);
    expect((await writeTheme(root, config)).manifestChanged).toBe(false);
  });

  it('returning to defaults removes old custom folders', async () => {
    await writeTheme(root, normalizeConfig({ saturation: 0 }));
    await writeTheme(root, normalizeConfig({ saturation: 0.5 }));
    expect(customDirs()).toHaveLength(1);
    await writeTheme(root, normalizeConfig({}));
    expect(customDirs()).toEqual([]);
    expect(readManifest().iconDefinitions['file'].iconPath).toBe('../icons/file.svg');
  });

  it('changing only associations does not re-render icons', async () => {
    await writeTheme(root, normalizeConfig({ 'files.associations': { '*.mdx': 'markdown' } }));
    expect(customDirs()).toEqual([]);
    expect(readManifest().fileExtensions['mdx']).toBe('markdown');
  });

  it('clones render icons into a custom folder, including the clone SVG', async () => {
    await writeTheme(
      root,
      normalizeConfig({ 'files.customClones': [{ name: 'report', base: 'pdf', color: '#43a047', fileExtensions: ['rep'] }] })
    );
    const m = readManifest();
    expect(m.fileExtensions['rep']).toBe('clone-report');
    expect(existsSync(join(root, 'dist', m.iconDefinitions['clone-report'].iconPath))).toBe(true);
  });
});
