// Six stems as vital signs. Spikes draw heavier.
panel('Impulse monitor', { tag: '6 stems', sizes: ['1x3', '2x3', '1x4', '2x2'] });
draw((w, h) => {
  const rowH = h / 6;
  stems.forEach((s, i) => {
    const mid = rowH * (i + 0.94);
    const pts = [];
    const n = floor(w / 2);
    for (let k = 0; k <= n; k++) pts.push([(k / n) * w, mid - (stemHist(i, 0.5 * (1 - k / n))) * rowH * 0.6]);
    text(s.name, 0, rowH * i + 8, { size: 8 });
    for (let k = 1; k < pts.length; k++) line(...pts[k - 1], ...pts[k], mid - pts[k][1] > rowH * 0.5 ? 2 : 1, stemColor(i));
  });
});
