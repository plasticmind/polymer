import { hexToRgb, linear, mixRgb, rgbLuminance, rgbToHex } from './color.js';
import { clamp, weighted } from './rng.js';
import { RAMP_ROWS } from './visual/glsl.js';

/**
 * The Gradient Lab library (plasticmind.com/labs/gradient-lab). Each gradient is
 * packed the way that lab packs its links: six hex digits, then the position in
 * two base-36 digits, for each color stop.
 */
const LIBRARY = [
  ["Coney Island Dusk", 'e9a6c4003fae9a0m1d86b81c3b2f7a202a1a1a2s'],
  ["Montauk Midnight", 'f6b8e000b79cf00f1a2fe6121a1f5c1o2a1712280704182s'],
  ["Hudson Sunrise", '6e0f05007a12060cf04a0a0sff9a1a14e3c9cc1j9fbdf0231f3fa82s'],
  ["Bodega Neon", 'c070f5008a84100s0000001c0000001h1f5cf01w8f8ff52df0b0c02s'],
  ["Rockaway Sunset", '8ec5ee00e6a0c00aff7a0a0uff4a0a1tc8140a2s'],
  ["Finger Lakes Peach", 'f5a0f000f5a0c80uf59a801eff8c141tf0c8142s'],
  ["Gowanus", '2a78b0000000000p0000000z5a30201j8aa81e28c8cff52s'],
  ["Taxi at Midnight", 'f0d80a00ff7a0a0k5a100510000000180000001g2a14d81t2a50f0288eb0f52s'],
  ["Saranac Campfire", 'ff4a0a00f08a280md8a830121f50f51o0a0a502d05030f2s'],
  ["Brownstone at Dawn", '000000004a0f7a0sc05a141jb08878238eb8d82s'],
  ["Manhattanhenge", '2a6ab000c81ea00if03a2812ff8a281ef0b8a01wdcdcf52ee4e4f82s'],
  ["Lake Effect", '1f96d8004a5a600p3a1a051o6a5a682d7a78902s'],
  ["Staten Island Ferry", '0f3a80001f5ec80u3f8ac81j7f9ab823f08a6a2s'],
  ["Central Park After Dark", '000000000a14500k0f5a50190f8a281q8a8a282af080602s'],
  ["Brooklyn Bridge Dawn", '0a0f14003a4a6a0p6a8ab819f0a0601wf08a402s'],
  ["East River Midnight", '000005000a0540140f2a5a232a4a6a2s'],
  ["Radio City", '000000005a14080md83a0a1eff8a0a23f0a0b02ic8a0f02s'],
  ["Buffalo Steel", 'd0d0d8007ab0f00f2a60a80z2a0f051eb85a1426e0c8c02s'],
  ["Niagara", '000008000a0a600i1428d80z2a70e81j3ac0e823b0e8d02s'],
  ["Jones Beach", 'e0b0d000f078500me8b0301ec8b8501w28b8e82s'],
  ["State Fair Cotton Candy", 'd8d0e800f050f50pf0607a1ef05a0a1tf8c8a02if5d0b82s'],
  ["Harlem Nocturne", 'ffb05000f08a400pb04a501c6a0a6a1t3a0a402a1f0a282s'],
  ["High Line Twilight", '2a3070005a70f00pb0a0f516f0c0e81ef0b0901off6a0a20ff90402df0b8c82ne0b8f02s'],
  ["Sheep Meadow", 'b0b8f50090c0f00i60e0a01230f0101db0e0601qd8c09020f0b0c02de0b8f52s'],
  ["Catskill Morning", '0a1a0a007a4a0a0pa06a0a1680c0701q70b8f028c8a8f02s'],
  ["Lincoln Tunnel", 'a0a0f0001090f50i0a20c8140000001j5a1a051uff6a0a2affa0502s'],
  ["Village Vanguard", '9080f5005030e00m0000001c0000001ma010c828f0a8e82s'],
  ["Thousand Islands Dusk", 'e08a80009060a00s1020a01o0a0a302s'],
  ["Times Square", '1f5fe0008fa6ff0pff4fb01of53b362s'],
  ["Fire Island", 'f53b3600ff7a2e0zffb83d1tfff0c82s'],
  ["Botanic Garden Cherry", '2a0a1400f53b3619ff4fb023f9a9d22s'],
  ["Hudson Valley Orchard", '1f6b36002db83a14ffb83d28fff0c82s'],
  ["Adirondack Pine", '2db83a001f6b36191e1e1c2s'],
  ["Pink Moon over Astoria", 'f9a9d200ff4fb00u1f5fe01y2a0a142s'],
  ["Chocolate Egg Cream", '2a0a14002a0a140ufff0c816ffb83d1off7a2e2s'],
  ["Shea Stadium", '8fa6ff001f5fe0142a0a141qf53b3628ff7a2e2s'],
  ["Strawberry Fields", 'fff0c800f9a9d20uff4fb01of53b362s'],
  ["Cider Donut", 'ffb83d00ff7a2e0uf53b361j2a0a142s'],
  ["Apollo Marquee", '1f5fe0002a0a140zff4fb01jf9a9d223fff0c82s'],
  ["Feast of San Gennaro", '1f6b36002a0a140uf53b361offb83d2s'],
  ["Luna Park", 'ff4fb000f9a9d20k8fa6ff1e1f5fe02s'],
  ["North Fork Sweet Corn", 'fff0c800ffb83d0p2db83a1o1f6b362s'],
  ["Roosevelt Island Tram", 'f53b3600ff4fb00z8fa6ff1yfff0c82s'],
  ["Blue Note", '1e1e1c001f5fe0148fa6ff1yf9a9d22s'],
  ["Sunset Park", 'ff7a2e00ffb83d0kfff0c814f9a9d21off4fb0282a0a142s'],
  ["Magnolia at Green-Wood", '2a0a14001f6b360z2db83a1offf0c82df9a9d22s'],
  ["Chautauqua Sunset", 'f9a9d200fff0c80kffb83d19f53b36232a0a142s'],
  ["MetroCard", '1f5fe000ff4fb01effb83d2s'],
  ["Nor'easter", 'ffffff00e8f3f818cac7bf2s'],
];

