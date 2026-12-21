import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  configKeys,
  getDefaultConfig,
  hash,
  isDefaultSvgOptions,
  normalizeConfig,
  svgOptions,
  windowScopedKeys,
} from '../src/core/config';
import { findConfigProblems, generateManifest } from '../src/core/generateManifest';
import { saturate } from '../src/vector/color';
import { applySvgEffects } from '../src/runtime/customize';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

describe('normalizeConfig', () => {
  it('empty input gives the default settings', () => {
    expect(normalizeConfig({})).toEqual(getDefaultConfig());
  });

  it('invalid values fall back to defaults, ranges are clamped', () => {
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

  it('package.json settings match configKeys', () => {
    const props = Object.keys(pkg.contributes.configuration.properties).map((k: string) =>
      k.replace('filigree-icons.', '')
    );
    expect(props.sort()).toEqual([...configKeys].sort());
  });

  it('package.json scopes: theme settings are user-level only, window-scoped ones match the code', () => {
    // The theme files are shared by all windows: a per-workspace value would make windows overwrite each other
    for (const key of configKeys) {
      const scope = pkg.contributes.configuration.properties[`filigree-icons.${key}`].scope;
      expect(scope, key).toBe(windowScopedKeys.includes(key) ? 'window' : 'application');
    }
  });

  it('the browser entry does not suggest icon packs (they cannot be applied there)', () => {
    expect(readFileSync('src/extension/web.ts', 'utf8')).not.toMatch(/suggestIconPacks|detectProject/);
  });

  it('package.json engine supports rootFolderNames (VS Code 1.84)', () => {
    const [major, minor] = pkg.engines.vscode.replace(/^[~^]/, '').split('.').map(Number);
    expect(major > 1 || minor >= 84).toBe(true);
  });

  it('package.json default colors match the code', () => {
    const p = pkg.contributes.configuration.properties;
    const d = getDefaultConfig();
    expect(p['filigree-icons.folders.color'].default).toBe(d.folders.color);
    expect(p['filigree-icons.rootFolders.color'].default).toBe(d.rootFolders.color);
    expect(p['filigree-icons.files.color'].default).toBe(d.files.color);
  });

  it('package.json commands match the handlers in commands.ts', () => {
    const source = readFileSync('src/extension/commands.ts', 'utf8');
    const handlerBlock = source.slice(source.indexOf('const handlers'), source.indexOf('export const commandNames'));
    const inCode = [...handlerBlock.matchAll(/^ {2}(\w+): async/gm)].map((m) => m[1]).sort();
    const inPkg = pkg.contributes.commands.map((c: { command: string }) => c.command.replace('filigree-icons.', '')).sort();
    expect(inCode).toEqual(inPkg);
  });

  it('CHANGELOG.md has a section for the package.json version (used as release notes)', () => {
    const headings = readFileSync('CHANGELOG.md', 'utf8')
      .split('\n')
      .filter((line) => line.startsWith('## '))
      .map((line) => line.slice(3).trim());
    expect(headings).toContain(pkg.version);
  });

  it('marketplace metadata: PNG icon, https repository, at most 30 keywords, matching @types/vscode', () => {
    expect(pkg.icon).toMatch(/\.png$/);
    expect(pkg.repository.url).toMatch(/^https:\/\//);
    expect(pkg.keywords.length).toBeLessThanOrEqual(30);
    const strip = (v: string) => v.replace(/^[~^]/, '');
    expect(strip(pkg.devDependencies['@types/vscode'])).toBe(strip(pkg.engines.vscode));
  });

  it('hash is stable and distinct', () => {
    expect(hash('a')).toBe(hash('a'));
    expect(hash('a')).not.toBe(hash('b'));
    expect(hash('abc')).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('generateManifest + settings', () => {
  const withConfig = (raw: Record<string, unknown>) => generateManifest({ config: normalizeConfig(raw) });

  it('classic: no folder name map, default folder present', () => {
    const m = withConfig({ 'folders.theme': 'classic' });
    expect(m.folderNames).toEqual({});
    expect(m.folder).toBe('folder');
  });

  it('none: no folder icons at all', () => {
    const m = withConfig({ 'folders.theme': 'none' });
    expect(m.folder).toBeUndefined();
    expect(m.rootFolder).toBeUndefined();
    expect(m.iconDefinitions['folder']).toBeUndefined();
  });

  it('hidesExplorerArrows is passed to the manifest', () => {
    expect(withConfig({ hidesExplorerArrows: true }).hidesExplorerArrows).toBe(true);
  });

  it('file associations: *.ext and file name, override defaults', () => {
    const m = withConfig({
      'files.associations': { '*.mdx': 'markdown', 'Makefile': 'npm', '*.ts': 'javascript' },
    });
    expect(m.fileExtensions['mdx']).toBe('markdown');
    expect(m.fileNames['makefile']).toBe('npm');
    expect(m.fileExtensions['ts']).toBe('javascript');
  });

  it('folder associations: both "server" and "folder-server" work, also in classic', () => {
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

  it('language associations', () => {
    expect(withConfig({ 'languages.associations': { jsonc: 'npm' } }).languageIds['jsonc']).toBe('npm');
  });

  it('unknown icon names are ignored and reported', () => {
    const raw = {
      'files.associations': { '*.foo': 'no-such-icon' },
      'folders.associations': { qwzx: 'nope' },
    };
    const m = withConfig(raw);
    expect(m.fileExtensions['foo']).toBeUndefined();
    expect(m.folderNames['qwzx']).toBeUndefined();
    expect(findConfigProblems(normalizeConfig(raw))).toHaveLength(2);
  });

  it('iconBase is applied to icon paths', () => {
    const m = generateManifest({ iconBase: './custom-x/' });
    expect(m.iconDefinitions['typescript'].iconPath).toBe('./custom-x/typescript.svg');
  });
});

describe('color effects', () => {
  it('saturate(0) makes grayscale, saturate(1) changes nothing', () => {
    const [r, g, b] = [1, 3, 5].map((i) => saturate('#1e88e5', 0).slice(i, i + 2));
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(saturate('#1E88E5', 1)).toBe('#1e88e5');
  });

  it('applySvgEffects adds opacity', () => {
    const out = applySvgEffects('<svg viewBox="0 0 16 16"><path fill="#1e88e5"/></svg>', 0.5, 1);
    expect(out).toMatch(/^<svg opacity="0.5" /);
  });

  it('default look settings are recognized', () => {
    expect(isDefaultSvgOptions(svgOptions(getDefaultConfig()))).toBe(true);
    expect(isDefaultSvgOptions({ ...svgOptions(getDefaultConfig()), fileColor: '#ef5350' })).toBe(false);
  });
});
