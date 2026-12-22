// Drones regroup every four bars: grid, sphere, rings, helix, and the name of the loudest stem.
panel('Drone formation', { tag: '180 drones', sizes: ['4x3', '5x3', '3x3', '4x4'] });
const loose = gene('drone_scatter', 0, 0.4, { value: 0.04, source: 'snare', amount: 0.35 });
const orbit_ = gene('drone_orbit', 0.05, 0.6, { value: 0.18 });
const N = 180, FORMS = [0, 1, 0, 2, 3, 0], SHAPES = ['Grid', 'Sphere', 'Rings', 'Helix'];
// Five by seven letters, one number per row.
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], I: [14, 4, 4, 4, 4, 4, 14], K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], U: [17, 17, 17, 17, 17, 17, 14], X: [17, 17, 10, 4, 10, 17, 17],
};
const word = (s) => {
  const pts = [], span = s.length * 6 - 1, k = 2.9 / Math.max(span, 17);
  [...s].forEach((ch, n) => FONT[ch].forEach((bits, y) => { for (let x = 0; x < 5; x++) if (bits & (16 >> x)) pts.push([(n * 6 + x - span / 2 + 0.5) * k, (3 - y) * k, 0]); }));
  return pts;
};
const slot = (shape, i) => {
  if (shape === 0) return [((i % 18) - 8.5) * 0.17, -0.35 + sin(i * 0.7 + now()) * 0.05, (floor(i / 18) - 4.5) * 0.24];
  if (shape === 1) { const y = 1 - (2 * i + 1) / N, r = sqrt(1 - y * y), t = i * 2.39996; return [cos(t) * r * 0.95, y * 0.95, sin(t) * r * 0.95]; }
  if (shape === 2) { const k = i % 3, t = (i / N) * TAU + now() * (k - 1) * 0.3; return [cos(t) * (0.6 + k * 0.42), (k - 1) * 0.28, sin(t) * (0.6 + k * 0.42)]; }
  const t = (i / N) * TAU * 4 + (i % 2) * PI; return [cos(t) * 0.6, (i / N) * 2 - 1, sin(t) * 0.6];
};
let drones = [], spelled = '', letters = [], step = -1, label = 'Grid', around = 0;
draw((w, h, dt) => {
  around += dt * orbit_();
  if (!drones.length) drones = Array.from({ length: N }, (_, i) => ({ p: slot(0, i), k: random(1000) }));
  const part = floor(music.cycle / 4), phase = part % 6, shape = FORMS[phase], spell = phase === 2 || phase === 5;
  if (part !== step) {
    step = part;
    if (spell) { spelled = stems.reduce((best, s) => (s.level > best.level ? s : best)).name; letters = word(spelled.toUpperCase()); }
    label = spell ? spelled : SHAPES[shape];
  }
  const yaw = spell ? sin(now() * 0.4) * 0.45 : around, pitch = 0.32, S = min(w * 0.33, h * 0.33), ease = 1 - Math.exp(-dt * 2.6);
  const [cy, sy, cp, sp] = [cos(yaw), sin(yaw), cos(pitch), sin(pitch)];
  const at = ([x, y, z]) => {
    const [X, Z] = [x * cy + z * sy, z * cy - x * sy];
    const [Y, D] = [y * cp + Z * sp, Z * cp - y * sp], k = 3.4 / (3.4 - D);
    return [w / 2 + X * S * k, h * 0.45 - Y * S * k, k];
  };
  for (let i = -5; i <= 5; i++) { const g = i * 0.36;
    line(...at([g, -1.25, -1.8]).slice(0, 2), ...at([g, -1.25, 1.8]).slice(0, 2), 1, c.dim, 0.5);
    line(...at([-1.8, -1.25, g]).slice(0, 2), ...at([1.8, -1.25, g]).slice(0, 2), 1, c.dim, 0.5); }
  drones.forEach((d, i) => {
    const goal = spell ? letters[i % letters.length] : slot(shape, i), wob = loose() * (0.4 + hash(i));
    for (let a_ = 0; a_ < 3; a_++) d.p[a_] += (goal[a_] + sin(now() * 2 + i * (a_ + 1.7)) * wob - d.p[a_]) * ease * (0.6 + hash(i + 9) * 0.8);
    const q = at(d.p), g = at([d.p[0], -1.25, d.p[2]]), r = (1.5 + a.kick * 1.2) * q[2], col = i ? pick(d.k) : c.hot;
    line(q[0], q[1], g[0], g[1], 1, c.dim, 0.3);
    line(q[0] - r * 2, q[1], q[0] + r * 2, q[1], 1, col, 0.8);
    disc(q[0], q[1], r, col);
    if (!i) { line(q[0], q[1], q[0], q[1] - 26, 1, c.hot); line(q[0], q[1] - 26, q[0] + 14, q[1] - 26, 1, c.hot); text('lead unit', q[0] + 17, q[1] - 23, { size: 8, color: c.hot }); }
  });
  num(label, 0, h - 4);
});
