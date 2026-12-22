// The spectrogram as terrain. New sound rises at the horizon and you fly over it. The gradient runs from the valley floor to the peaks.
panel('Terrain flyover', { sizes: ['5x3', '4x3', '5x4', '6x4'] });
const rough = gene('rough', 0.4, 1.8, { value: 1 });
const bank = gene('bank', -0.3, 0.3, { value: 0 });
const speed = gene('flight', 4, 16, { value: 8, source: 'energy', amount: 0.25 });
const COLS = 34, ROWS = 30;
const land = []; // the ridges between you and the horizon, nearest first. Each keeps its shape while you fly toward it.
let bend = 0; // the path steers toward the melody, and never turns a hard corner
let far = 0, gone = 0; // ridges made so far, and how far the nearest one has moved past you, from 0 to 1

/** A ridge: the sound at one moment, on top of rolling hills, with a valley to fly through. */
const ridge = (ago) => {
  far++;
  let lead = 0;
  for (let k = 0; k < 14; k++) lead += stemHist(3, clamp(ago + k * 0.012)) / 14;
  bend += (clamp(perlin(far * 0.09, 7) * 0.08 + (lead - 0.3) * lead * 0.14, -0.12, 0.12) - bend) * 0.22;
  return { sway: bend, v: Array.from({ length: COLS + 1 }, (_, i) => {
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
  // The path follows the ground, and floats a little above it.
  const course = land.map((r, j) => {
    const x = (r.sway + 0.5) * COLS, i = floor(x), ground = lerp(r.v[i], r.v[i + 1], x - i) * rough(), z = (j - gone) / (ROWS - 1);
    return [place(z, r.sway, ground + 0.16), place(z, r.sway, ground)];
  });
  // Far to near, and in from both sides, so that whatever is closer to you hides what is behind it.
  for (let j = ROWS - 2; j >= 0; j--) {
    const near = 1 - (j - gone) / (ROWS - 1), seen = clamp((ROWS - 1 - j + gone) / 5); // ridges rise out of the haze
    const [row, back] = [rows[j], rows[j + 1]];
    for (let n = 0; n < COLS; n++) {
      const right = n % 2, i = right ? COLS - (n >> 1) : (n >> 1) + 1, out = right ? i : i - 1; // out is the side farther from the middle
      const col = tone(max(land[j].v[i], land[j].v[i - 1]) * 1.15);
      quad(...back[i - 1], ...back[i], ...row[i], ...row[i - 1], mix(c.ground, col, (0.1 + near * 0.12) * seen));
      line(...back[i - 1], ...back[i], 1, col, (0.5 + near * 0.5) * seen);
      line(...back[out], ...row[out], 1, col, (0.3 + near * 0.4) * seen);
    }
    line(...course[j + 1][1], ...course[j][1], 1, c.hot, 0.35 * seen);
    line(...course[j + 1][0], ...course[j][0], 1 + near * 1.4, c.hot, seen);
  }
  // The nearest ridge runs on under you, and so does the path.
  const under = ([x0, y0], [x1, y1]) => { const k = y1 > y0 + 1 ? max(0, h - y1) / (y1 - y0) : 0; return [x1 + (x1 - x0) * k, max(y1, h)]; };
  for (let i = 0; i < COLS; i++) {
    const [p, q] = [rows[0][i], rows[0][i + 1]], col = tone(max(land[0].v[i], land[0].v[i + 1]) * 1.15);
    if (p[1] < h || q[1] < h) quad(...p, ...q, q[0], max(q[1], h), p[0], max(p[1], h), mix(c.ground, col, 0.22));
    line(...p, ...q, 1, col);
  }
  for (const k of [1, 0]) line(...course[0][k], ...under(course[1][k], course[0][k]), k ? 1 : 2.4, c.hot, k ? 0.35 : 1);
  const cells = [['bpm', music.bpm.toFixed(0)], ['bar', music.bar + 1], ['centroid', hz(a.centroid)], ['build', a.build.toFixed(2)]].slice(0, w < 300 ? 3 : 4);
  cells.forEach(([k, v], i) => { text(k, (i * w) / cells.length, 10); num(v, (i * w) / cells.length, 32, { size: 22 }); });
  rect(0, h - 4, w, 3, c.dim);
  rect(0, h - 4, w * ((music.cycle % 16) / 16), 3, c.main);
});
