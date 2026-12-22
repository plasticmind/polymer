// Four bars of the output waveform. The playhead writes over what it drew last time around.
panel('Waveform feed', { tag: 'master', sizes: ['5x2', '4x2', '6x2', '3x2', '4x1'] });
const zoom = gene('feed_zoom', 0.8, 3, { value: 1.6 });
let wav = [], env = [], head = -1, peak = 0;
draw((w, h, dt) => {
  const W = w - 34, n = floor(W), stats = h > 90, top = stats ? 20 : 4, foot = stats ? 12 : 2;
  if (wav.length !== n) { wav = Array(n).fill(0); env = Array(n).fill(0); head = -1; }
  const at = floor(((music.cycle % 4) / 4) * n);
  if (music.playing && at !== head) {
    const steps = head < 0 || (at - head + n) % n > 40 ? 1 : (at - head + n) % n;
    for (let k = 0; k < steps; k++) {
      let hit = 0;
      for (let j = 0; j < 24; j++) { const v = wave((k + j / 24) / steps); if (abs(v) > abs(hit)) hit = v; }
      const i = (at - steps + 1 + k + n) % n; wav[i] = i % 2 ? abs(hit) : -abs(hit); env[i] = a.rms;
    }
    head = at;
  }
  peak = Math.max(peak * (1 - dt * 0.6), a.peak);
  if (stats) { const s = [['peak', `${dBText(peak)} dBFS`], ['rms', `${dBText(a.rms)} dBFS`], ['crest', a.rms > 0.001 ? `${dB(Math.max(1, peak / a.rms)).toFixed(1)} dB` : '--']];
    s.slice(0, clamp(Math.floor((W - 66) / 108), 1, 3)).forEach(([k, v], i) => { text(k, i * 108, 9); text(v, i * 108 + 28, 9, { color: c.ink }); });
    text(`bar ${((music.cycle % 4) + 1).toFixed(2)}`, W, 9, { align: 1, color: c.ink }); }
  const mid = lerp(top, h - foot, 0.36), amp = (h - foot - top) * 0.34, base = h - foot, eh = (h - foot - top) * 0.26;
  line(0, mid, W, mid, 1, c.main, 0.4); line(0, base - eh - 3, W, base - eh - 3, 1, c.dim, 0.8);
  for (let i = 1; i < n; i++) {
    if (i === (head + 1) % n) continue;
    const age = ((head - i + n) % n) / n, al = 1 - age * 0.72;
    line(i - 1, mid - clamp(wav[i - 1] * zoom(), -1, 1) * amp, i, mid - clamp(wav[i] * zoom(), -1, 1) * amp, 1, c.main, al);
    const [p, q] = [clamp(env[i - 1] * 2.4) * eh, clamp(env[i] * 2.4) * eh];
    quad(i - 1, base - p, i, base - q, i, base, i - 1, base, c.warm, 0.22 * al); line(i - 1, base - p, i, base - q, 1, c.warm, al);
  }
  if (head >= 0) { box(clamp(head - 14, 0, W - 28), mid - amp, 28, amp * 2, c.grey, 0.7); line(head, top, head, base, 1.5, c.warm); disc(head, top, 2.2, c.ink); }
  for (let i = 0; i < 4; i++) { line((i / 4) * W, base, (i / 4) * W, base + 3, 1, c.grey); if (stats) text(`bar ${i + 1}`, (i / 4) * W + 4, h - 1, { size: 8 }); }
  for (const ch of [0, 1]) meter(W + 9 + ch * 13, top, 10, base - top, (dB(sideRms(ch)) + 54) / 54, { color: ch ? c.warm : c.light });
});
