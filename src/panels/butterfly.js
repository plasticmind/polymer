// The Lorenz attractor. Loud passages speed it up, and a kick knocks one strand off course.
panel('Butterfly', { tag: 'chaos', sizes: ['2x2', '3x3', '3x2', '2x3'] });
const rho = gene('chaos', 22, 40, { value: 28 }), trail = gene('chaos_trail', 0.96, 0.995, { value: 0.985 });
let strands = [], spin = 0;
on('kick', () => { const s = strands[floor(random(strands.length))]; if (s) { s.p[0] += gauss() * 4; s.p[1] += gauss() * 4; } });
paint(() => ({ keep: trail() }), (w, h, dt) => {
  if (!strands.length) strands = Array.from({ length: 5 }, (_, i) => ({ p: [1 + i * 0.3, 1, 20 + i], last: null, k: i * 17 }));
  spin += dt * 0.12;
  const steps = 14, d = (min(dt, 0.04) * (0.35 + a.level * 1.1)) / steps, S = min(w / 52, h / 54);
  const at = ([x, y, z]) => [w / 2 + (x * cos(spin) + y * sin(spin)) * S, h * 0.98 - z * S];
  strands.forEach((s, i) => { for (let n = 0; n < steps; n++) {
    const [x, y, z] = s.p; s.p = [x + 10 * (y - x) * d, y + (x * (rho() - z) - y) * d, z + (x * y - (8 / 3) * z) * d];
    if (!s.p.every((q) => abs(q) < 200)) s.p = [1, 1, 20];
    const q = at(s.p); if (s.last && music.playing) line(...s.last, ...q, 0.8 + a.kick * 1.4, i === 0 ? c.hot : pick(s.k), 0.75); s.last = q;
  } });
});
draw((w, h) => { const s = strands[0]; if (!s?.last) return; disc(...s.last, 2.5, c.ink); circle(...s.last, 6 + a.kick * 8, 1, c.hot, 0.8);
  if (h > 150) ['x', 'y', 'z'].forEach((k, i) => text(`${k} ${s.p[i].toFixed(1)}`, 0, 10 + i * 11, { size: 8 })); });
