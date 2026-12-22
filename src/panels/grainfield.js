// The active gradient poured over the last few seconds of sound, then stirred with Perlin noise and roughed up with SVG noise.
panel('Grain field', { tag: 'Perlin + SVG', sizes: ['3x3', '4x2', '2x4', '2x2', '1x3', '4x3', '1x1', '3x1'] });
gene('pour', 0, 1.4, { value: 0.75, source: 'bass', amount: 0.15 });
gene('field_scatter', 0, 0.8, { value: 0.26, source: 'snare', amount: 0.3 });
gene('field_grain', 0, 1, { value: 0.45 });
shader(`
vec4 pixel(vec2 p) {
  vec2 px = p * u_res, q = p * vec2(u_res.x / u_res.y, 1.);
  vec2 w = .6 * vec2(perlinFbm(q * 1.3 + time * .05), perlinFbm(q * 1.3 + 40. - time * .04));
  float heard = fftAt(clamp(p.x + w.x * .4, 0., 1.), clamp(p.y * .4 + w.y * .1, 0., 1.));
  vec4 n = svgNoise(px);
  float t = p.y * .9 + w.x * gene_pour + heard * .4 - kick * .04 + (n.g - .5) * gene_field_scatter * 1.8 + cycle / 32.;
  vec3 col = ramp(pingpong(t));
  return vec4(grain(col, px, gene_field_grain, .3), 1.);
}`);
