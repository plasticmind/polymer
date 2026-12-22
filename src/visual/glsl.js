// Shared GLSL. Panel shaders also get audio uniforms and the color pool, so
// pool(r) in GLSL uses the same odds as pick() in a sketch.
/** Rows in the gradient texture. The last one holds the active gradient. */
export const RAMP_ROWS = 64;
/** Size of the repeating SVG noise tile, in points. */
export const NOISE_TILE = 384;

/** A cutout is CUT pixels square with PAD pixels of room on each side. Its drawing fills all but a 3% margin. */
export const CUT = 320;
export const PAD = 128;
export const CUT_FILL = 1 / 1.06;
const REACH = (CUT * CUT_FILL) / (CUT + PAD * 2);

export const GLSL_LIB = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a*noise(p); p = p*2.03 + 17.; a *= .5; } return s; }
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
uniform sampler2D u_noise;
/** SVG turbulence at a pixel. Four channels, centered on .5. */
vec4 svgNoise(vec2 px){ return texture(u_noise, px / ${NOISE_TILE}.); }
#ifdef PANEL
in vec2 uv; out vec4 o;
uniform vec2 u_res; uniform float time, cycle, beat, sub, bass, mid, high, level, energy, kick, snare, hat, u_row;
uniform vec3 deep, main_, light, dim, grey, ink, hot, warm, ground;
uniform vec3 u_prints[3], u_colors[8]; uniform float u_odds[8];
uniform sampler2D u_spectrum, u_waveform, u_ramps, u_cutout; uniform float u_count, u_lab, u_stems[6];
/** Spectrum at x (0 low, 1 high), and how it was \`ago\` (0 now, 1 oldest). */
float fft(float x){ return texture(u_spectrum, vec2(x, (u_row + .5) / 256.)).r; }
float fftAt(float x, float ago){ return texture(u_spectrum, vec2(x, (u_row + .5) / 256. - ago * .97)).r; }
/** Distance to the edge of the panel's cutout, below 0 inside. p is 0 at the center, and the longer side is 1.
    x is the nearest edge. y is the outer edge, as if holes were filled in. */
vec2 cutoutEdge(vec2 p){ vec2 q = clamp(p, -${(0.498 / REACH).toFixed(4)}, ${(0.498 / REACH).toFixed(4)});
  return texture(u_cutout, q * ${REACH.toFixed(5)} + .5).rg + length(p - q); }
float wave(float x){ return texture(u_waveform, vec2(x, .5)).r * 2. - 1.; }
/** Perlin noise, from about -1 to 1, and four octaves of it. */
vec2 perlinDir(vec2 p){ float a = hash(p) * 6.2831853; return vec2(cos(a), sin(a)); }
float perlin(vec2 p){ vec2 i = floor(p), f = p - i, u = f*f*f*(f*(f*6.-15.)+10.);
  return 1.5 * mix(mix(dot(perlinDir(i), f), dot(perlinDir(i+vec2(1,0)), f-vec2(1,0)), u.x),
    mix(dot(perlinDir(i+vec2(0,1)), f-vec2(0,1)), dot(perlinDir(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y); }
float perlinFbm(vec2 p){ float s = 0., a = .55; for (int i = 0; i < 4; i++) { s += a*perlin(p); p = rot(.6)*p*2.03 + 17.; a *= .5; } return s; }
vec3 rampRow(float row, float t){ return texture(u_ramps, vec2(clamp(t, 0., 1.) * .996 + .002, (row + .5) / ${RAMP_ROWS}.)).rgb; }
/** The active gradient at t (0..1), and any gradient in the library by number. */
vec3 ramp(float t){ return rampRow(${RAMP_ROWS - 1}., t); }
float loopNoise(vec2 p, float bars){ float t = fract(cycle / bars) * 6.2831853; return perlin(p + .7 * vec2(cos(t), sin(t))); }
vec3 rampOf(float id, float t){ return rampRow(mod(floor(id), u_count), t); }
/** Gradient Lab's grain: add (noise - .5) * amount. tint 0 is gray grain, 1 is colored. */
vec3 grain(vec3 c, vec2 px, float amount, float tint){ vec3 n = svgNoise(px + 97.).rgb - .5; return c + amount * mix(vec3(dot(n, vec3(1./3.))), n, tint); }
/** Level of a stem: 0 kick, 1 drums, 2 bass, 3 lead, 4 pads, 5 fx. */
float stem(float i){ return u_stems[int(clamp(i, 0., 5.))]; }
/** Back and forth: 0 to 1 to 0 as t grows. */
float pingpong(float t){ return 1. - abs(mod(t, 2.) - 1.); }
/** Weighted color choice. r is 0..1. */
vec3 pool(float r){ for (int i = 0; i < 8; i++) if (r < u_odds[i]) return u_colors[i]; return u_colors[7]; }
#endif
`;
