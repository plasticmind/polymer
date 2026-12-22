// Each line is one moment, crossing eight measurements. Kicks draw in the hot color.
panel('Parallel lines', { tag: '8 axes', sizes: ['2x4', '2x3', '3x3', '4x2', '3x2'] });
const axes = ['sub', 'bass', 'lowmid', 'mid', 'high', 'air', 'level', 'centroid'];
const depth = gene('memory_lines', 20, 90, { value: 56, step: 1 });
const top = Object.fromEntries(axes.map((k) => [k, 0.2]));
let rows = [], clock = 0;
draw((w, h, dt) => {
  clock += dt;
  for (const k of axes) top[k] = Math.max(top[k] * (1 - dt * 0.04), a[k], 0.05);
  if (music.playing && clock > 0.09) { clock = 0; rows.push({ v: axes.map((k) => a[k] / top[k]), tone: a.centroid, hot: a.kick > 0.55, k: random(1000) }); }
  while (rows.length > depth()) rows.shift();
  const [y0, y1] = [18, h - 6], X = (i) => 10 + (i / (axes.length - 1)) * (w - 20);
  axes.forEach((k, i) => { line(X(i), y0, X(i), y1, 1, c.grey, 0.45); text((k === 'centroid' ? 'tone' : k).slice(0, w > 260 ? 6 : 3), X(i), 10, { size: 8, align: 0.5 });
    for (let t = 0; t <= 10; t++) line(X(i) - 2, lerp(y0, y1, t / 10), X(i) + 2, lerp(y0, y1, t / 10), 1, c.grey, 0.4); });
  rows.forEach((r, n) => { const age = (n + 1) / rows.length, now_ = n === rows.length - 1;
    path(r.v.map((v, i) => [X(i), lerp(y1, y0, clamp(v))]), now_ ? 2 : 1, now_ ? c.ink : r.hot ? c.hot : tone(r.tone), now_ ? 1 : age * (r.hot ? 0.75 : 0.45)); });
});
