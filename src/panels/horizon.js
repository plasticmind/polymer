// Stem levels over eight seconds, folded into bands so tall peaks stay compact.
panel('Horizon chart', { tag: 'folded', sizes: ['4x1', '3x1', '4x2', '5x1'] });
const folds = gene('folds', 2, 5, { value: 3, step: 1 });
draw((w, h) => {
  const x0 = 46, n = 110, F = folds();
  const rowH = h / 6;
  stems.forEach((s, i) => {
    const y = i * rowH;
    const col = stemColor(i), ramp = [mix(c.ground, col, 0.35), mix(c.ground, col, 0.65), col, mix(col, c.ink, 0.55)];
    text(s.name, 0, y + rowH * 0.68, { size: 8 });
    for (let k = 0; k < n; k++) {
      const v = stemHist(i, 1 - k / n) * F;
      const x = x0 + (k / n) * (w - x0 - 34);
      const bw = (w - x0 - 34) / n + 0.6;
      const L = floor(v), part = v - L;
      if (L > 0) rect(x, y, bw, rowH - 1.5, ramp[min(L - 1, 3)]);
      rect(x, y + (rowH - 1.5) * (1 - part), bw, (rowH - 1.5) * part, ramp[min(L, 3)]);
    }
    text((s.level * 100).toFixed(0), w, y + rowH * 0.68, { size: 9, align: 1, color: c.ink });
  });
});
