// A ghost, or any shape you like, printed in three colors from the theme. The prints line up into one solid shape until a hit or a swell knocks them apart, then they close again.
panel('Prism ghost', { sizes: ['4x4', '3x3', '5x4', '4x3', '3x4'] });
const shape = cutout('ghost'); // choose another from the Drawing menu, or add an SVG of your own
gene('prism_split', 0.3, 2, { value: 1, source: 'energy', amount: 0.3 }); // how far a hit knocks the colors apart
gene('prism_halo', 0, 1.4, { value: 0.8, source: 'bass', amount: 0.25 }); // how far the sound bends the outer edge
gene('prism_sway', 0, 1, { value: 0.45 }); // how much the shape floats and its lower half waves
shader(`
// Zero unless something hits or the track gets louder. The energy of the last few seconds sets how far each hit reaches.
float force() {
  float hit = kick * .85 + snare * .3 + smoothstep(.12, .5, level - energy) * .6;
  return gene_prism_split * max(0., hit - .04) * (.35 + energy * .9);
}
// One print of the shape, which is 30.6 on its longer side. n is 0, 1, or 2: each color lags a little further behind the sound.
float print_(vec2 q, float n, float pull, float px) {
  float th = n * 2.094 + time * .23, late = time - n * pull * .12;
  q -= vec2(cos(th), sin(th)) * pull * 1.5;
  q *= 1. - (n - 1.) * pull * .04;
  q.y += sin(late * 1.1) * .7 * gene_prism_sway;
  q = rot(sin(late * .7) * .09 * gene_prism_sway) * q;
  q.x += sin(q.y * .32 + 1.06 - late * 2.4) * smoothstep(-1.3, 14.7, q.y) * gene_prism_sway * (.5 + bass * .9); // the lower half waves
  vec2 edge = cutoutEdge(q / 30.6) * 30.6;
  float v = smoothstep(px, -px, edge.x);
  // The halo: the spectrum wrapped around the shape, bass at the bottom, the same on both sides.
  float a = abs(atan(q.x, q.y)) / 3.14159, loud = 0.;
  for (int k = -1; k < 2; k++) loud += fftAt(clamp(a * .8 + float(k) * .04, 0., 1.), n * .035 * smoothstep(0., .2, pull)) / 3.;
  float out_ = 1.5 + gene_prism_halo * (loud * loud * 5.5 + .35 * sin(a * 18.85 - time * 1.4 - n * pull));
  return max(v, smoothstep(px * 2.4, px * .8, abs(edge.y - out_)));
}
vec4 pixel(vec2 p) {
  float px = 44. / min(u_res.x, u_res.y), pull = force();
  vec2 q = (p - .5) * u_res * px;
  float v[3] = float[3](print_(q, 0., pull, px), print_(q, 1., pull, px), print_(q, 2., pull, px));
  // Sort the prints by how much of this pixel each one covers. Equal prints leave no color at the edge.
  int most = v[0] >= v[1] ? (v[0] >= v[2] ? 0 : 2) : (v[1] >= v[2] ? 1 : 2);
  int least = v[2] <= v[1] ? (v[2] <= v[0] ? 2 : 0) : (v[1] <= v[0] ? 1 : 0), middle = 3 - most - least;
  vec3 one = u_prints[most], other = u_prints[middle];
  // Two prints mix like light on a dark wall and like ink on a pale one. All three together are solid.
  vec3 two = dot(ground, vec3(.3, .59, .11)) > .35 ? one * other : 1. - (1. - one) * (1. - other);
  return vec4(ground * (1. - v[most]) + one * (v[most] - v[middle]) + two * (v[middle] - v[least]) + ink * v[least], 1.);
}`);
tag(() => (shape() === 'ghost' ? '' : shape()));
draw((w, h) => { num(`${Math.round(a.energy * 100)}%`, 0, 22); text('energy', 0, 34, { size: 8 }); });
