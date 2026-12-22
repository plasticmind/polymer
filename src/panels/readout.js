// One number, chosen by where the tile lands.
panel('Readout', { sizes: ['1x1', '2x1'] });
const items = [
  ['tempo', () => music.bpm.toFixed(0), 'bpm'], ['cycle', () => music.cycle.toFixed(1), ''],
  ['level', () => dBText(a.rms), 'dB'], ['generation', () => String(evolution.generation).padStart(3, '0'), ''],
  ['centroid', () => hz(a.centroid).split(' ')[0], hz(0.5) && 'Hz / kHz'], ['voices', () => String(music.score.filter((e) => music.cycle >= e.begin && music.cycle < e.end).length).padStart(2, '0'), ''],
];
const [label, value, unit] = items[floor(random(items.length))];
const bars = floor(random(3));
draw((w, h) => {
  text(label, 0, 9);
  num(value(), 0, 36, { size: 28, color: bars === 1 && a.kick > 0.5 ? c.hot : c.ink });
  text(unit, w, 9, { align: 1, size: 8 });
  const n = floor(w / 5);
  for (let i = 0; i < n; i++) { const v = bars === 0 ? fft(i / n) : bars === 1 ? stemHist(0, 1 - i / n) : hist(0.75, 1 - i / n); rect(i * 5, h - v * (h - 44) - 1, 3.5, v * (h - 44) + 1, v > 0.9 ? c.hot : c.main); }
});