export function unpack(packed) {
  if (typeof packed !== 'string' || !/^([0-9a-f]{6}[0-9a-z]{2}){2,24}$/i.test(packed)) return null;
  return packed.match(/.{8}/g)
    .map((x) => ({ rgb: hexToRgb(`#${x.slice(0, 6)}`), at: Math.min(100, parseInt(x.slice(6), 36)) / 100 }))
    .sort((a, b) => a.at - b.at);
}

/** The opposite of unpack. */
export const pack = (stops) => stops.map(({ rgb, at }) => rgbToHex(rgb).slice(1) + Math.round(at * 100).toString(36).padStart(2, '0')).join('');

/**
 * A gradient from the main colors of a picture, dark to light. `bytes` holds
 * red, green, and blue for each pixel. Clusters the pixels with k-means.
 */
export function imageStops(bytes, count = 6) {
  const spots = [];
  for (let i = 0; i + 2 < bytes.length; i += 3) {
    const rgb = [bytes[i] / 255, bytes[i + 1] / 255, bytes[i + 2] / 255];
    const { l, c, h } = toLch(rgb);
    spots.push({ rgb, at: [l, Math.cos(h) * c * 2.2, Math.sin(h) * c * 2.2], weight: 0.25 + c * 6 }); // a small, vivid area still counts
  }
  const far = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  // Start from colors that are far apart, so that each cluster finds its own.
  const middles = [spots.reduce((p, q) => (q.weight > p.weight ? q : p)).at];
  const gap = spots.map((s) => far(s.at, middles[0]));
  while (middles.length < count) {
    let best = 0;
    spots.forEach((s, i) => { if (gap[i] * s.weight > gap[best] * spots[best].weight) best = i; });
    if (gap[best] < 1e-4) break;
    middles.push(spots[best].at);
    spots.forEach((s, i) => { gap[i] = Math.min(gap[i], far(s.at, middles.at(-1))); });
  }
  let sums;
  for (let round = 0; round < 10; round++) {
    sums = middles.map(() => ({ at: [0, 0, 0], rgb: [0, 0, 0], weight: 0 }));
    for (const s of spots) {
      let near = 0;
      for (let k = 1; k < middles.length; k++) if (far(s.at, middles[k]) < far(s.at, middles[near])) near = k;
      const sum = sums[near];
      sum.weight += s.weight;
      for (let j = 0; j < 3; j++) { sum.at[j] += s.at[j] * s.weight; sum.rgb[j] += s.rgb[j] * s.weight; }
    }
    sums = sums.filter((s) => s.weight > 0);
    middles.splice(0, middles.length, ...sums.map((s) => s.at.map((v) => v / s.weight)));
  }
  const colors = sums.map((s) => s.rgb.map((v) => v / s.weight)).sort((a, b) => rgbLuminance(a) - rgbLuminance(b));
  if (colors.length === 1) colors.push(colors[0]);
  return colors.map((rgb, i) => ({ rgb, at: i / (colors.length - 1) }));
}

