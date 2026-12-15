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
  toPalette,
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

  it('folder symbols are drawn over the folder in a light tint of its color', () => {
    const svg = renderFolder('#4caf50', code, false);
    expect(svg).not.toContain('mask');
    const [, symbol] = paletteOf('folder', '#4caf50');
    expect(symbol).not.toBe('#4caf50');
    expect(svg).toContain(`fill="${symbol}"`);
  });

  it('open folders are one color, the front flap set off by a transparent gap', () => {
    const svg = renderFolder('#4caf50', undefined, true);
    expect(svg).toContain('mask="url(#f)"');
    expect(new Set([...svg.matchAll(/fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]).filter((c) => c !== '#ffffff' && c !== '#000000'))).toEqual(
      new Set(['#4caf50']),
    );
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

describe('palette colors', () => {
  const sat = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
    return Math.max(r, g, b) - Math.min(r, g, b);
  };

  it('snaps colors to the nearest Material Design color', () => {
    for (const c of ['#4caf50', '#2196f3', '#ffca28', '#90a4ae', '#8d6e63']) expect(toPalette(c)).toBe(c);
    expect(toPalette('#3572a5')).toMatch(/^#(1976d2|1565c0|1e88e5|0277bd|0288d1)$/); // Linguist's Python blue → a Material blue
    expect(toPalette('#f7df1e')).toMatch(/^#(ffeb3b|fdd835|ffee58|ffea00|ffd600)$/); // JavaScript yellow → a Material yellow
    expect(toPalette('#a0a0a0')).toBe('#9e9e9e');
    expect(toPalette('#ffffff')).toBe('#ffffff');
  });

  it('only moves the lightness when fixing contrast (no washed-out pastel)', () => {
    const fixed = readableOn('#0d47a1', DARK_BG); // deep blue on a dark background
    expect(contrast(fixed, DARK_BG)).toBeGreaterThanOrEqual(MIN_CONTRAST_DARK);
    expect(sat(fixed)).toBeGreaterThan(0.5);
  });
});
