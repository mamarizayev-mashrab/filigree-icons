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

describe('icon lists', () => {
  it('every file icon has a design', () => {
    const missing = fileIcons.map((i) => i.name).filter((n) => !fileDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('every folder icon has a design', () => {
    const missing = folderIcons.map((i) => i.name).filter((n) => !folderDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('language icons only point at existing file designs', () => {
    const missing = languageIcons.map((i) => i.name).filter((n) => !fileDesigns[n]);
    expect(missing).toEqual([]);
  });

  it('icon names are unique', () => {
    expect(findDuplicates(fileIcons.map((i) => i.name))).toEqual([]);
    expect(findDuplicates(folderIcons.map((i) => i.name))).toEqual([]);
  });

  // Pack icons intentionally override the defaults, so each group is checked separately:
  // default icons among themselves, and the icons of each pack among themselves.
  const groups = [
    { label: 'default', filter: (i: { enabledFor?: IconPack[] }) => !i.enabledFor },
    ...iconPacks.map((p) => ({ label: p, filter: (i: { enabledFor?: IconPack[] }) => !!i.enabledFor?.includes(p) })),
  ];
  for (const g of groups) {
    it(`[${g.label}] no extension / file name / folder name is assigned twice`, () => {
      const files = fileIcons.filter(g.filter);
      expect(findDuplicates(files.flatMap((i) => i.fileExtensions ?? []))).toEqual([]);
      expect(findDuplicates(files.flatMap(fileNamesOf))).toEqual([]);
      const folders = folderIcons.filter(g.filter);
      expect(findDuplicates(folders.flatMap((i) => i.folderNames.flatMap(expandFolderName)))).toEqual([]);
    });
  }

  it('language IDs are unique', () => {
    expect(findDuplicates(languageIcons.flatMap((i) => i.ids))).toEqual([]);
  });

  it('icon names are unique', () => {
    expect(findDuplicates(fileIcons.map((i) => i.name))).toEqual([]);
    expect(findDuplicates(folderIcons.map((i) => i.name))).toEqual([]);
  });

  it('extensions are written without a leading dot', () => {
    const bad = fileIcons.flatMap((i) => i.fileExtensions ?? []).filter((e) => e.startsWith('.'));
    expect(bad).toEqual([]);
  });
});

describe('generateManifest', () => {
  const manifest = generateManifest();

  it('default icons are set', () => {
    expect(manifest.file).toBe('file');
    expect(manifest.folder).toBe('folder');
    expect(manifest.folderExpanded).toBe('folder-open');
    expect(manifest.rootFolder).toBe('folder-root');
  });

  it('folder names are expanded with variants', () => {
    expect(expandFolderName('src')).toEqual(['src', '.src', '_src', '-src', '__src__']);
    expect(manifest.folderNames['__tests__']).toBe('folder-test');
    expect(manifest.folderNames['.git']).toBe('folder-git');
    expect(manifest.folderNamesExpanded['.vscode']).toBe('folder-vscode-open');
  });

  it('keys are lowercase', () => {
    expect(manifest.fileNames['dockerfile']).toBe('docker');
    expect(manifest.fileNames['readme.md']).toBe('readme');
  });

  it('multi-dot extensions get their own icon', () => {
    expect(manifest.fileExtensions['d.ts']).toBe('typescript-def');
    expect(manifest.fileExtensions['spec.ts']).toBe('test');
    expect(manifest.fileExtensions['ts']).toBe('typescript');
  });

  it('every icon definition has an SVG file (run `npm run draw` first)', () => {
    const missing = Object.values(manifest.iconDefinitions)
      .map((d) => join(process.cwd(), 'dist', d.iconPath))
      .filter((p) => !existsSync(p));
    expect(missing).toEqual([]);
  });

  it('every mapping points at a defined icon', () => {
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
