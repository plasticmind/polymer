// A mountain sliced into contours. Bass lifts the summit, and the hot plane is a live section.
panel('Contour stack', { tag: 'bass relief', sizes: ['3x3', '3x2', '4x3', '2x2'] });
const slices = gene('slices', 9, 22, { value: 15, step: 1 });
const ridge = gene('ridge', 0.1, 0.8, { value: 0.4, source: 'mid', amount: 0.2 });
let yaw = 0.6, lift = 0;
draw((w, h, dt) => {
  yaw += dt * 0.12;
  lift += (a.bass * 0.7 + a.kick * 0.3 - lift) * 0.15;
  const s = min(w / 3.1, h / 2.1), cx = w / 2, cy = h * 0.68;
  const P = (x, y, z) => { const X = x * cos(yaw) - y * sin(yaw), Y = x * sin(yaw) + y * cos(yaw); return [cx + X * s, cy + Y * s * 0.45 - z * s]; };
  const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const q = base.map(([x, y]) => P(x * 1.05, y * 1.05, 0)), u = base.map(([x, y]) => P(x * 1.05, y * 1.05, -0.07));
  texture(0.7);
  quad(...u.flat(), c.dim); quad(...q.flat(), shade(c.dim, 0.7)); path(q, 1, c.grey, 0.8, true);
  const n = slices();
  const height = 0.5 + lift * 0.9;
  for (let i = 0; i < n; i++) {
    const t = i / n, pts = [];
    for (let k = 0; k <= 56; k++) {
      const an = (k / 56) * TAU;
      const r = (1 - t) ** 0.75 * (0.72 + ridge() * (perlin(cos(an) * 1.6 + 5, sin(an) * 1.6 + t * 1.4 + music.cycle * 0.12) * 0.7 + 0.1)) * (0.9 + fft(abs(sin(an / 2))) * 0.2);
      pts.push(P(cos(an) * r, sin(an) * r, t ** 1.35 * height));
    }
    path(pts, 1.3, i === n - 1 ? c.hot : mix(c.deep, c.light, t), 0.95);
  }
  const x = sin(music.cycle * PI / 4) * 0.8;
  const plane = [P(x, -1.05, 0), P(x, 1.05, 0), P(x, 1.05, height), P(x, -1.05, height)];
  quad(...plane.flat(), c.hot, 0.16); path(plane, 1, c.hot, 0.8, true);
  const top = P(0, 0, height);
  line(top[0], top[1], top[0], 26, 1, c.ink, 0.7);
  num((height * 1000).toFixed(0), top[0] + 6, 28);
});
