// One spiral of dots in a polar layout. Its step drifts, so arms form and dissolve. Each dot follows a frequency, and kicks send a ring outward.
panel('Dot spiral', { tag: 'polar layout', sizes: ['4x4', '3x3', '5x4', '4x3'] });
const step = gene('spiral_step', 0.2, 0.5, { value: 0.33 });
const count = gene('spiral_count', 160, 520, { value: 340, step: 10 });
const swell = gene('spiral_swell', 0.2, 1.6, { value: 0.8 });
const waves = [];
on('kick', () => { waves.push(0); if (waves.length > 5) waves.shift(); });

draw((w, h, dt) => {
  for (let i = 0; i < waves.length; i++) waves[i] += dt * 1.3;
  while (waves[0] > 1.3) waves.shift();
  const R = min(w, h) * 0.475, n = floor(count());
  const dot = R * 0.74 / sqrt(n); // about half the distance between two dots
  const side = music.cycle / 8 * TAU; // the heavy side goes around once every 8 bars
  for (const p of polar(n, { step: step() + loop(16, 0, 4) * 0.035, radius: R, inner: R * 0.13, power: 0.62, turn: -music.cycle / 32 * TAU })) {
    const far = p.r / R;
    let push = 0;
    for (const t of waves) push += Math.exp(-(((far - t) / 0.07) ** 2)) * (1 - t / 1.3);
    const loud = fft(far * 0.85);
    const size = dot * (0.16 + 0.44 * (0.5 + 0.5 * cos(p.a - side)) + loud * swell() * 0.7 + push * 0.3);
    const k = 1 + push * 0.05;
    disc(w / 2 + p.x * k, h / 2 + p.y * k, size, vivid(far * 0.45 + music.cycle / 32), clamp(0.5 + loud * 0.6 + push * 0.4));
  }
});
