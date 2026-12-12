import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const OUTPUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const SQRT3 = Math.sqrt(3);

const hex = (value) => [1, 3, 5].map((start) => parseInt(value.slice(start, start + 2), 16) / 255);
const ACCENT = hex('#ff2bd6');
const NEON_CORE = hex('#ffe3fa');
const BACKGROUND_CENTER = hex('#2a0d48');
const BACKGROUND_EDGE = hex('#05050c');
const BALL_BLACK = hex('#16161f');
const DISC_WHITE = hex('#f7f3e8');
const WHITE = [1, 1, 1];

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (a, b, amount) => a.map((value, index) => value + (b[index] - value) * amount);
const scale = (color, amount) => color.map((value) => value * amount);
const coverage = (distance, pixel) => clamp(0.5 - distance / pixel);

function triangleDistance(x, y, halfSide) {
  let px = Math.abs(x) - halfSide;
  let py = y + halfSide / SQRT3;
  if (px + SQRT3 * py > 0) {
    [px, py] = [(px - SQRT3 * py) / 2, (-SQRT3 * px - py) / 2];
  }
  px -= clamp(px, -2 * halfSide, 0);
  return -Math.hypot(px, py) * Math.sign(py);
}

function ringDistance(x, y, centerY, radius, halfWidth) {
  return Math.abs(Math.hypot(x, y - centerY) - radius) - halfWidth;
}

function layout(radius, centerY) {
  const corner = radius * 0.16;
  return {
    centerY,
    corner,
    halfSide: (radius / 2 - corner) * SQRT3,
    stroke: radius * 0.055,
    ball: radius * 0.4,
  };
}

function createCanvas(size) {
  return { size, pixels: new Float32Array(size * size * 4) };
}

function paint(canvas, color, alpha, index) {
  if (alpha <= 0) return;
  const { pixels } = canvas;
  const keep = 1 - alpha;
  for (let channel = 0; channel < 3; channel++) {
    pixels[index + channel] = color[channel] * alpha + pixels[index + channel] * keep;
  }
  pixels[index + 3] = alpha + pixels[index + 3] * keep;
}

function drawBackground(canvas) {
  const { size } = canvas;
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = ((column + 0.5) / size) * 2 - 1;
      const y = ((row + 0.5) / size) * 2 - 1;
      const distance = clamp(Math.hypot(x, y + 0.1) / 1.25);
      paint(
        canvas,
        mix(BACKGROUND_CENTER, BACKGROUND_EDGE, distance ** 1.4),
        1,
        (row * size + column) * 4,
      );
    }
  }
}

function strokeDistance(shape, x, y) {
  const inside = triangleDistance(x, -(y - shape.centerY), shape.halfSide) - shape.corner;
  return Math.abs(inside) - shape.stroke;
}

function drawRack(canvas, shape, { glow = true, mono = false } = {}) {
  const { size } = canvas;
  const pixel = 2 / size;
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = ((column + 0.5) / size) * 2 - 1;
      const y = ((row + 0.5) / size) * 2 - 1;
      const index = (row * size + column) * 4;
      const distance = strokeDistance(shape, x, y);
      if (mono) {
        paint(canvas, WHITE, coverage(distance, pixel), index);
        continue;
      }
      if (glow) {
        const outside = Math.max(distance, 0);
        const halo = 0.5 * Math.exp(-outside / 0.11) + 0.55 * Math.exp(-outside / 0.03);
        paint(canvas, ACCENT, clamp(halo * 0.85), index);
      }
      const depth = clamp(-distance / shape.stroke);
      paint(canvas, mix(ACCENT, NEON_CORE, depth ** 1.5 * 0.85), coverage(distance, pixel), index);
    }
  }
}

function eightDistance(x, y, disc) {
  const top = ringDistance(x, y, -0.3 * disc, 0.235 * disc, 0.085 * disc);
  const bottom = ringDistance(x, y, 0.27 * disc, 0.295 * disc, 0.085 * disc);
  return Math.min(top, bottom);
}

