// Noise that repeats on the bar. The outer rings come back every 8 bars, the inner ones every 4, and the marker runs one loop.
panel('Loop noise', { tag: '4 and 8 bars', sizes: ['3x3', '4x4', '4x3', '3x4'] });
const reach = gene('loop_reach', 0.1, 0.6, { value: 0.36 });
const detail = gene('loop_detail', 0.5, 3, { value: 1.4 });
const rings = gene('loop_rings', 8, 30, { value: 20, step: 1 });

draw((w, h) => {
  const R = min(w, h) * 0.47, n = rings();
  for (let k = 1; k <= n; k++) {
    const t = k / n, bars = t > 0.5 ? 8 : 4, loud = fft(1 - t);
    const ring = Array.from({ length: 73 }, (_, i) => {
      const th = (i / 72) * TAU;
      const r = R * t * (1 + loop(bars, cos(th) * detail(), sin(th) * detail() + t * 1.5) * reach() * (0.6 + a.level * 0.6));
      return [w / 2 + cos(th) * r * 0.86, h / 2 + sin(th) * r * 0.86];
    });
    path(ring, 1 + loud * 3.5, mix(c.ground, vivid(t * 0.5 + music.cycle / 32), 0.45 + loud * 0.55));
  }
  // The whole path of one point over 8 bars. It closes, because the noise does.
  const spot = (at) => [w / 2 + loop(8, 0, 20, { at, rough: 1 }) * w * 0.44, h / 2 + loop(8, 0, 50, { at, rough: 1 }) * h * 0.44];
  path(Array.from({ length: 97 }, (_, i) => spot((i / 96) * 8)), 1, c.ink, 0.4);
  const [x, y] = spot(music.cycle), s = 7 + a.kick * 8;
  rect(x - s / 2, y - s / 2, s, s, c.hot, 1, PI / 4);
  num(`${(floor(music.cycle) % 8) + 1}`, 0, 22, { size: 24 });
  text('of 8', 16, 21);
});
