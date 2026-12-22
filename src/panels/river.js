// The six stems as one river, eight seconds long. A wide band is a loud stem.
panel('Stem river', { tag: '6 stems', sizes: ['4x1', '4x2', '5x2', '3x1', '3x2', '5x1'] });
const ORDER = [4, 1, 2, 0, 3, 5];
const flow = gene('river_smooth', 1, 9, { value: 4, step: 1 });
draw((w, h) => {
  const cols = 72, W = w - 44, span = flow();
  const level = (i, ago) => { let s = 0; for (let k = -span; k <= span; k++) s += stemHist(i, clamp(ago + k * 0.008)); return s / (span * 2 + 1); };
  const cut = Array.from({ length: cols + 1 }, (_, n) => {
    const v = ORDER.map((i) => (level(i, 1 - n / cols) + 0.02) * h * 0.24), y = [h / 2 - v.reduce((p, q) => p + q, 0) / 2 + sin(n * 0.09 + now() * 0.5) * h * 0.03];
    v.forEach((s) => y.push(y.at(-1) + s)); return y;
  });
  for (let n = 0; n < cols; n++) for (let s = 0; s < 6; s++) {
    const [x0, x1] = [(n / cols) * W, ((n + 1) / cols) * W], [p, q] = [cut[n], cut[n + 1]];
    quad(x0, p[s], x1, q[s], x1, q[s + 1], x0, p[s + 1], stemColor(ORDER[s]), 0.9);
  }
  for (let s = 0; s <= 6; s++) path(cut.map((y, n) => [(n / cols) * W, y[s]]), 1, c.ground, 0.9);
  line(W, 0, W, h, 1, c.hot);
  const end = cut[cols];
  let prev = -9;
  ORDER.forEach((i, s) => { const y = Math.max((end[s] + end[s + 1]) / 2 + 3, prev + 9); prev = y; text(stems[i].name, W + 5, y, { size: 8, color: stemColor(i) }); });
});
