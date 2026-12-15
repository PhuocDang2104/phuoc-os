// Run from frontend with node scripts/render-ink.mjs. The texture is baked once,
// never evaluated per pixel on a visitor's device. Sharp is bundled with Next.
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const width = 1920;
const height = 1080;
const pixels = Buffer.alloc(width * height * 3);
const grid = new Float32Array(256 * 256);
let seed = 2104;
for (let i = 0; i < grid.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  grid[i] = seed / 2147483648 - 1;
}

function noise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const a = (ix & 255), b = (ix + 1) & 255;
  const c = (iy & 255) << 8, d = ((iy + 1) & 255) << 8;
  const u = x - ix, v = y - iy;
  const sx = u * u * (3 - u * 2), sy = v * v * (3 - v * 2);
  return (grid[a + c] * (1 - sx) + grid[b + c] * sx) * (1 - sy)
    + (grid[a + d] * (1 - sx) + grid[b + d] * sx) * sy;
}

function cloud(x, y, octaves = 7) {
  let value = 0;
  let weight = 0.58;
  for (let i = 0; i < octaves; i++) {
    value += noise(x, y) * weight;
    const nextX = 1.74 * x + 1.06 * y + 17;
    y = -1.06 * x + 1.74 * y - 5;
    x = nextX;
    weight *= 0.54;
  }
  return value;
}

const gaussian = (v) => Math.exp(-v * v);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const u = x / width, v = y / height;
    // Curl the pigment around the outside of a broad, descending arc.
    const a = u * 3.6 + 3.1;
    const b = v * 2.9 + 0.65;
    const px = a + 0.42 * cloud(a + 7.5, b - 3.2, 5);
    const py = b + 0.60 * cloud(a + 3.5, b - 4.3, 5);
    const qx = px + 0.52 * cloud(px + 18, py, 6);
    const qy = py + 0.35 * cloud(px, py - 10, 6);
    const wash = cloud(qx * 2.1, qy * 2.1);
    const grain = cloud(qx * 13, qy * 16, 5);
    const fold = v - 0.65 + 1.32 * (u - 0.44) ** 2
      + (qy - b) * 0.33 + 0.07 * wash + 0.011 * grain;
    const pigment = 0.24 * gaussian(fold * 2.1)
      + 0.29 * gaussian(fold * 5.2)
      + 0.35 * gaussian((fold - 0.04) * 12)
      + 0.32 * gaussian((fold + 0.115 + 0.07 * wash) * 14)
      + 0.31 * gaussian((fold - 0.175 - 0.04 * wash) * 17)
      + 0.2 * gaussian((fold - 0.23) * 42)
      + 0.14 * gaussian((fold + 0.19) * 22);
    const detail = 0.88 + 0.26 * wash + 0.23 * grain + 0.055 * noise(x, y);
    const light = Math.min(1, pigment * detail);
    const violet = 0.5 + 0.5 * Math.sin(qx * 1.9 + qy - 1 + wash);
    const i = (y * width + x) * 3;
    pixels[i] = light * (59 + violet * 73);
    pixels[i + 1] = light * (81 - violet * 12);
    pixels[i + 2] = light * (143 + violet * 47);
  }
}

const out = new URL("../public/portfolio/ink.webp", import.meta.url);
await sharp(pixels, { raw: { width, height, channels: 3 } })
  .webp({ quality: 91 })
  .toFile(fileURLToPath(out));
