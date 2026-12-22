import { clamp, gaussian, lerp } from './rng.js';

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const rgbToHex = (rgb) => `#${rgb.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('')}`;
export const mixRgb = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function rgbLuminance(rgb) {
  const [r, g, b] = rgb.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const luminance = (hex) => rgbLuminance(hexToRgb(hex));

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * A pool of colors with probabilities, in the spirit of HYPE's HColorPool.
 *
 * Each swatch has a base weight (what you set, or what evolution drifts) and a
 * live weight (the base weight after audio bias). `bias` controls how strongly
 * the spectrum pulls the odds: swatch 0 listens to the lowest frequencies and
 * the last swatch listens to the highest.
 */
export class ColorPool {
  constructor(palette) {
    this.bias = 0.5;
    this.set(palette);
  }

  set({ name, ground, ink, colors, stops = null }) {
    this.name = name;
    this.stops = stops; // color stops, when the palette came from a gradient
    this.ground = ground;
    this.ink = ink;
    this.groundRgb = hexToRgb(ground);
    this.inkRgb = hexToRgb(ink);
    this.isDark = luminance(ground) < 0.22;
    this.hex = colors.map((c) => c[0]);
    this.rgb = this.hex.map(hexToRgb);
    this.roles = Object.fromEntries(ROLES.map((r, i) => [r, this.rgb[i] ?? this.inkRgb]));
    this.cumulative = [];
    this.picks = this.hex.map(() => 0);
    this.setWeights(colors.map((c) => c[1]));
  }

  get size() {
    return this.hex.length;
  }

  setHex(i, hex) {
    this.hex[i] = hex;
    this.rgb[i] = hexToRgb(hex);
    if (ROLES[i]) this.roles[ROLES[i]] = this.rgb[i];
  }

  setWeights(weights) {
    this.weights = normalize(weights);
    this.live = [...this.weights];
    this.accumulate();
  }

  /** Move the divider between swatch i and i+1. Every other swatch keeps its share. */
  shiftBoundary(i, delta) {
    const w = [...this.weights];
    const d = clamp(delta, -w[i], w[i + 1]);
    w[i] += d;
    w[i + 1] -= d;
    this.setWeights(w);
  }

  /** Recalculate live odds from spectrum bands (array of 0..1, low to high). */
  listen(bands) {
    const n = this.size;
    const span = bands.length / n;
    const next = this.weights.map((w, i) => {
      let sum = 0;
      const from = Math.floor(i * span);
      const to = Math.max(from + 1, Math.floor((i + 1) * span));
      for (let b = from; b < to; b++) sum += bands[b];
      const energy = sum / (to - from);
      return w * (1 - this.bias + this.bias * (0.12 + 2.6 * energy));
    });
    const target = normalize(next);
    for (let i = 0; i < n; i++) this.live[i] += (target[i] - this.live[i]) * 0.25;
    this.accumulate();
  }

  accumulate() {
    let sum = 0;
    this.live.forEach((w, i) => (this.cumulative[i] = sum += w));
    this.cumulative[this.live.length - 1] = 1;
  }

  /** Index for a random number r in 0..1, weighted by the live odds. */
  pick(r) {
    let i = 0;
    while (i < this.cumulative.length - 1 && r >= this.cumulative[i]) i++;
    this.picks[i]++;
    return i;
  }

  /** Like pick, but the sound does not move the odds, so a color holds still until evolution changes it. */
  steady(r) {
    const i = this.weights.findIndex((w) => (r -= w) < 0);
    return i < 0 ? this.size - 1 : i;
  }

  /** Random walk on the weights. Nothing dies out completely or takes over. */
  drift(rng, amount) {
    const w = this.weights.map((v) => clamp(v * Math.exp(gaussian(rng) * amount), 0.012, 0.7));
    this.setWeights(w);
  }
}

export function normalize(weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  return sum > 0 ? weights.map((w) => w / sum) : weights.map(() => 1 / weights.length);
}

// Eight roles, in frequency order for audio bias. Odds are percentages.
export const ROLES = ['deep', 'main', 'light', 'dim', 'grey', 'ink', 'hot', 'warm'];

const palette = (name, ground, colors, odds = [28, 24, 9, 15, 11, 7, 4, 2]) => ({
  name, ground, ink: colors[5], colors: colors.map((hex, i) => [hex, odds[i]]),
});

export const palettes = [
  palette('Vermilion alert', '#101111', ['#0A5A72', '#088AAE', '#4CC9EE', '#3B3C3C', '#8E9090', '#F2F2F0', '#FF4208', '#F3E3A6']),
  palette('Sodium', '#12100D', ['#6B3F0A', '#C27A0E', '#FFC04A', '#3D3933', '#918A7E', '#FFF6E6', '#2FD3FF', '#FF6A3D']),
  palette('Phosphor', '#0A110D', ['#0D5B3A', '#15A05F', '#7DF0A6', '#2F3A34', '#83938A', '#F0FFF5', '#FF3D7F', '#FFE27A']),
  palette('Ultraviolet', '#110E18', ['#3F2A93', '#7552E8', '#B7A2FF', '#3A3645', '#8F899F', '#F6F2FF', '#FF8A00', '#FF7AC2']),
  palette('Reactor', '#140D0F', ['#7A1130', '#D41F4D', '#FF7E9B', '#40363A', '#998C90', '#FFF3F5', '#19E3C2', '#FFD166']),
  palette('Blueprint', '#0B1E4A', ['#2547A8', '#4F7DF0', '#A9C5FF', '#2A3D70', '#8C9CC8', '#FFFFFF', '#FF5A2A', '#FFE48A']),
  // Scream Tracker 3.21: its khaki screen as the paper, with its black, cream, brown, and pattern green.
  palette('Scream Tracker', '#A69255', ['#514528', '#0A4A12', '#FFDF86', '#7F6E3C', '#2C2815', '#000000', '#6A0A00', '#FFF3C4'],
    [22, 20, 12, 16, 10, 10, 5, 5]),
  palette('Test print', '#E9ECEC', ['#0A5A72', '#0A86A8', '#58BEDB', '#C3C8C8', '#7F8686', '#111414', '#F03A00', '#B28A12'],
    [22, 22, 9, 18, 11, 12, 4, 2]),
  palette('One in fifty', '#101111', ['#3A3C3C', '#6E7171', '#B9BCBC', '#2B2D2D', '#8E9090', '#FFFFFF', '#FF4208', '#D9D9D4'],
    [24, 20, 14, 18, 10, 10, 2, 2]),
];
