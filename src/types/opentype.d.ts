/** The part of opentype.js used to turn monogram text into paths (the package ships no types). */
declare module 'opentype.js' {
  interface BoundingBox {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  }
  interface Path {
    getBoundingBox(): BoundingBox;
    toPathData(decimalPlaces?: number): string;
  }
  interface Font {
    unitsPerEm: number;
    tables: { os2?: { sCapHeight?: number } };
    getPath(text: string, x: number, y: number, fontSize: number): Path;
  }
  function parse(buffer: ArrayBuffer): Font;
  const opentype: { parse: typeof parse };
  export default opentype;
  export type { Font, Path };
}
