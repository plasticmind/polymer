// The spectrogram as heat. Written in GLSL and colored by the pool roles.
panel('Thermal', { tag: 'last 8 s', sizes: ['1x4', '1x3', '2x3', '3x1'] });
gene('melt', 0, 1, { value: 0.45 });

shader(`
vec4 pixel(vec2 p) {
  bool wide = u_res.x > u_res.y;
  if (wide) p = p.yx * vec2(1., 1.);
  vec2 q = p * vec2(u_res.x / u_res.y, 1.) * (wide ? 1. : 1.) * 3.;
  float wob = fbm(q * 1.6 + vec2(0., time * .3)) - .5;
  float v = fftAt(clamp(p.x + wob * gene_melt * .5, 0., 1.), clamp(p.y + wob * gene_melt * .25, 0., 1.));
  v = v * .9 + fbm(q * 2.4 - time * .15) * .28 * (.4 + level);
  float bands = floor(v * 9.) / 9.;
  vec3 col = mix(ground, hot * .35, smoothstep(.06, .25, bands));
  col = mix(col, hot, smoothstep(.25, .55, bands));
  col = mix(col, warm, smoothstep(.6, .95, bands));
  // A Gradient Lab palette brings its own heat map.
  if (u_lab > .5) col = mix(ground, ramp(1. - bands * 1.1), smoothstep(.04, .22, bands));
  float edge = smoothstep(.0, .1, abs(fract(v * 9.) - .5) - .38);
  return vec4(col * (1. - edge * .35), 1.);
}`);

draw((w, h) => {
  for (let i = 0; i < 5; i++) {
    const y = 9 + (i / 4) * (h - 12);
    rect(w - 18, y - 8, 18, 11, c.ground, 0.8);
    text(`${i * 2} s`, w - 2, y, { size: 8, align: 1, color: c.ink });
  }
});