/** The gradients inside a Gradient Lab link. Returns packed strings, or none when the text is not such a link. */
export function fromLink(text) {
  const code = /#(v1-[A-Za-z0-9-]+)\s*$/.exec(text)?.[1];
  if (!code || code.length > 20000) return [];
  try {
    const data = JSON.parse(atob(code.slice(3).replace(/-a/g, '+').replace(/-b/g, '/')));
    return (Array.isArray(data?.g) ? data.g : []).filter(unpack).slice(0, 12).map((g) => g.toLowerCase());
  } catch {
    return [];
  }
}

/** Color at t, from 0 to 1. */
export function sample(stops, t) {
  if (t <= stops[0].at) return stops[0].rgb;
  for (let i = 1; i < stops.length; i++) {
    const [p, q] = [stops[i - 1], stops[i]];
    if (t <= q.at) return mixRgb(p.rgb, q.rgb, q.at > p.at ? (t - p.at) / (q.at - p.at) : 1);
  }
  return stops.at(-1).rgb;
}

/** The gradient as a row of 256 pixels. */
export function rampBytes(stops) {
  const out = new Uint8Array(1024);
  for (let i = 0; i < 256; i++) out.set([...sample(stops, i / 255).map((v) => Math.round(v * 255)), 255], i * 4);
  return out;
}

// --- a palette from a gradient. OKLCH keeps lightness even across hues.
const gamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function toLch(rgb) {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(A, B), h: Math.atan2(B, A) };
}

function toHex({ l, c, h }) {
  // Lower the chroma until the color fits in sRGB, so hue and lightness hold.
  for (let k = c; ; k *= 0.92) {
    const [A, B] = [Math.cos(h) * k, Math.sin(h) * k];
    const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
    if (k < 0.002 || rgb.every((v) => v > -0.002 && v < 1.002)) {
      return rgbToHex(rgb.map((v) => gamma(Math.max(0, v))));
    }
  }
}

const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const best = (list, score) => list.reduce((a, b) => (score(b) > score(a) ? b : a));

/** Eight roles, a ground, and an ink, all taken from the gradient's own colors. */
export function paletteFrom(name, stops) {
  const colors = Array.from({ length: 41 }, (_, i) => toLch(sample(stops, i / 40)));
  const main = best(colors, (x) => x.c * (1 - Math.abs(x.l - 0.62)));
  let hot = best(colors, (x) => x.c * (0.25 + apart(x.h, main.h)) * (1 - Math.abs(x.l - 0.68)));
  // One-hue gradients get their opposite as the accent, so alerts still stand out.
  if (hot.c < 0.06 || apart(hot.h, main.h) < 0.5) hot = { l: 0.7, c: 0.19, h: main.h + Math.PI };
  const third = best(colors, (x) => x.c * Math.min(apart(x.h, main.h), apart(x.h, hot.h)) + 0.0001);
  const pale = best(colors, (x) => x.l - Math.abs(x.c - 0.08));
  const dark = best(colors, (x) => -x.l + x.c);
  const fit = (x, lo, hi, c = x.c) => toHex({ h: x.h, c, l: clamp(x.l, lo, hi) });
  const tint = Math.min(0.03, main.c * 0.2);
  const roles = [
    fit(third.c > 0.05 ? third : main, 0.4, 0.5), fit(main, 0.58, 0.72), fit({ ...pale, h: third.c > 0.05 ? third.h : main.h }, 0.78, 0.86, Math.max(0.09, main.c * 0.6)),
    toHex({ l: 0.35, c: tint, h: main.h }), toHex({ l: 0.66, c: tint, h: main.h }), toHex({ l: 0.965, c: 0.012, h: pale.h }),
    fit(hot, 0.64, 0.76, Math.max(0.14, hot.c)), fit(pale, 0.86, 0.93, Math.min(0.1, Math.max(0.05, pale.c))),
  ];
  const odds = [24, 24, 11, 12, 8, 7, 9, 5];
  return { name, ground: toHex({ l: 0.165, c: Math.min(0.022, dark.c * 0.4), h: dark.h }), ink: roles[5], colors: roles.map((hex, i) => [hex, odds[i]]), stops };
}

const lab = (rgb) => { const { l, c, h } = toLch(rgb); return [l, c * Math.cos(h), c * Math.sin(h)]; };
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const PRIMARIES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(lab);

