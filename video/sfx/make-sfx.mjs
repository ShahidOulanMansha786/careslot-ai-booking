// Makes the video's sound effects from scratch (no samples, so no licence to track).
// Writes 16-bit mono WAV files to public/sfx.
import { mkdirSync, writeFileSync } from 'node:fs';

const RATE = 44100;
const OUT = new URL('../public/sfx/', import.meta.url);
mkdirSync(OUT, { recursive: true });

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) =>
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2),
  );
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVE', 8);
  head.write('fmt ', 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

function render(seconds, fn) {
  return Array.from({ length: Math.round(seconds * RATE) }, (_, i) => fn(i / RATE));
}

// Seeded noise so every build sounds the same
let seed = 7;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return (seed / 4294967296) * 2 - 1;
};

function save(name, samples) {
  writeFileSync(new URL(`${name}.wav`, OUT), wav(samples));
  console.log(`sfx/${name}.wav`);
}

// Soft mouse click: a short tick with a little body
save(
  'click',
  render(0.09, (t) => {
    const env = Math.exp(-t * 90);
    return (
      env * (0.55 * Math.sin(2 * Math.PI * 1800 * t) + 0.35 * noise() * Math.exp(-t * 300)) * 0.6
    );
  }),
);

// Three key taps with slightly different pitch, so typing does not sound robotic
[1500, 1750, 1300].forEach((freq, n) => {
  save(
    `key${n + 1}`,
    render(0.05, (t) => {
      const env = Math.exp(-t * 160);
      return env * (0.4 * noise() + 0.3 * Math.sin(2 * Math.PI * freq * t)) * 0.35;
    }),
  );
});

// Whoosh for scene changes: noise through a sweeping low-pass filter
{
  let low = 0;
  save(
    'whoosh',
    render(0.7, (t) => {
      const p = t / 0.7;
      const env = Math.sin(Math.PI * p) ** 2;
      const cutoff = 0.02 + 0.25 * Math.sin(Math.PI * p);
      low += cutoff * (noise() - low);
      return low * env * 1.6;
    }),
  );
}

// Soft pop for the title card
save(
  'pop',
  render(0.18, (t) => {
    const freq = 620 - 1800 * t;
    return Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 28) * 0.5;
  }),
);

// Gentle two-note chime for a confirmed booking
save(
  'chime',
  render(1.6, (t) => {
    const note = (f, start) => {
      if (t < start) return 0;
      const u = t - start;
      const env = Math.exp(-u * 3.2) * Math.min(1, u * 200);
      return env * (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(2 * Math.PI * f * 2 * u));
    };
    return (note(880, 0) + note(1318.5, 0.12)) * 0.22;
  }),
);
