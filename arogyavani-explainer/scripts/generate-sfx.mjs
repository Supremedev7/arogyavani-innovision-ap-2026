import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "..", "public", "audio");
const SR = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

// 1. Soft bandpass whoosh (0.42s)
function makeWhoosh() {
  const len = Math.floor(SR * 0.42);
  const out = new Float32Array(len);
  let y1 = 0, y2 = 0;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(Math.PI * t) ** 1.8;
    const alpha = 0.04 + 0.14 * Math.sin(Math.PI * t);
    const x = rand();
    y1 += alpha * (x - y1);
    y2 += alpha * (y1 - y2);
    out[i] = (y1 - y2 * 0.65) * env * 0.55;
  }
  return out;
}

// 2. Crisp magnetic click-snap (0.09s)
function makeSnap() {
  const len = Math.floor(SR * 0.09);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 78);
    const body = Math.sin(2 * Math.PI * (340 + 520 * Math.exp(-t * 140)) * t);
    const click = Math.sin(2 * Math.PI * 1950 * t) * Math.exp(-t * 240) * 0.45;
    out[i] = (body * 0.6 + click) * env * 0.5;
  }
  return out;
}

// 3. Subtle clean data tick (0.045s)
function makeTick() {
  const len = Math.floor(SR * 0.045);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 130);
    out[i] = Math.sin(2 * Math.PI * 1120 * t) * env * 0.25;
  }
  return out;
}

// 4. Authentic DTMF tone
function makeDtmf(f1, f2, dur = 0.16) {
  const len = Math.floor(SR * dur);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const fadeIn = Math.min(1, i / (SR * 0.008));
    const fadeOut = Math.min(1, (len - i) / (SR * 0.02));
    out[i] =
      (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t)) *
      0.2 *
      fadeIn *
      fadeOut;
  }
  return out;
}

// 5. Minimal calm 2-note resolving chime (1.1s)
function makeChime() {
  const len = Math.floor(SR * 1.1);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n1 = Math.sin(2 * Math.PI * 523.25 * t) * Math.exp(-t * 3.8) * Math.min(1, t / 0.015);
    const t2 = Math.max(0, t - 0.11);
    const n2 =
      t >= 0.11
        ? Math.sin(2 * Math.PI * 659.25 * t2) * Math.exp(-t2 * 3.2) * Math.min(1, t2 / 0.015)
        : 0;
    const n3 =
      t >= 0.22
        ? Math.sin(2 * Math.PI * 783.99 * (t - 0.22)) *
          Math.exp(-(t - 0.22) * 2.7) *
          Math.min(1, (t - 0.22) / 0.015)
        : 0;
    out[i] = (n1 * 0.35 + n2 * 0.3 + n3 * 0.28) * 0.45;
  }
  return out;
}

// 6. Subtle muted emergency alert double-pulse (0.45s)
function makeAlertPulse() {
  const len = Math.floor(SR * 0.45);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const p1 = t < 0.16 ? Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 14) : 0;
    const t2 = t - 0.22;
    const p2 = t2 >= 0 ? Math.sin(2 * Math.PI * 330 * t2) * Math.exp(-t2 * 11) : 0;
    out[i] = (p1 + p2) * 0.32;
  }
  return out;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
writeWav(path.join(OUT_DIR, "sfx_whoosh.wav"), makeWhoosh());
writeWav(path.join(OUT_DIR, "sfx_snap.wav"), makeSnap());
writeWav(path.join(OUT_DIR, "sfx_tick.wav"), makeTick());
writeWav(path.join(OUT_DIR, "sfx_dtmf_1.wav"), makeDtmf(697, 1209));
writeWav(path.join(OUT_DIR, "sfx_dtmf_3.wav"), makeDtmf(770, 1477));
writeWav(path.join(OUT_DIR, "sfx_chime.wav"), makeChime());
writeWav(path.join(OUT_DIR, "sfx_alert.wav"), makeAlertPulse());
console.log("Generated 7 studio-clean procedural SFX WAVs in", OUT_DIR);
