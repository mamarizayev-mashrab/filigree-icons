import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { configKeys, getDefaultConfig, hash, isDefaultSvgOptions, normalizeConfig, svgOptions } from '../src/core/config';
import { findUnknownAssociations, generateManifest } from '../src/core/generateManifest';
import { saturate } from '../src/design/color';
import { applySvgEffects, buildIcons } from '../src/design/buildIcons';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

describe('normalizeConfig', () => {
  it('bo\'sh kirishda standart sozlamalar', () => {
    expect(normalizeConfig({})).toEqual(getDefaultConfig());
  });

  it('noto\'g\'ri qiymatlar standartga qaytadi, chegaralar kesiladi', () => {
    const c = normalizeConfig({
      'folders.theme': 'nonsense',
      'folders.color': 'red',
      'files.color': '#ABC',
      opacity: 7,
      saturation: -1,
      'files.associations': ['not', 'object'],
    });
    expect(c.folders.theme).toBe('specific');
    expect(c.folders.color).toBe(getDefaultConfig().folders.color);
    expect(c.files.color).toBe('#aabbcc');
    expect(c.opacity).toBe(1);
    expect(c.saturation).toBe(0);
    expect(c.files.associations).toEqual({});
  });

  it('package.json dagi sozlamalar configKeys bilan bir xil', () => {
    const props = Object.keys(pkg.contributes.configuration.properties).map((k: string) =>
      k.replace('piksel-icon-theme.', '')
    );
    expect(props.sort()).toEqual([...configKeys].sort());
  });

  it('package.json dagi standart ranglar kod bilan bir xil', () => {
    const p = pkg.contributes.configuration.properties;
    const d = getDefaultConfig();
    expect(p['piksel-icon-theme.folders.color'].default).toBe(d.folders.color);
    expect(p['piksel-icon-theme.rootFolders.color'].default).toBe(d.rootFolders.color);
    expect(p['piksel-icon-theme.files.color'].default).toBe(d.files.color);
  });

  it('package.json dagi buyruqlar commands.ts dagi handler\'lar bilan bir xil', () => {
    const source = readFileSync('src/extension/commands.ts', 'utf8');
    const handlerBlock = source.slice(source.indexOf('const handlers'), source.indexOf('export const commandNames'));
    const inCode = [...handlerBlock.matchAll(/^ {2}(\w+): async/gm)].map((m) => m[1]).sort();
    const inPkg = pkg.contributes.commands.map((c: { command: string }) => c.command.replace('piksel-icon-theme.', '')).sort();
    expect(inCode).toEqual(inPkg);
  });

  it('hash barqaror va farqli', () => {
    expect(hash('a')).toBe(hash('a'));
    expect(hash('a')).not.toBe(hash('b'));
    expect(hash('abc')).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('generateManifest + sozlamalar', () => {
  const withConfig = (raw: Record<string, unknown>) => generateManifest({ config: normalizeConfig(raw) });

  it('classic: papka nomlari xaritasi yo\'q, standart papka bor', () => {
    const m = withConfig({ 'folders.theme': 'classic' });
    expect(m.folderNames).toEqual({});
    expect(m.folder).toBe('folder');
  });

  it('none: papka ikonlari umuman yo\'q', () => {
    const m = withConfig({ 'folders.theme': 'none' });
    expect(m.folder).toBeUndefined();
    expect(m.rootFolder).toBeUndefined();
    expect(m.iconDefinitions['folder']).toBeUndefined();
  });

  it('hidesExplorerArrows manifestga o\'tadi', () => {
    expect(withConfig({ hidesExplorerArrows: true }).hidesExplorerArrows).toBe(true);
  });

  it('fayl bog\'lamalari: *.ext va fayl nomi, standartdan ustun', () => {
    const m = withConfig({
      'files.associations': { '*.mdx': 'markdown', 'Makefile': 'settings', '*.ts': 'javascript' },
    });
    expect(m.fileExtensions['mdx']).toBe('markdown');
    expect(m.fileNames['makefile']).toBe('settings');
    expect(m.fileExtensions['ts']).toBe('javascript');
  });

  it('papka bog\'lamalari: "server" va "folder-server" ikkalasi ishlaydi, classic da ham', () => {
    const m = withConfig({
      'folders.theme': 'classic',
      'folders.associations': { packages: 'node', Backend: 'folder-server', misc: '' },
    });
    expect(m.folderNames['packages']).toBe('folder-node');
    expect(m.folderNamesExpanded['packages']).toBe('folder-node-open');
    expect(m.folderNames['backend']).toBe('folder-server');
    expect(m.folderNames['misc']).toBe('folder');
    expect(m.iconDefinitions['folder-node']).toBeDefined();
  });

  it('til bog\'lamalari', () => {
    expect(withConfig({ 'languages.associations': { jsonc: 'settings' } }).languageIds['jsonc']).toBe('settings');
  });

  it('noma\'lum ikon nomlari e\'tiborsiz qoldiriladi va xabar qilinadi', () => {
    const raw = {
      'files.associations': { '*.foo': 'no-such-icon' },
      'folders.associations': { stuff: 'nope' },
    };
    const m = withConfig(raw);
    expect(m.fileExtensions['foo']).toBeUndefined();
    expect(m.folderNames['stuff']).toBeUndefined();
    expect(findUnknownAssociations(normalizeConfig(raw))).toHaveLength(2);
  });

  it('iconBase ikon yo\'llariga qo\'llanadi', () => {
    const m = generateManifest({ iconBase: './custom-x/' });
    expect(m.iconDefinitions['typescript'].iconPath).toBe('./custom-x/typescript.svg');
  });
});

describe('rang effektlari', () => {
  it('saturate(0) kulrang qiladi, saturate(1) o\'zgartirmaydi', () => {
    const [r, g, b] = [1, 3, 5].map((i) => saturate('#1e88e5', 0).slice(i, i + 2));
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(saturate('#1E88E5', 1)).toBe('#1e88e5');
  });

  it('applySvgEffects shaffoflik qo\'shadi', () => {
    const out = applySvgEffects('<svg viewBox="0 0 16 16"><path fill="#1e88e5"/></svg>', 0.5, 1);
    expect(out).toMatch(/^<svg opacity="0.5" /);
  });

  it('buildIcons standart fayl rangini almashtiradi', () => {
    const d = svgOptions(getDefaultConfig());
    expect(isDefaultSvgOptions(d)).toBe(true);
    const icons = buildIcons({ ...d, fileColor: '#ef5350' });
    expect(icons.get('file')).toContain('#ef5350');
    expect(icons.get('typescript')).not.toContain('#ef5350');
  });
});
