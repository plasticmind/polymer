// Which of the twelve notes the track is using, and how recently.
panel('Pitch class', { tag: '12 notes', sizes: ['1x1', '2x2'] });
const heat = new Array(12).fill(0);
on('any', (e) => { if (e.note !== undefined && e.orbit > 2) heat[((Math.round(e.note) % 12) + 12) % 12] = 1; });
draw((w, h, dt) => {
  const R = min(w, h) * 0.46;
  const top = heat.indexOf(max(...heat));
  for (let i = 0; i < 12; i++) {
    heat[i] *= Math.exp(-dt * 0.7);
    const t = (i / 12) * TAU - PI / 2;
    arc(w / 2, h / 2, R * 0.76, R * 0.42, t - 0.23, t + 0.23, heat[i] > 0.04 ? (i === top ? c.hot : mix(c.deep, c.light, heat[i])) : c.dim, 0.35 + heat[i] * 0.65);
  }
  num(noteName(top).replace(/-?\d+$/, ''), w / 2, h / 2 + R * 0.17, { size: R * 0.5, align: 0.5 });
});
