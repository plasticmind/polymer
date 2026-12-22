// Segment meters, one column per stem. A gray segment holds the recent peak.
panel('Level stack', { tag: '6 stems', sizes: ['1x2', '1x3', '2x3', '2x2'] });
const SEG = 14;
const peaks = Array(6).fill(0);
draw((w, h, dt) => {
  num(`${Math.round(a.level * 100)}%`, 0, 22);
  const top = 40, base = h - (h > 120 ? 26 : 6), cw = (w - 12) / 6, sh = (base - top) / SEG;
  for (let i = 0; i < 6; i++) {
    const v = stems[i].level, lit = Math.round(v * SEG), x = i * cw;
    peaks[i] = Math.max(v, peaks[i] - dt * 0.35);
    for (let s = 0; s < SEG; s++) {
      const y = base - (s + 1) * sh, bw = cw * 0.8, bh = Math.max(1, sh * 0.76);
      if (s < lit) rect(x, y, bw, bh, stemColor(i), s === lit - 1 ? 1 : 0.8);
      else if (s === Math.round(peaks[i] * SEG) - 1) rect(x, y, bw, bh, c.grey);
      else box(x, y, bw, bh, c.dim, 0.9);
    }
    if (h > 120) { text(w < 150 ? stems[i].name[0] : stems[i].name.slice(0, 4), x + cw * 0.4, h - 12, { size: 8, align: 0.5, color: stemColor(i) });
      if (w >= 150) text(Math.round(v * 100), x + cw * 0.4, h - 1, { size: 8, align: 0.5, color: c.ink }); }
  }
  for (let s = 0; s <= SEG; s++) line(w - 8, base - s * sh, w - (s % 2 ? 5 : 1), base - s * sh, 1, c.grey, 0.6);
});
