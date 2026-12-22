// Tiles on springs, laid over the gradient. Kicks knock them away from a point, and they glide home. Hold the pointer down to pull them in.
panel('Spring field', { tag: 'hold to pull', sizes: ['4x3', '5x3', '3x3', '4x4', '3x2'] });
const stiff = gene('spring_pull', 20, 160, { value: 60 });
const damp = gene('spring_drag', 1.5, 9, { value: 3.5 });
const knock = gene('spring_knock', 0.2, 2, { value: 1 });
const field = springs();
let shape = '', at = null, W = 1, H = 1;

const lay = (w, h) => {
  const cols = max(4, Math.round(w / 24)), rows = max(3, Math.round(h / 24));
  field.items.length = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field.add({ x: ((i + 0.5) * w) / cols, y: ((j + 0.5) * h) / rows, stem: floor(hash(i * 31 + j * 7 + 0.5) * 6), size: min(w / cols, h / rows) });
};
on('kick', () => { field.push(random(0.15, 0.85) * W, random(0.15, 0.85) * H, min(W, H) * 5.5 * knock(), min(W, H) * 0.75); });
on('snare', () => { field.push(W / 2, H / 2, -min(W, H) * 2.5 * knock(), max(W, H) * 0.7); });
grab((x, y, phase) => {
  if (phase === 'down' || (phase === 'move' && at)) at = [x, y];
  if (phase === 'up' || phase === 'leave') at = null;
  return true;
});

draw((w, h, dt) => {
  const size = min(w, h) * 1.4;
  const key = `${w}x${h}`;
  if (key !== shape) { shape = key; [W, H] = [w, h]; lay(w, h); }
  if (at) field.pull(...at, min(w, h) * 60, min(w, h) * 0.9, dt);
  field.step(dt, { stiff: stiff(), damp: damp() });
  for (const b of field) if (abs(b.x - b.hx) + abs(b.y - b.hy) > 1.5) line(b.hx, b.hy, b.x, b.y, 1, c.grey, 0.4);
  for (const b of field) {
    const loud = stems[b.stem].level, s = b.size * (0.22 + loud * 0.5);
    rect(b.x - s / 2, b.y - s / 2, s, s, vivid((b.x / w) * 0.4 + (b.y / h) * 0.3 + music.cycle / 32 + min(0.25, (abs(b.x - b.hx) + abs(b.y - b.hy)) / size)), 0.55 + loud * 0.45, b.turn);
  }
});
