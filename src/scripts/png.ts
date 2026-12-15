/** Minimal PNG writer (RGBA, 8-bit) — Node `zlib` only, no external libraries. */
import { crc32, deflateSync } from 'node:zlib';
import type { Pixels } from '../design/raster';

const hexToRgb = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export class Canvas {
  readonly data: Buffer;
  constructor(
    readonly width: number,
    readonly height: number
  ) {
    this.data = Buffer.alloc(width * height * 4); // transparent
  }

  fillRect(x: number, y: number, w: number, h: number, hex: string) {
    const [r, g, b] = hexToRgb(hex);
    for (let yy = Math.max(0, y); yy < Math.min(this.height, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(this.width, x + w); xx++) {
        const i = (yy * this.width + xx) * 4;
        this.data[i] = r;
        this.data[i + 1] = g;
        this.data[i + 2] = b;
        this.data[i + 3] = 255;
      }
    }
  }

  /** Draws a pixel matrix scaled up `scale` times (each pixel = a scale×scale square). */
  drawPixels(pixels: Pixels, x: number, y: number, scale: number) {
    pixels.forEach((row, py) =>
      row.forEach((c, px) => {
        if (c) this.fillRect(x + px * scale, y + py * scale, scale, scale, c);
      })
    );
  }

  toPng(): Buffer {
    const chunk = (type: string, body: Buffer) => {
      const len = Buffer.alloc(4);
      len.writeUInt32BE(body.length);
      const typed = Buffer.concat([Buffer.from(type, 'ascii'), body]);
      const crc = Buffer.alloc(4);
      crc.writeUInt32BE(crc32(typed));
      return Buffer.concat([len, typed, crc]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.width, 0);
    ihdr.writeUInt32BE(this.height, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    // Each row is prefixed with a filter byte (0 = no filter)
    const stride = this.width * 4;
    const raw = Buffer.alloc((stride + 1) * this.height);
    for (let y = 0; y < this.height; y++) this.data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', ihdr),
      chunk('IDAT', deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]);
  }
}
