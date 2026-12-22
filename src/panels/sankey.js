// Stems on the left, frequency ranges on the right. Ribbon width is shared energy.
panel('Energy flow', { tag: 'stem to band', sizes: ['3x3', '3x2', '2x3', '2x2'] });
const names = ['sub', 'bass', 'lowmid', 'mid', 'high', 'air'];
const reach = [[1, 0.5, 0, 0, 0.1, 0], [0, 0, 0.2, 0.5, 0.8, 1], [0.8, 1, 0.4, 0.1, 0, 0], [0, 0, 0.5, 1, 0.6, 0.2], [0, 0.3, 1, 0.7, 0.3, 0], [0, 0, 0, 0.2, 0.7, 1]];
const flow = stems.map(() => names.map(() => 0.1));
draw((w, h) => {
  const x0 = 46, x1 = w - 46;
  let total = 0;
  stems.forEach((s, i) => names.forEach((n, j) => { const t = 0.015 + s.level * a[n] * reach[i][j]; flow[i][j] += (t - flow[i][j]) * 0.16; total += flow[i][j]; }));
  const gap = 5, scale = (h - gap * 5) / total;
  const right = names.map((_, j) => flow.reduce((s, f) => s + f[j], 0) * scale);
  const yr = []; right.reduce((y, v, j) => { yr[j] = y; return y + v + gap; }, 0);
  const into = [...yr];
  let y = 0;
  stems.forEach((s, i) => {
    const size = flow[i].reduce((p, q) => p + q, 0) * scale;
    let from = y;
    names.forEach((n, j) => {
      const t = flow[i][j] * scale, to = into[j];
      let prev = null;
      for (let k = 0; k <= 22; k++) {
        const u = k / 22, e = u * u * (3 - 2 * u), x = lerp(x0, x1, u), yy = lerp(from, to, e);
        if (prev) quad(prev[0], prev[1], x, yy, x, yy + t, prev[0], prev[1] + t, stemColor(i), 0.55);
        prev = [x, yy];
      }
      from += t; into[j] += t;
    });
    rect(x0 - 4, y, 3, size, stemColor(i));
    text(s.name, x0 - 9, y + size / 2 + 3, { size: 8, align: 1 });
    y += size + gap;
  });
  names.forEach((n, j) => { rect(x1 + 1, yr[j], 3, right[j], c.ink); text(n, x1 + 9, yr[j] + right[j] / 2 + 3, { size: 8 }); });
});
