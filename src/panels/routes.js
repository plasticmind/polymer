// Which sounds are steering which genes. Change a route under any panel's preview.
panel('Routing', { tag: 'sound to picture', sizes: ['3x3', '2x2', '3x2'] });
const names = ['sub', 'bass', 'mid', 'high', 'kick', 'snare', 'hat', 'level', 'energy'];
draw((w, h) => {
  const genes = [...evolution.genes.values()].slice(0, 14);
  const hidden = 5;
  const [x0, x1, x2] = [46, w * 0.5, w - 62];
  const y0 = (i) => 10 + (i + 0.5) * ((h - 14) / names.length);
  const y1 = (i) => h * 0.16 + i * ((h * 0.7) / (hidden - 1));
  const y2 = (i) => 6 + (i + 0.5) * ((h - 8) / genes.length);
  names.forEach((_, i) => { for (let k = 0; k < hidden; k++) line(x0, y0(i), x1, y1(k), 1, c.dim, 0.7); });
  genes.forEach((_, i) => { for (let k = 0; k < hidden; k++) line(x1, y1(k), x2, y2(i), 1, c.dim, 0.7); });
  genes.forEach((g, i) => {
    const s = names.indexOf(g.source);
    if (s >= 0 && g.amount) {
      const k = (s + i) % hidden;
      const v = clamp(a[g.source] ?? 0);
      path([[x0, y0(s)], [x1, y1(k)], [x2, y2(i)]], 1 + v * 2.5, c.hot, 0.35 + v * 0.65);
    }
    const v = (g.out - g.min) / (g.max - g.min);
    disc(x2, y2(i), 3, s >= 0 ? c.hot : c.grey);
    text(g.name.replaceAll('_', ' ').slice(0, 11), x2 + 7, y2(i) + 3, { size: 8, color: s >= 0 ? c.hot : c.grey });
    rect(x2 + 7, y2(i) + 5, 50 * v, 1, c.main);
  });
  for (let k = 0; k < hidden; k++) { disc(x1, y1(k), 4, c.ground); circle(x1, y1(k), 4, 1, c.grey); }
  names.forEach((n, i) => {
    const v = clamp(a[n]);
    disc(x0, y0(i), 3 + v * 5, mix(c.dim, c.light, v));
    text(n, x0 - 11, y0(i) + 3, { align: 1, size: 8, color: v > 0.5 ? c.ink : c.grey });
  });
});
