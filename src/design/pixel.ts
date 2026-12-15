/**
 * Piksel-art renderer: ASCII "to'r"ni SVG path'larga aylantiradi.
 * Har bir belgi = 1×1 piksel; '.' yoki ' ' = bo'sh. Gorizontal ketma-ketliklar bitta
 * to'rtburchakka birlashtiriladi, shuning uchun SVG ixcham va har piksel to'rga aniq tushadi.
 */
export type Grid = readonly string[];
export type ColorMap = Readonly<Record<string, string>>;

export const SIZE = 16;

export const gridToPaths = (grid: Grid, colors: ColorMap, ox = 0, oy = 0): string => {
  const byColor = new Map<string, string[]>();
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      const color = colors[ch];
      if (!color) throw new Error(`Rang topilmadi: '${ch}' (qator ${y}: "${row}")`);
      const runs = byColor.get(color) ?? [];
      runs.push(`M${ox + x} ${oy + y}h${end - x}v1h-${end - x}z`);
      byColor.set(color, runs);
      x = end;
    }
  });
  return [...byColor].map(([color, d]) => `<path fill="${color}" d="${d.join('')}"/>`).join('');
};

export const svg = (body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" shape-rendering="crispEdges">${body}</svg>`;

/** Bir nechta to'rni bitta to'rga birlashtiradi (keyingisi oldingisining ustiga). */
export const overlay = (base: Grid, top: Grid, ox = 0, oy = 0): string[] => {
  const rows = base.map((r) => r.split(''));
  top.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch !== '.' && ch !== ' ' && rows[oy + y]?.[ox + x] !== undefined) {
        rows[oy + y][ox + x] = ch;
      }
    });
  });
  return rows.map((r) => r.join(''));
};
