// Small seeded random helpers. Evolution and sketches use these so a seed
// reproduces the same sequence of mutations.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 0..1 value for any number. The same input always gives the same output. */
export function hash1(n) {
  let x = Math.imul((n * 1000) | 0, 0x9e3779b1);
  x ^= x >>> 15;
  x = Math.imul(x, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** Approximately normal, mean 0, standard deviation 1. */
export const gaussian = (rng) => {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
};

export const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;

/** Index into `weights`, chosen by a random number r in 0..1. */
export function weighted(weights, r) {
  let left = r * weights.reduce((a, b) => a + b, 0);
  return Math.max(0, weights.findIndex((w) => (left -= w) <= 0));
}

/** Perlin noise in two dimensions, from about -1 to 1. Smooth, with no visible grid. */
export function perlin(x, y = 0) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [x - i, y - j];
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const corner = (dx, dy) => {
    const a = hash1((i + dx) * 57.31 + (j + dy) * 113.7) * Math.PI * 2;
    return Math.cos(a) * (fx - dx) + Math.sin(a) * (fy - dy);
  };
  const u = ease(fx);
  return 1.5 * lerp(lerp(corner(0, 0), corner(1, 0), u), lerp(corner(0, 1), corner(1, 1), u), ease(fy));
}
