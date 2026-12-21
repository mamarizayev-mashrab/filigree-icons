import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lightSuffix } from '../src/core/constants';
import { defaultIconSet, expandFolderName, fileNamesOf, generateManifest } from '../src/core/generateManifest';
import { files } from '../src/core/icons/files';
import { folders as defaultFolders } from '../src/core/icons/folders';
import { packFiles, packFolders } from '../src/core/icons/packs';
import { colorLogos } from '../src/core/icons/colorLogos';
import { type IconPack, iconPacks } from '../src/core/models';
import { languageData } from '../src/scripts/languageData';
import { hasLightVariant, toPalette } from '../src/vector/color';

/** Every folder icon: the defaults and all packs. */
const folders = [...defaultFolders, ...packFolders];

const findDuplicates = (values: string[]) => {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const v of values.map((x) => x.toLowerCase())) {
    if (seen.has(v)) dups.add(v);
    seen.add(v);
  }
  return [...dups];
};

const glyphExists = (ref: string) => {
  const [kind, name] = [ref.slice(0, 2), ref.slice(3)];
  if (kind === 'si') return existsSync(join('node_modules', 'simple-icons', 'icons', `${name}.svg`));
  if (kind === 'ms')
    return existsSync(join('node_modules', '@material-symbols', 'svg-400', 'rounded', `${name}-fill.svg`));
  return kind === 'tx' && name.length >= 1 && name.length <= 3;
};

