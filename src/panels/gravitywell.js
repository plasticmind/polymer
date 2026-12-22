// Space bends around the bass. Rings sink into the well, kicks ripple outward, and every note drops a marble that spirals in.
panel('Gravity well', { tag: 'bass is mass', sizes: ['5x4', '4x4', '5x3', '6x4', '4x3'] });
const tilt = gene('well_tilt', 0.25, 0.6, { value: 0.42 });
const spokes = gene('well_spokes', 16, 40, { value: 28, step: 2 });
const pull = gene('well_pull', 0.1, 1, { value: 0.4 });
const RINGS = 15, NECK = 0.1;
const marbles = [], waves = [];
let mass = 0.3, sink = 0;
on('kick', () => { waves.push(NECK); if (waves.length > 4) waves.shift(); });
on('any', (e) => {
  if (e.note === undefined || e.orbit < 3 || marbles.length > 40) return; // a full well takes no more
  marbles.push({ r: 1, a: (e.note % 12) / 12 * TAU, stem: e.orbit - 1, trail: [] });
});

draw((w, h, dt) => {
  mass += (stems[2].level - mass) * min(1, dt * 6);
  sink = (sink + dt * pull() * (music.playing ? 1 : 0.2)) % 1;
  for (let i = 0; i < waves.length; i++) waves[i] += dt * 1.1;
  while (waves[0] > 1.2) waves.shift();
  const rim = min(w * 0.48, h * 0.72), top = rim * tilt() + h * 0.03, deep = (h * 0.95 - top) * (0.72 + mass * 0.28);
  const curve = (r) => (1 / (r + 0.12) - 1 / 1.12) / (1 / (NECK + 0.12) - 1 / 1.12);
  const place = (r, a) => {
    let lift = 0;
    for (const t of waves) lift += Math.exp(-(((r - t) / 0.06) ** 2)) * (1.2 - t);
    return [w / 2 + cos(a) * r * rim, top + sin(a) * r * rim * tilt() + curve(r) * deep - lift * h * 0.045];
  };
  const turn = music.cycle / 32 * TAU, n = floor(spokes());
  const shadeAt = (r) => mix(vivid((1 - r) * 0.5 + music.cycle / 32), c.ground, 0.45 - 0.35 * (1 - r));
  // Rings sit closer together near the neck, and each one sinks toward it.
  const radius = (k) => NECK + (1 - NECK) * (1 - k / RINGS) ** 1.5;
  for (let k = 0; k <= RINGS; k++) {
    const r = k === 0 ? 1 : radius(min(RINGS, k - 1 + sink));
    path(Array.from({ length: 57 }, (_, i) => place(r, i / 56 * TAU)), k === 0 ? 1.6 : 1.1, shadeAt(r), 0.9);
  }
  for (let s = 0; s < n; s++) {
    const a = turn + s / n * TAU;
    for (let k = 0; k < RINGS; k++) { const [p, q] = [radius(k), radius(k + 1)]; path([place(p, a), place(q, a)], 1, shadeAt(p), 0.75); }
  }
  for (const m of marbles) {
    m.a += dt * 0.9 / m.r ** 1.3;
    m.r -= dt * pull() * 0.9 / (m.r + 0.15);
    if (m.r <= NECK) continue;
    m.trail.push([m.r, m.a]);
    if (m.trail.length > 16) m.trail.shift();
    if (m.trail.length > 1) path(m.trail.map(([r, a]) => place(r, a)), 1.6, stemColor(m.stem), 0.6);
    const [x, y] = place(m.r, m.a);
    disc(x, y, max(2, h * 0.011) * (1 + stems[m.stem].level * 0.6), stemColor(m.stem));
  }
  for (let i = marbles.length - 1; i >= 0; i--) if (marbles[i].r <= NECK) marbles.splice(i, 1);
});
