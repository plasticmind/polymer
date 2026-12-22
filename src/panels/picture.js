// A photo, rebuilt in tiles that swell with the spectrum. Drop a photo on the wall to use it, and its colors become the palette.
panel('Picture tiles', { sizes: ['4x4', '4x3', '5x4', '3x4', '5x3'] });
const columns = gene('tile_columns', 16, 56, { value: 34, step: 2 });
const slip = gene('tile_slip', 0, 0.2, { value: 0.05, source: 'snare', amount: 0.3 });
const lift = gene('tile_lift', 0, 1, { value: 0.6 });
tag(() => art.photo?.name ?? 'drop a photo');

draw((w, h) => {
  const cols = columns(), cw = w / cols, rows = max(1, Math.round(h / cw)), ch = h / rows;
  for (let j = 0; j < rows; j++) {
    const v = (j + 0.5) / rows, push = loop(4, 3, j * 0.21) * slip() * (0.3 + stems[2].level);
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols;
      const col = art.photo ? art.colorAt((u + push + 1) % 1, v) : vivid(v * 0.3 + loop(8, u * 1.6 + push * 3, v * 1.6) * 0.5 + music.cycle / 32);
      const light = col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11;
      const s = clamp(1 - lift() * (1 - fft(0.05 + light * 0.8)) * 0.75, 0.15, 1.02);
      rect(i * cw + (cw * (1 - s)) / 2, j * ch + (ch * (1 - s)) / 2, cw * s, ch * s, col);
    }
  }
});
