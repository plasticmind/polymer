// A public domain drawing, or your own, colored by the gradient. The scene changes every 8 bars: a portrait, echoes, a ring, or a pattern. Click for the next drawing.
panel('Artwork', { sizes: ['4x4', '5x4', '4x3', '3x3', '5x3'] });
const scene = gene('art_scene', 0, 4, { value: 0, step: 1 }); // 0 takes turns, and 1 to 4 hold one scene
const bounce = gene('art_bounce', 0, 0.4, { value: 0.12 });
const spread = gene('art_spread', 0.03, 0.4, { value: 0.13 }); // how much of the gradient the parts share
let hit = 0, turns = 0, turn = 0;
const waves = []; // rings of echo that kicks send out
on('kick', () => { hit = 1; waves.push(0); if (waves.length > 5) waves.shift(); });
on('snare', () => { turns++; });
grab((x, y, phase) => { if (phase === 'down') art.next(); return phase === 'down' || phase === 'hover'; });
tag(() => art.active?.name ?? 'loading');

draw((w, h, dt) => {
  hit *= Math.exp(-dt * 7);
  turn += (turns - turn) * min(1, dt * 8);
  for (let i = 0; i < waves.length; i++) waves[i] += dt * 0.9;
  while (waves[0] > 1) waves.shift();
  const [cx, cy, size] = [w / 2, h / 2, min(w, h)];
  const time = music.cycle / 24;
  // Each part follows its own stem, so the drawing lights up from the inside.
  const paint = (shift = 0, dark = 0) => (part) => mix(vivid(part * spread() + shift + time), c.ground, clamp(0.38 - stems[part % 6].level * 0.55 + dark));
  const now = scene() || (floor(music.bar / 8) % 4) + 1;

  if (now === 1) { // a portrait that breathes, with an echo for each kick
    for (const t of waves) stamp(null, cx, cy, size * (0.94 + t * 0.9), { color: vivid(t * 0.5 + time), alpha: (1 - t) * 0.16 });
    stamp(null, cx, cy, size * (0.94 + hit * bounce() * 0.5), { rot: loop(8, 0, 9) * 0.16, color: paint() });
  } else if (now === 2) { // nested copies that turn against each other
    for (let k = 5; k >= 0; k--) {
      const s = size * 1.5 * 0.68 ** (5 - k) * (1 + stems[k].level * bounce());
      stamp(null, cx, cy, s, { rot: loop(8, k * 0.35, 3) * 0.9 + (k % 2 ? 1 : -1) * turn * 0.13, color: paint(k * 0.12, (5 - k) * -0.05), alpha: k === 0 ? 1 : 0.35 + k * 0.09 });
    }
  } else if (now === 3) { // a ring around one large copy
    const n = 10, R = size * 0.385;
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU + time * 1.5, loud = fft(i / n);
      stamp(null, cx + cos(th) * R, cy + sin(th) * R, size * (0.17 + loud * bounce() * 0.7), { rot: th + PI / 2, color: paint(i / n) });
    }
    stamp(null, cx, cy, size * (0.52 + hit * bounce() * 0.4), { rot: loop(4, 0, 5) * 0.2, color: paint(0.5) });
  } else { // a half-drop pattern, like wallpaper, that slides one repeat every 8 bars
    const cell = size / 2.6, slide = ((music.cycle / 8) % 1) * cell;
    for (let i = -1; i <= w / cell + 1; i++) for (let j = -2; j <= h / cell + 1; j++) {
      const odd = ((i % 2) + 2) % 2, loud = stems[(((i * 2 + j) % 6) + 6) % 6].level;
      stamp(null, (i + 0.5) * cell, (j + 0.5 + odd / 2) * cell + slide, cell * (0.84 + loud * bounce()), { rot: (odd ? 1 : -1) * loop(4, i * 0.3, 2) * 0.35, color: paint(i * 0.09 + j * 0.05) });
    }
  }
});
