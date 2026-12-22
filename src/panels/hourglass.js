// Sixteen bars of sand. It turns over on the phrase, so you can see the next section coming.
panel('Hourglass', { tag: '16 bars', sizes: ['1x2', '1x3', '2x3', '2x2', '1x4'] });
const neck = gene('neck', 0.03, 0.2, { value: 0.06 });
const wide = (v) => neck() + (1 - neck()) * (0.5 - 0.5 * cos(min(1, abs(v) * 1.15) * PI)) ** 0.8;
const SLICES = 60;
draw((w, h) => {
  const p = music.cycle % 16, turning = clamp((p - 15.5) * 2), t = clamp(p / 15.5), rot = (turning ** 2 * (3 - 2 * turning)) * PI;
  const H = min(h * 0.36, w * 0.62), W = H * 0.56, [cx, cy] = [w / 2, h / 2 + 8];
  const at = (x, y) => [cx + x * cos(rot) - y * sin(rot), cy + x * sin(rot) + y * cos(rot)];
  const slices = Array.from({ length: SLICES }, (_, i) => (i + 0.5) / SLICES), area = slices.map(wide), all = area.reduce((s, v) => s + v, 0);
  const upTo = (share, from) => { let s = 0; for (let n = 0; n < SLICES; n++) { const i = from ? SLICES - 1 - n : n; s += area[i]; if (s >= share * all) return n + 1; } return SLICES; };
  const left = t >= 1 ? 0 : upTo(1 - t, false), fallen = t <= 0.002 ? 0 : upTo(t, true), step = H / SLICES;
  const slab = (i, dir) => { const v = slices[i], y = v * H * dir, x = wide(v) * W * 0.95; line(...at(-x, y), ...at(x, y), step + 0.5, i % 7 ? c.warm : c.hot, 0.35 + hash(i + (dir > 0 ? 50 : 0)) * 0.5); };
  texture(0.7);
  for (let i = 0; i < left; i++) slab(i, -1);
  for (let i = SLICES - fallen; i < SLICES; i++) slab(i, 1);
  if (t < 1 && music.playing) for (let g = 0; g < 46; g++) { const f = (hash(g) + now() * 1.6) % 1, y = f * H * (1 - fallen / SLICES * 0.9); disc(...at((hash(g + 70) - 0.5) * (3 + f * (4 + a.level * 14)), y), 0.9, g % 6 ? c.warm : c.hot, 0.9); }
  for (const side of [-1, 1]) path(Array.from({ length: 49 }, (_, i) => { const v = i / 24 - 1; return at(wide(v) * W * side, v * H); }), 1.2, c.grey);
  for (const end of [-1, 1]) line(...at(-W * 1.12, H * end), ...at(W * 1.12, H * end), 3 + a.kick * 3, turning ? c.hot : c.ink);
  num((16 - floor(p)).toString().padStart(2, '0'), 0, 22, { color: p > 14 ? c.hot : c.ink });
  if (w > 90) text('bars left', 0, 34, { size: 8 });
});
