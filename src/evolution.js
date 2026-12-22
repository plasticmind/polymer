import { clamp, gaussian, lerp, mulberry32 } from './rng.js';

/**
 * Genes are named numbers that a sketch declares. Evolution mutates them at
 * phrase boundaries, audio routes push them around in real time, and the Strudel
 * code can read them back as signals.
 */
export class Evolution {
  constructor(seed = 1) {
    this.genes = new Map();
    this.every = 8; // cycles between mutations. 0 turns evolution off.
    this.amount = 0.45;
    this.history = [];
    this.generation = 0;
    this.lastPhrase = null;
    this.listeners = new Set();
    this.reseed(seed);
  }

  reseed(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
  }

  declare(name, min, max, opts = {}) {
    const { step = 0, value = (min + max) / 2, glide = 1.2, source = 'none', amount = 0 } = opts;
    const old = this.genes.get(name);
    if (old && old.min === min && old.max === max && old.step === step) return old;
    const gene = { name, min, max, step, base: value, current: value, glide, source, amount, locked: false, out: value, start: { base: value, source, amount } };
    this.genes.set(name, gene);
    return gene;
  }

  /** Advance glides, apply audio routes, and mutate at phrase boundaries. */
  tick(cycle, dt, sources) {
    if (this.every > 0) {
      const phrase = Math.floor(cycle / this.every);
      if (this.lastPhrase !== null && phrase > this.lastPhrase) this.mutate();
      this.lastPhrase = phrase;
    }
    for (const g of this.genes.values()) {
      g.current += (g.base - g.current) * (1 - Math.exp(-dt / g.glide));
      const push = g.source === 'none' ? 0 : (sources[g.source] ?? 0) * g.amount * (g.max - g.min);
      const v = clamp(g.current + push, g.min, g.max);
      g.out = g.step ? Math.round(v / g.step) * g.step : v;
    }
  }

  snapshot() {
    return [...this.genes.values()].map(({ name, base, source, amount, locked }) => ({ name, base, source, amount, locked }));
  }

  restore(snapshot, { snap = false } = {}) {
    for (const s of snapshot) {
      const g = this.genes.get(s.name);
      if (!g) continue;
      Object.assign(g, { source: s.source, amount: s.amount, locked: s.locked, base: clamp(s.base, g.min, g.max) });
      if (snap) g.current = g.base;
    }
  }

  mutate(amount = this.amount) {
    this.history.push(this.snapshot());
    if (this.history.length > 32) this.history.shift();
    this.generation++;
    for (const g of this.genes.values()) {
      if (g.locked || this.rng() > 0.35 + amount * 0.6) continue;
      const range = g.max - g.min;
      // Mostly small steps with an occasional leap. That mix is what keeps the
      // canvas recognizable but never settled.
      const leap = this.rng() < amount * 0.35;
      const next = leap ? lerp(g.min, g.max, this.rng()) : g.base + gaussian(this.rng) * range * amount * 0.35;
      g.base = clamp(next, g.min, g.max);
    }
    this.listeners.forEach((fn) => fn(this));
  }

  /** Put these genes back to what their sketch declared. */
  reset(names) {
    for (const g of names.map((n) => this.genes.get(n))) if (g && !g.locked) Object.assign(g, g.start);
  }

  /** Give these genes new values anywhere in their range. */
  scatter(names) {
    for (const g of names.map((n) => this.genes.get(n))) if (g && !g.locked) g.base = lerp(g.min, g.max, this.rng());
  }

  back() {
    const previous = this.history.pop();
    if (previous) this.restore(previous);
    return Boolean(previous);
  }

  /** Normalized 0..1 value, used by gene('name') in the Strudel code. */
  normalized(name) {
    const g = this.genes.get(name);
    return g ? (g.out - g.min) / (g.max - g.min || 1) : 0;
  }
}