function drawBall(canvas, shape, { mono = false } = {}) {
  const { size } = canvas;
  const pixel = 2 / size;
  const radius = shape.ball;
  const disc = radius * 0.5;
  const discCenterY = shape.centerY - radius * 0.06;
  const light = normalize([-0.45, -0.6, 0.66]);
  const half = normalize([light[0], light[1], light[2] + 1]);

  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = ((column + 0.5) / size) * 2 - 1;
      const y = ((row + 0.5) / size) * 2 - 1;
      const dx = x / radius;
      const dy = (y - shape.centerY) / radius;
      const edge = Math.hypot(dx, dy);
      const ballCoverage = coverage((edge - 1) * radius, pixel);
      if (ballCoverage <= 0) continue;

      const index = (row * size + column) * 4;
      const discDistance = Math.hypot(x, y - discCenterY) - disc;
      const digitDistance = eightDistance(x, y - discCenterY, disc);
      const discCoverage = coverage(discDistance, pixel) * (1 - coverage(digitDistance, pixel));

      if (mono) {
        paint(canvas, WHITE, ballCoverage * (1 - discCoverage), index);
        continue;
      }

      const z = Math.sqrt(Math.max(0, 1 - edge * edge));
      const normal = [dx, dy, z];
      const diffuse = Math.max(0, dot(normal, light));
      const specular = Math.max(0, dot(normal, half)) ** 70;
      const rim = (1 - z) ** 3;

      let color = scale(BALL_BLACK, 0.45 + 0.9 * diffuse);
      color = mix(color, ACCENT, rim * 0.55);
      color = mix(color, scale(DISC_WHITE, 0.72 + 0.28 * diffuse), discCoverage);
      color = mix(color, WHITE, clamp(specular * 0.9));
      paint(canvas, color, ballCoverage, index);
    }
  }
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function normalize(vector) {
  const length = Math.hypot(...vector);
  return vector.map((value) => value / length);
}

const CRC_TABLE = Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng({ size, pixels }) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);

  const rows = Buffer.alloc(size * (size * 4 + 1));
  for (let row = 0; row < size; row++) {
    const start = row * (size * 4 + 1);
    for (let column = 0; column < size; column++) {
      const source = (row * size + column) * 4;
      const alpha = pixels[source + 3];
      const target = start + 1 + column * 4;
      for (let channel = 0; channel < 3; channel++) {
        const straight = alpha > 0 ? pixels[source + channel] : 0;
        rows[target + channel] = Math.round(clamp(straight) * 255);
      }
      rows[target + 3] = Math.round(clamp(alpha) * 255);
    }
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function render(size, { background = false, radius, centerY, glow = true, mono = false }) {
  const canvas = createCanvas(size);
  const shape = layout(radius, centerY);
  if (background) drawBackground(canvas);
  drawRack(canvas, shape, { glow, mono });
  drawBall(canvas, shape, { mono });
  return canvas;
}

const visualCenter = (radius) => radius / 4;

const IMAGES = {
  'icon.png': render(1024, { background: true, radius: 0.74, centerY: visualCenter(0.74) }),
  'favicon.png': render(48, {
    background: true,
    radius: 0.8,
    centerY: visualCenter(0.8),
    glow: false,
  }),
  'splash-icon.png': render(1024, { radius: 0.84, centerY: visualCenter(0.84) }),
  'android-icon-foreground.png': render(1024, { radius: 0.5, centerY: 0.06 }),
  'android-icon-monochrome.png': render(1024, { radius: 0.5, centerY: 0.06, mono: true }),
  'android-icon-background.png': (() => {
    const canvas = createCanvas(1024);
    drawBackground(canvas);
    return canvas;
  })(),
};

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [name, canvas] of Object.entries(IMAGES)) {
  writeFileSync(join(OUTPUT_DIR, name), encodePng(canvas));
  console.log(`assets/${name}`);
}
