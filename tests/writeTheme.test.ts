import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
  root = await mkdtemp(join(tmpdir(), 'piksel-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const readManifest = (): Manifest =>
  JSON.parse(readFileSync(join(root, 'dist', manifestFileName), 'utf8'));
const customDirs = () => readdirSync(join(root, 'dist')).filter((f) => f.startsWith('custom-'));

describe('writeTheme', () => {
  it('standart sozlamada paketdagi icons/ ga ishora qiladi, custom papka yaratmaydi', async () => {
    const r = await writeTheme(root, normalizeConfig({}));
    expect(r.iconBase).toBe('../icons/');
    expect(readManifest().iconDefinitions['file'].iconPath).toBe('../icons/file.svg');
    expect(customDirs()).toEqual([]);
  });

  it('rang o\'zgarsa ikonlar custom papkaga chiziladi va manifest unga ishora qiladi', async () => {
    const r = await writeTheme(root, normalizeConfig({ 'folders.color': '#ef5350' }));
    expect(customDirs()).toHaveLength(1);
    const dir = customDirs()[0];
    expect(r.iconBase).toBe(`./${dir}/`);
    const folderSvg = readFileSync(join(root, 'dist', dir, 'folder.svg'), 'utf8');
    expect(folderSvg).toContain('#ef5350');
    // manifestdagi har bir yo'l mavjud faylga olib boradi
    for (const def of Object.values(readManifest().iconDefinitions)) {
      expect(existsSync(join(root, 'dist', def.iconPath)), def.iconPath).toBe(true);
    }
  });

  it('o\'zgarish bo\'lmasa manifest qayta yozilmaydi', async () => {
    const config = normalizeConfig({ opacity: 0.6 });
    expect((await writeTheme(root, config)).manifestChanged).toBe(true);
    expect((await writeTheme(root, config)).manifestChanged).toBe(false);
  });

  it('standartga qaytganda eski custom papkalar o\'chiriladi', async () => {
    await writeTheme(root, normalizeConfig({ saturation: 0 }));
    await writeTheme(root, normalizeConfig({ saturation: 0.5 }));
    expect(customDirs()).toHaveLength(1);
    await writeTheme(root, normalizeConfig({}));
    expect(customDirs()).toEqual([]);
    expect(readManifest().iconDefinitions['file'].iconPath).toBe('../icons/file.svg');
  });

  it('faqat bog\'lamalar o\'zgarsa ikonlar qayta chizilmaydi', async () => {
    await writeTheme(root, normalizeConfig({ 'files.associations': { '*.mdx': 'markdown' } }));
    expect(customDirs()).toEqual([]);
    expect(readManifest().fileExtensions['mdx']).toBe('markdown');
  });

  it('clone bo\'lsa ikonlar custom papkaga chiziladi va clone SVG mavjud', async () => {
    await writeTheme(
      root,
      normalizeConfig({ 'files.customClones': [{ name: 'report', base: 'pdf', color: '#43a047', fileExtensions: ['rep'] }] })
    );
    const m = readManifest();
    expect(m.fileExtensions['rep']).toBe('clone-report');
    expect(existsSync(join(root, 'dist', m.iconDefinitions['clone-report'].iconPath))).toBe(true);
  });
});
