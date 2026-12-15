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

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

describe('fayl nomi naqshlari', () => {
  it('cosmiconfig: .rc, .rc.*, .config/ va *.config.* variantlari', () => {
    const names = expandPattern('eslint', 'cosmiconfig');
    for (const n of ['.eslintrc', '.eslintrc.json', '.eslintrc.cjs', '.config/eslintrc.yml', 'eslint.config.mjs']) {
      expect(names).toContain(n);
    }
  });

  it('ecmascript va dotfile', () => {
    expect(expandPattern('vite.config', 'ecmascript')).toEqual([
      'vite.config.js', 'vite.config.mjs', 'vite.config.cjs', 'vite.config.ts', 'vite.config.mts', 'vite.config.cts',
    ]);
    expect(expandPattern('browserslist', 'dotfile')).toEqual(['.browserslist', 'browserslist']);
  });

  it('manifestda naqsh nomlari ishlaydi', () => {
    const m = generateManifest();
    expect(m.fileNames['eslint.config.js']).toBe('eslint');
    expect(m.fileNames['.prettierrc']).toBe('prettier');
    expect(m.fileNames['vite.config.ts']).toBe('vite');
    expect(m.fileNames['tailwind.config.cjs']).toBe('tailwind');
  });
});

describe('icon pack\'lar', () => {
  const withPacks = (packs: string[]) => generateManifest({ config: normalizeConfig({ activeIconPacks: packs }) });

  it('paket o\'chiq: paket ikonlari manifestda yo\'q', () => {
    const m = withPacks([]);
    expect(m.fileExtensions['component.ts']).toBeUndefined();
    expect(m.folderNames['components']).toBe('folder-components');
    expect(m.iconDefinitions['angular-component']).toBeUndefined();
  });

  it('react: components va store papkalari qayta belgilanadi', () => {
    const m = withPacks(['react']);
    expect(m.folderNames['components']).toBe('folder-react-components');
    expect(m.folderNamesExpanded['__store__']).toBe('folder-redux-open');
    expect(m.fileExtensions['slice.ts']).toBe('redux');
  });

  it('angular va nest umumiy ikonlarni ulashadi', () => {
    expect(withPacks(['angular']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['controller.ts']).toBe('nest-controller');
  });

  it('noma\'lum paket nomlari e\'tiborsiz qoldiriladi', () => {
    expect(normalizeConfig({ activeIconPacks: ['vue', 'jquery', 5] }).activeIconPacks).toEqual(['vue']);
  });

  it('paket o\'chiq bo\'lsa ham uning ikonini bog\'lamada ishlatsa bo\'ladi', () => {
    const m = generateManifest({ config: normalizeConfig({ 'files.associations': { '*.ctrl.ts': 'nest-controller' } }) });
    expect(m.fileExtensions['ctrl.ts']).toBe('nest-controller');
    expect(m.iconDefinitions['nest-controller']).toBeDefined();
  });
});

describe('clone\'lar', () => {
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

  it('noto\'g\'ri nomli clone tashlab yuboriladi, kengaytmadagi nuqta olib tashlanadi', () => {
    expect(config.files.customClones.map((c) => c.name)).toEqual(['report', 'ghost']);
    expect(config.files.customClones[0].fileExtensions).toEqual(['report.pdf']);
  });

  it('manifest clone ikonlariga ishora qiladi', () => {
    const m = generateManifest({ config });
    expect(m.fileExtensions['report.pdf']).toBe('clone-report');
    expect(m.fileNames['report']).toBe('clone-report');
    expect(m.folderNames['_infra']).toBe('folder-clone-infra');
    expect(m.folderNames['deploy']).toBe('folder-clone-infra');
    expect(m.iconDefinitions['clone-ghost']).toBeUndefined();
  });

  it('noma\'lum asos xabar qilinadi', () => {
    expect(findConfigProblems(config)).toEqual(['files.customClones "ghost": unknown base "no-such"']);
  });

  it('clone SVG\'lari yangi rangda chiziladi', () => {
    const icons = buildIcons(svgOptions(config));
    expect(icons.get('clone-report')).toContain('#43a047');
    expect(icons.get('folder-clone-infra')).toContain('#ff7043');
    expect(icons.get('folder-clone-infra-open')).toBeDefined();
    expect(icons.has('clone-ghost')).toBe(false);
  });

  it('cloneFileDesign shaklni saqlaydi', () => {
    const c = cloneFileDesign(fileDesigns.typescript, '#000001');
    expect(c).toMatchObject({ kind: 'label', text: 'TS', color: '#000001' });
  });
});

describe('i18n', () => {
  const pkgText = readFileSync('package.json', 'utf8');
  const nls = json('package.nls.json');

  it('package.json dagi har bir %kalit% package.nls.json da bor', () => {
    const keys = [...pkgText.matchAll(/"%([^%"]+)%"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(20);
    expect(keys.filter((k) => !(k in nls))).toEqual([]);
  });

  it('o\'zbek va rus tarjimalari ingliz bilan bir xil kalitlarga ega va bo\'sh emas', () => {
    for (const lang of ['uz', 'ru']) {
      const t = json(`package.nls.${lang}.json`);
      expect(Object.keys(t).sort(), lang).toEqual(Object.keys(nls).sort());
      expect(Object.values(t).filter((v) => typeof v !== 'string' || !v.trim()), lang).toEqual([]);
    }
  });

  it('kod ichidagi har bir l10n.t matni uz/ru bundle\'larda bor (ortiqchasi ham yo\'q)', () => {
    const src = readdirSync('src/extension')
      .map((f) => readFileSync(`src/extension/${f}`, 'utf8'))
      .join('\n');
    const used = [...new Set([...src.matchAll(/l10n\.t\('([^']+)'/g)].map((m) => m[1]))].sort();
    expect(used.length).toBeGreaterThan(30);
    for (const lang of ['uz', 'ru']) {
      expect(Object.keys(json(`l10n/bundle.l10n.${lang}.json`)).sort(), lang).toEqual(used);
    }
  });

  it('{0} kabi o\'rinbosarlar tarjimada saqlangan', () => {
    for (const lang of ['uz', 'ru']) {
      for (const [k, v] of Object.entries<string>(json(`l10n/bundle.l10n.${lang}.json`))) {
        expect(v.match(/\{\d\}/g) ?? [], `${lang}: ${k}`).toEqual(k.match(/\{\d\}/g) ?? []);
      }
    }
  });
});

describe('PNG va rasterlash', () => {
  it('rasterlash SVG bilan mos: TS yorlig\'ida fon va matn ranglari', () => {
    const px = layersToPixels(fileLayers(fileDesigns.typescript));
    expect(px).toHaveLength(16);
    expect(px[0][0]).toBeNull(); // dumaloq burchak
    expect(new Set(px.flat().filter(Boolean)).size).toBe(2);
  });

  it('PNG to\'g\'ri tuzilgan va piksellar o\'qiladi', () => {
    const c = new Canvas(3, 2);
    c.fillRect(1, 0, 1, 1, '#ff0000');
    const png = c.toPng();
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(3); // kenglik
    expect(png.readUInt32BE(20)).toBe(2); // balandlik
    const idatLen = png.readUInt32BE(33);
    const raw = inflateSync(png.subarray(41, 41 + idatLen));
    expect([...raw.subarray(0, 1 + 3 * 4)]).toEqual([0, 0, 0, 0, 0, 255, 0, 0, 255, 0, 0, 0, 0]);
  });

  it('images/ dagi PNG\'lar mavjud va icon.png 128×128', () => {
    const icon = readFileSync('images/icon.png');
    expect(icon.readUInt32BE(16)).toBe(128);
    expect(icon.readUInt32BE(20)).toBe(128);
    expect(readFileSync('images/preview.png').length).toBeGreaterThan(1000);
  });
});

describe('SVG fayllar', () => {
  const files = readdirSync('icons').filter((f) => f.endsWith('.svg'));
  const expected = buildIcons();

  it('icons/ papkasi kod bilan bir xil (npm run draw yangilangan)', () => {
    expect(files.map((f) => f.replace('.svg', '')).sort()).toEqual([...expected.keys()].sort());
    const stale = files.filter((f) => readFileSync(`icons/${f}`, 'utf8') !== `${expected.get(f.replace('.svg', ''))}\n`);
    expect(stale).toEqual([]);
  });

  it('har bir SVG 16×16, ixcham va faqat path elementlaridan iborat', () => {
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
  it('papka va fayl dizaynlari soni preview bilan mos', () => {
    const { files, folders } = resolveDesigns();
    expect(Object.keys(files).length + Object.keys(folders).length).toBeGreaterThan(100);
  });
});
