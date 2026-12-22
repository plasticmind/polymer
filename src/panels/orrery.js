// A solar system of stems. The inner planet circles once per bar, and each one farther out takes twice as long.
panel('Orrery', { tag: '1 to 32 bars', sizes: ['4x2', '3x2', '4x3', '3x3'] });
const lean = gene('orrery_lean', 0.25, 0.95, { value: 0.42 });
draw((w, h) => {
  const [cx, cy] = [w / 2, h / 2], R = min(w * 0.48, (h * 0.48) / lean());
  line(cx, 0, cx, h, 1, c.dim, 0.5); line(0, cy, w, cy, 1, c.dim, 0.5);
  const at = (rad, t) => [cx + cos(t) * rad, cy + sin(t) * rad * lean()];
  const sun = () => { disc(cx, cy, R * (0.07 + a.kick * 0.035), c.hot); circle(cx, cy, R * (0.09 + a.kick * 0.09), 1, c.hot, 0.2 + a.kick * 0.6); };
  const planets = stems.map((s, i) => ({ name: s.name, i, rad: R * (0.24 + i * 0.15), t: (music.cycle / 2 ** i) * TAU - PI / 2, s: s.level }));
  for (const p of planets) {
    path(Array.from({ length: 65 }, (_, k) => at(p.rad, (k / 64) * TAU)), 1, c.deep, 0.75);
    for (let k = 0; k < 20; k++) line(...at(p.rad, p.t - k * 0.05), ...at(p.rad, p.t - (k + 1) * 0.05), 2, stemColor(p.i), (1 - k / 20) * (0.2 + p.s * 0.8));
  }
  const body = (p) => { const [x, y] = at(p.rad, p.t), r = 2.5 + p.s * R * 0.045;
    disc(x, y, r, stemColor(p.i)); disc(x + r * 0.25, y + r * 0.2, r * 0.72, c.ground, 0.35);
    text(p.name, x + (x < cx ? -r - 4 : r + 4), y + 3, { size: 8, align: x < cx ? 1 : 0, color: p.s > 0.6 ? c.ink : c.grey }); };
  planets.filter((p) => sin(p.t) < 0).forEach(body); sun(); planets.filter((p) => sin(p.t) >= 0).forEach(body);
});
