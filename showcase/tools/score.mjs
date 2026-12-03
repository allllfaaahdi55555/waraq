import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import '../cues.js';

const cue = globalThis.waraqCues;
const rate = 48000;
const size = Math.round(rate * cue.duration) * 2;
const audio = (path) => fileURLToPath(new URL(`../assets/audio/${path}`, import.meta.url));

function decode(file, filter) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', audio(file), '-af', filter,
    '-ar', String(rate), '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 8 * 1024 * 1024 });
  return new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
}

function place(out, sample, {at, gain, speed = 1, life = 6, pan = 0, offset = 0}) {
  const start = Math.round(at * rate);
  const len = Math.min(Math.floor((sample.length / 2 - 1 - offset * rate) / speed),
    Math.round(life * rate), size / 2 - start);
  for (let i = 0; i < len; i++) {
    const position = i * speed + offset * rate;
    const index = Math.floor(position) * 2;
    const fraction = position % 1;
    const fade = Math.min(1, i / (rate * .002), (len - i) / (rate * .18), (size / 2 - start - i) / (rate * .55));
    for (let ch = 0; ch < 2; ch++) {
      const value = sample[index + ch] * (1 - fraction) + sample[index + 2 + ch] * fraction;
      out[(start + i) * 2 + ch] += value * gain * fade * (1 + pan * (ch === 0 ? -1 : 1));
    }
  }
}

function writeWave(name, signal) {
  const out = Buffer.alloc(44 + size * 2);
  out.write('RIFF', 0); out.writeUInt32LE(out.length - 8, 4); out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
  out.writeUInt32LE(rate, 24); out.writeUInt32LE(rate * 4, 28);
  out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36);
  out.writeUInt32LE(size * 2, 40);
  signal.forEach((x, i) => out.writeInt16LE(Math.round(32767 * Math.max(-1, Math.min(1, x))), 44 + i * 2));
  writeFileSync(audio(name), out);
}

function score() {
  const sample = decode('source/upright-g4.mp3', 'highpass=f=42,lowpass=f=7200');
  const out = new Float32Array(size);
  const notes = [
    [.03, 50, .31], [.12, 57, .14], [.55, 66, .25], [1.05, 69, .21], [cue.search, 64, .17],
    [2.02, 47, .27], [2.07, 62, .19], [2.80, 66, .16], [cue.shell, 64, .17],
    [cue.submit, 55, .24], [cue.submit + .04, 62, .20], [cue.landing, 71, .22],
    [cue.results, 69, .20], [5.70, 66, .20], [6.24, 64, .17],
    [cue.feature, 50, .29], [cue.feature + .08, 57, .16], [cue.featuredSettle, 66, .22],
    [8.70, 69, .17], [9.35, 64, .15], [9.93, 62, .16],
  ];
  for (const [at, midi, gain] of notes) {
    const speed = 2 ** ((midi - 67) / 12);
    const pan = (midi - 60) / 43;
    place(out, sample, { at, gain, speed, pan, life: midi < 59 ? 3.6 : 2.8 });
    place(out, sample, { at: at + .078, gain: gain * .10, speed, pan: -pan, life: 2.4 });
  }
  writeWave('music-v2.wav', out);
}

function foley() {
  const key = decode('source/key.mp3', 'highpass=f=110');
  const paper = decode('source/page-turn.ogg', 'highpass=f=90');
  const out = new Float32Array(size);
  cue.keys.forEach((at, i) => place(out, key, { at, gain: .64 + .08 * (i % 3), offset: .105, life: .28, pan: -.18 }));
  place(out, key, { at: cue.submit, gain: 1.04, offset: .105, life: .42, speed: .88 });
  place(out, paper, { at: cue.landing - .13, offset: 1.34, gain: .34, life: .75, pan: .12 });
  place(out, paper, { at: cue.results - .04, offset: 1.82, gain: .17, life: .47, pan: -.14 });
  place(out, paper, { at: cue.featuredSettle - .16, offset: 1.67, gain: .23, life: .43, pan: .13 });
  writeWave('foley-v2.wav', out);
}

score();
foley();
