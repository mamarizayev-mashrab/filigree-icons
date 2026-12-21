import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { normalizeConfig, userIconName } from '../src/core/config';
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

  it('temp folders another window may still be writing are kept; stale ones (a crashed window) are removed', async () => {
    const dist = join(root, 'dist');
    mkdirSync(dist, { recursive: true });
    const fresh = 'custom-11111111.tmp-4242-abcd0123';
    const stale = 'custom-22222222.tmp-4242-abcd0123';
    const staleUser = 'user-33333333.tmp-4243-abcd0123';
    for (const d of [fresh, stale, staleUser]) mkdirSync(join(dist, d));
    const old = new Date(Date.now() - 60 * 60 * 1000);
    utimesSync(join(dist, stale), old, old);
    utimesSync(join(dist, staleUser), old, old);
    await writeTheme(root, normalizeConfig({}));
    expect(existsSync(join(dist, fresh))).toBe(true);
    expect(existsSync(join(dist, stale))).toBe(false);
    expect(existsSync(join(dist, staleUser))).toBe(false);
  });

  it('two windows writing the same custom folder at once both succeed', async () => {
    const config = normalizeConfig({ 'folders.color': '#26a69a' });
    const results = await Promise.all([writeTheme(root, config), writeTheme(root, config)]);
    expect(results[0].iconBase).toBe(results[1].iconBase);
    expect(customDirs()).toHaveLength(1);
    for (const def of Object.values(readManifest().iconDefinitions)) {
      expect(existsSync(join(root, 'dist', def.iconPath)), def.iconPath).toBe(true);
    }
  });

  it("the user's own SVG files become icons: files, folders (with open state) and root folders", async () => {
    const svg = (fill: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="${fill}"/></svg>`;
    const fileSvg = join(root, 'my.svg');
    const folderSvg = join(root, 'box.svg');
    writeFileSync(fileSvg, svg('#123456'));
    writeFileSync(folderSvg, svg('#654321'));
    writeFileSync(join(root, 'box-open.svg'), svg('#abcdef'));
    const r = await writeTheme(
      root,
      normalizeConfig({
        'files.associations': { '*.foo': fileSvg, 'bad.txt': join(root, 'missing.svg'), 'rel.txt': 'icons/x.svg' },
        'folders.associations': { crates: folderSvg },
        'rootFolders.associations': { backend: folderSvg, api: 'server' },
      }),
    );
    const m = readManifest();
    const file = userIconName(fileSvg, false);
    const folder = userIconName(folderSvg, true);
    expect(m.fileExtensions['foo']).toBe(file);
    expect(m.folderNames['crates']).toBe(folder);
    expect(m.folderNamesExpanded['crates']).toBe(`${folder}-open`);
    expect(m.rootFolderNames?.['backend']).toBe(folder);
    expect(m.rootFolderNamesExpanded?.['api']).toBe('folder-server-open');
    const path = m.iconDefinitions[file].iconPath;
    expect(path).toMatch(/^\.\/user-[0-9a-f]{8}\//);
    expect(readFileSync(join(root, 'dist', path), 'utf8')).toContain('#123456');
    expect(readFileSync(join(root, 'dist', m.iconDefinitions[`${folder}-open`].iconPath), 'utf8')).toContain('#abcdef');
    // Unusable files are reported and skipped, not mapped
    expect(m.fileNames['bad.txt']).toBeUndefined();
    expect(m.fileNames['rel.txt']).toBeUndefined();
    expect(r.problems).toHaveLength(2);

    // Editing the SVG gives a new folder (VS Code would otherwise show a cached picture)
    writeFileSync(fileSvg, svg('#00ff00'));
    await writeTheme(root, normalizeConfig({ 'files.associations': { '*.foo': fileSvg } }));
    const dirs = readdirSync(join(root, 'dist')).filter((f) => f.startsWith('user-'));
    expect(dirs).toHaveLength(1);
    expect(readFileSync(join(root, 'dist', readManifest().iconDefinitions[file].iconPath), 'utf8')).toContain('#00ff00');
  });
});
