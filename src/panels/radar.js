// The sweep goes around once per bar, so a rhythm becomes a constellation. Higher notes sit farther out.
panel('Radar sweep', { tag: '1 bar', sizes: ['3x3', '2x2', '4x3', '4x4'] });
const hold = gene('radar_hold', 1, 6, { value: 2.5 });
let blips = [];
on('any', (e) => {
  const near = { kick: 0.12, snare: 0.9, hat: 0.97 }[e.kind];
  blips.push({ at: music.cycle, r: near ?? (e.note === undefined ? 0.8 : clamp((e.note - 24) / 72, 0.16, 0.88)), rgb: e.rgb, note: e.note, kick: e.kind === 'kick' });
  if (blips.length > 160) blips.shift();
});
draw((w, h) => {
  const R = min(w, h) * 0.47, [cx, cy] = [w / 2, h / 2], T = (t) => t * TAU - PI / 2, turn = music.cycle % 1;
  for (let i = 1; i <= 4; i++) circle(cx, cy, (R * i) / 4, 1, i === 4 ? c.grey : c.dim, 0.8);
  for (let i = 0; i < 64; i++) { const t = T(i / 64), k = i % 16 === 0 ? 0.92 : i % 4 === 0 ? 0.955 : 0.98; line(cx + cos(t) * R * k, cy + sin(t) * R * k, cx + cos(t) * R, cy + sin(t) * R, 1, c.grey, i % 4 ? 0.4 : 0.9); }
  for (let i = 0; i < 4; i++) { const t = T(i / 4); line(cx, cy, cx + cos(t) * R, cy + sin(t) * R, 1, c.dim, 0.6); text(i + 1, cx + cos(t) * R * 0.86 + 4, cy + sin(t) * R * 0.86 + 9, { size: 8 }); }
  for (let i = 0; i < 30; i++) { const [p, q] = [T(turn - i * 0.005), T(turn - (i + 1) * 0.005)]; quad(cx, cy, cx, cy, cx + cos(q) * R, cy + sin(q) * R, cx + cos(p) * R, cy + sin(p) * R, c.main, 0.42 * (1 - i / 30) ** 1.6); }
  line(cx, cy, cx + cos(T(turn)) * R, cy + sin(T(turn)) * R, 1.5, c.light);
  blips = blips.filter((b) => music.cycle >= b.at && music.cycle - b.at < hold());
  blips.forEach((b, i) => {
    const t = T(b.at % 1), [x, y] = [cx + cos(t) * b.r * R, cy + sin(t) * b.r * R], age = music.cycle - b.at, k = (1 - age / hold()) * (0.35 + 0.65 * Math.exp(-((age % 1) * 5)));
    disc(x, y, 1.6 + k * 2.4, b.kick ? c.hot : b.rgb ?? c.light, k);
    if (age < 0.12) circle(x, y, 3 + age * 110, 1, b.kick ? c.hot : c.light, 1 - age / 0.12);
    if (b.note !== undefined && i === blips.length - 1 && R > 90) text(noteName(b.note), x + 7, y + 3, { size: 8, color: c.ink, alpha: k });
  });
});
