// Petals, leaves, and arches in a grid, colored by the gradient. Each kick swaps two tiles, and each snare turns a diagonal. Click for a new layout.
panel('Tile mosaic', { sizes: ['5x4', '4x4', '6x4', '5x3', '4x3'] });
const rows = gene('mosaic_rows', 3, 7, { value: 4, step: 1 });
const large = gene('mosaic_large', 0, 0.6, { value: 0.28 }); // the odds of a tile that covers four cells
const gaps = gene('mosaic_gaps', 0, 0.4, { value: 0.1 });
const SHAPES = ['drop', 'drop', 'drop', 'drop', 'leaf', 'leaf', 'dome', 'corner', 'quadrant', 'quadrant', 'square', 'disc', 'slope', 'rainbow', 'rainbow', 'badge'];
const ICONS = ['hand', 'star', 'nut'];
let tiles = [], was = '', layout = 1, swaps = 0;

/** Choose what a tile shows. The same number always gives the same choice. */
function dress(t, n) {
  t.shape = SHAPES[floor(hash(n * 3.17 + 1) * SHAPES.length)];
  t.icon = ICONS[floor(hash(n * 5.31 + 2) * ICONS.length)];
  t.face = floor(hash(n * 7.93 + 3) * 4);
  t.tone = hash(n * 2.71 + 4) * 0.8;
  t.backed = t.shape !== 'square' && hash(n * 9.17 + 5) < 0.3;
}
function build(cols, count) {
  const taken = new Set();
  tiles = [];
  for (let j = 0; j < count; j++) for (let i = 0; i < cols; i++) {
    if (taken.has(i + ',' + j)) continue;
    const n = layout * 101 + j * 37 + i;
    const fits = i + 1 < cols && j + 1 < count && !taken.has(i + 1 + ',' + j);
    const span = fits && hash(n + 0.5) < large() ? 2 : 1;
    for (let a = 0; a < span; a++) for (let b = 0; b < span; b++) taken.add(i + a + ',' + (j + b));
    if (span === 1 && hash(n + 0.7) < gaps()) continue;
    const t = { i, j, span, size: 0, turn: 0, next: 0, stem: tiles.length % 6 };
    dress(t, n);
    t.turn = t.face;
    tiles.push(t);
  }
}
on('kick', () => {
  for (let k = 0; k < 2 && tiles.length; k++) tiles[floor(hash(++swaps * 1.7) * tiles.length)].next = swaps + 1000;
});
on('snare', () => {
  const line = floor(hash(++swaps * 2.3) * 5);
  for (const t of tiles) if ((t.i + t.j) % 5 === line) t.face++;
});
grab((x, y, phase) => { if (phase === 'down') layout++; return phase === 'down' || phase === 'hover'; });
tag(() => `${tiles.length} tiles`);

draw((w, h, dt) => {
  const count = rows(), cols = max(1, floor(w / (h / count) + 0.5));
  const cell = min(w / cols, h / count);
  const key = [cols, count, large(), gaps(), layout].join();
  if (key !== was) { was = key; build(cols, count); }
  const [left, top] = [(w - cols * cell) / 2, (h - count * cell) / 2];
  for (const t of tiles) {
    // A tile shrinks away, changes, and grows back.
    t.size += ((t.next ? 0 : 1) - t.size) * min(1, dt * (t.next ? 22 : 11));
    if (t.next && t.size < 0.06) { dress(t, t.next); t.next = 0; t.turn = t.face - 1; }
    t.turn += (t.face - t.turn) * min(1, dt * 9);
    const [x, y] = [left + (t.i + t.span / 2) * cell, top + (t.j + t.span / 2) * cell];
    const side = (t.span * cell - max(1, cell * 0.02)) * t.size * 1.06; // a drawing keeps a 3% margin on each side
    const level = stems[t.stem].level;
    const at = t.tone + (t.i + t.j) * 0.06 + music.cycle / 32;
    const color = mix(vivid(at), c.ground, 0.3 - level * 0.3);
    const rot = t.turn * PI / 2;
    if (t.backed) stamp('square', x, y, side, { color: mix(vivid(at + 0.35), c.ground, 0.72) });
    if (t.shape === 'badge') {
      stamp('disc', x, y, side, { color });
      stamp(t.icon, x, y, side * (0.56 + level * 0.12), { color: c.ground });
    } else stamp(t.shape, x, y, side, { rot, color: (part) => (part ? vivid(at + 0.3) : color) });
  }
});
