// WebGL2 renderer. Everything the panels draw becomes one instanced stream, so
// thousands of hairlines, arcs, and glyphs cost a handful of draw calls.
import { GLSL_LIB, NOISE_TILE, RAMP_ROWS } from './glsl.js';

const FLOATS = 16;
const MAX = 60000;
const ATLAS = 2048, GLYPH_MAX = 1024; // device pixels. A large preview sets type hundreds of pixels tall.
const RECT = 0, DISC = 1, ARC = 2, LINE = 3, QUAD = 4, GLYPH = 5, ART = 6;
export const ART_SIZE = 640; // pixels on each side of one part of a drawing
const ART_LAYERS = 208;

const VERT = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b;
layout(location=2) in vec4 color; layout(location=3) in vec4 misc;
uniform vec2 u_size; uniform float u_dpr;
out vec2 v; flat out vec4 fa; flat out vec4 fb; flat out vec4 fc; flat out vec4 fm;
void main(){
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  int shape = int(misc.x); float px = 1.0 / u_dpr; vec2 pos;
  if (shape == ${RECT}) { v = c * a.zw; vec2 q = v - a.zw * .5; float s = sin(b.x), k = cos(b.x);
    pos = a.xy + a.zw * .5 + mat2(k, s, -s, k) * q; }
  else if (shape == ${DISC}) { v = (c * 2. - 1.) * (a.z + px); pos = a.xy + v; }
  else if (shape == ${ARC}) {
    float th = max(a.w, px) * .5 + px, turn = b.y - b.x, k = turn * .5;
    v = (c * 2. - 1.) * (a.z + th);
    // Cover only the slice that a short arc fills. A ring of small blocks would otherwise paint its whole square once per block.
    if (turn > 0. && turn < 3.) { vec2 d = vec2(cos(b.x + k), sin(b.x + k));
      v = d * mix(max(a.z - th, 0.) * cos(k) - px, a.z + th, c.x) + vec2(-d.y, d.x) * (c.y * 2. - 1.) * ((a.z + th) * sin(k) + px); }
    pos = a.xy + v; }
  else if (shape == ${LINE}) { vec2 d = a.zw - a.xy; float l = max(length(d), 1e-4); d /= l; vec2 n = vec2(-d.y, d.x);
    float h = max(misc.y, px) * .5 + px; v = vec2(mix(-h, l + h, c.x), mix(-h, h, c.y));
    pos = a.xy + d * v.x + n * v.y; fb = vec4(l); }
  else if (shape == ${QUAD}) { pos = gl_VertexID == 0 ? a.xy : gl_VertexID == 1 ? a.zw : gl_VertexID == 2 ? b.zw : b.xy; v = c; }
  else if (shape == ${ART}) { vec2 q = (c - .5) * a.zw; float s = sin(misc.y), k = cos(misc.y); pos = a.xy + mat2(k, s, -s, k) * q; v = c; }
  else { pos = a.xy + c * a.zw; v = b.xy + c * b.zw; }
  fa = a; if (shape != ${LINE}) fb = b; fc = color; fm = misc;
  vec2 clip = pos / u_size * 2. - 1.; gl_Position = vec4(clip.x, -clip.y, 0, 1);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; flat in vec4 fa; flat in vec4 fb; flat in vec4 fc; flat in vec4 fm;
uniform sampler2D u_atlas, u_noise; uniform highp sampler2DArray u_art; uniform float u_dpr; out vec4 o;
void main(){
  vec2 vx = dFdx(v), vy = dFdy(v);
  int shape = int(fm.x); float px = 1.0 / u_dpr; float k = 1.;
  if (shape == ${DISC}) k = clamp((fa.z - length(v)) / px + .5, 0., 1.);
  else if (shape == ${ARC}) {
    float w = max(fa.w, px); k = clamp((w * .5 - abs(length(v) - fa.z)) / px + .5, 0., 1.) * min(1., fa.w / px);
    float sweep = fb.y - fb.x;
    if (sweep < 6.2831) { float t = mod(atan(v.y, v.x) - fb.x, 6.28318530718); float r = max(length(v), 1.);
      k *= clamp(min(t, sweep - t) * r / px + .5, 0., 1.) * step(t, sweep + px / r) ; } }
  else if (shape == ${LINE}) { float w = max(fm.y, px); vec2 q = vec2(max(max(-v.x, v.x - fb.x), 0.), v.y);
    k = clamp((w * .5 - length(q)) / px + .5, 0., 1.) * min(1., fm.y / px); }
  else if (shape == ${GLYPH}) k = texture(u_atlas, v).a;
  else if (shape == ${ART}) { k = textureGrad(u_art, vec3(v, fb.x), vx, vy).r;
    float grow = length(vx) * ${ART_SIZE}.; if (grow < 1.) k = clamp((k - .5) / max(grow, .05) + .5, 0., 1.); } // keep edges sharp past full size
  vec3 ink = fc.rgb;
  // Printed texture. It belongs to the paper, so shapes move over it. Hairlines and text stay crisp.
  if (fm.z > 0. && shape != ${GLYPH} && (shape != ${LINE} || fm.y > 3.)) {
    vec2 p = gl_FragCoord.xy / u_dpr / ${NOISE_TILE}.;
    float soft = mix(texture(u_noise, p / (9. * fm.w)).g, texture(u_noise, p / (3.5 * fm.w) + .37).b, .4), fine = texture(u_noise, p).r;
    ink *= 1. + fm.z * ((soft - .5) * 1.7 + (fine - .5) * .9);
    k *= 1. - fm.z * .8 * smoothstep(.57, .7, (soft + fine) * .5);
  }
  o = vec4(ink, 1.) * fc.a * k;
}`;

const FULL_VERT = `#version 300 es
out vec2 uv; void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0, 1); }`;

// The persistent layer: last frame, moved and faded a little. Catmull-Rom
// sampling keeps repeated resampling crisp.
const EVOLVE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D u_prev; uniform vec2 u_px; uniform float u_keep, u_zoom, u_spin, u_warp, u_time; uniform vec2 u_shift;
${GLSL_LIB}
vec4 crisp(vec2 p){
  vec2 s = p / u_px, c = floor(s - .5) + .5, f = s - c;
  vec2 w0 = f*(-.5+f*(1.-.5*f)), w1 = 1.+f*f*(-2.5+1.5*f), w2 = f*(.5+f*(2.-1.5*f)), w3 = f*f*(-.5+.5*f);
  vec2 w12 = w1 + w2, t0 = (c-1.)*u_px, t3 = (c+2.)*u_px, t12 = (c + w2/w12)*u_px;
  vec4 r = texture(u_prev, vec2(t12.x,t0.y))*w12.x*w0.y + texture(u_prev, vec2(t0.x,t12.y))*w0.x*w12.y
    + texture(u_prev, t12)*w12.x*w12.y + texture(u_prev, vec2(t3.x,t12.y))*w3.x*w12.y + texture(u_prev, vec2(t12.x,t3.y))*w12.x*w3.y;
  return max(r, 0.);
}
void main(){
  vec2 aspect = vec2(u_px.y / u_px.x, 1.); vec2 p = (uv - .5) * aspect;
  p = rot(u_spin) * p / u_zoom - u_shift;
  if (u_warp > 0.) p += u_warp * vec2(noise(p * 4. + u_time * .2) - .5, noise(p * 4. + 31. - u_time * .2) - .5);
  vec2 q = p / aspect + .5;
  o = (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) ? vec4(0) : crisp(q) * u_keep;
}`;

