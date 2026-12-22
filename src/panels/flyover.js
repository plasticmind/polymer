// The spectrogram as terrain. New sound rises at the horizon and you fly over it.
panel('Terrain flyover', { sizes: ['5x3', '4x3', '5x4', '6x4'] });
const rough = gene('rough', 0.4, 1.8, { value: 1 });
const bank = gene('bank', -0.3, 0.3, { value: 0 });
const speed = gene('flight', 4, 16, { value: 8, source: 'energy', amount: 0.25 });
const COLS = 34, ROWS = 30;
const land = []; // the ridges between you and the horizon, nearest first. Each keeps its shape while you fly toward it.
let far = 0, gone = 0; // ridges made so far, and how far the nearest one has moved past you, from 0 to 1

/** A ridge: the sound at one moment, on top of rolling hills, with a valley to fly through. */
const ridge = (ago) => {
  far++;
  let lead = 0;
  for (let k = 0; k < 14; k++) lead += stemHist(3, clamp(ago + k * 0.012)) / 14;
  return { sway: perlin(far * 0.09, 7) * 0.06 + (lead - 0.3) * lead * 0.12, v: Array.from({ length: COLS + 1 }, (_, i) => {
    const u = abs(i / COLS - 0.5), hills = 0.5 + 0.5 * perlin(i * 0.23 + 40, far * 0.17);
    return (hist(u * 1.7, ago) + hills * hills * 0.95) * (0.1 + u * 2.6);
  }) };
};

draw((w, h, dt) => {
  while (land.length < ROWS) land.push(ridge(1 - land.length / ROWS));
  for (gone += dt * speed() * (music.playing ? 1 : 0.35); gone >= 1; gone--) { land.shift(); land.push(ridge(0)); }
  const horizon = h * 0.3 + a.kick * 1.5;
  const place = (z, x, rise) => {
    const d = 0.16 + z * 1.5;
    return [w / 2 + (x * w * 0.95) / d + bank() * w * z * 0.6, horizon + (h * 0.12) / d - (rise * h * 0.16) / d];
  };
  const rows = land.map((r, j) => r.v.map((v, i) => place((j - gone) / (ROWS - 1), i / COLS - 0.5, v * rough())));
  for (let j = ROWS - 1; j >= 0; j--) {
    const near = 1 - (j - gone) / (ROWS - 1), seen = clamp((ROWS - 1 - j + gone) / 5); // ridges rise out of the haze
    const [row, back] = [rows[j], rows[j + 1]];
    for (let i = 1; i <= COLS; i++) {
      const [p, q] = [row[i - 1], row[i]];
      if (back) {
        quad(...back[i - 1], ...back[i], ...q, ...p, c.ground); // the land hides what is behind it
        line(...back[i], ...q, 1, c.deep, (0.35 + near * 0.55) * seen);
      }
      line(...p, ...q, 1, mix(c.deep, c.light, clamp(max(land[j].v[i], land[j].v[i - 1]) * 1.5)), (0.5 + near * 0.5) * seen);
    }
  }
  const course = land.map((r, j) => place((j - gone) / (ROWS - 1), r.sway, 0.4));
  path(course, 1.5, c.hot);
  path(course.map(([x, y], j) => [x + 1 + (ROWS - j) * 0.25, y]), 1, c.hot, 0.5);
  const cells = [['bpm', music.bpm.toFixed(0)], ['bar', music.bar + 1], ['centroid', hz(a.centroid)], ['build', a.build.toFixed(2)]].slice(0, w < 300 ? 3 : 4);
  cells.forEach(([k, v], i) => { text(k, (i * w) / cells.length, 10); num(v, (i * w) / cells.length, 32, { size: 22 }); });
  rect(0, h - 4, w, 3, c.dim);
  rect(0, h - 4, w * ((music.cycle % 16) / 16), 3, c.main);
});
