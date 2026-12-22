// Every note drops a ball through the pegs. Low notes land on the left, and the board clears every 16 bars.
panel('Peg board', { tag: 'notes by pitch', sizes: ['2x3', '1x4', '2x4', '1x3', '3x3'] });
const ROWS = 9, gravity = gene('peg_speed', 5, 16, { value: 9 });
let bins = [], balls = [], phrase = -1, total = 0;
on('any', (e) => {
  if (!bins.length || balls.length > 90) return;
  const f = e.note === undefined ? 0.5 + (random() - 0.5) * 0.5 : clamp((e.note - 28) / 62 + (random() - 0.5) * 0.08, 0, 0.999);
  balls.push({ to: floor(f * bins.length), t: 0, k: random(1000), rgb: e.rgb, hot: e.kind === 'kick' });
});
draw((w, h, dt) => {
  const n = clamp(floor(w / 11), 7, 21);
  if (bins.length !== n) { bins = Array(n).fill(0); balls = []; total = 0; }
  const p = floor(music.cycle / 16);
  if (p !== phrase) { phrase = p; bins.fill(0); total = 0; }
  const cw = w / n, top = 34, split = h * 0.52, gap = (split - top) / ROWS, floor_ = h - 6;
  for (let r = 0; r < ROWS; r++) for (let i = 0; i <= n - (r % 2); i++) disc((i + (r % 2) * 0.5) * cw, top + r * gap, 1, c.grey, 0.55);
  const peak = Math.max(...bins, 1), unit = min(cw * 0.8, (floor_ - split - 6) / peak);
  bins.forEach((v, i) => { for (let k = 0; k < v; k++) rect(i * cw + cw * 0.14, floor_ - (k + 1) * unit, cw * 0.72, Math.max(0.6, unit * 0.78), v === peak ? c.hot : k === v - 1 ? c.ink : tone(i / (n - 1)), 0.95); });
  line(0, floor_ + 2, w, floor_ + 2, 1, c.grey, 0.6);
  balls = balls.filter((b) => {
    b.t += dt * gravity();
    const row = min(floor(b.t), ROWS), f = min(1, b.t - row), goal = (b.to + 0.5) * cw;
    const spot = (r) => lerp(w / 2, goal, (r / ROWS) ** 1.3) + (r > 0 && r < ROWS ? (hash(b.k + r) - 0.5) * cw * 1.2 : 0);
    const x = row >= ROWS ? goal : lerp(spot(row), spot(row + 1), f);
    const y = row >= ROWS ? split + (b.t - ROWS) ** 2 * 26 : top + (row + f - abs(sin(f * PI)) * 0.35) * gap;
    if (y >= floor_ - bins[b.to] * unit) { bins[b.to]++; total++; return false; }
    disc(x, y, clamp(cw * 0.24, 1.6, 4), b.hot ? c.hot : b.rgb ?? c.light);
    return true;
  });
  num(String(total).padStart(3, '0'), 0, 22);
});
