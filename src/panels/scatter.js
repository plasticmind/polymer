// Every event from the last four bars. New ones enter at the top, and pitch sets the side-to-side position.
panel('Event scatter', { tag: '4 bars', sizes: ['2x4', '1x4', '2x3', '1x3', '2x5'] });
const LANES = [['drums', (e) => e.orbit <= 2], ['bass', (e) => e.orbit === 3], ['lead', (e) => e.orbit === 4], ['pads', (e) => e.orbit >= 5]];
let seen = [], total = 0;
on('any', (e) => {
  const lane = LANES.findIndex(([, fits]) => fits(e)); total++;
  seen.push({ at: music.cycle, lane, x: e.note === undefined ? { kick: 0.2, snare: 0.5, hat: 0.8 }[e.kind] ?? 0.5 : ((e.note % 24) + 24) % 24 / 24, flag: e.kind === 'kick' && music.cycle % 4 < 0.12, note: e.note });
  if (seen.length > 700) seen.shift();
});
draw((w, h) => {
  seen = seen.filter((e) => music.cycle >= e.at && music.cycle - e.at < 4);
  const x0 = 18, W = w - x0, cw = W / 4, top = 52, base = h - 40, Y = (age) => lerp(top, base, age / 4), hue = [1, 2, 3, 4].map(stemColor), count = [0, 0, 0, 0];
  for (const e of seen) count[e.lane]++;
  num(`N ${String(total % 10000).padStart(4, '0')}`, 0, 22);
  text(`${seen.length} events in 4 bars`, 0, 34, { size: 8, color: c.main });
  for (let i = 0; i <= 4; i++) { line(x0, Y(i), w, Y(i), 1, c.grey, 0.7); text(i ? `-${i}` : 'now', 0, Y(i) + 3, { size: 8 }); if (i < 4) line(x0, Y(i + 0.5), w, Y(i + 0.5), 1, c.dim, 0.6); }
  LANES.forEach(([name], i) => { const cx = x0 + (i + 0.5) * cw, n = count[i]; line(cx, top, cx, base, 1, c.dim, 0.9);
    text(w < 130 ? name[0] : name, cx, top - 5, { size: 8, align: 0.5, color: hue[i] }); line(cx - cw * 0.36, base + 7, cx + cw * 0.36, base + 7, 1.5, hue[i]);
    text(n, cx, base + 19, { size: 8, align: 0.5, color: c.ink }); text(`${Math.round((n / Math.max(1, seen.length)) * 100)}%`, cx, base + 30, { size: 8, align: 0.5 }); });
  for (const e of seen) { const x = x0 + (e.lane + 0.12 + e.x * 0.76) * cw, y = Y(music.cycle - e.at), fresh = music.cycle - e.at < 0.06;
    rect(x - 1.2, y - 1.2, fresh ? 4 : 2.4, fresh ? 4 : 2.4, fresh ? c.hot : hue[e.lane], 0.95);
    if (e.flag) { rect(x - 4, y - 4, 8, 8, c.hot, 0.4); box(x - 5, y - 5, 10, 10, c.hot); } }
  const last = seen.at(-1); if (last?.note !== undefined && w > 130) text(noteName(last.note), w, 20, { align: 1, color: c.hot, size: 12 });
});
