// The color pool. Area is the live chance that the next mark uses that color.
panel('Color odds', { tag: 'probability', sizes: ['3x2', '2x2', '4x2'] });
const flash = new Array(8).fill(0);
on('any', (e) => { flash[e.swatch] = 1; });
draw((w, h, dt) => {
  const items = pool.live.map((v, i) => ({ v, i })).sort((p, q) => q.v - p.v);
  const cut = (list, x, y, W, H) => {
    if (list.length === 1) {
      const { v, i } = list[0];
      flash[i] *= Math.exp(-dt * 7);
      const col = pool.rgb[i];
      const lit = 0.4 + flash[i] * 0.6, tile = mix(c.ground, col, lit), bright = (q) => q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
      const ink = abs(bright(tile) - bright(c.ink)) > 0.4 ? c.ink : c.ground;
      rect(x + 1, y + 1, W - 2, H - 2, col, lit);
      box(x + 1, y + 1, W - 2, H - 2, col);
      if (W > 34 && H > 26) num((v * 100).toFixed(H > 60 ? 1 : 0), x + 6, y + H - 6, { size: min(26, H * 0.5), color: ink });
      if (W > 44 && H > 46) text(pool.hex[i], x + 6, y + 13, { size: 8, color: ink, alpha: 0.8 });
      return;
    }
    const total = list.reduce((s, q) => s + q.v, 0);
    let sum = 0, k = 0;
    while (k < list.length - 1 && sum + list[k].v / 2 < total / 2) sum += list[k++].v;
    k = max(1, k); sum = list.slice(0, k).reduce((s, q) => s + q.v, 0);
    const f = sum / total;
    if (W > H) { cut(list.slice(0, k), x, y, W * f, H); cut(list.slice(k), x + W * f, y, W * (1 - f), H); }
    else { cut(list.slice(0, k), x, y, W, H * f); cut(list.slice(k), x, y + H * f, W, H * (1 - f)); }
  };
  cut(items, 0, 0, w, h);
});
