// Motion and layout helpers for sketches, after ideas in HYPE: packing shapes
// into an outline, polar layouts, springs and attractors, and noise that loops on the bar.
import { clamp, mulberry32, perlin } from '../rng.js';

/** Perlin noise that comes back to where it started. `turn` runs from 0 to 1. Nearby x and y give nearby values. */
export function loopNoise(turn, x = 0, y = 0, rough = 0.7) {
  const t = turn * Math.PI * 2;
  return perlin(x + Math.cos(t) * rough + 64.5, y + Math.sin(t) * rough + 64.5);
}

/**
 * A polar layout: each item turns by the same `step` and moves outward. Returns [{ i, t, a, r, x, y }] around 0, 0.
 * The default step is the golden angle, which spreads items evenly. A small step winds one spiral, and
 * a step close to a fraction of a turn makes arms. `power` 0.5 keeps the density even, and 1 crowds the middle.
 */
export function polar(count, { step = Math.PI * (3 - Math.sqrt(5)), radius = 1, inner = 0, power = 0.5, turn = 0 } = {}) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const a = turn + i * step;
    const r = inner + (radius - inner) * t ** power;
    return { i, t, a, r, x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
}

/** Distance from each inside pixel to the nearest outside pixel or edge (Felzenszwalb and Huttenlocher). */
export function distanceField(inside, w, h) {
  const FAR = 1e9;
  const n = Math.max(w, h) + 2;
  const [f, d, v, z] = [new Float64Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n + 1)];
  const pass = (m) => {
    let k = 0;
    v[0] = 0; z[0] = -FAR; z[1] = FAR;
    for (let q = 1; q < m; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k]));
      while (s <= z[k]) { k--; s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k])); }
      v[++k] = q; z[k] = s; z[k + 1] = FAR;
    }
    for (let q = 0, i = 0; q < m; q++) { while (z[i + 1] < q) i++; d[q] = (q - v[i]) ** 2 + f[v[i]]; }
  };
  // A border of outside pixels keeps shapes off the edge.
  const [W, H] = [w + 2, h + 2];
  const grid = new Float64Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside[y * w + x]) grid[(y + 1) * W + x + 1] = 1e6;
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = grid[y * W + x]; pass(H); for (let y = 0; y < H; y++) grid[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = grid[y * W + x]; pass(W); for (let x = 0; x < W; x++) grid[y * W + x] = d[x]; }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(grid[(y + 1) * W + x + 1]);
  return out;
}

/**
 * Fill an outline with circles that do not touch, largest first. Sizes are in
 * pixels of the mask. The same seed always packs the same way.
 */
export function packShapes({ inside, w, h }, { count = 160, min = 1.5, max = 14, gap = 0.6, seed = 1 } = {}) {
  const rng = mulberry32(seed);
  const room = distanceField(inside, w, h);
  let open = Array.from(room.keys()).filter((i) => room[i] - gap >= min);
  const out = [];
  while (out.length < count && open.length) {
    let best = -1;
    // The best of a few random spots gives big shapes early, without a grid look.
    for (let k = 0; k < 48; k++) { const i = open[Math.floor(rng() * open.length)]; if (best < 0 || room[i] > room[best]) best = i; }
    const r = Math.min(max, room[best] - gap);
    if (r < min) { open = open.filter((i) => room[i] - gap >= min); continue; }
    const [x, y] = [best % w, Math.floor(best / w)];
    out.push({ x: x + 0.5, y: y + 0.5, r });
    const reach = Math.ceil(r + max + gap * 2 + 1);
    for (let j = Math.max(0, y - reach); j < Math.min(h, y + reach + 1); j++) {
      for (let i = Math.max(0, x - reach); i < Math.min(w, x + reach + 1); i++) {
        room[j * w + i] = Math.min(room[j * w + i], Math.hypot(i - x, j - y) - r);
      }
    }
  }
  return out.sort((a, b) => b.r - a.r);
}

/** Bodies on springs. Each one glides back to its home (hx, hy) after something pushes it. */
export class Springs {
  constructor(items = []) {
    this.items = [];
    items.forEach((x) => this.add(x));
  }

  add(item) {
    const b = Object.assign(item, { hx: item.hx ?? item.x, hy: item.hy ?? item.y, vx: 0, vy: 0, turn: item.turn ?? 0, spin: 0 });
    this.items.push(b);
    return b;
  }

  /** One hit from a point. Bodies within `reach` fly away from it. A negative force pulls them in. */
  push(x, y, force, reach) {
    for (const b of this.items) {
      const [dx, dy] = [b.x - x, b.y - y];
      const d = Math.hypot(dx, dy) || 1e-3;
      const k = clamp(1 - d / reach) ** 2 * force;
      b.vx += (dx / d) * k;
      b.vy += (dy / d) * k;
      b.spin += (k / reach) * (dx > 0 ? 6 : -6);
    }
  }

  /** An attractor. Call it every frame for as long as it should pull. */
  pull(x, y, force, reach, dt) { this.push(x, y, -force * dt, reach); }

  /** Move every body. `stiff` is how strongly home pulls, and `damp` is how soon the motion dies. */
  step(dt, { stiff = 60, damp = 6 } = {}) {
    let left = Math.min(dt, 0.1);
    while (left > 1e-6) {
      const t = Math.min(left, 1 / 120);
      const hold = Math.exp(-damp * t);
      for (const b of this.items) {
        b.vx = (b.vx + (b.hx - b.x) * stiff * t) * hold;
        b.vy = (b.vy + (b.hy - b.y) * stiff * t) * hold;
        b.spin = (b.spin - b.turn * stiff * 0.5 * t) * hold;
        b.x += b.vx * t;
        b.y += b.vy * t;
        b.turn += b.spin * t;
      }
      left -= t;
    }
  }

  [Symbol.iterator]() { return this.items[Symbol.iterator](); }
}
