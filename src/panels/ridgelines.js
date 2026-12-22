// Spectrum history as a pulsar plot. The loudest moment gets the hot line.
panel('Pulsar ridgelines', { tag: '64 bands', sizes: ['5x3', '4x3', '6x3'] });
const lift = gene('lift', 0.6, 2.6, { value: 1.5, source: 'level', amount: 0.15 });
const rows = gene('ridge_rows', 22, 46, { value: 34, step: 1 });

draw((w, h) => {
  const n = rows();
  const side = w > 380 ? 92 : 0;
  const W = w - side - 34;
  const top = 52;
  const gap = (h - top - 16) / n;
  let best = 0, bestRow = 0, bestX = 0;
  for (let j = 0; j < n; j++) for (let x = 0; x <= 1; x += 0.05) {
    const v = hist(x, j / n);
    if (v > best) { best = v; bestRow = j; bestX = x; }
  }
  for (let j = n - 1; j >= 0; j--) {
    const y = top + (n - j) * gap;
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const x = i / 72;
      const env = sin(x * PI) ** 0.6;
      pts.push([34 + x * W, y - hist(x, j / n) ** 1.6 * env * gap * 5.5 * lift()]);
    }
    area(pts, y + 2, c.ground, 1);
    path(pts, 1, j === bestRow ? c.hot : mix(tone(j / (n - 1)), c.ink, 0.2), j === bestRow ? 1 : 0.5 + 0.5 * (1 - j / n));
    if (j % 4 === 0) text(`T-${String(j).padStart(2, '0')}`, 0, y + 3, { size: 8 });
  }
  num(`Peak ${hz(bestX)}`, 34, 22, { color: c.hot });
  text(`${n} frames, newest at the front`, 34, 34, { size: 8 });
  if (side) for (let i = 0; i < 44; i++) {
    const v = fft(i / 43);
    const y = top + (i / 44) * (h - top - 10);
    rect(w - side + 14, y, 1 + v * (side - 16), 2, v > 0.92 ? c.hot : tone(i / 43));
  }
});
