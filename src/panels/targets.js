// Every note lands on a disc. Pitch chooses the disc, velocity sets the bounce.
panel('Target array', { tag: 'ring levels', sizes: ['3x2', '2x2', '3x3'] });
const rings = gene('rings', 1, 5, { value: 3, step: 1 });
let discs = [], size = '';
const pack = (w, h) => {
  discs = [];
  for (let n = 0; n < 1400 && discs.length < 90; n++) {
    const x = random(w), y = random(h);
    let r = min(x, y, w - x, h - y, random() < 0.1 ? 52 : 26);
    for (const d of discs) r = min(r, Math.hypot(d.x - x, d.y - y) - d.r - 2);
    if (r > 3) discs.push({ x, y, r, hit: 0, k: random(1000) });
  }
  discs.sort((p, q) => q.r - p.r);
};
on('any', (e) => {
  if (!discs.length) return;
  const key = e.note === undefined ? e.orbit * 7 : Math.round(e.note) - 24;
  const d = discs[abs(key * 5 + e.orbit) % discs.length];
  d.hit = 1; d.col = e.rgb; d.hot = e.kind === 'kick';
});
draw((w, h, dt) => {
  if (size !== `${w | 0}${h | 0}`) { size = `${w | 0}${h | 0}`; pack(w, h); }
  for (const d of discs) {
    d.hit *= Math.exp(-dt * 5);
    const col = d.hit > 0.05 && d.col ? d.col : pick(d.k);
    const r = d.r * (0.9 + d.hit * 0.14);
    disc(d.x, d.y, r, shade(col, 0.85));
    const n = d.r > 8 ? rings() : 1;
    for (let i = 1; i <= n; i++) disc(d.x, d.y, r * (1 - i / (n + 1)), i % 2 ? c.ground : col, i % 2 ? 0.55 : 1);
    disc(d.x, d.y, r * 0.2, d.hit > 0.15 ? (d.hot ? c.hot : c.ink) : c.warm, 0.5 + d.hit * 0.5);
    if (d.hit > 0.3) circle(d.x, d.y, r + (1 - d.hit) * 16, 1, c.hot, d.hit);
  }
});
