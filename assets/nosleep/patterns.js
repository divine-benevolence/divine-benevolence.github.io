/* ==========================================================================
   No Sleep: the patterns behind the picker.
   Nine WebGL2 patterns; the tenth, the drifting dots, is plain CSS in
   nosleep/index.html and stays the default (and the fallback without WebGL2).

   What every pattern here does about burn-in, whatever it draws:
     1. Nothing is anchored. Each one moves by itself, and anything laid out on
        a grid also rides an orbit (u_orb) wider than its own spacing.
     2. The light is levelled. A ledger adds up how much light each part of the
        screen has given off, and parts that are ahead are dimmed until the
        rest catch up. Panel makers do the same in firmware ("burn-in
        compensation"); here it is an estimate, because a page cannot read the
        real wear of a panel. See Ledger below.
     3. The colours keep turning, so red, green and blue subpixels take turns:
        through the whole wheel, or part of it where only some colours look
        right (Aurora, Fireflies). Blue ages fastest, so it is held 10% lower.
     4. Dark versions sit on true black, where an OLED pixel is off.
     5. Brightness swells slowly and drops when nobody has touched anything
        for a minute (u_dim, decided by the page).
     6. Every 40 minutes the scene fades out and returns with a new seed, so
        that not even a long cycle repeats in place.
     7. The last bit of every pixel is dithered over time.
   ========================================================================== */
