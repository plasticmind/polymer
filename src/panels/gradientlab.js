// Your Gradient Lab, playing along. Click a swatch to color the whole wall with that gradient.
panel('Gradient lab', { tag: 'click a swatch', sizes: ['5x4', '4x4', '4x3', '5x3', '3x3'] });
const shape = gene('grad_shape', 0, 2, { value: 1, step: 1 });
gene('grad_count', 2, 9, { value: 6, step: 1 });
gene('grad_shift', 0, 1, { value: 0.55 });
gene('grad_scatter', 0, 160, { value: 46, source: 'kick', amount: 0.25 });
gene('grad_grain', 0, 1, { value: 0.42, source: 'hat', amount: 0.12 });
gene('grad_fade', 0, 0.7, { value: 0 });
gene('grad_mix', 0, 1, { value: 0.5 });
const shapes = ['Full bleed', 'Columns', 'Pills'];
// Swatches sit in rows of 25 along the bottom.
const COLS = 25, ROW = 23, shelf = () => Math.ceil(gradients.list.length / COLS) * ROW;
shader(`
float slab(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec4 pixel(vec2 p) {
  vec2 px = p * u_res; float SHELF = ceil(u_count / ${COLS}.) * ${ROW}.;
  if (px.y > u_res.y - SHELF) {
    vec2 cell = vec2(px.x / u_res.x * ${COLS}., (px.y - u_res.y + SHELF) / ${ROW}.);
    float id = floor(cell.x) + floor(cell.y) * ${COLS}.; vec2 f = fract(cell);
    if (id >= u_count || f.x > .88 || f.y > .84 ) return vec4(ground, 1.);
    float t = f.y / .84 + (svgNoise(px).g - .5) * .9;
    return vec4(grain(rampOf(id, t), px, .35, .3), 1.);
  }
  vec2 box = vec2(u_res.x, u_res.y - SHELF - 8.);
  if (px.y > box.y) return vec4(ground, 1.);
  float n = gene_grad_count, id = 0., d = -1., t; vec2 q = px / box;
  float gap = 5., drift = cycle / 16.;
  vec4 speck = svgNoise(px);
  float push = (speck.g - .5) * gene_grad_scatter * 1.6;
  if (gene_grad_shape < .5) { t = q.y + push / box.y + (perlinFbm(q * vec2(box.x / box.y, 1.) * 1.4 + drift) * .55 + .25) * gene_grad_shift; }
  else if (gene_grad_shape < 1.5) {
    float w = box.x / n; id = floor(px.x / w); float lift = fft((id + .5) / n);
    vec2 s = vec2(w - gap, box.y * (.62 + .38 * lift)) * .5;
    d = slab(vec2(px.x - (id + .5) * w, px.y - box.y + s.y), s, min(s.x, s.y)); t = (px.y + push) / box.y - lift * .35;
  } else {
    float h = box.y / n; id = floor(px.y / h); float lift = fft((id + .5) / n);
    vec2 s = vec2(box.x * (.6 + .4 * lift), h - gap) * .5;
    d = slab(vec2(px.x - s.x, px.y - (id + .5) * h), s, min(s.x, s.y)); t = (px.x + push) / box.x - lift * .35;
  }
  float slide = gene_grad_shift * id / n + drift * step(.5, gene_grad_shape);
  t = pingpong(t + slide);
  float which = floor(hash(vec2(id, floor(cycle / 8.) + 3.)) * u_count);
  vec3 col = hash(vec2(id, 11.)) < gene_grad_mix * .7 ? rampOf(which, t) : ramp(t);
  col = grain(col, px, gene_grad_grain, .25);
  float cover = smoothstep(.8, -.8, d);
  float fade = gene_grad_fade * smoothstep(.1, 1., q.y); cover *= step(fade * 1.1, speck.b + .18);
  return vec4(mix(ground, col, cover), 1.);
}`);
let over = -1;
grab((x, y, phase, w, h) => {
  const top = h - shelf(), at = floor((x / w) * COLS) + floor((y - top) / ROW) * COLS;
  const hit = y >= top && y < h && x >= 0 && x < w && at < gradients.list.length;
  if (phase === 'leave') over = -1;
  if (phase === 'hover') { over = hit ? at : -1; return hit; }
  if (phase === 'down' && hit) gradients.use(gradients.list[at].name);
  return hit;
});
draw((w, h) => {
  const top = h - shelf(), cw = w / COLS;
  const mark = (i, col) => box((i % COLS) * cw - 1, top + floor(i / COLS) * ROW - 1, cw * 0.88 + 2, ROW * 0.84 + 2, col, 1, 1.5);
  if (gradients.active >= 0) mark(gradients.active, c.ink);
  if (over >= 0) mark(over, c.hot);
  const name = over >= 0 ? gradients.list[over].name : gradients.active >= 0 ? gradients.list[gradients.active].name : shapes[shape()];
  rect(0, top - 34, name.length * 9.4 + 14, 26, c.ground, 0.86); num(name, 6, top - 15, { size: 20 });
});
