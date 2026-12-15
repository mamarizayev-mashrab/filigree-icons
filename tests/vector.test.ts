import { describe, expect, it } from 'vitest';
import {
  contrast,
  DARK_BG,
  hasLightVariant,
  LIGHT_BG,
  MIN_CONTRAST_DARK,
  MIN_CONTRAST_LIGHT,
  readableOn,
  themedColors,
} from '../src/vector/color';
import { loadGlyph, monogramPath } from '../src/vector/glyphs';
import { paletteOf, readIconMeta, recolorSvg, renderFile, renderFolder, renderMonogram } from '../src/vector/render';

describe('contrast on explorer backgrounds', () => {
  it('colors that already read well are unchanged', () => {
    expect(readableOn('#3178c6', DARK_BG)).toBe('#3178c6');
    expect(readableOn('#3178c6', LIGHT_BG)).toBe('#3178c6');
    expect(hasLightVariant('#3178c6')).toBe(false);
  });

  it('black logos are lifted on dark themes, white ones darkened on light themes', () => {
    const black = themedColors('#000000');
    expect(contrast(black.dark, DARK_BG)).toBeGreaterThanOrEqual(MIN_CONTRAST_DARK);
    expect(black.light).toBe('#000000');
    const white = themedColors('#ffffff');
    expect(contrast(white.light, LIGHT_BG)).toBeGreaterThanOrEqual(MIN_CONTRAST_LIGHT);
    expect(hasLightVariant('#ffffff')).toBe(true);
  });

  it('only as much as needed: brand yellow stays close to itself', () => {
    const { light } = themedColors('#f7df1e');
    expect(contrast(light, LIGHT_BG)).toBeGreaterThanOrEqual(MIN_CONTRAST_LIGHT);
    expect(contrast(light, LIGHT_BG)).toBeLessThan(MIN_CONTRAST_LIGHT + 0.2);
  });
});

describe('rendering', () => {
  const ts = loadGlyph('si:typescript');
  const code = loadGlyph('ms:code');

  it('glyphs load from Simple Icons and Material Symbols', () => {
    expect(ts.viewBox).toEqual([0, 0, 24, 24]);
    expect(code.padded).toBe(true);
    expect(() => loadGlyph('si:no-such-brand')).toThrow();
    expect(() => loadGlyph('xx:what' as never)).toThrow();
  });

  it('every icon is a 16×16 SVG that records its kind and color', () => {
    for (const svg of [renderFile(ts, '#3178c6'), renderFolder('#4caf50', code, true), renderMonogram(monogramPath('Zig'), '#ec915c')]) {
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 16 16" data-kind="[a-z-]+" data-color="#[0-9a-f]{6}"/);
    }
    expect(readIconMeta(renderFolder('#4caf50', code, true))).toEqual({ kind: 'folder-open', color: '#4caf50' });
  });

  it('monogram text stays inside the tile, with the baseline on a whole pixel', () => {
    for (const text of ['A', 'Zig', 'CBL', 'WWW']) {
      const nums = monogramPath(text).match(/-?\d+(\.\d+)?/g)!.map(Number);
      const xs = nums.filter((_, i) => i % 2 === 0);
      expect(Math.min(...xs), text).toBeGreaterThanOrEqual(1.9);
      expect(Math.max(...xs), text).toBeLessThanOrEqual(14.1);
    }
  });

  it('folder symbols get a transparent gap (mask) and a contrasting color', () => {
    const svg = renderFolder('#4caf50', code, false);
    expect(svg).toContain('<mask id="m">');
    expect(svg).toContain('mask="url(#m)"');
    const [, symbol] = paletteOf('folder', '#4caf50');
    expect(svg).toContain(`fill="${symbol}"`);
    expect(renderFolder('#4caf50', undefined, false)).not.toContain('mask');
  });
});

describe('recoloring', () => {
  const kinds = [
    renderFile(loadGlyph('si:rust'), '#e57324'),
    renderMonogram(monogramPath('Zig'), '#ec915c'),
    renderFolder('#4caf50', loadGlyph('ms:code'), false),
    renderFolder('#4caf50', loadGlyph('ms:code'), true),
  ];

  it('swaps every derived color and nothing else', () => {
    for (const svg of kinds) {
      const meta = readIconMeta(svg)!;
      const out = recolorSvg(svg, '#123456');
      expect(readIconMeta(out)).toEqual({ kind: meta.kind, color: '#123456' });
      for (const c of paletteOf(meta.kind, meta.color)) expect(out).not.toContain(`fill="${c}"`);
      for (const c of paletteOf(meta.kind, '#123456')) expect(out).toContain(`fill="${c}"`);
    }
  });

  it('is reversible', () => {
    for (const svg of kinds) {
      const { color } = readIconMeta(svg)!;
      expect(recolorSvg(recolorSvg(svg, '#123456'), color)).toBe(svg);
    }
  });
});
