import { readdirSync, readFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { describe, expect, it } from 'vitest';
import { normalizeConfig, svgOptions } from '../src/core/config';
import { fileNamesOf, findConfigProblems, generateManifest } from '../src/core/generateManifest';
import { packFiles, packFolders } from '../src/core/icons/packs';
import { type IconPack, iconPacks } from '../src/core/models';
import { expandPattern } from '../src/core/patterns';
import { customizeIcons } from '../src/runtime/customize';
import { buildIcons } from '../src/vector/buildIcons';
import { readIconMeta } from '../src/vector/render';

const shipped = new Map(
  readdirSync('icons')
    .filter((f) => f.endsWith('.svg'))
    .map((f) => [f.slice(0, -4), readFileSync(`icons/${f}`, 'utf8').trim()]),
);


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

  it('react: components folder is overridden', () => {
    const m = withPacks(['react']);
    expect(m.folderNames['components']).toBe('folder-react-components');
    expect(m.folderNames['store']).toBe('folder-redux'); // react projects mostly use Redux, so the react pack includes it
    expect(m.fileExtensions['slice.ts']).toBe('redux');
  });

  it('redux: store folder and slices are overridden', () => {
    const m = withPacks(['redux']);
    expect(m.folderNamesExpanded['__store__']).toBe('folder-redux-open');
    expect(m.fileExtensions['slice.ts']).toBe('redux');
  });

  it('next and svelte: route files are exact file names', () => {
    expect(withPacks(['next']).fileNames['page.tsx']).toBe('next-page');
    expect(withPacks(['svelte']).fileNames['+page.server.ts']).toBe('sveltekit-page-server');
    expect(withPacks([]).fileNames['page.tsx']).toBeUndefined();
  });

  it('angular and nest share common icons', () => {
    expect(withPacks(['angular']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['service.ts']).toBe('service');
    expect(withPacks(['nest']).fileExtensions['controller.ts']).toBe('nest-controller');
  });

  it('two enabled packs claiming a name: the later pack in iconPacks wins, whatever the catalog order', () => {
    // Frameworks beat the ones they build on
    expect(withPacks(['react', 'next']).folderNames['app']).toBe(withPacks(['next']).folderNames['app']);
    expect(withPacks(['vue', 'nuxt']).folderNames['components']).toBe(withPacks(['nuxt']).folderNames['components']);
    expect(withPacks(['vue', 'nuxt']).fileNames['app.vue']).toBe(withPacks(['nuxt']).fileNames['app.vue']);
    expect(withPacks(['vue', 'redux']).fileExtensions['store.ts']).toBe('redux-store');
    // The order the packs are listed in the setting does not matter
    expect(withPacks(['nuxt', 'vue'])).toEqual(withPacks(['vue', 'nuxt']));
    expect(withPacks(['redux', 'vue'])).toEqual(withPacks(['vue', 'redux']));
  });

  it('every conflict between packs is decided by iconPacks order', () => {
    const m = withPacks([...iconPacks]);
    const claims = new Map<string, { pack: number; icon: string }[]>();
    const claim = (key: string, icon: string, packs: IconPack[] = []) => {
      const pack = Math.max(...packs.map((p) => iconPacks.indexOf(p)));
      claims.set(key, [...(claims.get(key) ?? []), { pack, icon }]);
    };
    for (const icon of packFiles) {
      for (const ext of icon.fileExtensions ?? []) claim(`ext:${ext.toLowerCase()}`, icon.name, icon.enabledFor);
      for (const name of fileNamesOf(icon)) claim(`name:${name.toLowerCase()}`, icon.name, icon.enabledFor);
    }
    for (const icon of packFolders) {
      for (const name of icon.folderNames) claim(`folder:${name.toLowerCase()}`, icon.name, icon.enabledFor);
    }
    const actual = (key: string) => {
      const [kind, name] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
      return kind === 'ext' ? m.fileExtensions[name] : kind === 'name' ? m.fileNames[name] : m.folderNames[name];
    };
    let conflicts = 0;
    for (const [key, list] of claims) {
      if (new Set(list.map((c) => c.icon)).size < 2) continue;
      conflicts++;
      const top = Math.max(...list.map((c) => c.pack));
      const winners = list.filter((c) => c.pack === top).map((c) => c.icon);
      expect(winners, key).toContain(actual(key));
    }
    expect(conflicts).toBeGreaterThan(0);
  });

  it('the README pack table lists the packs in precedence order', () => {
    const readme = readFileSync('README.md', 'utf8');
    const table = readme.slice(readme.indexOf('| Pack | Files | Folders |'));
    const rows = [...table.matchAll(/^\| `([a-z]+)` \|/gm)].map((m) => m[1]);
    expect(rows).toEqual([...iconPacks]);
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
    const icons = customizeIcons(shipped, svgOptions(config));
    expect(icons.get('clone-report')).toContain('#43a047');
    expect(icons.get('folder-clone-infra')).toContain('#ff7043');
    expect(icons.get('folder-clone-infra-open')).toBeDefined();
    expect(icons.has('clone-ghost')).toBe(false);
  });

  it('a clone keeps the shape of its base', () => {
    const icons = customizeIcons(shipped, svgOptions(config));
    const strip = (svg: string) => svg.replace(/#[0-9a-f]{6}/g, '');
    expect(strip(icons.get('clone-report')!)).toBe(strip(shipped.get('pdf')!));
    expect(readIconMeta(icons.get('clone-report')!)?.color).toBe('#43a047');
  });
});

describe('runtime customization', () => {
  const defaults = svgOptions(normalizeConfig({}));

  it('default settings change nothing', () => {
    const icons = customizeIcons(shipped, defaults);
    expect([...icons].filter(([n, svg]) => shipped.get(n) !== svg)).toEqual([]);
  });

  it('the default file and folder colors are swapped, other icons untouched', () => {
    const icons = customizeIcons(shipped, { ...defaults, fileColor: '#ef5350', folderColor: '#ab47bc' });
    expect(readIconMeta(icons.get('file')!)?.color).toBe('#ef5350');
    expect(readIconMeta(icons.get('folder-open')!)?.color).toBe('#ab47bc');
    expect(icons.get('typescript')).toBe(shipped.get('typescript'));
  });

  it('a very dark custom color gets a lifted dark-theme icon and a light-theme variant', () => {
    const icons = customizeIcons(shipped, { ...defaults, folderColor: '#101010' });
    expect(readIconMeta(icons.get('folder')!)?.color).not.toBe('#101010');
    expect(readIconMeta(icons.get('folder_light')!)?.color).toBe('#101010');
  });

  it('saturation and opacity apply to every icon', () => {
    const icons = customizeIcons(shipped, { ...defaults, saturation: 0, opacity: 0.5 });
    const svg = icons.get('typescript')!;
    expect(svg).toMatch(/^<svg opacity="0.5" /);
    for (const [, c] of svg.matchAll(/fill="#([0-9a-f]{6})"/g)) expect(c.slice(0, 2)).toBe(c.slice(2, 4));
  });
});

describe('images', () => {
  it('every shipped SVG is valid for a strict renderer (resvg)', () => {
    const bad: string[] = [];
    for (const f of readdirSync('icons')) {
      try {
        new Resvg(readFileSync(`icons/${f}`, 'utf8'), { font: { loadSystemFonts: false } });
      } catch {
        bad.push(f);
      }
    }
    expect(bad).toEqual([]);
  }, 60_000);

  it('PNGs in images/ exist and icon.png is 256×256 (from the official logo)', () => {
    const icon = readFileSync('images/icon.png');
    expect(icon.readUInt32BE(16)).toBe(256);
    expect(icon.readUInt32BE(20)).toBe(256);
    expect(readFileSync('images/preview.png').length).toBeGreaterThan(1000);
  });
});

describe('SVG files', () => {
  const expected = buildIcons();

  it('icons/ matches the code (npm run draw is up to date)', () => {
    expect([...shipped.keys()].sort()).toEqual([...expected.keys()].sort());
    const stale = [...shipped].filter(([n, svg]) => svg !== expected.get(n));
    expect(stale.map(([n]) => n)).toEqual([]);
  });

  it('every SVG is a compact 16×16 icon', () => {
    for (const [name, svg] of shipped) {
      expect(svg, name).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 16 16"/);
      expect(svg.length, name).toBeLessThan(24 * 1024);
      expect(svg, name).not.toMatch(/<(script|image|foreignObject|style|text)\b/);
    }
  });
});
