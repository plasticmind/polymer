import { clamp } from '../rng.js';

export const BANDS = 64;
const F_MIN = 32;
const F_MAX = 15000;

export const bandFrequency = (i, n = BANDS) => F_MIN * (F_MAX / F_MIN) ** (i / (n - 1));

/** Adaptive onset detector for one frequency region. */
class Onset {
  constructor(refractory = 0.11) {
    this.mean = 0;
    this.deviation = 0;
    this.since = 1;
    this.refractory = refractory;
    this.env = 0;
  }
  update(flux, dt, decay) {
    this.since += dt;
    const threshold = this.mean + 1.6 * this.deviation + 0.035;
    const hit = flux > threshold && this.since > this.refractory;
    const k = 1 - Math.exp(-dt / 0.6);
    this.deviation += (Math.abs(flux - this.mean) - this.deviation) * k;
    this.mean += (flux - this.mean) * k;
    if (hit) {
      this.since = 0;
      this.env = 1;
    } else {
      this.env *= Math.exp(-dt / decay);
    }
    return hit;
  }
}

/**
 * Turns raw FFT data into values that are useful for drawing.
 *
 * Input is the decibel spectrum from an AnalyserNode. Output is 64
 * logarithmically spaced bands, each scaled by its own recent maximum so quiet
 * highs move as much as loud lows, plus named ranges, onsets, and long-term energy.
 */
export class Analysis {
  constructor(sampleRate, binCount) {
    this.sampleRate = sampleRate;
    this.binCount = binCount;
    this.bands = new Float32Array(BANDS);
    this.raw = new Float32Array(BANDS);
    this.previous = new Float32Array(BANDS);
    this.peak = new Float32Array(BANDS).fill(1e-3);
    this.globalPeak = 1e-3;
    this.levelPeak = 0.05;
    this.onsets = { kick: new Onset(), snare: new Onset(0.14), hat: new Onset(0.07) };
    this.features = {
      sub: 0, bass: 0, lowmid: 0, mid: 0, high: 0, air: 0,
      level: 0, rms: 0, centroid: 0, energy: 0, build: 0,
      kick: 0, snare: 0, hat: 0,
    };
    this.hits = { kick: false, snare: false, hat: false };
    const hzPerBin = sampleRate / 2 / binCount;
    this.edges = Array.from({ length: BANDS }, (_, i) => [
      bandFrequency(i - 0.5) / hzPerBin,
      bandFrequency(i + 0.5) / hzPerBin,
    ]);
    this.tilt = Array.from({ length: BANDS }, (_, i) => Math.sqrt(bandFrequency(i) / 400));
    this.range = (lo, hi) => {
      const pick = [];
      for (let i = 0; i < BANDS; i++) if (bandFrequency(i) >= lo && bandFrequency(i) < hi) pick.push(i);
      return pick;
    };
    this.ranges = {
      sub: this.range(0, 70), bass: this.range(70, 200), lowmid: this.range(200, 600),
      mid: this.range(600, 2400), high: this.range(2400, 7000), air: this.range(7000, 20000),
    };
    this.regions = { kick: this.range(35, 120), snare: this.range(900, 5000), hat: this.range(7000, 15000) };
  }

  update(db, wave, dt) {
    const { bands, raw, previous, peak, features: f } = this;
    previous.set(raw);

    let max = 0;
    let weighted = 0;
    let total = 0;
    for (let i = 0; i < BANDS; i++) {
      const [a, b] = this.edges[i];
      const amp = this.sample(db, a, b) * this.tilt[i];
      raw[i] = amp;
      max = Math.max(max, amp);
      weighted += amp * i;
      total += amp;
    }

    // Slow-falling peaks give automatic gain without visible pumping.
    const fall = Math.exp(-dt / 9);
    this.globalPeak = Math.max(max, this.globalPeak * fall, 1e-3);
    for (let i = 0; i < BANDS; i++) {
      peak[i] = Math.max(raw[i], peak[i] * fall, this.globalPeak * 0.015);
      const target = clamp(raw[i] / (0.88 * peak[i] + 0.12 * this.globalPeak * Math.min(1, peak[i] / this.globalPeak * 6))) ** 0.9;
      const time = target > bands[i] ? 0.012 : 0.13;
      bands[i] += (target - bands[i]) * (1 - Math.exp(-dt / time));
    }

    for (const [name, list] of Object.entries(this.ranges)) f[name] = average(bands, list);

    f.rms = rms(wave);
    f.peak = 0;
    for (const x of wave) f.peak = Math.max(f.peak, Math.abs(x));
    this.levelPeak = Math.max(f.rms, this.levelPeak * Math.exp(-dt / 14), 0.03);
    f.level += (clamp(f.rms / this.levelPeak) - f.level) * (1 - Math.exp(-dt / 0.05));
    if (total > 1e-3) f.centroid += (weighted / total / (BANDS - 1) - f.centroid) * (1 - Math.exp(-dt / 0.12));

    // energy moves over a phrase. build is positive while the music is rising.
    f.energy += (f.level - f.energy) * (1 - Math.exp(-dt / 5));
    f.build = clamp(0.5 + (f.level - f.energy) * 1.4);

    for (const [name, list] of Object.entries(this.regions)) {
      let flux = 0;
      for (const i of list) flux += Math.max(0, raw[i] - previous[i]) / (0.6 * peak[i] + 0.4 * this.globalPeak);
      this.hits[name] = this.onsets[name].update(flux / list.length, dt, name === 'kick' ? 0.16 : name === 'snare' ? 0.13 : 0.06);
      f[name] = this.onsets[name].env;
    }
    return f;
  }

  /** Mean linear amplitude between two fractional bins. */
  sample(db, from, to) {
    const last = this.binCount - 1;
    if (to - from < 1.5) {
      // Low bands are narrower than one bin, so interpolate.
      const x = clamp((from + to) / 2, 0, last - 1);
      const i = Math.floor(x);
      const t = x - i;
      return toAmp(db[i]) * (1 - t) + toAmp(db[i + 1]) * t;
    }
    let sum = 0;
    let n = 0;
    for (let i = Math.max(0, Math.floor(from)); i <= Math.min(last, Math.ceil(to)); i++, n++) sum += toAmp(db[i]);
    return n ? sum / n : 0;
  }
}

export function rms(samples) {
  let sum = 0;
  for (const x of samples) sum += x * x;
  return Math.sqrt(sum / samples.length);
}

const toAmp = (db) => (db > -110 ? 10 ** (db / 20) : 0);
const average = (a, list) => {
  let s = 0;
  for (const i of list) s += a[i];
  return list.length ? s / list.length : 0;
};
