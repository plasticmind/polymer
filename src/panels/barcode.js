// The current spectrum as a barcode.
panel('Spectral code', { sizes: ['2x1', '1x1', '3x1'] });
draw((w, h) => {
  let x = 0, i = 0;
  while (x < w - 2) { const v = fft((x / w)); const bw = 1 + floor(v * 5); if (i % 2 === 0) rect(x, 0, min(bw, w - x), h - 14, v > 0.93 ? c.hot : c.ink, 0.25 + v * 0.75); x += bw + (i % 2 ? 0 : 1.5); i++; }
  for (let k = 0; k < 6; k++) text(Math.round(stems[k].level * 255).toString(16).padStart(2, '0'), (k / 6) * w, h, { size: 9 });
});
