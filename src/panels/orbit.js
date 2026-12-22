// Harmonograph driven by the bass and lead. It draws over itself for many bars.
panel('Attractor', { tag: 'trails', sizes: ['3x3', '2x2', '4x3'] });
const petals = gene('petals', 2, 9, { value: 5, step: 1 });
const memory = gene('memory', 0.97, 0.999, { value: 0.992 });
const swell = gene('swell', 0.998, 1.006, { value: 1.001 });
let t = 0, prev = [];
paint(() => ({ keep: memory(), zoom: swell(), spin: 0.0009 * (petals() % 2 ? 1 : -1), warp: 0.0004 }), (w, h, dt) => {
  if (!music.playing) return;
  const R = min(w, h) * 0.42;
  for (let n = 0; n < 6; n++) {
    t += (dt / 6) * (0.7 + a.level * 2.2);
    for (let k = 0; k < 3; k++) {
      const r = R * (0.5 + 0.28 * sin(t * petals() + k * 2) + stems[2 + k].level * 0.24);
      const an = t * (1 + k * 0.007) + k * (TAU / 3);
      const q = [w / 2 + cos(an) * r, h / 2 + sin(an) * r];
      if (prev[k]) line(...prev[k], ...q, 0.8 + a.kick * 2.2, k === 0 ? c.main : k === 1 ? c.ink : c.hot, k === 2 ? 0.8 : 0.5);
      prev[k] = q;
    }
  }
});
draw((w, h) => { const R = min(w, h) * 0.48; circle(w / 2, h / 2, R, 1, c.dim); for (let i = 0; i < petals(); i++) { const an = (i / petals()) * TAU; disc(w / 2 + cos(an) * R, h / 2 + sin(an) * R, 2, c.hot); } });
