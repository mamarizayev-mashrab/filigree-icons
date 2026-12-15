import { readdirSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { normalizeConfig, svgOptions } from '../src/core/config';
import { findConfigProblems, generateManifest } from '../src/core/generateManifest';
import { expandPattern } from '../src/core/patterns';
import { buildIcons, resolveDesigns } from '../src/design/buildIcons';
import { cloneFileDesign } from '../src/design/clone';
import { fileDesigns } from '../src/design/fileDesigns';
import { layersToPixels } from '../src/design/raster';
import { fileLayers } from '../src/design/render';
import { Canvas } from '../src/scripts/png';


describe('file name patterns', () => {
  it('cosmiconfig: .rc, .rc.*, .config/ and *.config.* variants', () => {
    const names = expandPattern('eslint', 'cosmiconfig');
    for (const n of ['.eslintrc', '.eslintrc.json', '.eslintrc.cjs', '.config/eslintrc.yml', 'eslint.config.mjs']) {
      expect(names).toContain(n);
    }
  });

  it('ecmascript and dotfile', () => {
    expect(expandPattern('vite.config', 'ecmascript')).toEqual([
      'vite.config.js', 'vite.config.mjs', 'vite.config.cjs', 'vite.config.ts', 'vite.config.mts', 'vite.config.cts',
    ]);
    expect(expandPattern('browserslist', 'dotfile')).toEqual(['.browserslist', 'browserslist']);
  });

  it('pattern names work in the manifest', () => {
    const m = generateManifest();
    expect(m.fileNames['eslint.config.js']).toBe('eslint');
    expect(m.fileNames['.prettierrc']).toBe('prettier');
    expect(m.fileNames['vite.config.ts']).toBe('vite');
    expect(m.fileNames['tailwind.config.cjs']).toBe('tailwind');
  });
});

describe('icon packs', () => {
  const withPacks = (packs: string[]) => generateManifest({ config: normalizeConfig({ activeIconPacks: packs }) });

  it('pack disabled: pack icons are not in the manifest', () => {
    const m = withPacks([]);
    expect(m.fileExtensions['component.ts']).toBeUndefined();
    expect(m.folderNames['components']).toBe('folder-components');
    expect(m.iconDefinitions['angular-component']).toBeUndefined();
  });

  it('react: components and store folders are overridden', () => {
    const m = withPacks(['react']);
    expect(m.folderNames['components']).toBe('folder-react-components');
    expect(m.folderNamesExpanded['__store__']).toBe('folder-redux-open');
    expect(m.fileExtensions['slice.ts']).toBe('redux');
  });

  it('angular and nest share common icons', () => {
    expect(withPacks(['angular']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['controller.ts']).toBe('nest-controller');
  });

  it('unknown pack names are ignored', () => {
    expect(normalizeConfig({ activeIconPacks: ['vue', 'jquery', 5] }).activeIconPacks).toEqual(['vue']);
  });

  it('icons of a disabled pack can still be used in associations', () => {
    const m = generateManifest({ config: normalizeConfig({ 'files.associations': { '*.ctrl.ts': 'nest-controller' } }) });
    expect(m.fileExtensions['ctrl.ts']).toBe('nest-controller');
    expect(m.iconDefinitions['nest-controller']).toBeDefined();
  });
});

describe('clones', () => {
  const raw = {
    'files.customClones': [
      { name: 'report', base: 'pdf', color: '#43a047', fileExtensions: ['.report.pdf'], fileNames: ['REPORT'] },
      { name: 'Bad Name', base: 'pdf', color: '#43a047' },
      { name: 'ghost', base: 'no-such', color: '#43a047' },
    ],
    'folders.customClones': [{ name: 'infra', base: 'server', color: '#ff7043', folderNames: ['infra'] }],
    'folders.associations': { deploy: 'clone-infra' },
  };
  const config = normalizeConfig(raw);

  it('clones with invalid names are dropped, leading dots are stripped from extensions', () => {
    expect(config.files.customClones.map((c) => c.name)).toEqual(['report', 'ghost']);
    expect(config.files.customClones[0].fileExtensions).toEqual(['report.pdf']);
  });

  it('the manifest points at clone icons', () => {
    const m = generateManifest({ config });
    expect(m.fileExtensions['report.pdf']).toBe('clone-report');
    expect(m.fileNames['report']).toBe('clone-report');
    expect(m.folderNames['_infra']).toBe('folder-clone-infra');
    expect(m.folderNames['deploy']).toBe('folder-clone-infra');
    expect(m.iconDefinitions['clone-ghost']).toBeUndefined();
  });

  it('an unknown base is reported', () => {
    expect(findConfigProblems(config)).toEqual(['files.customClones "ghost": unknown base "no-such"']);
  });

  it('clone SVGs are drawn in the new color', () => {
    const icons = buildIcons(svgOptions(config));
    expect(icons.get('clone-report')).toContain('#43a047');
    expect(icons.get('folder-clone-infra')).toContain('#ff7043');
    expect(icons.get('folder-clone-infra-open')).toBeDefined();
    expect(icons.has('clone-ghost')).toBe(false);
  });

  it('cloneFileDesign keeps the shape', () => {
    const c = cloneFileDesign(fileDesigns.typescript, '#000001');
    expect(c).toMatchObject({ kind: 'label', text: 'TS', color: '#000001' });
  });
});

describe('PNG and rasterization', () => {
  it('rasterization matches the SVG: TS label has background and text colors', () => {
    const px = layersToPixels(fileLayers(fileDesigns.typescript));
    expect(px).toHaveLength(16);
    expect(px[0][0]).toBeNull(); // rounded corner
    expect(new Set(px.flat().filter(Boolean)).size).toBe(2);
  });

  it('PNG is well-formed and pixels can be read back', () => {
    const c = new Canvas(3, 2);
    c.fillRect(1, 0, 1, 1, '#ff0000');
    const png = c.toPng();
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(3); // width
    expect(png.readUInt32BE(20)).toBe(2); // height
    const idatLen = png.readUInt32BE(33);
    const raw = inflateSync(png.subarray(41, 41 + idatLen));
    expect([...raw.subarray(0, 1 + 3 * 4)]).toEqual([0, 0, 0, 0, 0, 255, 0, 0, 255, 0, 0, 0, 0]);
  });

  it('PNGs in images/ exist and icon.png is 128×128', () => {
    const icon = readFileSync('images/icon.png');
    expect(icon.readUInt32BE(16)).toBe(128);
    expect(icon.readUInt32BE(20)).toBe(128);
    expect(readFileSync('images/preview.png').length).toBeGreaterThan(1000);
  });
});

describe('SVG files', () => {
  const files = readdirSync('icons').filter((f) => f.endsWith('.svg'));
  const expected = buildIcons();

  it('icons/ matches the code (npm run draw is up to date)', () => {
    expect(files.map((f) => f.replace('.svg', '')).sort()).toEqual([...expected.keys()].sort());
    const stale = files.filter((f) => readFileSync(`icons/${f}`, 'utf8') !== `${expected.get(f.replace('.svg', ''))}\n`);
    expect(stale).toEqual([]);
  });

  it('every SVG is 16×16, compact and made of path elements only', () => {
    for (const f of files) {
      const svg = readFileSync(`icons/${f}`, 'utf8');
      expect(svg, f).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 16 16"/);
      expect(svg.length, f).toBeLessThan(4096);
      const tags = [...svg.matchAll(/<(\w+)/g)].map((m) => m[1]);
      expect(new Set(tags), f).toEqual(new Set(['svg', 'path']));
    }
  });
});

describe('resolveDesigns', () => {
  it('file and folder design count matches the preview', () => {
    const { files, folders } = resolveDesigns();
    expect(Object.keys(files).length + Object.keys(folders).length).toBeGreaterThan(100);
  });
});
