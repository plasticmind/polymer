// Six stems as mountains on Perlin land. Each peak rises with its stem, and every fifth contour is heavy.
panel('Relief map', { tag: '6 stems', sizes: ['4x3', '5x3', '3x3', '4x4', '5x4', '3x4'] });
gene('land_rough', 0, 1, { value: 0.5 });
gene('land_lines', 8, 26, { value: 15, step: 1 });
const peaks = [[0.2, 0.28], [0.52, 0.2], [0.82, 0.32], [0.24, 0.72], [0.55, 0.62], [0.83, 0.76]];
shader(`
const vec2 PEAK[6] = vec2[6](${peaks.map((q) => `vec2(${q})`)});
float land(vec2 p, vec2 wide) {
  vec2 q = p * wide, bend = .07 * vec2(perlin(q * 3.), perlin(q * 3. + 9.));
  float z = .2 + perlinFbm(q * 2.1 + cycle * .01) * .42 * gene_land_rough;
  for (int i = 0; i < 6; i++) { vec2 d = q + bend - PEAK[i] * wide; z += exp(-dot(d, d) / .03) * (.1 + .6 * stem(float(i))); }
  return z;
}
vec4 pixel(vec2 p) {
  vec2 px = p * u_res, wide = u_res / min(u_res.x, u_res.y), e = 1.5 / u_res;
  float z = land(p, wide), dx = land(p + vec2(e.x, 0.), wide) - z, dy = land(p + vec2(0., e.y), wide) - z;
  float lit = clamp(.62 + (dx + dy) * 26., .25, 1.25);
  vec3 col = mix(ground, ramp(1. - z * 1.05), smoothstep(.02, .5, z) * .85) * lit;
  float k = z * gene_land_lines, d = abs(fract(k - .5) - .5) / fwidth(k), heavy = step(mod(floor(k + .5), 5.), .5);
  col = mix(col, ink, (1. - smoothstep(.2, 1.2 + heavy * .6, d)) * (.35 + heavy * .45));
  return vec4(grain(col, px, .28, .2), 1.);
}`);
draw((w, h) => stems.forEach((s, i) => {
  const [x, y] = [peaks[i][0] * w, peaks[i][1] * h], label = `${s.name} ${Math.round(s.level * 100)}`;
  quad(x, y - 5, x + 4, y + 2, x - 4, y + 2, x, y - 5, stemColor(i));
  rect(x + 7, y - 6, label.length * 4.2 + 5, 11, c.ground, 0.8);
  text(label, x + 9, y + 2, { size: 8, color: c.ink });
}));
