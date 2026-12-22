// Eight sheets of cut paper. Perlin noise shapes each edge, and each sheet lifts with its own band, bass in front.
panel('Paper cut', { tag: '8 bands', sizes: ['5x3', '4x3', '3x3', '6x3', '4x2', '3x2', '5x4'] });
gene('cut_shape', 0.6, 3.5, { value: 1.5 });
gene('cut_lift', 0, 0.3, { value: 0.13 });
gene('cut_fiber', 0, 1, { value: 0.55 });
shader(`
const float SHEETS = 8.;
float edge(float i, float x) {
  float way = mod(i, 2.) * 2. - 1., s = x * gene_cut_shape;
  return mix(.24, .98, i / (SHEETS - 1.)) - perlin(vec2(s + i * 7.3 + cycle * .05 * way, i * 3.7)) * .13
    - perlin(vec2(s * 3.1 - i * 4.1, i * 5.3)) * .03 - fft((SHEETS - i - .5) / SHEETS) * gene_cut_lift;
}
vec4 pixel(vec2 p) {
  vec2 px = p * u_res; float x = px.x / u_res.y;
  vec3 col = mix(ground, ramp(0.), .22);
  for (float i = 0.; i < SHEETS; i++) {
    float d = (p.y - edge(i, x)) * u_res.y;
    // Each sheet throws a soft shadow on the one behind it.
    if (d < 0.) { col *= 1. - .6 * exp(min(0., (p.y - edge(i, x - .012)) * u_res.y) / 9.); continue; }
    float fiber = svgNoise(px * vec2(.35, 1.3) + i * 61.).g - .5, cloud = perlin(px / 70. + i * 11.);
    col = ramp(i / (SHEETS - 1.)) * (.94 + gene_cut_fiber * (fiber * .5 + cloud * .12));
    col += .22 * (1. - smoothstep(.5, 1.8, d));
  }
  return vec4(grain(col, px, .16, .2), 1.);
}`);
