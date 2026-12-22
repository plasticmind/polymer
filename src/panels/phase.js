// Where you are in the 32-bar form. The hot line is now.
panel('Phrase strip', { tag: '32 bars', sizes: ['4x1', '5x1', '3x1'] });
draw((w, h) => {
  const n = 32, now = music.cycle % n, r = min(h * 0.32, w * 0.05);
  const p = now / n;
  const rows = Math.ceil(r * 4);
  disc(r + 2, h / 2, r, c.dim);
  for (let i = 0; i < rows; i++) {
    const y = -r + ((i + 0.5) * 2 * r) / rows;
    const half = sqrt(max(0, r * r - y * y));
    const x = half * cos(p * TAU);
    const [x0, x1] = p < 0.5 ? [x, half] : [-half, -x];
    rect(r + 2 + x0, h / 2 + y - r / rows, x1 - x0, (2 * r) / rows + 0.1, c.ink);
  }
  num((floor(now) + 1).toString().padStart(2, '0'), r * 2 + 14, h * 0.46);
  text(`bar of ${n}`, r * 2 + 14, h * 0.46 + 13, { size: 8 });
  const x0 = r * 2 + 84, W = w - x0 - 4;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) / n) * W;
    disc(x, h * 0.78, min(4, W / n / 2.6), i < now ? c.grey : c.dim);
    if (i % 4 === 0) text(i + 1, x, h * 0.78 + 14, { size: 8, align: 0.5 });
  }
  const line1 = [], line2 = [];
  for (let i = 0; i <= 60; i++) { line1.push([x0 + (i / 60) * W, h * 0.36 - (stemHist(2, 1 - i / 60) - 0.5) * h * 0.5]); line2.push([x0 + (i / 60) * W, h * 0.36 - (stemHist(4, 1 - i / 60) - 0.5) * h * 0.5]); }
  path(line1, 1, stemColor(2)); path(line2, 1, stemColor(4), 0.7);
  line(x0 + p * W, 0, x0 + p * W, h - 14, 1, c.hot);
});
