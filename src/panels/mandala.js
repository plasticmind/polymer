// Kaleidoscopic field in GLSL. Genes change the folding, kicks push the rings.
panel('Kaleidoscope', { tag: 'spectrum', sizes: ['3x3', '4x3', '2x2', '4x4'] });
gene('mirrors', 3, 14, { value: 6, step: 1 });
gene('curl', 0, 3, { value: 1.1 });
gene('bandwidth', 3, 14, { value: 7 });
shader(`
vec4 pixel(vec2 p) {
  vec2 q = (p - .5) * vec2(u_res.x / u_res.y, 1.) * 2.;
  float r = length(q), a = atan(q.y, q.x) + time * .06;
  float n = gene_mirrors; a = abs(mod(a, 6.28318 / n) - 3.14159 / n);
  q = r * vec2(cos(a), sin(a));
  q += gene_curl * .22 * vec2(fbm(q * 2.2 + time * .11), fbm(q * 2.2 - time * .09 + 9.));
  float v = fft(clamp(r * .72, 0., 1.));
  float rings = length(q) * gene_bandwidth - time * .35 - kick * .55 - cycle * .5;
  float id = floor(rings), f = fract(rings);
  float w = fwidth(rings);
  vec3 col = pool(hash(vec2(id, 3.)));
  float line_ = smoothstep(w * 1.5, 0., abs(f - .5) - .06 - v * .42);
  float spokes = step(.5, fract(a * 9. + id * .37));
  col = mix(col * .35, col, spokes);
  float mask = smoothstep(1.02, .98, r);
  return vec4(mix(ground, col, line_ * mask), 1.);
}`);
