// A working mixer. Drag a fader to change the mix, and click a name to mute it.
panel('Audio mix', { tag: 'drag the faders', sizes: ['5x2', '4x2', '6x2', '4x3', '3x2'] });
const LOW = -36, HIGH = 18, SEG = 26;
let held = -1, clip = 0;
const place = (w, h) => { const side = w > 330 ? 104 : 46; return { top: 20, base: h - 18, cw: (w - side) / 6, side }; };
grab((x, y, phase, w, h) => {
  const { top, base, cw } = place(w, h), i = floor(x / cw);
  if (phase === 'up') { if (held >= 0) mixer.save(held); held = -1; return true; }
  if (phase !== 'move' && (i < 0 || i > 5 || y < 0 || y > base + 6)) return false;
  if (phase === 'hover') return true;
  if (phase === 'down') { if (y < top - 4) { mixer.mute(i); return true; } held = i; }
  if (held >= 0) { const v = lerp(LOW, HIGH, clamp((base - y) / (base - top))); mixer.set(held, v <= LOW + 0.5 ? 0 : 10 ** (v / 20)); }
  return true;
});
draw((w, h, dt) => {
  const { top, base, cw, side } = place(w, h), Y = (v) => lerp(base, top, clamp((v - LOW) / (HIGH - LOW)));
  const show = (x, mw, v, color) => meter(x, top, mw, base - top, (dB(v) + 54) / 54, { seg: SEG, color });
  stems.forEach((s, i) => {
    const x = i * cw, fx = x + cw * 0.58, on_ = held === i, cap = min(18, cw * 0.4);
    text(s.name, x, 9, { size: 8, color: s.muted ? c.dim : stemColor(i) }); if (cw > 44) text(s.muted ? 'mute' : `0${i + 1}`, x + cw - 8, 9, { size: 8, align: 1, color: s.muted ? c.hot : c.grey });
    if (i) line(x - 4, 0, x - 4, h, 1, c.dim, 0.9);
    show(x, min(8, cw * 0.18), s.rms, s.muted ? c.grey : stemColor(i));
    line(fx, top, fx, base, 1.5, c.grey, 0.7);
    for (const v of [-24, -12, 0, 12]) line(fx + cap * 0.75, Y(v), fx + cap * 0.75 + (v ? 3 : 6), Y(v), 1, v ? c.grey : c.ink, 0.8);
    const y = Y(dB(s.fader));
    rect(fx - cap / 2, y - 4, cap, 8, on_ ? c.hot : c.ink, s.muted ? 0.4 : 1); line(fx - cap / 2, y, fx + cap / 2, y, 1, c.ground);
    text(dBText(s.fader), x + cw - 8, h - 3, { size: 8, align: 1, color: on_ ? c.hot : c.ink });
  });
  const mx = w - side + 4, L = [sideRms(0), sideRms(1)];
  line(mx - 8, 0, mx - 8, h, 1, c.grey, 0.7); text('master', mx, 9, { size: 8, color: c.ink });
  L.forEach((v, ch) => show(mx + ch * 13, 10, v));
  clip = a.peak > 0.95 ? 1 : clip - dt;
  if (side > 60) { rect(mx + 34, top, 7, 7, clip > 0 ? c.hot : c.dim); text('clip', mx + 46, top + 7, { size: 8 });
    num(dBText(Math.max(...L)), mx + 34, top + 38, { size: 24 }); text('dBFS', mx + 34, top + 50, { size: 8 }); }
});
