import test from 'node:test';
import assert from 'node:assert/strict';
import { Analysis, BANDS, bandFrequency } from '../src/audio/analysis.js';

const RATE = 48000;
const BINS = 2048;
const DT = 1 / 60;
const spectrum = (tones) => {
  const db = new Float32Array(BINS).fill(-140);
  for (const [hz, level] of tones) {
    const bin = Math.round(hz / (RATE / 2 / BINS));
    db[bin - 1] = level - 6;
    db[bin] = level;
    db[bin + 1] = level - 6;
  }
  return db;
};
const quiet = new Float32Array(1024);
const loud = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 5) * 0.5);

test('a tone lights up the matching band', () => {
  for (const hz of [60, 440, 3000, 9000]) {
    const a = new Analysis(RATE, BINS);
    for (let i = 0; i < 30; i++) a.update(spectrum([[hz, -20]]), loud, DT);
    const peak = a.bands.indexOf(Math.max(...a.bands));
    assert.ok(Math.abs(Math.log2(bandFrequency(peak) / hz)) < 0.35, `${hz} landed on ${bandFrequency(peak)}`);
  }
});

test('four-on-the-floor low pulses register as kicks', () => {
  const a = new Analysis(RATE, BINS);
  let kicks = 0;
  for (let i = 0; i < 60 * 8; i++) {
    const phase = i % 30; // 120 bpm
    a.update(spectrum([[55, -12 - phase * 2.5]]), loud, DT);
    if (i >= 60 && a.hits.kick) kicks++;
  }
  assert.ok(kicks >= 13 && kicks <= 15, `counted ${kicks}`);
});

test('silence is silent and never NaN', () => {
  const a = new Analysis(RATE, BINS);
  const db = new Float32Array(BINS).fill(-Infinity);
  for (let i = 0; i < 120; i++) a.update(db, quiet, DT);
  for (const [k, v] of Object.entries(a.features)) assert.ok(Number.isFinite(v), k);
  assert.ok(a.features.level < 0.01);
  assert.equal(a.bands.length, BANDS);
});

test('quiet highs still reach a useful range beside loud lows', () => {
  const a = new Analysis(RATE, BINS);
  // Hi-hats are broadband noise, about 40 dB under the kick fundamental.
  const db = spectrum([[55, -10]]).map((v, bin) => (bin > 7000 / (RATE / 2 / BINS) ? -50 : v));
  for (let i = 0; i < 60; i++) a.update(db, loud, DT);
  assert.ok(a.features.air > 0.2, `air ${a.features.air}`);
});
