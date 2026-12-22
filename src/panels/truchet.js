// A maze whose walls flip on every hat and snare.
panel('Truchet strip', { tag: 'hat / snare', sizes: ['1x4', '1x3', '3x1', '2x2'] });
const cell = gene('cell', 9, 22, { value: 13, step: 1 });
let bits = new Uint8Array(4000).map(() => random() < 0.5);
let hot = -1;
on('hat', () => { hot = floor(random(900)); bits[hot] ^= 1; });
on('snare', () => { const from = floor(random(700)); for (let i = 0; i < 60; i++) bits[from + i] ^= 1; });
draw((w, h) => {
  const s = cell(), cols = floor(w / s), rows = floor(h / s);
  const [ox, oy] = [(w - cols * s) / 2, (h - rows * s) / 2];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x, X = ox + x * s, Y = oy + y * s;
    const col = i === hot % (cols * rows) ? c.hot : pick(floor(i / 9));
    if (bits[i % 4000]) { arc(X, Y, s / 2, 2, 0, PI / 2, col); arc(X + s, Y + s, s / 2, 2, PI, PI * 1.5, col); }
    else { arc(X + s, Y, s / 2, 2, PI / 2, PI, col); arc(X, Y + s, s / 2, 2, PI * 1.5, TAU, col); }
  }
});
