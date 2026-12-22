// A city of frequency bands. Height is energy, and the tallest block is flagged.
panel('Band city', { tag: 'loudest band', sizes: ['3x3', '4x3', '3x2'] });
const N = 11;
const heights = new Array(N * N).fill(0);
const sprawl = gene('sprawl', 0.5, 1, { value: 0.86 });
const tall = gene('tall', 0.5, 2, { value: 1.1, source: 'kick', amount: 0.12 });

draw((w, h) => {
  const s = min(w / (N * 1.9), h / (N * 1.6));
  const [cx, cy] = [w / 2, h * 0.36];
  let best = 0;
  for (let i = 0; i < N * N; i++) {
    const v = fft(hash(i) ** 0.8) * (0.35 + hash(i + 900) * 0.65);
    heights[i] += (v - heights[i]) * (v > heights[i] ? 0.6 : 0.12);
    if (heights[i] > heights[best]) best = i;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    const size = s * sprawl() * (0.55 + hash(i + 50) * 0.45);
    const z = 2 + heights[i] * s * 6 * tall();
    const lot = (s - size) / 2;
    const col = i === best ? c.hot : heights[i] > 0.62 ? c.ink : pick(i);
    cube(cx, cy, x * s + lot, y * s + lot, 0, size, size, z, col);
    if (i === best) {
      const q = iso((x + 0.5) * s, (y + 0.5) * s, z);
      line(cx + q[0], cy + q[1], cx + q[0], 16, 1, c.hot);
      line(cx + q[0], 16, cx + q[0] + 22, 16, 1, c.hot);
      text(`${hz(hash(i) ** 0.8)}`, cx + q[0] + 26, 19, { color: c.hot });
    }
  }
  num(Math.round(a.energy * 100), 0, h - 16);
  text('energy %', 0, h - 4, { size: 8 });
});