/**
 * Three of the theme's own colors, for pictures that print in three layers. They stand as far as possible from
 * each other, the background, and the text color, and come in the order that best matches red, green, and blue.
 */
export function printsFrom(pool) {
  const roles = ['main', 'light', 'hot', 'warm', 'deep'].map((r) => pool.roles[r]);
  const ramp = pool.stops ? Array.from({ length: 11 }, (_, i) => sample(pool.stops, i / 10)) : [];
  const all = [...roles, ...ramp].map((rgb) => ({ rgb, at: lab(rgb) }));
  const [ground, ink] = [lab(pool.groundRgb), lab(pool.inkRgb)];
  for (const x of all) x.clear = Math.min(gap(x.at, ground) * 0.8, gap(x.at, ink)); // light on dark needs less room to show
  let [top, chosen] = [-1, null];
  all.forEach((a, i) => all.slice(i + 1).forEach((b, j) => all.slice(i + j + 2).forEach((c) => {
    const score = Math.min(gap(a.at, b.at), gap(b.at, c.at), gap(a.at, c.at), a.clear, b.clear, c.clear);
    if (score > top) [top, chosen] = [score, [a, b, c]];
  })));
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const miss = (o) => o.reduce((sum, k, i) => sum + gap(chosen[k].at, PRIMARIES[i]), 0);
  return best(orders, (o) => -miss(o)).map((k) => chosen[k].rgb);
}

/** A gradient for a palette that did not come from one. */
export const rampFor = (pool) => pool.stops ?? ['deep', 'main', 'light', 'warm', 'hot'].map((r, i) => ({ rgb: pool.roles[r], at: i / 4 }));

export const gradients = LIBRARY.map(([name, packed]) => ({ name, packed, stops: unpack(packed) }));

/** How lively a gradient is, for weighted random picks. */
export const punch = ({ stops }) => {
  const l = stops.map((s) => rgbLuminance(s.rgb));
  return 0.05 + stops.reduce((sum, s) => sum + toLch(s.rgb).c, 0) / stops.length + (Math.max(...l) - Math.min(...l)) * 0.12;
};

/**
 * Every gradient the lab can use, and the active one. The renderer keeps each
 * gradient as a row of pixels, and the active one eases toward the palette.
 */
export function createShelf({ renderer, pool, saved = [] }) {
  const list = [];
  const active = new Float32Array(1024);
  let goal = null;
  const put = (g) => { renderer.uploadRamp(list.push(g) - 1, rampBytes(g.stops)); };
  gradients.forEach(put);
  const free = (name) => { let n = name; for (let i = 2; list.some((g) => g.name === n); i++) n = `${name} ${i}`; return n; };

  const shelf = {
    list,
    get active() { return list.findIndex((g) => g.name === pool.name); },
    /** Gradients that you added, each as [packed, name]. */
    get added() { return list.slice(gradients.length).map((g) => [g.packed, g.name]); },
    at: (t) => { const i = Math.round(clamp(t) * 255) * 4; return [active[i] / 255, active[i + 1] / 255, active[i + 2] / 255]; },
    /** Add packed gradients, or [packed, name] pairs. Returns the names now on the shelf, and skips any that do not fit. */
    add(packed) {
      const names = [];
      for (const entry of packed) {
        const [p, title] = [].concat(entry);
        const known = list.find((g) => g.packed === p);
        if (!known && list.length >= RAMP_ROWS - 1) break;
        if (!known) put({ name: free(title ?? `Linked gradient ${list.length - gradients.length + 1}`), packed: p, stops: unpack(p) });
        names.push((known ?? list.at(-1)).name);
      }
      return names;
    },
    /** A random gradient. The livelier ones come up more often. */
    random: () => list[weighted(list.map((g) => punch(g) ** 3), Math.random())],
    /** Follow the pool after its colors change. */
    retarget() { goal = rampBytes(rampFor(pool)); },
    frame(dt) {
      if (!goal) return;
      const k = 1 - Math.exp(-dt * 3.5);
      let left = 0;
      for (let i = 0; i < 1024; i++) { const d = goal[i] - active[i]; active[i] += d * k; left = Math.max(left, Math.abs(d)); }
      if (left < 0.6) { active.set(goal); goal = null; }
      renderer.uploadRamp(RAMP_ROWS - 1, Uint8Array.from(active, Math.round));
    },
  };
  shelf.add(saved.filter((entry) => unpack([].concat(entry)[0])));
  return shelf;
}
