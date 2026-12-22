// Sixty-four bars start in random order and finish sorted on the phrase, eight bars later.
panel('Sorter', { tag: 'done in 8 bars', sizes: ['2x2', '1x3', '2x3', '3x2', '4x2', '1x4'] });
const N = 64, METHODS = ['quick', 'shell', 'bubble'];
let v = [], ops = [], done = 0, phrase = -1, method = 0;
const plan = () => {
  v = Array.from({ length: N }, (_, i) => i + 1);
  for (let i = N - 1; i > 0; i--) { const j = floor(random(i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  const q = [...v], swap = (i, j) => { [q[i], q[j]] = [q[j], q[i]]; ops.push([i, j]); };
  ops = []; done = 0;
  if (method === 0) { const sort = (lo, hi) => { if (lo >= hi) return; let m = lo; for (let i = lo; i < hi; i++) { if (q[i] < q[hi]) { if (i !== m) swap(i, m); m++; } } if (m !== hi) swap(m, hi); sort(lo, m - 1); sort(m + 1, hi); }; sort(0, N - 1); }
  else if (method === 1) for (let gap = N >> 1; gap; gap >>= 1) for (let i = gap; i < N; i++) for (let j = i; j >= gap && q[j - gap] > q[j]; j -= gap) swap(j, j - gap);
  else for (let e = N - 1; e; e--) for (let i = 0; i < e; i++) if (q[i] > q[i + 1]) swap(i, i + 1);
};
draw((w, h) => {
  const p = floor(music.cycle / 8);
  if (p !== phrase || !v.length) { phrase = p; method = abs(p) % METHODS.length; plan(); }
  const t = (music.cycle % 8) / 8, goal = floor(clamp(t / 0.94) * ops.length);
  let live = [-1, -1];
  while (done < goal) { live = ops[done++]; [v[live[0]], v[live[1]]] = [v[live[1]], v[live[0]]]; }
  if (live[0] < 0 && done && done < ops.length) live = ops[done - 1];
  const bw = w / N, top = 40, sweep = t > 0.94 ? ((t - 0.94) / 0.06) * N : -1;
  v.forEach((x, i) => { const bh = (x / N) * (h - top - 4) * (0.94 + fft(i / N) * 0.06);
    const col = live.includes(i) || i < sweep ? c.hot : v[i] === i + 1 ? c.light : c.main;
    rect(i * bw, h - 2 - bh, Math.max(0.7, bw * 0.72), bh, col, live.includes(i) || i < sweep ? 1 : 0.85); });
  num(`${Math.round((ops.length ? done / ops.length : 1) * 100)}%`, 0, 22);
  text(`${METHODS[method]}, ${done} swaps`, 0, 34, { size: 8 });
});
