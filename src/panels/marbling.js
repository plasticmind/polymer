// Ink floating on water. Perlin noise bends more Perlin noise, and the bass folds it further.
panel('Marbling', { tag: 'Perlin ink', sizes: ['4x3', '3x3', '5x3', '3x4', '2x3', '4x2', '2x2'] });
gene('marble_scale', 0.6, 3, { value: 1.4 });
gene('marble_fold', 0.4, 3, { value: 1.7, source: 'bass', amount: 0.08 });
gene('marble_veins', 1, 7, { value: 3.2 });
gene('marble_grain', 0, 1, { value: 0.3 });
shader(`
vec4 pixel(vec2 p) {
  vec2 px = p * u_res, q = (p - .5) * u_res / min(u_res.x, u_res.y) * gene_marble_scale;
  float t = cycle * .04;
  vec2 w = vec2(perlinFbm(q + t), perlinFbm(q + vec2(5.2, 1.3) - t));
  float f = perlinFbm(q * .8 + w * gene_marble_fold + 9.), v = f * gene_marble_veins + w.x;
  vec3 col = ramp(pingpong(v + cycle / 32.));
  // A thin line of bare paper where two inks meet.
  float k = v * 2., d = abs(fract(k) - .5) / fwidth(k);
  col = mix(ground, col, smoothstep(.3, 1.6, d));
  col *= .9 + .35 * w.y;
  return vec4(grain(col, px, gene_marble_grain, .3), 1.);
}`);