describe('icon catalogs', () => {
  it('languages.generated.json is up to date (npm run languages)', () => {
    const json = JSON.parse(readFileSync('src/core/icons/languages.generated.json', 'utf8'));
    expect(json).toEqual(JSON.parse(JSON.stringify(languageData())));
  });

  it('covers hundreds of languages and thousands of names', () => {
    const m = generateManifest();
    expect(defaultIconSet.files.length).toBeGreaterThan(900);
    expect(Object.keys(m.fileExtensions).length).toBeGreaterThan(2000);
    expect(Object.keys(m.fileNames).length).toBeGreaterThan(1500);
    expect(Object.keys(m.folderNames).length).toBeGreaterThan(9000);
    expect(Object.keys(m.languageIds).length).toBeGreaterThan(300);
  });

  it('every glyph exists', () => {
    const refs = [...defaultIconSet.files.map((i) => i.glyph), ...folders.flatMap((f) => (f.symbol ? [f.symbol] : []))];
    expect(refs.filter((r) => !glyphExists(r))).toEqual([]);
  });

  it('names are unique, kebab-case, and file and folder names do not mix', () => {
    const names = defaultIconSet.files.map((i) => i.name);
    expect(findDuplicates(names)).toEqual([]);
    expect(findDuplicates(folders.map((i) => i.name))).toEqual([]);
    expect(names.filter((n) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n) || n.startsWith('folder'))).toEqual([]);
    expect(folders.map((f) => f.name).filter((n) => !/^folder(-[a-z0-9]+)+$/.test(n))).toEqual([]);
  });

  it('colors are lowercase #rrggbb', () => {
    const colors = [...defaultIconSet.files, ...folders].map((i) => i.color);
    expect(colors.filter((c) => !/^#[0-9a-f]{6}$/.test(c))).toEqual([]);
  });

  // Pack icons intentionally override the defaults, so each group is checked separately
  const groups = [
    { label: 'default', filter: (i: { enabledFor?: IconPack[] }) => !i.enabledFor },
    ...iconPacks.map((p) => ({ label: p, filter: (i: { enabledFor?: IconPack[] }) => !!i.enabledFor?.includes(p) })),
  ];
  for (const g of groups) {
    it(`[${g.label}] no extension / file name / folder name is assigned twice in a catalog`, () => {
      const own = [...files, ...packFiles].filter(g.filter);
      expect(findDuplicates(own.flatMap((i) => i.fileExtensions ?? []))).toEqual([]);
      expect(findDuplicates(own.flatMap(fileNamesOf))).toEqual([]);
      expect(findDuplicates(folders.filter(g.filter).flatMap((i) => i.folderNames.flatMap(expandFolderName)))).toEqual(
        [],
      );
    });
  }

  it('extensions are written without a leading dot', () => {
    const bad = defaultIconSet.files.flatMap((i) => i.fileExtensions ?? []).filter((e) => e.startsWith('.'));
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

  it('languages come from Linguist, tools override them', () => {
    expect(manifest.fileExtensions['ts']).toBe('typescript');
    expect(manifest.fileExtensions['zig']).toBe('zig');
    expect(manifest.fileExtensions['h']).toBe('c');
    expect(manifest.fileNames['dockerfile']).toBe('dockerfile');
    expect(manifest.fileNames['package.json']).toBe('npm');
    expect(manifest.fileNames['readme.md']).toBe('readme');
    expect(manifest.languageIds['typescript']).toBe('typescript');
  });

  it('wherever a Linguist language and a hand-made icon claim the same name, the hand-made icon wins', () => {
    const generatedNames = new Set(
      JSON.parse(readFileSync('src/core/icons/languages.generated.json', 'utf8')).icons.map((i: { name: string }) => i.name),
    );
    const handMade = defaultIconSet.files.filter((i) => !i.enabledFor && !generatedNames.has(i.name));
    const generated = defaultIconSet.files.filter((i) => generatedNames.has(i.name));
    const generatedExts = new Set(generated.flatMap((i) => (i.fileExtensions ?? []).map((e) => e.toLowerCase())));
    const generatedFiles = new Set(generated.flatMap((i) => fileNamesOf(i).map((n) => n.toLowerCase())));
    let shared = 0;
    for (const icon of handMade) {
      for (const ext of (icon.fileExtensions ?? []).map((e) => e.toLowerCase())) {
        if (!generatedExts.has(ext)) continue;
        shared++;
        expect(manifest.fileExtensions[ext], `*.${ext}`).toBe(icon.name);
      }
      for (const name of fileNamesOf(icon).map((n) => n.toLowerCase())) {
        if (!generatedFiles.has(name)) continue;
        shared++;
        expect(manifest.fileNames[name], name).toBe(icon.name);
      }
    }
    expect(shared).toBeGreaterThan(0);
  });

  it('multi-dot extensions get their own icon', () => {
    expect(manifest.fileExtensions['d.ts']).toBe('typescript-def');
    expect(manifest.fileExtensions['spec.ts']).toBe('test');
  });

  it('keys are lowercase', () => {
    const keys = [manifest.fileExtensions, manifest.fileNames, manifest.folderNames].flatMap((m) => Object.keys(m));
    expect(keys.filter((k) => k !== k.toLowerCase())).toEqual([]);
  });

  it('every icon definition has an SVG file (run `npm run draw` first)', () => {
    const missing = Object.values(manifest.iconDefinitions)
      .map((d) => join(process.cwd(), 'dist', d.iconPath))
      .filter((p) => !existsSync(p));
    expect(missing).toEqual([]);
  });

  it('every mapping points at a defined icon, also in the light section', () => {
    const light = manifest.light ?? {};
    const maps = [manifest, light].flatMap((m) => [
      m.fileExtensions,
      m.fileNames,
      m.folderNames,
      m.folderNamesExpanded,
      m.languageIds,
    ]);
    const targets = [
      manifest.file,
      manifest.folder,
      manifest.folderExpanded,
      manifest.rootFolder,
      manifest.rootFolderExpanded,
      ...maps.flatMap((x) => Object.values(x ?? {})),
    ];
    expect(targets.filter((t) => !t || !manifest.iconDefinitions[t])).toEqual([]);
  });

  it('the light section lists exactly the shipped _light variants', () => {
    const shipped = new Set(readdirSync(join(process.cwd(), 'icons')).map((f) => f.replace(/\.svg$/, '')));
    const variants = new Set([...shipped].filter((n) => n.endsWith(lightSuffix)));
    const withLight = generateManifest({ lightVariants: variants });
    const light = withLight.light ?? {};
    expect(light.fileExtensions?.['java']).toBe('java_light'); // the dark-blue Java cup is lifted for dark themes
    expect(light.fileExtensions?.['rs']).toBeUndefined(); // Rust's orange reads on both
    const targets = [
      ...Object.values(light.fileExtensions ?? {}),
      ...Object.values(light.fileNames ?? {}),
      ...Object.values(light.folderNames ?? {}),
    ];
    expect(targets.length).toBeGreaterThan(0);
    for (const t of targets) {
      expect(t.endsWith(lightSuffix)).toBe(true);
      expect(shipped.has(t), t).toBe(true);
    }
    // Every one-color icon whose color needs a contrast fix has its variant
    const colorOf = new Map(defaultIconSet.files.map((i) => [i.name, i.color]));
    for (const [ext, name] of Object.entries(withLight.fileExtensions)) {
      const color = colorOf.get(name);
      if (color && !colorLogos[name] && hasLightVariant(toPalette(color)))
        expect(light.fileExtensions?.[ext], ext).toBe(name + lightSuffix);
    }
  });
});
