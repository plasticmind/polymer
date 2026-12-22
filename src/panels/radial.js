// The spectrum wrapped around a ring. The band that jumps out furthest above its own average
// holds the baton, and each curve inside the ring is one handoff.
panel('Relay ring', { sizes: ['3x3', '2x2', '2x3'] });
tag(() => `${hz(0)} to ${hz(1)}`);
const core = gene('ring_core', 0.25, 0.6, { value: 0.46, source: 'bass', amount: 0.12 });
const turn = gene('ring_turn', -1, 1, { value: 0.3 });
const GAP = 0.16, SLOTS = 128; // the opening where the lowest and highest bands meet, in radians
const held = new Float32Array(SLOTS), usual = new Float32Array(SLOTS);
let n = 48, rot = 0, lead = 0, since = 0, runs = [];

draw((w, h, dt) => {
  const R = min(w, h) * 0.5, big = R > 150, [cx, cy] = [w / 2, h / 2], size = R > 260 ? 11 : 8;
  // More room shows more spokes, not fatter ones.
  const count = R > 260 ? SLOTS : big ? 96 : 48;
  if (count !== n) { n = count; held.fill(0); lead = 0; runs = []; }
  rot += dt * turn() * 0.2; since += dt;
  const r1 = R * (big ? 0.9 : 0.97), r0 = r1 * core(), span = r1 - r0;
  const T = (u) => rot - PI / 2 + GAP / 2 + u * (TAU - GAP), at = (t, r) => [cx + cos(t) * r, cy + sin(t) * r];

  // Pass the baton, but not more than a few times a second.
  let next = lead;
  for (let i = 0; i < n; i++) {
    const v = fft(i / (n - 1));
    held[i] = max(v, held[i] - dt * 0.35);
    usual[i] += (v - usual[i]) * (1 - Math.exp(-dt * 1.5));
    if (v - usual[i] > fft(next / (n - 1)) - usual[next] + 0.04) next = i;
  }
  if (next !== lead && since > 0.14) { runs.unshift({ from: lead, to: next, age: 0 }); runs.length = min(runs.length, 14); lead = next; since = 0; }

  // The scale: half and full level, and the frequency every eighth of the way round.
  for (const k of [0.5, 1]) arc(cx, cy, r0 + span * k, 1, T(0), T(1), c.grey, k === 1 ? 0.45 : 0.2);
  if (big) for (let i = 0; i <= 64; i++) {
    const t = T(i / 64), main_ = i % 8 === 0;
    line(...at(t, r1 + 3), ...at(t, r1 + (main_ ? 10 : 6)), 1, c.grey, main_ ? 0.9 : 0.4);
    if (main_ && i < 64) { const [x, y] = at(t, r1 + 15); text(hz(i / 64), x, y + size * (0.35 + 0.45 * sin(t)), { size, align: (1 - cos(t)) / 2 }); }
  }

  // Spokes, built from blocks so that you can count the level.
  const step = span / (R > 260 ? 22 : big ? 16 : 9), wide = (TAU - GAP) / n;
  for (let i = 0; i < n; i++) {
    const v = fft(i / (n - 1)), t = T(i / n), lit = v * span, col = i === lead ? c.hot : mix(ramp(i / (n - 1)), c.ink, 0.16);
    line(...at(t + wide / 2, r0 + 2), ...at(t + wide / 2, r1), 1, c.dim, 0.35);
    for (let r = 0; r < lit; r += step) arc(cx, cy, r0 + r + step * 0.4, step * 0.72, t + wide * 0.12, t + wide * 0.88, col, i === lead ? 1 : 0.6 + 0.4 * (r / span));
    if (held[i] > 0.03) arc(cx, cy, r0 + held[i] * span + step * 0.4, 1.5, t + wide * 0.12, t + wide * 0.88, c.ink, 0.8);
  }

  // Handoffs orbit the hub, so they never cross the number.
  const inner = r0 - 5, hub = inner * 0.5, mid = (i) => T((i + 0.5) / n);
  arc(cx, cy, inner, 1 + a.kick * 2.5, T(0), T(1), c.hot, 0.5 + a.kick * 0.5);
  runs.forEach((run, k) => {
    run.age += dt;
    const fade = (1 - k / 14) * Math.exp(-run.age * 0.25), go = 1 - (1 - clamp(run.age / 0.3)) ** 3;
    const from = mid(run.from), way = ((mid(run.to) - from + PI * 3) % TAU) - PI, dip = (inner - hub) * (0.08 + 0.82 * abs(way) / PI);
    const spot = (q) => at(from + way * q, inner - dip * sin(q * PI)), pts = [];
    for (let j = 0; j <= 28; j++) pts.push(spot((j / 28) * go));
    path(pts, k ? 1 : 2, k ? ramp(run.to / (n - 1)) : c.hot, fade * 0.9);
    disc(...pts.at(-1), k ? 2 : 3.5, k ? ramp(run.to / (n - 1)) : c.hot, fade);
  });

  const [value, unit] = hz(lead / (n - 1)).split(' ');
  num(value, cx, cy + R * 0.045, { size: R * 0.15, align: 0.5 });
  if (hub > 26) text(unit, cx, cy + R * 0.12, { size: max(8, R * 0.032), align: 0.5, color: c.hot });
});
