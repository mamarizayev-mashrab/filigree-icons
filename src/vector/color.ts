const toRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

const toHex = (rgb: number[]): string =>
  `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;

/** Mixes two colors: t=0 → a, t=1 → b. */
export const mix = (a: string, b: string, t: number): string => {
  const ca = toRgb(a);
  const cb = toRgb(b);
  return toHex(ca.map((c, i) => c + (cb[i] - c) * t));
};

/** Relative luminance (WCAG), 0..1 */
export const luminance = (hex: string): number => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** No pure white/black — use a light or dark tint of the background color. */
export const lighten = (hex: string, t = 0.82) => mix(hex, '#ffffff', t);
export const darken = (hex: string, t = 0.7) => mix(hex, '#000000', t);

const rgbToHsl = ([r, g, b]: number[]): [number, number, number] => {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
};

const hslToRgb = ([h, s, l]: number[]): number[] => {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const hue = (p: number, q: number, t: number) => {
    const tt = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)].map((c) => c * 255);
};

/** Scales saturation: factor=1 → unchanged, 0 → grayscale. */
export const saturate = (hex: string, factor: number): string => {
  if (factor === 1) return hex.toLowerCase();
  const [h, s, l] = rgbToHsl(toRgb(hex));
  return toHex(hslToRgb([h, s * factor, l]));
};

/** Contrasting color for marks on a background: dark on light, light on dark. */
export const contrastOn = (bg: string): string =>
  luminance(bg) > 0.45 ? darken(bg, 0.72) : lighten(bg, 0.85);

/** WCAG contrast ratio between two colors, 1..21 */
export const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Explorer backgrounds the icons are checked against. */
export const DARK_BG = '#1e1e1e';
export const LIGHT_BG = '#ffffff';

/**
 * Minimum contrast of an icon color against the explorer background. Lower on light themes:
 * brand yellows (JavaScript, Amber) stay recognizable there while white or black logos still get fixed.
 */
export const MIN_CONTRAST_DARK = 2.4;
export const MIN_CONTRAST_LIGHT = 1.5;

/**
 * The color made lighter (on dark themes) or darker (on light themes) just enough to reach
 * `MIN_CONTRAST`; unchanged when it already does. Only the lightness moves: hue and saturation
 * stay, so a deep blue becomes a bright blue instead of a washed-out pastel.
 */
export const readableOn = (color: string, bg: string): string => {
  const dark = luminance(bg) < 0.5;
  const min = dark ? MIN_CONTRAST_DARK : MIN_CONTRAST_LIGHT;
  if (contrast(color, bg) >= min) return color.toLowerCase();
  const [h, s, l] = rgbToHsl(toRgb(color));
  for (let step = 1; step <= 100; step++) {
    const ll = dark ? l + ((1 - l) * step) / 100 : l - (l * step) / 100;
    const c = toHex(hslToRgb([h, s, ll]));
    if (contrast(c, bg) >= min) return c;
  }
  return dark ? '#ffffff' : '#000000';
};

// --- OKLCH: a perceptual color space (lightness, chroma = colorfulness, hue) ---

const toLinear = (v: number) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const toOklch = (hex: string): [number, number, number] => {
  const [r, g, b] = toRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
};


/** Distance between two colors as the eye sees it (Euclidean in OKLab). */
const distance = (a: string, b: string): number => {
  const [la, ca, ha] = toOklch(a);
  const [lb, cb, hb] = toOklch(b);
  return Math.hypot(la - lb, ca * Math.cos(ha) - cb * Math.cos(hb), ca * Math.sin(ha) - cb * Math.sin(hb));
};

/**
 * The Material Design color palette (shades 300–800, plus A200–A700 accents for the colorful hues):
 * one family of clear, flat colors that every icon color is taken from.
 */
const PALETTE = [
  // red
  '#e57373', '#ef5350', '#f44336', '#e53935', '#d32f2f', '#c62828', '#ff5252', '#ff1744', '#d50000',
  // pink
  '#f06292', '#ec407a', '#e91e63', '#d81b60', '#c2185b', '#ad1457', '#ff4081', '#f50057', '#c51162',
  // purple
  '#ba68c8', '#ab47bc', '#9c27b0', '#8e24aa', '#7b1fa2', '#6a1b9a', '#e040fb', '#d500f9', '#aa00ff',
  // deep purple
  '#9575cd', '#7e57c2', '#673ab7', '#5e35b1', '#512da8', '#4527a0', '#7c4dff', '#651fff', '#6200ea',
  // indigo
  '#7986cb', '#5c6bc0', '#3f51b5', '#3949ab', '#303f9f', '#283593', '#536dfe', '#3d5afe', '#304ffe',
  // blue
  '#64b5f6', '#42a5f5', '#2196f3', '#1e88e5', '#1976d2', '#1565c0', '#448aff', '#2979ff', '#2962ff',
  // light blue
  '#4fc3f7', '#29b6f6', '#03a9f4', '#039be5', '#0288d1', '#0277bd', '#40c4ff', '#00b0ff', '#0091ea',
  // cyan
  '#4dd0e1', '#26c6da', '#00bcd4', '#00acc1', '#0097a7', '#00838f', '#18ffff', '#00e5ff', '#00b8d4',
  // teal
  '#4db6ac', '#26a69a', '#009688', '#00897b', '#00796b', '#00695c', '#64ffda', '#1de9b6', '#00bfa5',
  // green
  '#81c784', '#66bb6a', '#4caf50', '#43a047', '#388e3c', '#2e7d32', '#69f0ae', '#00e676', '#00c853',
  // light green
  '#aed581', '#9ccc65', '#8bc34a', '#7cb342', '#689f38', '#558b2f', '#b2ff59', '#76ff03', '#64dd17',
  // lime
  '#dce775', '#d4e157', '#cddc39', '#c0ca33', '#afb42b', '#9e9d24', '#eeff41', '#c6ff00', '#aeea00',
  // yellow
  '#fff176', '#ffee58', '#ffeb3b', '#fdd835', '#fbc02d', '#f9a825', '#ffff00', '#ffea00', '#ffd600',
  // amber
  '#ffd54f', '#ffca28', '#ffc107', '#ffb300', '#ffa000', '#ff8f00', '#ffd740', '#ffc400', '#ffab00',
  // orange
  '#ffb74d', '#ffa726', '#ff9800', '#fb8c00', '#f57c00', '#ef6c00', '#ffab40', '#ff9100', '#ff6d00',
  // deep orange
  '#ff8a65', '#ff7043', '#ff5722', '#f4511e', '#e64a19', '#d84315', '#ff6e40', '#ff3d00', '#dd2c00',
  // brown, grey, blue grey (no accents)
  '#a1887f', '#8d6e63', '#795548', '#6d4c41', '#5d4037', '#4e342e',
  '#e0e0e0', '#bdbdbd', '#9e9e9e', '#757575', '#616161', '#424242',
  '#90a4ae', '#78909c', '#607d8b', '#546e7a', '#455a64', '#37474f',
];

const paletteCache = new Map<string, string>();

/**
 * The nearest Material Design palette color, so every icon shares one clear, flat color family
 * (a brand's blue becomes a Material blue, its grey a Material grey). Pure white and black stay.
 */
export const toPalette = (hex: string): string => {
  const c = hex.toLowerCase();
  if (c === '#ffffff' || c === '#000000') return c;
  let best = paletteCache.get(c);
  if (!best) {
    best = PALETTE.reduce((x, y) => (distance(c, y) < distance(c, x) ? y : x));
    paletteCache.set(c, best);
  }
  return best;
};

/** Icon colors for dark themes (the default icon) and for light themes. */
export const themedColors = (color: string) => ({
  dark: readableOn(color, DARK_BG),
  light: readableOn(color, LIGHT_BG),
});

/** Whether an icon of this color needs its own variant on light themes. */
export const hasLightVariant = (color: string): boolean => {
  const { dark, light } = themedColors(color);
  return dark !== light;
};

