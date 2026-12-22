// The events Strudel is playing right now, straight from the scheduler.
panel('Event log', { tag: 'live', sizes: ['2x3', '1x4', '1x3', '2x4'] });
draw((w, h) => {
  const wide = w > 150;
  const rowH = 11;
  text(wide ? 'cycle   sound      note  gain' : 'cycle  note', 0, 8, { size: 8 });
  const n = floor((h - 14) / rowH);
  for (let i = 0; i < min(n, music.log.length); i++) {
    const e = music.log[i];
    const y = 22 + i * rowH;
    const fresh = i < 1;
    const fade = 1 - (i / n) * 0.75;
    if (fresh) rect(-3, y - 9, w + 6, rowH, c.hot, 0.32);
    const col = e.kind === 'kick' ? c.hot : e.kind === 'lead' ? c.light : c.grey;
    text((e.cycle % 1000).toFixed(2).padStart(6, '0'), 0, y, { color: c.main, alpha: fade, size: 9 });
    if (wide) {
      text(e.s.slice(0, 9), 46, y, { color: col, alpha: fade });
      text(noteName(e.note), 104, y, { color: c.ink, alpha: fade });
      rect(134, y - 6, (w - 136) * min(1, e.gain), 4, col, fade);
    } else text(e.note === undefined ? e.s.slice(-5) : noteName(e.note), 44, y, { color: col, alpha: fade });
  }
});
