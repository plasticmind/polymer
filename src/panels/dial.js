// A segmented dial for overall loudness. The white marker holds the recent peak.
panel('Charge dial', { tag: 'level', sizes: ['2x2', '1x1', '2x3', '3x3'] });
const SEG = 40, from = PI * 0.75, sweep = PI * 1.5;
let level = 0, mark = 0;
draw((w, h, dt) => {
  level += (a.level - level) * (1 - Math.exp(-dt * 9)); mark = Math.max(level, mark - dt * 0.12);
  const R = min(w * 0.46, h * 0.5), [cx, cy] = [w / 2, h * 0.54], T = (v) => from + v * sweep, at = (r, v) => [cx + cos(T(v)) * r, cy + sin(T(v)) * r];
  for (let i = 0; i < SEG; i++) { const on_ = i < level * SEG; arc(cx, cy, R * 0.84, R * 0.17, T((i + 0.1) / SEG), T((i + 0.86) / SEG), on_ ? (i < SEG / 4 ? c.hot : c.main) : c.dim, on_ ? 1 : 0.7); }
  arc(cx, cy, R * 0.97, 1, T(0), T(0.25), c.hot); arc(cx, cy, R * 0.97, 1, T(0.25), T(1), c.grey, 0.7);
  for (let i = 0; i <= 20; i++) line(...at(R * 0.68, i / 20), ...at(R * (i % 5 ? 0.65 : 0.6), i / 20), 1, c.grey, 0.8);
  const [p, q, r] = [at(R * 0.86, mark), at(R * 1.04, mark - 0.022), at(R * 1.04, mark + 0.022)];
  quad(...p, ...q, ...r, ...p, c.ink);
  num(Math.round(level * 100), cx, cy + R * 0.12, { size: Math.max(14, R * 0.42), align: 0.5 });
  if (R > 50) { text('level %', cx, cy + R * 0.3, { size: 8, align: 0.5 }); text('E', ...at(R * 0.5, 0), { align: 0.5 }); text('F', ...at(R * 0.5, 1), { align: 0.5 });
    text('build', 0, h - 12, { size: 8 }); text(`${a.build >= 0.5 ? '+' : ''}${((a.build - 0.5) * 200).toFixed(0)}`, 0, h - 1, { color: c.ink });
    text('lit', w, h - 12, { size: 8, align: 1 }); text(`${Math.round(level * SEG)}/${SEG}`, w, h - 1, { align: 1, color: c.ink }); }
});
