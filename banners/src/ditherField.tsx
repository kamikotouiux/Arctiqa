import { useEffect, useRef } from 'react';

/*
 * A static dither renderer for arbitrary shapes, following the pixel look of
 * voice-glow's `look="dither"` (MIT, Jakub Antalik):
 *  - square pixels on a grid, each a little smaller than its cell;
 *  - a 4×4 ordered (Bayer) dither decides which cells are lit from the brightness;
 *  - colours are cut to 6 levels per channel with the same Bayer offset,
 *    and the brightest cells are pushed toward white;
 *  - unlit cells inside the glow are drawn as small faint dots;
 *  - a blurred copy underneath gives the soft halo.
 * voice-glow only grows from an element's bottom edge, so arbitrary shapes
 * (isometric layers, logo contours) need this renderer.
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const LEVELS = 6;
const LIFT = 0.2;
/** Stable per-cell noise 0–1, so part of the threshold is organic rather than a regular Bayer grid. */
const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// voice-glow's `colorful` dark palette, ordered so neighbours blend cleanly.
export const COLORFUL: [number, number, number][] = [
  [40, 200, 190], [60, 190, 255], [90, 100, 255], [175, 70, 255], [255, 70, 120], [255, 150, 40], [60, 220, 130],
];

/** Cyclic blend through the palette; t wraps at 1. Returns 0–1 channels. */
export function spectrum(t: number, palette = COLORFUL): [number, number, number] {
  const n = palette.length, x = ((t % 1) + 1) % 1 * n, i = Math.floor(x), f = x - i;
  const s = f * f * (3 - 2 * f), a = palette[i], b = palette[(i + 1) % n];
  // lifted toward white, like the pastel beams on libraries.dev
  return [0, 1, 2].map(k => { const c = (a[k] + (b[k] - a[k]) * s) / 255; return c + (1 - c) * LIFT; }) as [number, number, number];
}

export type Field = {
  /** Brightness 0–1 at a cell centre. */
  light: (x: number, y: number) => number;
  /** Colour (0–1 channels) at a cell centre. */
  color: (x: number, y: number) => [number, number, number];
};

export function paintDither(canvas: HTMLCanvasElement, width: number, height: number, field: Field, cell = 4.4, halo = 0.5, dpr = 2) {
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
  const pixels = document.createElement('canvas');
  pixels.width = canvas.width; pixels.height = canvas.height;
  const p = pixels.getContext('2d')!;
  const size = Math.max(1, cell - Math.max(0.6, cell * 0.22));
  const faint = size * 0.42;
  const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  const m = LEVELS - 1;
  const lit = new Map<string, Path2D>(), dim = new Map<string, Path2D>();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * cell, y = (row + 0.5) * cell;
      const raw = field.light(x, y);
      if (raw <= 0.004) continue;
      const r = Math.min(1, Math.pow(raw, 0.65) * 1.15);
      const t = BAYER[(row & 3) * 4 + (col & 3)] * 0.5 + hash(col, row) * 0.5;
      const on = r >= t * 0.92 + 0.03;
      if (!on && r < 0.06) continue;
      const white = Math.max(0, r - 0.62) / 0.38;
      const q = (c: number) => Math.min(m, Math.floor((c + (1 - c) * white * 0.85) * m + t));
      let [cr, cg, cb] = field.color(x, y);
      if (!on) { const g = (cr + cg + cb) / 3; cr = (cr + g) / 2; cg = (cg + g) / 2; cb = (cb + g) / 2; } // faint cells read greyish
      const key = `${Math.round(q(cr) / m * 255)},${Math.round(q(cg) / m * 255)},${Math.round(q(cb) / m * 255)}`;
      const bucket = on ? lit : dim;
      let path = bucket.get(key);
      if (!path) bucket.set(key, path = new Path2D());
      const s = on ? size : faint;
      // snap to whole device pixels so the squares stay crisp in the export
      const px = Math.round((x - s / 2) * dpr), py = Math.round((y - s / 2) * dpr), ps = Math.max(1, Math.round(s * dpr));
      path.rect(px, py, ps, ps);
    }
  }
  p.globalAlpha = 0.16;
  dim.forEach((path, rgb) => { p.fillStyle = `rgb(${rgb})`; p.fill(path); });
  p.globalAlpha = 1;
  lit.forEach((path, rgb) => { p.fillStyle = `rgb(${rgb})`; p.fill(path); });

  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (halo > 0) {
    ctx.filter = `blur(${cell * 2.2 * dpr}px)`; ctx.globalAlpha = halo;
    ctx.drawImage(pixels, 0, 0);
    ctx.filter = 'none'; ctx.globalAlpha = 1;
  }
  ctx.drawImage(pixels, 0, 0);
}

/** A canvas that paints `build()`'s field once (async, e.g. after images load) and marks itself ready. */
export function DitherCanvas({ width, height, build, cell, halo, style, stack }: {
  width: number; height: number; build: () => Promise<Field> | Field; cell?: number; halo?: number; style?: React.CSSProperties; stack?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    Promise.resolve(build()).then(field => {
      if (cancelled || !ref.current) return;
      paintDither(ref.current, width, height, field, cell, halo);
      ref.current.dataset.ready = 'true';
    });
    return () => { cancelled = true; };
  }, [width, height, build, cell, halo]);
  return <canvas ref={ref} data-dither data-stack={stack ? '' : undefined} style={{ position: 'absolute', pointerEvents: 'none', ...style }} />;
}

/* ---------- Helpers for shape fields ---------- */

/** Rasterises an image (optionally a source crop) into an alpha mask at the given box. */
export async function imageMask(src: string, box: { x: number; y: number; w: number; h: number }, width: number, height: number, crop?: [number, number, number, number]) {
  const img = new Image(); img.src = src; await img.decode();
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const ctx = c.getContext('2d')!;
  if (crop) ctx.drawImage(img, crop[0], crop[1], crop[2], crop[3], box.x, box.y, box.w, box.h);
  else ctx.drawImage(img, box.x, box.y, box.w, box.h);
  if (crop) {
    // The Curvo frame has a white background: keep only the dark ink as mask.
    const d = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < d.data.length; i += 4) {
      const ink = 1 - (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 765;
      d.data[i + 3] = d.data[i + 3] * ink; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0;
    }
    ctx.putImageData(d, 0, 0);
  }
  return c;
}

/** Blurs a mask canvas and returns a sampler of its alpha (0–1). */
export function blurSampler(mask: HTMLCanvasElement, radius: number) {
  const c = document.createElement('canvas'); c.width = mask.width; c.height = mask.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.filter = radius > 0 ? `blur(${radius}px)` : 'none';
  ctx.drawImage(mask, 0, 0);
  const a = ctx.getImageData(0, 0, c.width, c.height).data;
  return (x: number, y: number) => {
    const ix = Math.max(0, Math.min(c.width - 1, Math.round(x))), iy = Math.max(0, Math.min(c.height - 1, Math.round(y)));
    return a[(iy * c.width + ix) * 4 + 3] / 255;
  };
}
