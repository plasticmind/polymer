// A polar layout wrapped around a ball. Bass sits at the bottom, treble at the top, and loud bands push their dots out. Drag to turn it.
panel('Dot sphere', { tag: 'polar layout', sizes: ['4x4', '3x3', '5x4', '4x3'] });
const count = gene('sphere_count', 240, 900, { value: 620, step: 20 });
const reach = gene('sphere_reach', 0, 0.5, { value: 0.22 });
const lean = gene('sphere_lean', -0.9, 0.9, { value: 0.4 });
let spin = 0, extra = 0, hit = 0, drag = null, tip = 0;
on('kick', () => { hit = 1; });
on('snare', () => { extra += 2.2; });
grab((x, y, phase, w) => {
  if (phase === 'down') drag = [x, y];
  if (phase === 'move' && drag) { spin += (x - drag[0]) / w * 4; tip = clamp(tip + (y - drag[1]) / w * 3, -1.2, 1.2); drag = [x, y]; }
  if (phase === 'up') drag = null;
  return phase !== 'leave';
});

draw((w, h, dt) => {
  hit *= Math.exp(-dt * 6);
  extra *= Math.exp(-dt * 3);
  spin += dt * (0.25 + extra) * (drag ? 0 : 1);
  const n = floor(count()), R = min(w, h) * 0.39 * (1 + hit * 0.05);
  const dot = R * 1.55 / sqrt(n);
  const [ct, st] = [cos(lean() + tip), sin(lean() + tip)];
  const dots = polar(n, { turn: spin }).map((p) => {
    const y0 = 1 - 2 * p.t, ring = sqrt(1 - y0 * y0);
    const loud = fft(clamp(p.t < 0.5 ? 0.9 - p.t * 0.8 : 1 - p.t));
    const [x, z0] = [cos(p.a) * ring, sin(p.a) * ring];
    return { x, y: y0 * ct - z0 * st, z: y0 * st + z0 * ct, k: 1 + loud * reach(), loud, t: p.t };
  });
  // Far dots first, so that near ones cover them.
  dots.sort((p, q) => p.z - q.z);
  for (const p of dots) {
    const near = 0.5 + p.z * 0.5;
    const size = dot * (0.1 + 0.9 * near ** 1.6) * (0.72 + p.loud * 0.55);
    disc(w / 2 + p.x * R * p.k, h / 2 - p.y * R * p.k, size, mix(vivid(p.t * 0.5 + music.cycle / 32), c.ground, (1 - near) * 0.75));
  }
});
