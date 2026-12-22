// How alike two moments sound. Diagonal stripes mean the music is repeating.
panel('Self similarity', { tag: '8 s x 8 s', sizes: ['2x2', '3x3', '1x1'] });
draw((w, h) => {
  const N = w > 140 ? 22 : 12, s = min(w, h) / N, ox = (w - s * N) / 2;
  const frames = [];
  for (let i = 0; i < N; i++) { const v = []; for (let k = 0; k < 10; k++) v.push(hist(k / 9, i / N)); frames.push(v); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let d = 0;
    for (let k = 0; k < 10; k++) d += abs(frames[x][k] - frames[y][k]);
    const v = clamp(1.15 - d / 2.6);
    if (v > 0.03) rect(ox + x * s, y * s, s - 1, s - 1, x === y ? c.light : v > 0.9 ? c.light : v > 0.5 ? c.main : c.deep, x === y ? 0.5 : v);
  }
});
