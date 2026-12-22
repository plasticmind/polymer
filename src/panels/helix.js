// Left and right channels twist around each other. Rungs are the last few notes.
panel('Stereo helix', { tag: 'L, R', sizes: ['3x1', '4x1', '2x1', '1x3', '3x2'] });
const twist = gene('twist', 1, 4, { value: 2.2 });
draw((w, h) => {
  const tall = h > w * 1.6, [L, D] = tall ? [h, w] : [w, h];
  const put = (u, v) => (tall ? [v, u] : [u, v]);
  const n = floor(L / 6), t = music.cycle * PI, amp = D * 0.4;
  let p = null, q = null;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * L, an = (i / n) * TAU * twist() + t;
    const env = 0.55 + fft(i / n) * 0.45;
    const [y1, y2] = [D / 2 + sin(an) * amp * env, D / 2 - sin(an) * amp * env];
    const front = cos(an) > 0;
    const e = music.log[n - i];
    const A = put(u, y1), B = put(u, y2);
    if (i % 2 === 0) line(...A, ...B, 1, e?.kind === 'kick' ? c.hot : c.dim, e?.kind === 'kick' ? 0.9 : 0.8);
    const [left, right] = [tone(i / n), tone(1 - i / n)]; // the gradient runs one way on the left channel, and the other way on the right
    if (p) { line(...p, ...A, front ? 1.6 : 0.8, left, front ? 1 : 0.5); line(...q, ...B, front ? 0.8 : 1.6, right, front ? 0.5 : 1); }
    if (i % 2 === 0) { disc(...A, front ? 2.8 : 1.8, e?.rgb ?? left); disc(...B, front ? 1.8 : 2.8, right); }
    [p, q] = [A, B];
  }
});
