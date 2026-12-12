import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SAMPLE_RATE = 44100;
const OUTPUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const sine = (frequency, time) => Math.sin(2 * Math.PI * frequency * time);
const decay = (time, seconds) => Math.exp(-time / seconds);

function render(durationSeconds, sample) {
  const length = Math.round(durationSeconds * SAMPLE_RATE);
  return Float32Array.from({ length }, (_, index) => sample(index / SAMPLE_RATE));
}

function lowPass(samples, amount) {
  const output = new Float32Array(samples.length);
  let previous = 0;
  for (const [index, value] of samples.entries()) {
    previous += amount * (value - previous);
    output[index] = previous;
  }
  return output;
}

function normalize(samples, peak) {
  const loudest = Math.max(...samples.map(Math.abs));
  const fadeLength = Math.min(samples.length, Math.round(0.005 * SAMPLE_RATE));
  return samples.map((value, index) => {
    const fade = Math.min(1, (samples.length - index) / fadeLength);
    return (value / loudest) * peak * fade;
  });
}

function mix(...layers) {
  const length = Math.max(...layers.map((layer) => layer.length));
  return Float32Array.from({ length }, (_, index) =>
    layers.reduce((sum, layer) => sum + (layer[index] ?? 0), 0),
  );
}

function delayed(samples, seconds) {
  const offset = Math.round(seconds * SAMPLE_RATE);
  const output = new Float32Array(samples.length + offset);
  output.set(samples, offset);
  return output;
}

function noise(durationSeconds, decaySeconds, seed) {
  const random = createRandom(seed);
  return render(durationSeconds, (time) => (random() * 2 - 1) * decay(time, decaySeconds));
}

function tone(frequency, durationSeconds, decaySeconds, harmonics = [1]) {
  return render(durationSeconds, (time) => {
    const attack = Math.min(1, time / 0.004);
    const body = harmonics.reduce(
      (sum, weight, index) => sum + (weight * sine(frequency * (index + 1), time)) / (index + 1),
      0,
    );
    return attack * body * decay(time, decaySeconds);
  });
}

const sounds = {
  strike: () =>
    mix(
      lowPass(noise(0.08, 0.008, 1), 0.35),
      render(0.08, (time) => 0.6 * sine(180, time) * decay(time, 0.02)),
    ),
  ball: () =>
    mix(
      render(0.07, (time) => sine(3100, time) * decay(time, 0.006)),
      render(0.07, (time) => 0.6 * sine(1850, time) * decay(time, 0.012)),
      noise(0.07, 0.002, 2),
    ),
  cushion: () =>
    mix(
      lowPass(noise(0.12, 0.02, 3), 0.08),
      render(0.12, (time) => 0.8 * sine(110, time) * decay(time, 0.035)),
    ),
  pocket: () => {
    const thud = mix(
      render(0.35, (time) => sine(85, time) * decay(time, 0.06)),
      lowPass(noise(0.35, 0.04, 4), 0.05),
    );
    const rattles = [0.07, 0.13, 0.18, 0.22].map((start, index) =>
      delayed(
        render(
          0.05,
          (time) => (0.5 - index * 0.1) * sine(1300 - index * 150, time) * decay(time, 0.008),
        ),
        start,
      ),
    );
    return mix(thud, ...rattles);
  },
  foul: () =>
    mix(tone(330, 0.2, 0.08, [1, 0.5, 0.3]), delayed(tone(220, 0.3, 0.12, [1, 0.5, 0.3]), 0.16)),
  win: () =>
    mix(
      ...[523.25, 659.25, 783.99, 1046.5].map((frequency, index) =>
        delayed(tone(frequency, 0.6, 0.18, [1, 0.3]), index * 0.11),
      ),
    ),
};

function toWav(samples) {
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  samples.forEach((value, index) => {
    const clamped = Math.max(-1, Math.min(1, value));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + index * 2);
  });
  return buffer;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [name, create] of Object.entries(sounds)) {
  const file = join(OUTPUT_DIR, `${name}.wav`);
  writeFileSync(file, toWav(normalize(create(), 0.9)));
  console.log(`${name}.wav`);
}
