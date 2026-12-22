// Field lines between stems. Louder stems pull harder; drums and tones repel.
panel('Magnetosphere', { tag: 'field lines', sizes: ['3x3', '4x3', '2x2'] });
const flow = gene('flow', 0.1, 1, { value: 0.4 });
const density = gene('field_density', 8, 22, { value: 14, step: 1 });
const charge = stems.map(() => 0);
let t = 0;
draw((w, h, dt) => {
  t += dt * flow() * 0.4;
  // The charge follows each stem slowly, so a drum hit bends the lines instead of whipping them.
  stems.forEach((s, i) => { charge[i] += (s.level - charge[i]) * (1 - Math.exp(-dt / 0.6)); });
  const poles = stems.map((s, i) => ({
    x: w / 2 + cos(t * (0.4 + i * 0.13) + i * 1.9) * w * (0.16 + 0.05 * i),
    y: h / 2 + sin(t * (0.5 + i * 0.11) + i * 2.6) * h * (0.14 + 0.045 * i),
    q: (i % 2 ? -1 : 1) * (0.25 + charge[i]), s, col: stemColor(i),
  }));
  line(w / 2, 0, w / 2, h, 1, c.dim); line(0, h / 2, w, h / 2, 1, c.dim);
  const loud = poles.reduce((m, p) => (abs(p.q) > abs(m.q) ? p : m));
  for (const p of poles) {
    if (p.q < 0) continue;
    for (let k = 0; k < density(); k++) {
      const an = (k / density()) * TAU;
      let x = p.x + cos(an) * 6, y = p.y + sin(an) * 6;
      const pts = [[x, y]];
      for (let n = 0; n < 46; n++) {
        let ex = 0, ey = 0, done = false;
        for (const o of poles) {
          const dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy + 9;
          if (o.q < 0 && d2 < 110) done = true;
          const f = o.q / (d2 * sqrt(d2));
          ex += dx * f; ey += dy * f;
        }
        const m = sqrt(ex * ex + ey * ey) || 1;
        x += (ex / m) * 8; y += (ey / m) * 8;
        pts.push([x, y]);
        if (done || x < -20 || y < -20 || x > w + 20 || y > h + 20) break;
      }
      path(pts, 1, p.col, 0.25 + p.s.level * 0.7);
    }
  }
  for (const p of poles) {
    disc(p.x, p.y, 2 + p.s.level * 7, p.col);
    circle(p.x, p.y, 9 + p.s.level * 8, 1, p === loud ? c.ink : c.grey, 0.8);
    text(p.s.name, p.x + 12 + p.s.level * 8, p.y - 10, { size: 8, color: p === loud ? c.ink : c.grey });
  }
});
