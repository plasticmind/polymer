// One turn per beat. It scrambles for four bars, then undoes every turn and lands solved on the phrase.
panel('Puzzle cube', { tag: 'solve in 8 bars', sizes: ['2x2', '3x3', '1x1', '2x3'] });
const spin = gene('cube_spin', 0, 0.8, { value: 0.25 });
const FACES = [[0, 1, 'hot'], [0, -1, 'warm'], [1, 1, 'ink'], [1, -1, 'grey'], [2, 1, 'light'], [2, -1, 'main']];
let cubies = [], moves = [], turn = null, last = -1;
const reset = () => { cubies = []; moves = []; turn = null;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const p = [x, y, z];
    cubies.push({ p, faces: FACES.map(([ax, s, col]) => ({ n: [0, 1, 2].map((i) => (i === ax ? s : 0)), col: p[ax] === s ? col : null })) });
  } };
const rotate = (v, ax, t) => { const [i, j] = [(ax + 1) % 3, (ax + 2) % 3], q = [...v], [C, S] = [cos(t), sin(t)]; q[i] = v[i] * C - v[j] * S; q[j] = v[i] * S + v[j] * C; return q; };
const settle = () => { if (!turn) return;
  for (const q of cubies) if (q.p[turn.ax] === turn.layer) { q.p = rotate(q.p, turn.ax, (turn.dir * PI) / 2).map(Math.round); for (const f of q.faces) f.n = rotate(f.n, turn.ax, (turn.dir * PI) / 2).map(Math.round); }
  turn = null; };
reset();
let yaw = 0.7;
draw((w, h, dt) => {
  yaw += dt * spin();
  const beats = music.cycle * 4, b = floor(beats), scrambling = b % 32 < 16;
  if (music.playing && b !== last) {
    settle();
    if (b % 32 === 0 || b < last) reset();
    last = b;
    if (scrambling) { const prev = moves.at(-1); let ax = floor(random(3)); if (prev?.ax === ax) ax = (ax + 1) % 3; turn = { ax, layer: floor(random(3)) - 1, dir: random() < 0.5 ? 1 : -1 }; moves.push({ ...turn }); }
    else if (moves.length) { const m = moves.pop(); turn = { ...m, dir: -m.dir }; }
  }
  const f = clamp((beats - b) * 1.7), angle = turn ? ((turn.dir * PI) / 2) * (1 - (1 - f) ** 3) : 0;
  const S = min(w, h) * 0.155 * (1 + a.kick * 0.05), tip = 0.55;
  const view = (v) => rotate(rotate(v, 1, yaw), 0, tip);
  const at = (v) => { const q = view(v), k = 9 / (9 - q[2]); return [w / 2 + q[0] * S * k * 1.05, h / 2 - q[1] * S * k * 1.05 + 4]; };
  const jobs = [];
  for (const q of cubies) {
    const on_ = turn && q.p[turn.ax] === turn.layer, go = (v) => (on_ ? rotate(v, turn.ax, angle) : v);
    const depth = view(go(q.p))[2];
    for (const s of q.faces) {
      const n = view(go(s.n)), mid = view(go(q.p.map((v, i) => v + s.n[i] * 0.5)));
      if (n[0] * -mid[0] + n[1] * -mid[1] + n[2] * (9 - mid[2]) <= 0) continue;
      const ax = s.n.findIndex((v) => v !== 0), [u, v] = [(ax + 1) % 3, (ax + 2) % 3];
      const corner = (e, k) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([p1, p2]) => { const o = q.p.map((c_, i) => c_ + s.n[i] * k); o[u] += p1 * e; o[v] += p2 * e; return at(go(o)); });
      jobs.push({ depth: depth + n[2] * 0.01, body: corner(0.5, 0.5), sticker: s.col && corner(0.41, 0.51), col: s.col, lit: 0.62 + clamp(n[1] * 0.4 + n[2] * 0.25, 0, 0.38) });
    }
  }
  jobs.sort((p, q) => p.depth - q.depth);
  for (const j of jobs) { quad(...j.body, shade(c.dim, 0.35)); if (j.sticker) quad(...j.sticker, shade(c[j.col], j.lit)); }
  if (h > 150) { num(String(moves.length).padStart(2, '0'), 0, 22); text(scrambling ? 'scramble' : 'solve', 0, 34, { size: 8, color: scrambling ? c.grey : c.hot }); }
});
