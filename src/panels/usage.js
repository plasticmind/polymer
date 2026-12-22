// Loudness per beat for the last ten bars. The hot line holds the loudest beat so far.
panel('Energy usage', { tag: 'beat by beat', sizes: ['4x2', '3x2', '5x2', '4x3'] });
const N = 40;
let heard = false, bins = [], beat = -1, sum = [0, 0, 0];
draw((w, h) => {
  const b = floor(music.cycle * 4);
  if (b < beat) { bins = []; beat = b; }
  if (music.playing) { sum[0] += a.level; sum[1] += (a.high + a.air) / 2; sum[2]++; }
  if (b !== beat && sum[2]) { bins.push({ load: sum[0] / sum[2], top: clamp(sum[1] / sum[2]), kick: heard }); if (bins.length > N) bins.shift(); sum = [0, 0, 0]; heard = false; beat = b; }
  const x0 = 22, y0 = 20, y1 = h - 30, W = w - x0, bw = W / N, Y = (v) => lerp(y1, y0, v), pct = (v) => `${Math.round(v * 100)}%`;
  const loads = bins.map((q) => q.load), most = Math.max(0, ...loads);
  [['max', pct(most), c.hot], ['avg', pct(loads.reduce((p, q) => p + q, 0) / (loads.length || 1)), c.ink], ['now', pct(a.level), c.ink]].forEach(([k, v, col], i) => { text(k, x0 + i * 62, 9); text(v, x0 + i * 62 + 21, 9, { color: col }); });
  for (let i = 0; i <= 4; i++) { line(x0, Y(i / 4), w, Y(i / 4), 1, c.dim, 0.9); text(i * 25, x0 - 5, Y(i / 4) + 3, { size: 8, align: 1 }); }
  let run = 0;
  bins.forEach((q, i) => {
    const x = x0 + (N - bins.length + i) * bw, was = run; run = Math.max(run, q.load);
    rect(x, Y(q.load), bw * 0.84, y1 - Y(q.load), c.deep); line(x, Y(q.load), x + bw * 0.84, Y(q.load), 1, c.light);
    line(x + bw * 0.1, Y(q.top), x + bw * 0.7, Y(q.top), 1.2, c.ink, 0.9);
    if (i) line(x, Y(was), x, Y(run), 1.2, c.hot); line(x, Y(run), x + bw, Y(run), 1.2, c.hot);
    rect(x, y1 + 4, bw * 0.84, 4, q.kick ? (q.load === most ? c.hot : c.main) : c.dim); rect(x, y1 + 10, bw * 0.84, 2, q.top > 0.4 ? c.warm : c.dim);
  });
  text('10 bars ago', x0, h - 1, { size: 8 }); text('now', w, h - 1, { size: 8, align: 1 });
});
on('kick', () => { heard = true; });
