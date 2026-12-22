// Stereo field with phosphor persistence. A mono mix is a vertical line.
panel('Vectorscope', { tag: 'L, R', sizes: ['2x2', '1x1', '3x3'] });
const smear = gene('smear', 0.85, 0.985, { value: 0.94 });
paint(() => ({ keep: smear(), zoom: 1.004, spin: 0.002 }), (w, h) => {
  const s = min(w, h) * 0.75;
  let p = null;
  for (let i = 0; i < 256; i++) {
    const l = side(0, i / 256), r = side(1, i / 256);
    const q = [w / 2 + (r - l) * s * 1.1, h / 2 - (l + r) * s * 0.5];
    if (p) line(p[0], p[1], q[0], q[1], 1, mix(c.main, c.ink, min(1, abs(l + r))), 0.55);
    p = q;
  }
});
draw((w, h) => {
  const R = min(w, h) / 2 - 1;
  circle(w / 2, h / 2, R, 1, c.dim); circle(w / 2, h / 2, R / 2, 1, c.dim);
  line(w / 2 - R * 0.7, h / 2 - R * 0.7, w / 2 + R * 0.7, h / 2 + R * 0.7, 1, c.dim);
  line(w / 2 + R * 0.7, h / 2 - R * 0.7, w / 2 - R * 0.7, h / 2 + R * 0.7, 1, c.dim);
});
