// Shapes pack into a letter, colored by the gradient, and each one swells with its stem. Kicks blow them apart, and they glide home. Click to fill your drawing instead.
panel('Shape pack', { sizes: ['4x4', '5x4', '4x3', '3x3', '3x4'] });
const kinds = ['chevron', 'cross', 'triangle', 'quarter', 'hexagon', 'bolt', 'bloom'];
const swell = gene('pack_swell', 0, 0.9, { value: 0.45 });
const blast = gene('pack_blast', 0, 1.6, { value: 0.7 });
const amount = gene('pack_count', 80, 320, { value: 230, step: 10 });
const WORD = 'POLYMER';
const bodies = springs();
let drawing = false, was = '', size = 1;

const wanted = () => (drawing ? art.active?.name ?? 'P' : WORD[floor(music.bar / 4) % WORD.length]);
tag(() => (drawing ? wanted() : 'every 4 bars'));

/** Give every shape a home in the new outline. Shapes that it does not need shrink away. */
function rehome(w, h) {
  const spots = pack(wanted(), w * 0.94, h * 0.9, { count: amount(), min: 1.3, max: 9.5, gap: 0.4, seed: 3 });
  spots.forEach((s, i) => {
    const b = bodies.items[i] ?? bodies.add({ x: w / 2 + gauss() * w * 0.3, y: h / 2 + gauss() * h * 0.3, r: 0, i, kind: kinds[floor(hash(i + 0.5) * kinds.length)], face: floor(hash(i + 9) * 4) * (PI / 2) });
    Object.assign(b, { hx: s.x, hy: s.y, want: s.r });
  });
  bodies.items.slice(spots.length).forEach((b) => { b.want = 0; });
}
on('kick', () => { bodies.push(random(0.25, 0.75) * size, random(0.25, 0.75) * size, size * 5 * blast(), size * 0.6); });
on('snare', () => { for (const b of bodies) if (b.i % 3 === 0) b.spin += 9; });
grab((x, y, phase) => { if (phase === 'down') drawing = !drawing; return phase === 'down' || phase === 'hover'; });

draw((w, h, dt) => {
  size = min(w, h);
  const key = [wanted(), w, h, amount()].join();
  if (key !== was) { was = key; rehome(w, h); }
  bodies.step(dt, { stiff: 70, damp: 5 });
  for (const b of bodies) {
    b.r += (b.want - b.r) * min(1, dt * 7);
    if (b.r < 0.4) continue;
    const loud = stems[b.i % 6].level;
    stamp(b.kind, b.x, b.y, b.r * (1.75 + loud * swell()), { rot: b.face + b.turn, color: vivid(b.hx / w * 0.35 + b.hy / h * 0.45 + music.cycle / 32), alpha: 0.6 + loud * 0.4 });
  }
});