const COPY = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D u_tex; void main(){ o = texture(u_tex, uv); }`;

const BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D u_tex; uniform vec2 u_dir; uniform float u_cut;
void main(){ vec3 s = vec3(0); float n = 0.;
  for (int i = -5; i <= 5; i++) { float w = exp(-float(i*i) / 12.); vec3 c = texture(u_tex, uv + u_dir * float(i)).rgb;
    s += max(c - u_cut, 0.) * w; n += w; } o = vec4(s / n, 1.); }`;

const FINISH = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D u_tex, u_bloom; uniform float u_glow, u_split, u_time, u_grain, u_dpr;
${GLSL_LIB}
void main(){ vec2 d = (uv - .5) * u_split; vec3 c = texture(u_tex, uv).rgb;
  if (u_split > 0.) { c.r = texture(u_tex, uv + d).r; c.b = texture(u_tex, uv - d).b; }
  c += texture(u_bloom, uv).rgb * u_glow;
  if (u_grain > 0.) { vec3 n = svgNoise(gl_FragCoord.xy / u_dpr).rgb - .5; float l = dot(c, vec3(.3, .55, .15));
    c += u_grain * (n * .35 + dot(n, vec3(.2167))) * (.08 + .92 * smoothstep(0., .5, l)); } c += (hash(uv * 913. + fract(u_time)) - .5) / 255. * 2.; o = vec4(c, 1.); }`;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This browser does not support WebGL2, which the panels need.');
    this.gl = gl;
    this.half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    this.data = new Float32Array(MAX * FLOATS);
    this.count = 0;
    this.shapes = this.program(VERT, FRAG);
    this.evolve = this.program(FULL_VERT, EVOLVE);
    this.copy = this.program(FULL_VERT, COPY);
    this.blur = this.program(FULL_VERT, BLUR);
    this.finish = this.program(FULL_VERT, FINISH);
    this.empty = gl.createVertexArray();
    this.vao = gl.createVertexArray();
    this.buffer = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    this.spectrum = this.texture(64, 256, gl.R8, gl.LINEAR);
    this.waveform = this.texture(512, 1, gl.R8, gl.LINEAR);
    this.ramps = this.texture(256, RAMP_ROWS, gl.RGBA8, gl.LINEAR); // one gradient per row, and the active one in the last
    this.art = gl.createTexture(); // one layer for each part of each drawing
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.art);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 7, gl.R8, ART_SIZE, ART_SIZE, ART_LAYERS);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, wrap, gl.CLAMP_TO_EDGE);
    this.spare = Array.from({ length: ART_LAYERS }, (_, i) => ART_LAYERS - 1 - i);
    this.noise = this.texture(1, 1, gl.RGBA8);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    this.loadNoise().catch(() => {}); // without it, panels are smooth instead of grainy
    this.grain = 0;
    this.tooth = 0; // how worn the ink of the next shapes looks, and the size of the pattern
    this.toothSize = 1;
    this.custom = new Map();
    this.glow = 0.35;
    this.split = 0;
    this.width = 0;
  }

  // --- resources
  program(vs, fs) {
    const { gl } = this;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    const parts = [compile(gl.VERTEX_SHADER, vs), compile(gl.FRAGMENT_SHADER, fs)];
    parts.forEach((s) => gl.attachShader(p, s));
    gl.linkProgram(p);
    parts.forEach((s) => gl.deleteShader(s)); // the program keeps what it needs
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }

  texture(w, h, format, filter = this.gl.LINEAR) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, format === gl.R8 && h > 1 ? gl.REPEAT : gl.CLAMP_TO_EDGE]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    return t;
  }

  /** Let the browser draw SVG turbulence, then use the picture as a repeating texture. */
  async loadNoise() {
    const size = NOISE_TILE * 2; // two pixels per point, for dense screens
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="9" stitchTiles="stitch"/><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    await img.decode();
    const pen = new OffscreenCanvas(size, size).getContext('2d');
    pen.drawImage(img, 0, 0);
    const { gl } = this;
    const flat = this.noise;
    this.noise = this.texture(size, size, gl.RGBA8);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pen.getImageData(0, 0, size, size));
    gl.deleteTexture(flat);
  }

  /** Keep the parts of a drawing, each a square of alpha. Returns their layers, for stamp(). */
  addArt(masks) {
    const { gl } = this;
    if (masks.length > this.spare.length) throw new Error('There is no room for more drawings.');
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.art);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    return masks.map((mask) => {
      const layer = this.spare.pop();
      for (let level = 0, size = ART_SIZE, px = mask; level < 7; level++) {
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, level, 0, 0, layer, size, size, 1, gl.RED, gl.UNSIGNED_BYTE, px);
        const [from, half] = [px, size >> 1];
        px = new Uint8Array(half * half);
        for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) { const i = y * 2 * size + x * 2; px[y * half + x] = (from[i] + from[i + 1] + from[i + size] + from[i + size + 1]) >> 2; }
        size = half;
      }
      return layer;
    });
  }
  /** Keep the distances to the edge of a cutout, for cutoutEdge() in a panel shader. */
  addField(field, size) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    const t = this.texture(size, size, gl.RG16F);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RG, gl.FLOAT, field);
    return t;
  }
  freeField(t) { this.gl.deleteTexture(t); }
  freeArt(layers) { this.spare.push(...layers); }

  uploadRamp(row, bytes) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.ramps);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }

  target(w, h, format = this.gl.RGBA8) {
    const { gl } = this;
    const tex = this.texture(w, h, format);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  }

  free(t) {
    if (!t) return;
    this.gl.deleteTexture(t.tex);
    this.gl.deleteFramebuffer(t.fbo);
  }

  resize(w, h, dpr) {
    if (w === this.width && h === this.height && dpr === this.dpr) return;
    const { gl } = this;
    Object.assign(this, { width: w, height: h, dpr });
    const [pw, ph] = [Math.max(1, Math.round(w * dpr)), Math.max(1, Math.round(h * dpr))];
    this.canvas.width = pw;
    this.canvas.height = ph;
    [this.scene, this.small, this.small2].forEach((t) => this.free(t));
    if (this.msaa) {
      gl.deleteFramebuffer(this.msaa.fbo);
      gl.deleteRenderbuffer(this.msaa.rb);
    }
    this.scene = this.target(pw, ph);
    const [sw, sh] = [Math.max(1, pw >> 2), Math.max(1, ph >> 2)];
    this.small = this.target(sw, sh);
    this.small2 = this.target(sw, sh);
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, pw, ph);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb);
    this.msaa = { fbo, rb };
    this.resetAtlas();
  }

  // --- glyphs, rasterized on demand at the exact device pixel size
  resetAtlas() {
    const { gl } = this;
    if (this.atlas) gl.deleteTexture(this.atlas);
    this.atlas = this.texture(ATLAS, ATLAS, gl.RGBA8, gl.NEAREST);
    this.faces = new Map();
    this.shelf = { x: 1, y: 1, h: 0 };
    this.pen ??= new OffscreenCanvas(GLYPH_MAX, GLYPH_MAX).getContext('2d', { willReadFrequently: true });
  }

  /** One font at one size, with the glyphs drawn so far. */
  face(font, size) {
    size = Math.max(1, Math.round(size * this.dpr)) / this.dpr; // so a size that breathes does not fill the atlas
    const key = font + size;
    if (!this.faces.has(key)) this.faces.set(key, { font, size, glyphs: new Map() });
    return this.faces.get(key);
  }

  glyph(face, ch) {
    let g = face.glyphs.get(ch);
    if (g) return g;
    const { gl, pen, dpr, shelf } = this;
    const { font, size } = face;
    pen.font = `${font === 'num' ? '300' : '400'} ${size * dpr}px ${font === 'num' ? 'Rajdhani' : '"Share Tech Mono"'}`;
    const advance = pen.measureText(ch).width;
    const [w, h] = [Math.min(GLYPH_MAX, Math.ceil(advance) + 2), Math.min(GLYPH_MAX, Math.ceil(size * dpr * 1.3))];
    if (shelf.x + w + 1 > ATLAS) Object.assign(shelf, { x: 1, y: shelf.y + shelf.h + 1, h: 0 });
    if (shelf.y + h + 1 > ATLAS) {
      this.resetAtlas();
      return this.glyph(face, ch);
    }
    pen.clearRect(0, 0, w, h);
    pen.fillStyle = '#fff';
    pen.textBaseline = 'alphabetic';
    pen.fillText(ch, 1, Math.round(size * dpr));
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, shelf.x, shelf.y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pen.getImageData(0, 0, w, h));
    g = { advance: advance / dpr, w: w / dpr, h: h / dpr, uv: [shelf.x, shelf.y, w, h].map((v) => v / ATLAS) };
    shelf.x += w + 1;
    shelf.h = Math.max(shelf.h, h);
    face.glyphs.set(ch, g);
    return g;
  }

  // --- instance stream
  push(shape, a0, a1, a2, a3, b0, b1, b2, b3, c, alpha, p = 0) {
    if (this.count >= MAX) return;
    const d = this.data;
    let i = this.count++ * FLOATS;
    d[i++] = a0; d[i++] = a1; d[i++] = a2; d[i++] = a3;
    d[i++] = b0; d[i++] = b1; d[i++] = b2; d[i++] = b3;
    d[i++] = c[0]; d[i++] = c[1]; d[i++] = c[2]; d[i++] = alpha;
    d[i++] = shape; d[i++] = p; d[i++] = this.tooth; d[i] = this.toothSize;
  }
  rect(x, y, w, h, c, a = 1, rot = 0) { this.push(RECT, x, y, w, h, rot, 0, 0, 0, c, a); }
  disc(x, y, r, c, a = 1) { this.push(DISC, x, y, r, 0, 0, 0, 0, 0, c, a); }
  arc(x, y, r, th, a0, a1, c, a = 1) { this.push(ARC, x, y, r, th, a0, a1, 0, 0, c, a); }
  line(x0, y0, x1, y1, w, c, a = 1) { this.push(LINE, x0, y0, x1, y1, 0, 0, 0, 0, c, a, w); }
  /** One part of a drawing, centered on x and y. */
  stamp(layer, x, y, size, rot, c, a = 1) { this.push(ART, x, y, size, size, layer, 0, 0, 0, c, a, rot); }
  quad(x0, y0, x1, y1, x2, y2, x3, y3, c, a = 1) { this.push(QUAD, x0, y0, x1, y1, x2, y2, x3, y3, c, a); }
  text(str, x, y, size, font, c, a = 1, align = 0) {
    str = String(str);
    const face = this.face(font, size);
    if (align) {
      let w = 0;
      for (const ch of str) w += this.glyph(face, ch).advance;
      x -= w * align;
    }
    const snap = (v) => Math.round(v * this.dpr) / this.dpr;
    y = snap(y - face.size);
    for (const ch of str) {
      const { uv, w, h, advance } = this.glyph(face, ch);
      if (ch !== ' ') this.push(GLYPH, snap(x) - 1 / this.dpr, y, w, h, uv[0], uv[1], uv[2], uv[3], c, a);
      x += advance;
    }
    return x;
  }

  // --- frame
  begin(ground) {
    this.count = 0;
    this.ground = ground;
  }

  upload() {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.count * FLOATS);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Draw instances [from, to) with the origin and size of the bound target. */
  drawRange(from, to, w, h) {
    if (to <= from) return;
    const { gl } = this;
    gl.useProgram(this.shapes.p);
    gl.uniform2f(this.shapes.u.u_size, w, h);
    gl.uniform1f(this.shapes.u.u_dpr, this.dpr);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.uniform1i(this.shapes.u.u_atlas, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.noise);
    gl.uniform1i(this.shapes.u.u_noise, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.art);
    gl.uniform1i(this.shapes.u.u_art, 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, FLOATS * 4, from * FLOATS * 4 + i * 16);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
  }

  bindScene() {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaa.fbo);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  clear() {
    const { gl } = this;
    this.bindScene();
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(...this.ground, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  /** A rectangle in points as device pixels, with y up. */
  pixels(r) {
    return [r.x, this.height - r.y - r.h, r.w, r.h].map((v) => Math.round(v * this.dpr));
  }

  /** Draw only inside this rectangle, and never outside `clip`. Null goes back to `clip` alone. */
  scissor(r) {
    const { gl, clip } = this;
    if (!r && !clip) return gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.SCISSOR_TEST);
    let box = r ?? clip;
    if (r && clip) {
      const [x, y] = [Math.max(r.x, clip.x), Math.max(r.y, clip.y)];
      box = { x, y, w: Math.max(0, Math.min(r.x + r.w, clip.x + clip.w) - x), h: Math.max(0, Math.min(r.y + r.h, clip.y + clip.h) - y) };
    }
    gl.scissor(...this.pixels(box));
  }

  fullscreen({ p, u }, uniforms, textures = {}) {
    const { gl } = this;
    gl.useProgram(p);
    gl.bindVertexArray(this.empty);
    for (const [k, v] of Object.entries(uniforms)) {
      if (!u[k]) continue;
      if (typeof v === 'number') gl.uniform1f(u[k], v);
      else if (v instanceof Float32Array) (v.stride === 3 ? gl.uniform3fv(u[k], v) : gl.uniform1fv(u[k], v));
      else gl[`uniform${v.length}fv`](u[k], v);
    }
    Object.entries(textures).forEach(([k, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      if (u[k]) gl.uniform1i(u[k], i);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  viewportFor(r) {
    this.gl.viewport(...this.pixels(r));
  }

  /** Persistent layer for one panel: evolve the last frame, then paint new marks. */
  paintLayer(state, rect, motion, from, to) {
    const { gl, dpr } = this;
    const [w, h] = [Math.max(1, Math.round(rect.w * dpr)), Math.max(1, Math.round(rect.h * dpr))];
    if (!state.a || state.a.w !== w || state.a.h !== h) {
      this.free(state.a);
      this.free(state.b);
      const format = this.half ? gl.RGBA16F : gl.RGBA8;
      state.a = this.target(w, h, format);
      state.b = this.target(w, h, format);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.b.fbo);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    this.fullscreen(this.evolve, {
      u_px: [1 / w, 1 / h], u_keep: motion.keep, u_zoom: motion.zoom, u_spin: motion.spin,
      u_warp: motion.warp, u_shift: motion.shift ?? [0, 0], u_time: motion.time,
    }, { u_prev: state.a.tex });
    gl.enable(gl.BLEND);
    this.drawRange(from, to, rect.w, rect.h);
    [state.a, state.b] = [state.b, state.a];
    this.bindScene();
    this.scissor(null);
    this.viewportFor(rect);
    this.fullscreen(this.copy, {}, { u_tex: state.a.tex });
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Compile a panel shader. The panel supplies `vec4 pixel(vec2 uv)`. */
  compile(source, genes) {
    const key = genes.join() + source;
    if (this.custom.has(key)) return this.custom.get(key);
    const head = `#version 300 es\nprecision highp float;\n#define PANEL\n${GLSL_LIB}\n${genes.map((g) => `uniform float gene_${g};`).join('\n')}\n`;
    const offset = head.split('\n').length - 1;
    try {
      const program = this.program(FULL_VERT, `${head}${source}\nvoid main(){ o = pixel(vec2(uv.x, 1. - uv.y)); }`);
      this.custom.set(key, program);
      return program;
    } catch (error) {
      throw new Error(error.message.replace(/ERROR: 0:(\d+)/g, (_, n) => `Shader line ${n - offset}`).trim().split('\n')[0]);
    }
  }

  /** Drop a panel shader that nothing uses. */
  release(program) {
    for (const [key, p] of this.custom) if (p === program) this.custom.delete(key);
    this.gl.deleteProgram(program.p);
  }

  shaderPanel(program, rect, uniforms, cutout = null) {
    this.bindScene();
    this.scissor(null);
    this.viewportFor(rect);
    this.fullscreen(program, { ...uniforms, u_res: [rect.w, rect.h] }, { u_spectrum: this.spectrum, u_waveform: this.waveform, u_ramps: this.ramps, u_noise: this.noise, ...(cutout && { u_cutout: cutout }) });
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  uploadRow(row, bytes) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.spectrum);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 64, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
  }
  uploadWave(bytes) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.waveform);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
  }

  end(time) {
    const { gl } = this;
    const [w, h] = [this.canvas.width, this.canvas.height];
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.msaa.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.scene.fbo);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.BLEND);
    if (this.glow > 0) {
      gl.viewport(0, 0, this.small.w, this.small.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.small2.fbo);
      this.fullscreen(this.blur, { u_dir: [1 / this.small.w, 0], u_cut: 0.22 }, { u_tex: this.scene.tex });
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.small.fbo);
      this.fullscreen(this.blur, { u_dir: [0, 1 / this.small.h], u_cut: 0 }, { u_tex: this.small2.tex });
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    this.fullscreen(this.finish, { u_glow: this.glow, u_split: this.split, u_time: time, u_grain: this.grain, u_dpr: this.dpr }, { u_tex: this.scene.tex, u_bloom: this.small.tex, u_noise: this.noise });
  }
}
