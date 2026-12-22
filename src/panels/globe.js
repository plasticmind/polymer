// Melody as flight paths. Each pitch is a city; each interval is an arc.
panel('Interval globe', { tag: 'note to note', sizes: ['3x3', '4x3', '2x2'] });
const tilt = gene('tilt', -0.8, 0.8, { value: 0.35 });
const turn = gene('turn', 0.05, 0.6, { value: 0.2 });
let rot = 0, lastNote = null;
const flights = [];
const city = (m) => [((m * 7) % 12) / 12 * TAU, clamp((m - 60) / 40, -1, 1) * 1.2];
on('any', (e) => {
  if (e.note === undefined || e.orbit < 3) return;
  if (lastNote !== null && lastNote !== e.note) { flights.push({ from: lastNote, to: e.note, t: 0 }); if (flights.length > 26) flights.shift(); }
  lastNote = e.note;
});
draw((w, h, dt) => {
  rot += dt * turn();
  const R = min(w, h) * 0.46, cx = w / 2, cy = h / 2;
  const proj = (lon, lat, lift = 1) => {
    const x = cos(lat) * sin(lon + rot), z0 = cos(lat) * cos(lon + rot), y0 = sin(lat);
    const y = y0 * cos(tilt()) - z0 * sin(tilt()), z = y0 * sin(tilt()) + z0 * cos(tilt());
    return [cx + x * R * lift, cy - y * R * lift, z];
  };
  circle(cx, cy, R, 1, c.grey, 0.7);
  for (let i = 0; i < 12; i++) for (let k = 0; k < 24; k++) {
    const p = proj((i / 12) * TAU, (k / 24) * PI - PI / 2), q = proj((i / 12) * TAU, ((k + 1) / 24) * PI - PI / 2);
    if (p[2] > 0) line(p[0], p[1], q[0], q[1], 1, c.dim, 0.9);
  }
  for (const m of new Set(music.score.filter((e) => e.note !== undefined).map((e) => Math.round(e.note)))) {
    const p = proj(...city(m));
    if (p[2] < -0.1) continue;
    disc(p[0], p[1], 2, tone((m - 36) / 60));
    text(noteName(m), p[0] + 5, p[1] + 3, { size: 8 });
  }
  flights.forEach((f, i) => {
    f.t += dt;
    const [A, B] = [city(f.from), city(f.to)];
    const newest = i === flights.length - 1;
    const pts = [];
    const end = min(1, f.t * 5);
    for (let k = 0; k <= 18; k++) { const u = (k / 18) * end; pts.push(proj(lerp(A[0], B[0], u), lerp(A[1], B[1], u), 1 + sin(u * PI) * 0.16)); }
    path(pts, newest ? 2 : 1, newest ? c.hot : tone((f.to - 36) / 60), newest ? 1 : 0.15 + 0.5 * (i / flights.length));
  });
});