(function () {
  'use strict';

  /* mp: megapixels worth drawing. The soft patterns look the same at half the
     resolution, and this runs for hours on batteries. */
  const LIST = [
    { id: 'dots',      name: 'Dots' },
    { id: 'snow',      name: 'Snow',      mp: 2.4 },
    { id: 'shimmer',   name: 'Shimmer',   mp: 3.2 },
    { id: 'plume',     name: 'Plume',     mp: 0.9 },
    { id: 'aurora',    name: 'Aurora',    mp: 0.6 },
    { id: 'stars',     name: 'Stars',     mp: 2.4 },
    { id: 'fireflies', name: 'Fireflies', mp: 1.2 },
    { id: 'ripples',   name: 'Ripples',   mp: 1.0 },
    { id: 'contours',  name: 'Contours',  mp: 2.4 },
    { id: 'lava',      name: 'Lava',      mp: 0.7 },
  ];

  /* ═════════════════════════════ shaders ═══════════════════════════════════
     Lengths are CSS pixels with y upward, so a pattern has the same size on
     every screen, in the picker's thumbnails and in the ledger's small copy. */
  const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_res, u_org, u_orb;     // drawing area and its corner (device px); orbit (CSS px)
uniform float u_s, u_t, u_lit, u_fade, u_dim, u_hue, u_seed, u_frame, u_calm, u_even;
uniform vec3 u_paper;
#define TAU 6.2831853
#define VIEW (u_res / u_s)
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// gradient noise, about -.7 to .7
float gn(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  #define G(o) dot(normalize(h22(i + o) - .5 + 1e-4), f - o)
  return mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
}
float n01(vec2 p) { return clamp(.5 + .75 * gn(p), 0., 1.); }
float fbm(vec2 p) { return gn(p) + .5 * gn(p * 2.03 + 17.1) + .25 * gn(p * 4.1 + 5.3); }
// OKLCH: equal steps of hue look equally bright, which a plain HSL wheel does not give
vec3 lch(float L, float C, float h) {
  float a = C * cos(h), b = C * sin(h);
  float l = L + .3963377774 * a + .2158037573 * b, m = L - .1055613458 * a - .0638541728 * b, s = L - .0894841775 * a - 1.2914855480 * b;
  l *= l * l; m *= m * m; s *= s * s;
  vec3 c = vec3(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
               -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
               -.0041960863 * l - .7034186147 * m + 1.7076147010 * s);
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}
// one hue, one lightness and strength for the dark version and one for the light
vec3 tone(float h, float Ld, float Cd, float Ll, float Cl) { return u_lit > .5 ? lch(Ll, Cl, h) : lch(Ld, Cd, h); }
`;

  const FRAG = COMMON + `
uniform sampler2D u_lvl;
out vec4 o;
vec2 here() { return (gl_FragCoord.xy - u_org) / u_s; }
float power() { return u_dim * mix(1., texture(u_lvl, (gl_FragCoord.xy - u_org) / u_res).r * 1.25, u_even); }
vec3 ground() { return u_lit > .5 ? u_paper : vec3(0); }
float grain() { return (h21(gl_FragCoord.xy + 61.7 * u_frame) - .5) / 255.; }
// a full-screen pattern ends here
void done(vec3 c) {
  if (u_lit < .5) c.b *= .9;
  o = vec4(mix(ground(), c, u_fade) * power() + grain(), 1.);
}
// a sprite ends here: light adds up on black, ink covers paper
void ink(vec3 c, float a) {
  a = clamp(a, 0., 1.) * u_fade;
  if (u_lit < .5) c.b *= .9;
  o = vec4(c * a * power(), u_lit > .5 ? a : 0.);
}
`;
  const FULL = COMMON + `void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;
  const VERT = COMMON + `
vec4 place(vec2 p) { return vec4(p / VIEW * 2. - 1., 0., 1.); }
vec2 corner() { return vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; }
`;
  const GROUND = { fs: `void main() { done(ground()); }` };

  const SRC = {
    /* six depths of falling flakes that sway in one wind; the odd one is a real crystal */
    snow: { fs: `
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
float crystal(vec2 q, float R) {
  float a = mod(atan(q.y, q.x) + TAU / 12., TAU / 6.) - TAU / 12.;
  q = length(q) * vec2(cos(a), abs(sin(a)));
  float d = seg(q, vec2(0), vec2(R, 0));
  d = min(d, seg(q, vec2(.42 * R, 0), vec2(.62 * R, .30 * R)));
  d = min(d, seg(q, vec2(.68 * R, 0), vec2(.82 * R, .21 * R)));
  return d;
}
void main() {
  float wind = 120. * sin(u_t * .043) + 60. * sin(u_t * .019 + 1.3) + u_t * 5.;
  vec3 c = ground();
  for (int i = 0; i < 6; i++) {
    float fi = float(i), near = fi / 5., S = mix(36., 200., near * near);
    vec2 p = here() + u_orb + vec2(fi * 371.3 - wind * mix(.35, 1.3, near), fi * 173.1);
    float ix = floor(p.x / S), hx = h11(ix * 1.7 + fi * 57. + u_seed);
    p.y += u_t * mix(13., 58., near) * (.8 + .4 * hx) + hx * 977.;       // each column falls at its own speed
    vec2 id = vec2(ix, floor(p.y / S)), f = (fract(p / S) - .5) * S;
    vec2 h = h22(id + fi * 31.7 + u_seed), g = h22(id.yx + fi * 11.3 + 90. + u_seed);
    if (g.x > .86) continue;
    float cry = (i == 3 || i == 4) && h.x + h.y > 1.25 ? 1. : 0.;
    float r = mix(1.1, 6.5, near * near) * (.7 + .6 * g.y), R = cry > .5 ? r * 1.6 + 6. : r;
    float sway = sin(u_t * (.35 + .5 * h.x) + h.y * TAU) * S * .07;
    vec2 q = f - (h - .5) * max(0., S * .8 - 2. * R) - vec2(sway, 0);
    float aa = .7 / min(u_s, 1.5), a;
    if (cry > .5) a = smoothstep(.55 + aa, .55 - aa * .5, crystal(rot(u_t * (g.y - .5) * .7 + h.x * TAU) * q, R)) * .85;
    else { float soft = i == 5 ? r * .8 : aa + r * .3; a = smoothstep(r + soft, r - soft, length(q)) * (i == 5 ? .38 : mix(.45, .95, near)); }
    vec3 white = vec3(.85, .90, 1.) + .05 * sin(u_hue + fi + vec3(0, 2, 4));          // after the blue cut: a cool white
    c = mix(c, u_lit > .5 ? lch(.64, .075, 4.75 + .5 * sin(u_hue + fi)) : white, a * (u_lit > .5 ? .8 : 1.));
  }
  done(c);
}` },

    /* a field of fine ribbons combed by a slow current, in the spirit of the Mac's Drift */
    shimmer: { ribbons: true, vs: `
uniform float u_pitch, u_cols, u_rows;
out float v_y, v_x, v_w; out vec3 v_c;
float psi(vec2 p) { return gn(p + u_t * vec2(.021, .013)) + .55 * gn(p * 1.9 - u_t * vec2(.017, -.026) + 9.) ; }
vec2 flow(vec2 p) {
  p = p / 540. + u_seed; const float e = .03;
  return vec2(psi(p + vec2(0, e)) - psi(p - vec2(0, e)), psi(p - vec2(e, 0)) - psi(p + vec2(e, 0))) / (2. * e);
}
void main() {
  float ix = mod(float(gl_InstanceID), u_cols), iy = floor(float(gl_InstanceID) / u_cols);
  float s = float(gl_VertexID / 2) / 6., side = float(gl_VertexID & 1) * 2. - 1.;
  vec2 a = (vec2(ix, iy) - vec2(u_cols, u_rows) * .5 + .5 + .25 * mod(iy, 2.)) * u_pitch + VIEW * .5 + u_orb;
  float h = h21(vec2(ix, iy) + u_seed);
  vec2 v = flow(a);
  float sp = length(v), len = 175. * smoothstep(.0, 1.5, sp) * (.75 + .5 * h);
  vec2 d0 = v / max(sp, 1e-3), v1 = flow(a + d0 * len * .5), d1 = v1 / max(length(v1), 1e-3);
  vec2 b = a + d0 * len * .5, c = b + d1 * len * .5;                  // a bend, not a stick
  vec2 p = mix(mix(a, b, s), mix(b, c, s), s), dir = normalize(mix(d0, d1, s) + 1e-4);
  v_w = mix(.5, 2.1, smoothstep(10., 150., len)) * mix(.55, 1., s);
  float wide = v_w + 1. / min(u_s, 1.);
  p += vec2(-dir.y, dir.x) * side * wide + dir * (s - .5) * 2. * v_w;
  v_y = side * wide; v_x = s;
  float glint = .5 + .5 * sin(u_t * 1.3 - dot(a, d0) * .011 + h * 2.4 + s * 1.6);      // the shimmer: a glint running down the current
  float hue = u_hue + 1.5 * d0.y + .9 * d0.x + 3.4 * gn(a / 900. + u_seed);
  v_c = tone(hue, .50 + .36 * glint * glint, .17 - .05 * glint, .70 - .14 * glint, .15) * (.35 + .65 * smoothstep(.0, 120., len));
  if (u_lit > .5) v_c = tone(hue, 0., 0., .72 - .16 * glint, .14);
  gl_Position = place(p);
}`, fs: `
in float v_y, v_x, v_w; in vec3 v_c;
void main() {
  float aa = .6 / min(u_s, 1.5), a = smoothstep(v_w + aa, max(0., v_w - aa), abs(v_y));
  ink(v_c, a * v_x * v_x * (u_lit > .5 ? .85 : .95));
}` },

    /* streams of light thrown off a wandering point, after the old Flurry */
    plume: { n: 36 * 300, vs: `
out vec2 v_q; out vec3 v_c; out float v_a;
void main() {
  float strand = float(gl_InstanceID % 36), s = floor(strand / 3.), fan = mod(strand, 3.) - 1., k = float(gl_InstanceID / 36), life = 9.;
  float age = fract((k + h11(strand)) / 300. + u_t / life), y = age * life, T = u_t - y;
  vec2 mid = VIEW * (.5 + .50 * vec2(sin(T * .083 + u_seed) , sin(T * .061 + 2. + u_seed * 1.7)));
  float m = sqrt(VIEW.x * VIEW.y);
  float ang = s * TAU / 12. + T * (mod(s, 2.) < 1. ? .31 : -.23) + 1.3 * sin(T * .37 + s * 1.9) + y * .22 * sin(T * .13 + s * 2.3)
    + fan * (.05 + .05 * y * sin(T * .21 + s * 1.3));
  vec2 p = mid + vec2(cos(ang), sin(ang)) * m * .068 * y * (1. + .35 * sin(T * .8 + s * 2.7));
  p += (h22(vec2(k, strand) + u_seed) - .5) * y * m * .0009;
  float size = m * mix(.0045, .026, age * age);
  v_q = corner(); v_c = tone(u_hue + s * .42 + fan * .25 + y * .16, .68, .18, .66, .17);
  v_a = pow(1. - age, 1.6) * smoothstep(0., .06, age) * (u_lit > .5 ? .20 : .24);
  gl_Position = place(p + v_q * size);
}`, fs: `
in vec2 v_q; in vec3 v_c; in float v_a;
void main() { float d = dot(v_q, v_q); ink(v_c, v_a * max(0., exp(-d * 3.5) - .03)); }` },

    /* four curtains whose height wanders over the whole screen */
    aurora: { fs: `
void main() {
  vec2 q = (here() + u_orb) / VIEW.y; vec3 sum = vec3(0); float all = 0.;
  for (int i = 0; i < 4; i++) {
    float fi = float(i), x = q.x * 1.05 + fi * 3.7 + u_seed;
    float foot = .38 + .52 * sin(u_t * .017 * (1. + .23 * fi) + fi * 1.7 + u_seed) + .42 * gn(vec2(x * 1.2, u_t * .035 + fi * 9.)) + .07 * gn(vec2(x * 4.6, u_t * .08 + fi));
    float d = q.y - foot, tall = .15 + .2 * n01(vec2(x * .9, u_t * .04 + fi * 4.));
    float xr = x * 11. + 5. * gn(vec2(x * 1.7, u_t * .05 + fi));
    float rays = .25 + 1.25 * pow(n01(vec2(xr, u_t * .16 + fi * 5.)), 1.8) + .35 * n01(vec2(xr * 3.3, u_t * .3));
    float g = smoothstep(-.03, .02, d) * exp(-max(d, 0.) / tall) * rays * smoothstep(.22, .75, n01(vec2(x * .75 - u_t * .022, fi * 7. + u_t * .015)));
    float hue = 2.4 + 1.6 * sin(u_hue) + 2.3 * smoothstep(0., tall * 2.2, d) + fi * .12;
    sum += tone(hue, .80, .19, .72, .16) * g; all += g;
  }
  vec3 c = all > 0. ? sum / all : vec3(0); float a = 1. - exp(-all * .95);
  done(mix(ground(), c, a * (u_lit > .5 ? .75 : .85)));
}` },

    /* the sky turning about a pole that is never on the screen, or its stars would stand still */
    stars: { fs: `
void main() {
  vec2 V = VIEW, pole = vec2(V.x * .3, -.55 * V.y - 500.);
  vec2 r = rot(-u_t * .0052 - u_seed) * (here() + u_orb * .5 - pole);
  float band = fbm(r / 420. + u_seed), haze = smoothstep(-.15, 1., band + .35 * fbm(r / 130.));
  vec3 c = mix(ground(), tone(4.9 + .9 * sin(u_hue) + band * 1.6, .60, .14, .80, .07), haze * (u_lit > .5 ? .5 : .30));
  float aa = .55 / min(u_s, 1.5);
  for (int i = 0; i < 5; i++) {
    float fi = float(i), S = mix(30., 170., fi * fi / 16.);
    vec2 p = r + fi * 517.3, id = floor(p / S), f = (fract(p / S) - .5) * S;
    vec2 h = h22(id + fi * 13. + u_seed), g = h22(id.yx + 47. + fi * 7. + u_seed);
    if (g.x > .62 + .25 * smoothstep(0., .5, band)) continue;
    float R = mix(.6, 2., fi / 4.) * (.7 + .5 * g.y), d = length(f - (h - .5) * S * .72);
    float tw = .68 + .32 * sin(u_t * (.7 + 2. * h.x) * mix(1., .4, u_calm) + h.y * TAU);
    float a = smoothstep(R + aa, max(0., R - aa), d) + (i > 2 ? .30 * exp(-d * d / (R * R * 9.)) : 0.);
    c = mix(c, tone(g.y > .6 ? 1.2 : 4.4, .93, .06 * fi / 4. + .01, .42, .09), clamp(a * tw * mix(.55, 1., fi / 4.), 0., 1.));
  }
  if (u_calm < .5) {                                   // a shooting star now and then
    float k = floor(u_t / 13.), age = u_t - k * 13. - 6. * h11(k + u_seed);
    if (age > 0. && age < 1.1) {
      vec2 at = h22(vec2(k, 3.) + u_seed), dir = normalize(vec2(at.x > .5 ? -1. : 1., -.35 - .4 * at.y));
      vec2 q = here() - V * (vec2(.1, .45) + vec2(.8, .5) * at) - dir * 720. * age;
      float along = dot(q, -dir), across = abs(dot(q, vec2(-dir.y, dir.x))), tail = 190. * smoothstep(0., .4, age);
      float a = along > 0. && along < tail ? 1. - along / tail : 0.;
      c = mix(c, tone(u_hue, .95, .03, .45, .1), a * a * smoothstep(1.3 + aa, .2, across) * smoothstep(1.1, .7, age));
    }
  }
  done(c);
}` },

    /* each one lights up, wanders, goes out, and comes back somewhere else */
    fireflies: { n: 90, vs: `
out vec2 v_q; out vec3 v_c; out float v_a;
void main() {
  float i = float(gl_InstanceID), T = 6. + 6. * h11(i + .5), c = u_t / T + h11(i + 40.), k = floor(c), age = fract(c);
  vec2 h = h22(vec2(i, k) + u_seed), g = h22(vec2(k, i) + 70. + u_seed);
  float near = g.x * g.x, y = age * T;
  vec2 p = h * (VIEW + 80.) - 40. + (22. + 60. * near) * vec2(sin(y * .8 + g.y * TAU) + .6 * sin(y * 1.7 + h.x * TAU), cos(y * .65 + h.y * TAU) + .5 * sin(y * 1.3 + g.x * TAU)) + (g - .5) * 26. * y;
  float beat = .72 + .28 * sin(y * (2. + 2. * h.y)) * (1. - u_calm);
  v_q = corner(); v_a = pow(sin(age * TAU * .5), 1.5) * beat * mix(.55, 1., g.y);
  v_c = tone(1.75 + .55 * sin(u_hue) + (g.y - .5) * .9, .88, .17, .66, .16);
  gl_Position = place(p + v_q * mix(20., 74., near));
}`, fs: `
in vec2 v_q; in vec3 v_c; in float v_a;
void main() {
  float d = dot(v_q, v_q); if (d > 1.) discard;
  float core = exp(-d * 170.), halo = (exp(-d * 14.) * .5 + exp(-d * 3.5) * .16) * (1. - d);
  ink(mix(v_c, vec3(u_lit > .5 ? v_c * .8 : vec3(1, 1, .9)), core * .5), v_a * (core + halo));
}` },

    /* raindrops on a pond, lit by a lamp that circles it */
    ripples: { fs: `
void main() {
  vec2 p = here(), slope = vec2(0); float amp = 0.;
  for (int i = 0; i < 8; i++) {
    float fi = float(i), T = 7. + 5. * h11(fi + .3), cyc = u_t / T + h11(fi + 9.), k = floor(cyc), age = fract(cyc) * T;
    vec2 d = p - (h22(vec2(fi, k) + u_seed) * (VIEW + 160.) - 80.);
    float r = length(d), R = age * 64., w = 17. + age * 4.5;
    float e = exp(-(r - R) * (r - R) / (w * w)) * pow(1. - age / T, 1.1) * smoothstep(0., .35, age);
    slope += d / max(r, 1.) * cos((r - R) * .17) * e; amp += e;
  }
  vec2 q = p / 300.;
  slope += .30 * vec2(gn(q + u_t * vec2(.05, .03)), gn(q * 1.1 - u_t * vec2(.04, .05) + 5.));
  float l = dot(slope, vec2(cos(u_t * .05 + u_seed), sin(u_t * .05 + u_seed)));
  float rim = length(slope) * .30;                                        // the far sides of a ring catch a little light too
  float lit = 1. - exp(-1.5 * max(0., l + rim - .03)), back = 1. - exp(-1.4 * max(0., rim * .4 - l - .03));
  float hue = u_hue + (p.x + p.y) / (VIEW.x + VIEW.y) * 1.4;
  if (u_lit > .5) done(mix(mix(u_paper, lch(.66, .12, hue), lit * .85), vec3(1), back * .5));
  else done(lch(.80, .13, hue) * lit * .95 + lch(.55, .15, hue + 1.2) * back * .55 + vec3(1) * pow(lit, 6.) * .15);
}` },

    /* the contour lines of hills that never stop changing */
    contours: { fs: `
void main() {
  vec2 q = (here() + u_orb + u_t * vec2(5., 3.1)) / 470. + u_seed;
  q += .32 * vec2(gn(q * 1.1 + u_t * .027), gn(q * 1.1 - u_t * .023 + 7.3));
  float f = gn(q) + .42 * gn(q * 2.1 + u_t * .019 + 3.), e = f * 12. + u_t * .11;
  float w = max(fwidth(e), 1e-4), n = floor(e + .5), major = mod(n, 5.) < .5 ? 1. : 0.;
  float px = u_s, g = abs(e - n) / w / max(px, .35);                      // distance to the line, CSS px
  float a = smoothstep(mix(1., 1.5, major) , mix(.25, .6, major), g);
  vec3 c = tone(u_hue + f * 2.2, mix(.60, .82, major), .15, mix(.66, .52, major), .13);
  done(mix(ground(), c, a * mix(.75, 1., major)));
}` },

    /* wax that rises, melts together and sinks */
    lava: { fs: `
void main() {
  vec2 p = here(), V = VIEW; float m = sqrt(V.x * V.y), f = 0., hue = 0.;
  for (int i = 0; i < 11; i++) {
    float fi = float(i), h = h11(fi + u_seed), g = h11(fi * 3.1 + 7. + u_seed), r = m * mix(.065, .125, g);
    vec2 c = V * (.5 + .56 * vec2(sin(u_t * (.013 + .012 * h) + h * TAU * 3.) , sin(u_t * (.045 + .035 * g) + g * TAU * 5.)));
    vec2 d = p - c; d.y *= .86 + .1 * sin(u_t * .3 + fi);
    float e = r * r / (dot(d, d) + r * r * .12); f += e; hue += e * fi;
  }
  hue = u_hue + hue / max(f, 1e-3) * .07 + p.y / V.y * .9;
  float body = smoothstep(.98, 1.06, f), deep = clamp(log(max(f, 1.)) / 2.6, 0., 1.), glow = smoothstep(.35, 1., f);
  if (u_lit > .5) done(mix(mix(u_paper, lch(.86, .06, hue), glow * .55), lch(.84 - .16 * deep, .07 + .08 * deep, hue + .5 * deep), body * .92));
  else done(lch(.42, .13, hue) * glow * glow * .30 * (1. - body) + lch(.50 + .24 * deep, .17, hue + .8 * deep) * body * (.66 + .26 * deep));
}` },
  };

  /* ═════════════════════════════ the ledger ════════════════════════════════
     Every few seconds the current frame is drawn once more, very small, and
     read back. Each cell adds up an estimate of the wear that light causes:
     OLED ageing grows faster than brightness (the usual power law, exponent
     about 1.7) and blue ages fastest, so it weighs more. Cells ahead of the
     average are dimmed, cells behind are lifted a little.
     Pattern changes keep the ledger: the next pattern makes up for the last. */
  const CX = 32, CY = 18, UP = 5, MW = CX * UP, MH = CY * UP;       /* cells, samples per cell */
  const WEAR = Float32Array.from({ length: 256 }, (_, v) => Math.pow(v / 255, 2.2 * 1.7));
  const SETTLE = 150;                                               /* seconds of average light the ledger starts with, so it never acts on a few samples */
  class Ledger {
    constructor() { this.reset(); }
    reset() { this.sum = new Float64Array(CX * CY); this.secs = 0; this.gain = new Float32Array(CX * CY).fill(1); }
    add(px, secs) {
      const s = this.sum, k = secs / (UP * UP);
      for (let y = 0; y < MH; y++) {
        const row = (y / UP | 0) * CX;
        for (let x = 0; x < MW; x++) {
          const j = (y * MW + x) * 4;
          s[row + (x / UP | 0)] += k * (WEAR[px[j]] + WEAR[px[j + 1]] + 1.6 * WEAR[px[j + 2]]);
        }
      }
      this.secs += secs;
      this.level();
    }
    level() {
      const s = this.sum, n = s.length; let mean = 0;
      for (let i = 0; i < n; i++) mean += s[i] / n;
      if (mean <= 0) return;
      const start = mean / this.secs * SETTLE, raw = new Float32Array(n);
      for (let i = 0; i < n; i++) raw[i] = Math.pow((mean + start) / (s[i] + start), 1.5);
      for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) {   /* smooth, so the correction itself is never visible */
        let a = 0, w = 0;
        for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
          const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= CX || Y >= CY) continue;
          const k = (2 - Math.abs(u)) * (2 - Math.abs(v)); a += raw[Y * CX + X] * k; w += k;
        }
        const i = y * CX + x, want = Math.min(1.2, Math.max(.6, a / w));
        this.gain[i] += (want - this.gain[i]) * .25;
      }
    }
  }

  /* ═════════════════════════════ the engine ════════════════════════════════ */
  const EPOCH = 2400, METER = 3, HUE_SECS = 540, SEG = 6;
  const NAMES = ['res', 'org', 'orb', 's', 't', 'lit', 'fade', 'dim', 'hue', 'seed', 'frame', 'calm', 'even', 'paper', 'lvl', 'pitch', 'cols', 'rows'];

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;

    const ledger = new Ledger(), byId = Object.fromEntries(LIST.map(p => [p.id, p]));
    const px = new Uint8Array(MW * MH * 4), bytes = new Uint8Array(CX * CY * 4);
    let progs, vao, tex, lost = false;
    let cur = null, next = null, fade = 0, t = 0, seed = 0, hue = Math.random() * 6.283, frame = 0, meter = METER;
    let quality = 1, slow = 0, stale = true;

    function setup() {
      progs = {}; vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, CX, CY, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
        .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      upload();
    }
    function upload() {
      for (let i = 0; i < CX * CY; i++) bytes[i * 4] = Math.round(ledger.gain[i] / 1.25 * 255);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CX, CY, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    }
    function program(id) {
      if (progs[id]) return progs[id];
      const src = id === 'ground' ? GROUND : SRC[id], p = gl.createProgram();
      [[gl.VERTEX_SHADER, src.vs ? VERT + src.vs : FULL], [gl.FRAGMENT_SHADER, FRAG + src.fs]].forEach(([type, code]) => {
        const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('No Sleep, ' + id + ': ' + gl.getShaderInfoLog(s));
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('No Sleep, ' + id + ': ' + gl.getProgramInfoLog(p));
      const u = {}; NAMES.forEach(n => { u[n] = gl.getUniformLocation(p, 'u_' + n); });
      return (progs[id] = { p, u });
    }

    /* One pattern into the lower left w × h device pixels of the canvas. */
    function draw(id, w, h, scale, v) {
      const src = SRC[id], W = w / scale, H = h / scale;
      gl.viewport(0, 0, w, h);
      const use = name => {
        const { p, u } = program(name); gl.useProgram(p);
        gl.uniform2f(u.res, w, h); gl.uniform2f(u.org, 0, 0);
        /* the orbit: two slow circles that never line up, up to 52px out */
        gl.uniform2f(u.orb, 34 * Math.sin(v.t * .031) + 18 * Math.sin(v.t * .0117 + 1), 34 * Math.cos(v.t * .027) + 18 * Math.sin(v.t * .0143));
        gl.uniform1f(u.s, scale); gl.uniform1f(u.t, v.t); gl.uniform1f(u.lit, v.lit ? 1 : 0); gl.uniform1f(u.fade, v.fade);
        gl.uniform1f(u.dim, v.dim); gl.uniform1f(u.hue, v.hue); gl.uniform1f(u.seed, v.seed); gl.uniform1f(u.frame, frame % 64);
        gl.uniform1f(u.calm, v.calm ? 1 : 0); gl.uniform1f(u.even, v.even); gl.uniform3fv(u.paper, v.paper); gl.uniform1i(u.lvl, 0);
        return u;
      };
      if (!src.vs) { gl.disable(gl.BLEND); use(id); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
      gl.disable(gl.BLEND); use('ground'); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      const u = use(id);
      if (!src.ribbons) { gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, src.n); return; }
      const pitch = Math.max(23, Math.sqrt((W + 360) * (H + 360) / 7000)), cols = Math.ceil((W + 360) / pitch), rows = Math.ceil((H + 360) / pitch);
      gl.uniform1f(u.pitch, pitch); gl.uniform1f(u.cols, cols); gl.uniform1f(u.rows, rows);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (SEG + 1), cols * rows);
    }

    function size() {
      const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
      const s = Math.min(devicePixelRatio || 1, Math.sqrt((cur && byId[cur].mp || .3) * 1e6 * quality / (w * h)));
      const W = Math.max(320, Math.round(w * s)), H = Math.max(200, Math.round(h * s));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      stale = false;
    }
    let was = innerWidth + 'x' + innerHeight;
    addEventListener('resize', () => {
      const now = innerWidth + 'x' + innerHeight; if (now === was) return;
      was = now; stale = true; ledger.reset(); if (!lost) upload();    /* the cells now cover other pixels */
    });

    /* a fresh scene: the clock restarts, so numbers stay small enough for the
       shaders to stay smooth after days of running */
    function begin(id) {
      if (cur !== id) { cur = id; stale = true; slow = 0; }
      t = Math.random() * 200; seed = Math.floor(Math.random() * 97) + Math.random();
    }

    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); lost = false; });
    setup();

    return {
      get lost() { return lost; },
      get current() { return next || cur; },
      ledger,
      /* a change goes through the empty background: half a second out, half in */
      set(id) { if (!cur) { begin(id); fade = 0; next = null; } else next = id === cur ? null : id; },
      stop() { cur = next = null; fade = 0; },
      /* look: { lit, paper: [r,g,b] 0..1, dim, speed, calm } */
      frame(dt, look) {
        if (lost || !cur) return;
        t += dt * look.speed; hue = (hue + dt * 6.283 / HUE_SECS) % 6.283; frame++;
        const out = next || t > EPOCH;
        fade = Math.min(1, Math.max(0, fade + (out ? -dt / .5 : dt / .7)));
        if (out && fade === 0) { begin(next || cur); next = null; }

        /* a machine that cannot keep up gets fewer pixels, not fewer frames */
        slow = dt > .062 ? slow + 1 : Math.max(0, slow - .25);
        if (slow > 45 && quality > .25) { quality *= .7; slow = 0; stale = true; }
        if (stale) size();

        const v = { t, seed, hue, fade: fade * fade * (3 - 2 * fade), even: look.lit ? .2 : 1, ...look };      /* on paper the full correction would show as smudges, and paper wears evenly anyway */
        meter -= dt;
        if (meter <= 0) {
          draw(cur, MW, MH, MW / innerWidth, v);
          gl.readPixels(0, 0, MW, MH, gl.RGBA, gl.UNSIGNED_BYTE, px);
          ledger.add(px, METER); upload(); meter = METER * (.7 + .6 * Math.random());
        }
        draw(cur, canvas.width, canvas.height, canvas.width / innerWidth, v);
      },
      /* a small live picture for the picker; call before frame(), which paints over it */
      thumb(id, ctx, clock, look) {
        if (lost) return;
        if (stale) size();
        const w = ctx.canvas.width, h = ctx.canvas.height;
        draw(id, w, h, w / 460, { t: 60 + clock, seed: 11.3, hue: hue + 1, fade: 1, even: 0, ...look, dim: 1 });
        ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
      },
      gl,
    };
  }

  window.NoSleepPatterns = { list: LIST, create, Ledger, cells: [CX, CY, UP] };
}());
