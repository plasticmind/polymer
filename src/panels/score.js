// The pattern itself: one cycle behind the playhead, three cycles ahead.
panel('Score', { tag: 'pattern query', sizes: ['4x2', '3x2', '5x2', '4x1'] });
draw((w, h) => {
  const x0 = 34, W = w - x0;
  const X = (cyc) => x0 + ((cyc - music.cycle + 1) / 4) * W;
  const lane = h / 6;
  stems.forEach((s, i) => {
    text(s.name, 0, i * lane + lane * 0.6, { size: 8, color: s.level > 0.5 ? c.ink : c.grey });
    line(x0, (i + 1) * lane - 1, w, (i + 1) * lane - 1, 1, c.dim, 0.7);
  });
  for (let b = Math.ceil(music.cycle - 1); b < music.cycle + 3; b++) {
    line(X(b), 0, X(b), h, 1, c.dim);
    text(b, X(b) + 3, h - 3, { size: 8 });
  }
  for (const e of music.score) {
    const i = min(5, e.orbit - 1);
    const live = music.cycle >= e.begin && music.cycle < e.end;
    const x = max(x0, X(e.begin));
    const bw = max(1.5, X(e.end) - x - 1.5);
    if (x > w || X(e.end) < x0) continue;
    const pitch = e.note === undefined ? 0.5 : 1 - clamp((e.note - 28) / 60);
    const y = i * lane + 3 + pitch * (lane - 9);
    const past = e.end < music.cycle;
    rect(x, live ? y - 1 : y, min(bw, w - x), live ? 5 : 3, stemColor(i), live ? 1 : past ? 0.3 : 0.75);
  }
  line(x0 + W / 4, 0, x0 + W / 4, h, 1, c.hot);
});
