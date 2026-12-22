// Smoke lines behind a cylinder. Two rows of vortices drift past in time, and bass makes them wider.
panel('Vortex wake', { tag: 'flow', sizes: ['2x4', '1x4', '4x2', '3x2', '2x3', '5x2'] });
gene('vortex', 0.2, 1.6, { value: 0.85, source: 'bass', amount: 0.3 });
gene('streamlines', 8, 30, { value: 17 });
shader(`
const float GAP = 1.05;
float row(vec2 p, float y0, float shift) {
  float k = 6.28318 / GAP;
  return .5 * log(cosh(k * (p.y - y0)) - cos(k * (p.x - shift)) + .035);
}
vec4 pixel(vec2 p) {
  bool tall = u_res.y > u_res.x;
  vec2 q = tall ? p.yx : p; float aspect = max(u_res.x, u_res.y) / min(u_res.x, u_res.y);
  float zoom = 1.7; q.x = q.x * aspect * zoom - .42; q.y = (q.y - .5) * zoom;
  float drift = cycle * GAP * .5, grow = smoothstep(.15, .95, q.x), body = .15;
  float up = row(q, .17, drift), down = row(q, -.17, drift + GAP * .5);
  float r2 = max(dot(q, q), .0001);
  float psi = q.y * (1. - body * body / r2 * (1. - grow)) + (up - down) * .2 * gene_vortex * grow;
  float v = psi * gene_streamlines, w = fwidth(v);
  float ink_ = smoothstep(w * 1.3, w * .2, .5 - abs(fract(v) - .5)) * smoothstep(1.4, .6, w);
  float near = exp(-3. * min(up, down) - 5.), id = floor(v + .5);
  vec3 col = mix(ramp(id / (gene_streamlines * zoom) + .5), light, .25); // each line of smoke takes its place on the gradient
  col = mix(col, light, clamp(near * .9, 0., 1.) * grow);
  col = mix(col, hot, clamp(near * near, 0., 1.) * grow * (.3 + kick * .7));
  vec3 outc = mix(ground, col, ink_ * (.6 + level * .4));
  float d = length(q) - body, e = fwidth(d);
  outc = mix(outc, ground, smoothstep(e, -e, d));
  outc = mix(outc, mix(grey, hot, kick), smoothstep(e * 1.6, 0., abs(d)));
  return vec4(outc, 1.);
}`);
