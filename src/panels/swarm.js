// Agents on a flow field, leaving ink. The canvas ages and drifts between phrases.
panel('Swarm', { tag: 'Perlin flow', sizes: ['4x3', '3x3', '5x3', '3x2'] });
const wind = gene('wind', 0.4, 3, { value: 1.4, source: 'mid', amount: 0.3 });
const grain = gene('grain', 0.002, 0.012, { value: 0.005 });
const fade = gene('fade', 0.955, 0.996, { value: 0.985 });
let agents = [], heading = 0;
on('snare', () => { heading += PI / 3; });
on('kick', (e) => { const x = random(), y = random(); for (let i = 0; i < 60; i++) { const g = agents[floor(random(agents.length))]; if (g) { g.x = x; g.y = y; g.a = random(TAU); g.life = 0; g.col = e.rgb; } } });
paint(() => ({ keep: fade(), warp: 0.0006, zoom: 1.0006 }), (w, h, dt) => {
  while (agents.length < 620) agents.push({ x: random(), y: random(), a: random(TAU), life: random(4), col: pick() });
  const speed = (18 + a.level * 130) * wind() * dt;
  for (const g of agents) {
    const [x, y] = [g.x * w, g.y * h];
    const f = perlin(x * grain() * 0.8 + now() * 0.05, y * grain() * 0.8) * TAU * 1.3 + heading;
    g.a += Math.atan2(sin(f - g.a), cos(f - g.a)) * 0.16;
    const [nx, ny] = [x + cos(g.a) * speed, y + sin(g.a) * speed];
    line(x, y, nx, ny, 0.8 + a.kick * 1.2, g.col, 0.8);
    g.x = nx / w; g.y = ny / h; g.life += dt;
    if (g.life > 5 || g.x < 0 || g.x > 1 || g.y < 0 || g.y > 1) Object.assign(g, { x: random(), y: random(), life: random(2), col: pick() });
  }
});
