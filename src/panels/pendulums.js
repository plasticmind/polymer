// Fifteen pendulums, each one swing faster than its neighbor. They fall out of step, then line up every 16 bars.
panel('Pendulum wave', { tag: 'in step every 16', sizes: ['2x2', '1x3', '2x3', '3x2', '1x4', '3x3'] });
const reach = gene('swing', 0.1, 0.6, { value: 0.34 });
const N = 15;
draw((w, h) => {
  const t = (music.cycle % 16) / 16, near = 1 - min(1, min(t, 1 - t) * 14);
  const lengths = Array.from({ length: N }, (_, k) => ((24 / (24 + k)) ** 2)), cx = w / 2, top = 14, L = h - top - 16;
  const span = min(w * 0.26, 90), wide = min(0.8, (w / 2 - span - 6) / (L * sin(reach())));
  path(Array.from({ length: 41 }, (_, i) => [cx + cos((i / 40) * TAU) * span * 1.12, top + sin((i / 40) * TAU) * 7]), 1, c.grey, 0.8);
  const bobs = lengths.map((len, k) => { const an = sin(TAU * t * (24 + k)) * reach(), x0 = cx + (k / (N - 1) - 0.5) * span * 2; return { x0, x: x0 + sin(an) * L * len * wide, y: top + cos(an) * L * len, an, k }; });
  for (const b of bobs) { line(b.x0, top, b.x, b.y, 1, c.grey, 0.45); for (let g = 1; g < 7; g++) { const q = sin(TAU * (t - g * 0.0012) * (24 + b.k)) * reach(); disc(b.x0 + sin(q) * L * lengths[b.k] * wide, top + cos(q) * L * lengths[b.k], 2, tone(b.k / (N - 1)), 0.4 * (1 - g / 7)); } }
  path(bobs.map((b) => [b.x, b.y]), 1, mix(c.grey, c.hot, near), 0.4 + near * 0.6);
  for (const b of bobs) disc(b.x, b.y, 2.6 + stems[b.k % 6].level * 2.6, near > 0.05 ? mix(c.ink, c.hot, near) : tone(b.k / (N - 1)));
  text(`${(16 - (music.cycle % 16)).toFixed(1)} bars`, w, h - 2, { size: 8, align: 1, color: near > 0.05 ? c.hot : c.grey });
});
