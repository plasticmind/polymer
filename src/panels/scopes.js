// Oscilloscope traces: left channel, right channel, and the difference.
panel('Scope bank', { tag: 'L, R, side', sizes: ['3x1', '2x1', '4x1', '3x2'] });
draw((w, h) => {
  const rowH = h / 3;
  const traces = [['L', (x) => side(0, x), c.light], ['R', (x) => side(1, x), c.main], ['L-R', (x) => (side(0, x) - side(1, x)) * 1.6, c.warm]];
  for (let i = 0; i <= 12; i++) line(20 + (i / 12) * (w - 20), 0, 20 + (i / 12) * (w - 20), h, 1, c.dim, 0.5);
  traces.forEach(([name, f, col], j) => {
    const mid = rowH * (j + 0.5);
    text(name, 0, mid + 3, { size: 8 });
    const pts = [];
    for (let i = 0; i <= 120; i++) pts.push([20 + (i / 120) * (w - 20), mid - clamp(f(i / 120), -1, 1) * rowH * 0.52]);
    path(pts, 1.1, col);
  });
});
