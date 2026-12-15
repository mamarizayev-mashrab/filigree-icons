import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { expandFolderName, fileNamesOf, generateManifest } from '../src/core/generateManifest';
import { type IconPack, iconPacks } from '../src/core/models';
import { fileIcons } from '../src/core/icons/fileIcons';
import { folderIcons } from '../src/core/icons/folderIcons';
import { languageIcons } from '../src/core/icons/languageIcons';
import { fileDesigns } from '../src/design/fileDesigns';
import { folderDesigns } from '../src/design/folderDesigns';

const findDuplicates = (values: string[]) => {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const v of values.map((x) => x.toLowerCase())) {
    if (seen.has(v)) dups.add(v);
    seen.add(v);
  }
  return [...dups];
};

describe('ikonlar ro\'yxati', () => {
  it('har bir fayl ikonining dizayni bor', () => {
    const missing = fileIcons.map((i) => i.name).filter((n) => !fileDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('har bir papka ikonining dizayni bor', () => {
    const missing = folderIcons.map((i) => i.name).filter((n) => !folderDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('til ikonlari faqat mavjud fayl dizaynlariga ishora qiladi', () => {
    const missing = languageIcons.map((i) => i.name).filter((n) => !fileDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('ikon nomlari takrorlanmaydi', () => {
    expect(findDuplicates(fileIcons.map((i) => i.name))).toEqual([]);
    expect(findDuplicates(folderIcons.map((i) => i.name))).toEqual([]);
  });

  // Paket ikonlari standartni ataylab qayta belgilaydi, shuning uchun har bir guruh alohida tekshiriladi:
  // standart ikonlar o'zaro, va har bir paket ichidagi ikonlar o'zaro.
  const groups = [
    { label: 'standart', filter: (i: { enabledFor?: IconPack[] }) => !i.enabledFor },
    ...iconPacks.map((p) => ({ label: p, filter: (i: { enabledFor?: IconPack[] }) => !!i.enabledFor?.includes(p) })),
  ];
  for (const g of groups) {
    it(`[${g.label}] bitta kengaytma / fayl nomi / papka nomi ikki ikonga berilmagan`, () => {
      const files = fileIcons.filter(g.filter);
      expect(findDuplicates(files.flatMap((i) => i.fileExtensions ?? []))).toEqual([]);
      expect(findDuplicates(files.flatMap(fileNamesOf))).toEqual([]);
      const folders = folderIcons.filter(g.filter);
      expect(findDuplicates(folders.flatMap((i) => i.folderNames.flatMap(expandFolderName)))).toEqual([]);
    });
  }

  it('til ID\'lari takrorlanmaydi', () => {
    expect(findDuplicates(languageIcons.flatMap((i) => i.ids))).toEqual([]);
  });

  it('ikon nomlari takrorlanmaydi', () => {
    expect(findDuplicates(fileIcons.map((i) => i.name))).toEqual([]);
    expect(findDuplicates(folderIcons.map((i) => i.name))).toEqual([]);
  });

  it('kengaytmalar nuqtasiz yoziladi', () => {
    const bad = fileIcons.flatMap((i) => i.fileExtensions ?? []).filter((e) => e.startsWith('.'));
    expect(bad).toEqual([]);
  });
});

describe('generateManifest', () => {
  const manifest = generateManifest();

  it('standart ikonlar o\'rnatilgan', () => {
    expect(manifest.file).toBe('file');
    expect(manifest.folder).toBe('folder');
    expect(manifest.folderExpanded).toBe('folder-open');
    expect(manifest.rootFolder).toBe('folder-root');
  });

  it('papka nomlari variantlari bilan kengaytiriladi', () => {
    expect(expandFolderName('src')).toEqual(['src', '.src', '_src', '-src', '__src__']);
    expect(manifest.folderNames['__tests__']).toBe('folder-test');
    expect(manifest.folderNames['.git']).toBe('folder-git');
    expect(manifest.folderNamesExpanded['.vscode']).toBe('folder-vscode-open');
  });

  it('kalitlar kichik harfda', () => {
    expect(manifest.fileNames['dockerfile']).toBe('docker');
    expect(manifest.fileNames['readme.md']).toBe('readme');
  });

  it('ko\'p nuqtali kengaytmalar alohida ikon oladi', () => {
    expect(manifest.fileExtensions['d.ts']).toBe('typescript-def');
    expect(manifest.fileExtensions['spec.ts']).toBe('test');
    expect(manifest.fileExtensions['ts']).toBe('typescript');
  });

  it('har bir ikon ta\'rifi uchun SVG fayl mavjud (avval `npm run draw`)', () => {
    const missing = Object.values(manifest.iconDefinitions)
      .map((d) => join(process.cwd(), 'dist', d.iconPath))
      .filter((p) => !existsSync(p));
    expect(missing).toEqual([]);
  });

  it('barcha moslamalar mavjud ikon ta\'rifiga ishora qiladi', () => {
    const targets = [
      manifest.file,
      manifest.folder,
      manifest.folderExpanded,
      manifest.rootFolder,
      manifest.rootFolderExpanded,
      ...Object.values(manifest.fileExtensions),
      ...Object.values(manifest.fileNames),
      ...Object.values(manifest.folderNames),
      ...Object.values(manifest.folderNamesExpanded),
      ...Object.values(manifest.languageIds),
    ];
    const missing = targets.filter((t) => !t || !manifest.iconDefinitions[t]);
    expect(missing).toEqual([]);
  });
});
