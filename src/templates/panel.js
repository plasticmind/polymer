// Rings that breathe with the spectrum and flash on each kick.
panel('New panel', { tag: 'sketch', sizes: ['3x3', '2x2', '4x3'] });

const rings = gene('rings_drawn', 2, 14, { value: 7, step: 1 });
let hit = 0;

on('kick', () => { hit = 1; });

draw((w, h, dt) => {
  hit *= 0.9;
  for (let i = 1; i <= rings(); i++) {
    const t = i / rings();
    circle(w / 2, h / 2, t * min(w, h) * 0.46, 1 + fft(t) * 8, i === 1 ? c.hot : pick(i), 0.5 + hit * 0.5);
  }
});
