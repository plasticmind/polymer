// A ghost printed in three colors from the theme. The prints line up into one solid ghost until a hit or a swell knocks them apart, then they close again.
panel('Prism ghost', { sizes: ['4x4', '3x3', '5x4', '4x3', '3x4'] });
gene('prism_split', 0.3, 2, { value: 1, source: 'energy', amount: 0.3 }); // how far a hit knocks the colors apart
gene('prism_halo', 0, 1.4, { value: 0.8, source: 'bass', amount: 0.25 }); // how far the sound bends the outer edge
gene('prism_sway', 0, 1, { value: 0.45 }); // how much the ghost floats and its hem waves
shader(`
// Zero unless something hits or the track gets louder. The energy of the last few seconds sets how far each hit reaches.
float force() {
  float hit = kick * .85 + snare * .3 + smoothstep(.12, .5, level - energy) * .6;
  return gene_prism_split * max(0., hit - .04) * (.35 + energy * .9);
}
// Where the hem ends at x: four feet at 45 degrees, each with a small round tip.
float hem(float x) {
  x = abs(x);
  if (x > 8.) return x < 10.293 ? x + 7. : 16.586 + sqrt(max(0., 1. - (x - 11.) * (x - 11.)));
  float u = abs(x - 4.);
  return u > .707 ? 19. - u : 17.586 + sqrt(1. - u * u);
}
// Distance to the edge of the body. The head is a half circle 24 wide, and y points down.
float body(vec2 q) {
  vec2 foot = vec2(abs(q.x) - 11., q.y - 16.586); // the outer feet are round, so the halo runs around them without a break
  if (foot.y > 0. && foot.x + foot.y > 0.) return length(foot) - 1.;
  vec2 d = vec2(q.y < 0. ? length(q) - 12. : abs(q.x) - 12., (q.y - hem(clamp(q.x, -12., 12.))) * .707);
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
}
float eyes(vec2 q) { return length(vec2(abs(q.x) - 5., q.y - 1.)) - 3.; }
// One print of the ghost. n is 0, 1, or 2: each color lags a little further behind the sound.
float print_(vec2 q, float n, float pull, float px) {
  float th = n * 2.094 + time * .23, late = time - n * pull * .12;
  q -= vec2(cos(th), sin(th)) * pull * 1.5;
  q *= 1. - (n - 1.) * pull * .04;
  q.y += sin(late * 1.1) * .7 * gene_prism_sway;
  q = rot(sin(late * .7) * .09 * gene_prism_sway) * q;
  q.x += sin(q.y * .32 - late * 2.4) * smoothstep(2., 18., q.y) * gene_prism_sway * (.5 + bass * .9); // the hem waves
  float edge = body(q), v = smoothstep(px, -px, max(edge, -eyes(q)));
  // The halo: the spectrum wrapped around the ghost, bass at the feet, the same on both sides.
  float a = abs(atan(q.x, q.y - 3.)) / 3.14159, loud = 0.;
  for (int k = -1; k < 2; k++) loud += fftAt(clamp(a * .8 + float(k) * .04, 0., 1.), n * .035 * smoothstep(0., .2, pull)) / 3.;
  float out_ = 1.5 + gene_prism_halo * (loud * loud * 5.5 + .35 * sin(a * 18.85 - time * 1.4 - n * pull));
  return max(v, smoothstep(px * 2.4, px * .8, abs(edge - out_)));
}
vec4 pixel(vec2 p) {
  float px = 44. / min(u_res.x, u_res.y), pull = force();
  vec2 q = (p - .5) * u_res * px + vec2(0., 3.3);
  float v[3] = float[3](print_(q, 0., pull, px), print_(q, 1., pull, px), print_(q, 2., pull, px));
  // Sort the prints by how much of this pixel each one covers. Equal prints leave no color at the edge.
  int most = v[0] >= v[1] ? (v[0] >= v[2] ? 0 : 2) : (v[1] >= v[2] ? 1 : 2);
  int least = v[2] <= v[1] ? (v[2] <= v[0] ? 2 : 0) : (v[1] <= v[0] ? 1 : 0), middle = 3 - most - least;
  vec3 one = u_prints[most], other = u_prints[middle];
  // Two prints mix like light on a dark wall and like ink on a pale one. All three together are solid.
  vec3 two = dot(ground, vec3(.3, .59, .11)) > .35 ? one * other : 1. - (1. - one) * (1. - other);
  return vec4(ground * (1. - v[most]) + one * (v[most] - v[middle]) + two * (v[middle] - v[least]) + ink * v[least], 1.);
}`);
draw((w, h) => { num(`${Math.round(a.energy * 100)}%`, 0, 22); text('energy', 0, 34, { size: 8 }); });
