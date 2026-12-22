// Each wedge is one stem. Radius is its level, and the loudest one steps out.
panel('Stem share', { tag: '6 stems', sizes: ['3x3', '2x2'] });
const swirl = gene('swirl', -1, 1, { value: 0.2 });
let spin = 0;

draw((w, h, dt) => {
  const [cx, cy] = [w / 2, h / 2];
  const R = min(w, h) * 0.41;
  spin += dt * swirl() * 0.6;
  const total = stems.reduce((s, x) => s + x.level + 0.02, 0);
  const top = stems.reduce((m, s, i) => (s.level > stems[m].level ? i : m), 0);
  line(cx, 0, cx, h, 1, c.dim);
  line(0, cy, w, cy, 1, c.dim);
  circle(cx, cy, R, 1, c.dim);
  circle(cx, cy, R * 0.72, 1, c.dim, 0.6);
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * TAU;
    const L = i % 6 ? 3 : 7;
    line(cx + cos(t) * R, cy + sin(t) * R, cx + cos(t) * (R + L), cy + sin(t) * (R + L), 1, c.grey, 0.5);
  }
  let t = spin - PI / 2;
  stems.forEach((s, i) => {
    const sweep = ((s.level + 0.02) / total) * TAU;
    const r = R * (0.34 + 0.62 * s.level);
    const inner = R * 0.27;
    arc(cx, cy, (r + inner) / 2, r - inner, t + 0.02, t + sweep - 0.02, stemColor(i));
    if (i === top && a.level > 0.05) arc(cx, cy, r + 3, 1.5, t + 0.02, t + sweep - 0.02, c.ink);
    const m = t + sweep / 2;
    if (sweep > 0.3) text(`${s.name} ${Math.round(((s.level + 0.02) / total) * 100)}%`, cx + cos(m) * (R + 11), cy + sin(m) * (R + 11) + 3, { align: cos(m) < 0 ? 1 : 0, color: i === top ? c.ink : c.grey, size: 8 });
    t += sweep;
  });
  disc(cx, cy, R * 0.23, c.ground);
  num(Math.round(a.level * 99).toString().padStart(2, '0'), cx, cy + R * 0.08, { size: R * 0.26, align: 0.5 });
});
