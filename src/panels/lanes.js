// The six stems as audio clips, the way a recording program shows them. Eight seconds, newest on the right.
panel('Stem waveforms', { tag: '6 stems', sizes: ['4x3', '3x3', '5x3', '3x2', '2x3', '4x2'] });
draw((w, h) => {
  const x0 = 38, W = w - x0, lane = h / 6, n = floor(W / 2);
  stems.forEach((s, i) => {
    const mid = lane * (i + 0.5), tall = lane * 0.42, col = s.muted ? c.dim : stemColor(i);
    rect(x0, lane * i + 2, W, lane - 4, c.dim, 0.22);
    for (let k = 0; k < n; k++) { const ago = 1 - k / n, v = stemHist(i, ago) ** 1.3 * tall * (0.55 + hash(k + i * 99) * 0.45); line(x0 + k * 2, mid - v, x0 + k * 2, mid + v, 1, col, 0.35 + v / tall * 0.6); }
    line(x0, mid, w, mid, 1, col, 0.5);
    text(s.name, 0, mid + 3, { size: 8, color: s.level > 0.5 ? c.ink : c.grey });
  });
  line(w - 1, 0, w - 1, h, 1, c.ink);
});
