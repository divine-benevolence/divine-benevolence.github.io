/* ==========================================================================
   No Sleep: nineteen scenes. Each has a day (light) and a night (dark), and most
   have a mood that turns with u_hue once in nine minutes: dawn, noon, dusk, or a
   season.

     Breeze          wind running through a meadow
     Bloom           a field of flowers, seen from among them
     Komorebi        sunlight falling through a forest
     Skylark         a flight over a sea of clouds, with birds
     First Light     mountains behind mountains, and a lake
     Water           the eye held where air and water meet
     Endless Summer  children at play, seen from above
     Wanderers       planets
     Deep Field      a flight past the galaxies
     Hanabi          fireworks over a bay
     Apex            racing cars from above, and the sparks when they touch
     Flint           two stones that strike, every now and then
     Jubilee         confetti, for no reason at all
     Impasto         a painting that never stops being painted
     Afterglow       nothing but colour
     Aurora, Stars, Fireflies, Ripples   older patterns, drawn anew from nature

   They follow the rules against burn-in at the top of patterns.js: horizons
   rise and sink, suns and moons wander, the ground slides past. patterns.js
   also holds the GLSL they are written in (COMMON) and the engine that draws
   them: `far` is a soft picture drawn small, `fs` the screen over it, `over`
   the things that stand in front of each other.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.NoSleepPatterns) return;

  const LIST = [
    { id: 'breeze',    name: 'Breeze',         mp: 1.6 },
    { id: 'bloom',     name: 'Bloom',          mp: 1.6 },
    { id: 'komorebi',  name: 'Komorebi',       mp: 1.1, about: 'Komorebi, 木漏れ日: the Japanese word for sunlight that falls through the leaves of trees' },
    { id: 'skylark',   name: 'Skylark',        mp: 1.8 },
    { id: 'light',     name: 'First Light',    mp: 1.6 },
    { id: 'water',     name: 'Water',          mp: 1.6 },
    { id: 'summer',    name: 'Endless Summer', mp: 1.8 },
    { id: 'wanderers', name: 'Wanderers',      mp: 1.6, about: 'The Greeks called the planets <i>planētes</i>, wanderers, because they alone moved among the fixed stars' },
    { id: 'deep',      name: 'Deep Field',     mp: 1.6, about: 'After the Hubble Deep Field: a patch of empty sky that turned out to hold 3,000 galaxies. In light, as astronomers long kept them: dark stars on a pale glass plate' },
    { id: 'hanabi',    name: 'Hanabi',         mp: 2.0, about: 'Hanabi, 花火: the Japanese word for fireworks. It is written with the signs for flower and fire' },
    { id: 'apex',      name: 'Apex',           mp: 2.0, about: 'The apex: the innermost point of a corner, which every racing driver aims for' },
    { id: 'flint',     name: 'Flint',          mp: 1.6 },
    { id: 'jubilee',   name: 'Jubilee',        mp: 1.8 },
    { id: 'impasto',   name: 'Impasto',        mp: 2.0, about: 'Impasto: paint laid on so thickly that the strokes stand up and catch the light. With a bow to Van Gogh' },
    { id: 'afterglow', name: 'Afterglow',      mp: 0.4 },
  ];

  /* Afterglow's colours, one turning into the next, the last into the first: the sky from the end of a
     day to the beginning of the next. Neighbours have to get along: nothing lies between them but each other */
  const DUSK = '#0B1030 #1C1F6B #4A2A96 #8E34A6 #D8417F #F9684B #FFA03C #FFD27A #F58F7C #C2508F #5B3FA8 #2350B5 #0F86C4 #22BFC2 #7FE0C0 #2FA3B8 #15539E #141C4F'.split(' ');
  const oklab = hex => {
    const [r, g, b] = [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
  };
  const DUSK_GLSL = `const int STOPS = ${DUSK.length}; const vec3 DUSK[${DUSK.length}] = vec3[](${DUSK.map(h => 'vec3(' + oklab(h).map(x => x.toFixed(4)).join() + ')').join()});`;

  /* ═════════════════════════ shared by all of them ═════════════════════════ */
  const KIT = `
#define U (sqrt(VIEW.x * VIEW.y) / 1200.)                       // one unit: 1200 x 1200 of them fill any screen
#define DAY (u_lit > .5)
float sat(float x) { return clamp(x, 0., 1.); }
float bell(float x) { return exp(-x * x); }
`;
  const PIX = `
#ifndef ZOOM
#define ZOOM 1.
#endif
float cover(float d) { return smoothstep(.75, -.75, d * ZOOM * min(u_s, 1.5)); }            // a soft edge one pixel wide
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
void over(inout vec3 c, vec3 k, float a) { c = mix(c, k, clamp(a, 0., 1.)); }
// a scene ends here. By day its white is the white of the paper, so that sepia warms it
// light as film takes it: whites roll off instead of clipping, shadows hold together
vec3 film(vec3 c) {
  c = pow(max(c, 0.), vec3(2.2)) * (DAY ? 1.06 : 1.25); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}
vec3 finish(vec3 c) { c = film(c); return DAY ? c * mix(vec3(1), u_paper / max(u_paper.r, .01), .85) : c; }
// something solid ends here: it hides what is behind it, by day and by night
void paint(vec3 c, float a) {
  c = finish(c); if (u_lit < .5) c.b *= .9; a = clamp(a, 0., 1.);
  o = vec4((mix(ground(), c, u_fade) * power() + grain()) * a, a);
}
// birds far off: wings that beat, glide, and beat again; the flock keeps its loose order
float bird(vec2 q, float f) {
  float x = abs(q.x); if (x > 1.05 || abs(q.y) > .9) return 9.;
  float y = f * (x < .42 ? x * 1.05 : .44 - (x - .42) * .35) - .24 * x * x + .05;
  float thick = .085 * pow(max(0., 1. - x), .7) * (1. + .5 * bell((x - .3) * 4.)) + .008;
  return min(abs(q.y - y) * .82 - thick, (length(q * vec2(1., .55) - vec2(0, .01)) - .085) * .9);
}
float flock(vec2 p, vec2 at, float size, float way, float id) {
  p -= at; if (abs(p.x) > size * 17. || abs(p.y) > size * 11.) return 0.;
  float a = 0.;
  for (int i = 0; i < 9; i++) {
    float fi = float(i), side = mod(fi, 2.) * 2. - 1., rank = ceil(fi * .5); vec2 h = h22(vec2(fi, id) + u_seed);
    vec2 b = vec2(-way * rank * 2.9, side * rank * 1.35 + rank * .2) + (h - .5) * vec2(2.2, 1.5) + .5 * vec2(sin(u_t * .31 + h.x * TAU), cos(u_t * .43 + h.y * TAU));
    float beat = sin(u_t * (5.2 + h.x) + h.y * TAU), glide = smoothstep(-.2, .5, sin(u_t * .37 + h.x * 9.));
    float s = size * (.85 + .3 * h.y);
    a = max(a, cover(bird(rot(-.10 * way) * (p - b * size) / s, mix(.25, beat, glide)) * s));
  }
  return a;
}
// stars for a night sky, as sharp as the screen allows
vec3 stars(vec2 p, float much) {
  vec3 c = vec3(0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i), S = (34. + 46. * fi) * max(U, .5); vec2 q = p + fi * 313.7, id = floor(q / S), f = (fract(q / S) - .5) * S;
    vec2 h = h22(id + fi * 19. + u_seed), g = h22(id.yx + 31. + fi * 7. + u_seed); if (g.x > much) continue;
    float R = .55 + .35 * fi * g.y, d = length(f - (h - .5) * S * .8), tw = .7 + .3 * sin(u_t * (.6 + 1.6 * h.x) * mix(1., .4, u_calm) + h.y * TAU);
    c += mix(vec3(.75, .85, 1.), vec3(1., .9, .75), step(.7, g.y)) * (smoothstep(R + .6, max(0., R - .6), d) + .16 * exp(-d * d / (R * R * 8.))) * tw * (.3 + .25 * fi);
  }
  return c;
}
`;

  /* ═════════════════════════ Breeze and Bloom ══════════════════════════════
     Both look across a field from standing height. Rows of plants run from the
     horizon to the viewer's feet; the viewer walks sideways along them. */
  const FIELD = `
#define FL (860. * U)                                            // focal length
#define FAR 46.
#ifndef PACE
#define PACE .15                                                  // how fast the gusts travel
#endif
float horizon() { return VIEW.y * (SKYLINE + .05 * sin(u_t * .021 + u_seed) + .03 * sin(u_t * .0083 + 2.)); }
float nearest() { return FL * REACH / (VIEW.y * (SKYLINE + .08) + 90. * U); }   // the row at the viewer's feet. It must not move with the horizon: the plants are spaced from it
float walk() { return u_t * .045 + u_orb.x / FL * 1.4 + u_seed * 13.; }
// how far the wind leans the grass at a place: long crests that roll along, each with a ragged front
float wind(vec2 w) {
  vec2 q = vec2(w.x * .17 - u_t * PACE, w.y * .10 + .05 * w.x - u_t * .02) + u_seed;
  float g = gn(q + .35 * gn(q * 1.7 + 4.)) + .35 * gn(q * vec2(2.6, 1.6) - vec2(u_t * .16, 0.) + 9.);
  return smoothstep(-.16, .74, g);
}
float land(vec2 w) { return (.9 * gn(w * vec2(.05, .07) + u_seed) + .25 * gn(w * vec2(.16, .2) + 7.)) * smoothstep(3., 16., w.y); }
vec3 mood(vec3 a, vec3 b, vec3 c) { float h = sin(u_hue); return h > 0. ? mix(b, c, h) : mix(b, a, -h); }
`;
  /* the grass of both: one bent blade each, widest near the root */
  const BLADE = (colour) => `
uniform float u_cols, u_rows; uniform int u_base;
out float v_y, v_w, v_b; out vec3 v_c;
void main() {
  int n = gl_InstanceID + u_base; float ix = float(n % int(u_cols)), iy = float(n / int(u_cols));
  float s = float(gl_VertexID / 2) / 5., side = float(gl_VertexID & 1) * 2. - 1., near = nearest();
  float z = FAR * pow(near / FAR, (iy + h11(iy + 3.)) / u_rows), gap = z * (VIEW.x * 1.16 + 90. * U) / FL / u_cols;
  float k = floor(walk() / gap) + ix - floor(u_cols * .5), h = h21(vec2(k, iy) + u_seed), h2 = h21(vec2(iy, k) + 41. + u_seed);
  vec2 w = vec2((k + h2) * gap, z); float g = wind(w);
  bool ear = h > EARS && z > 1.2 * near;                                          // one in a few has gone to seed
  float tall = (ear ? mix(.54, .70, h2) : mix(.34, .56, h2)) * (.75 + .5 * n01(w * .35 + 20.)) * TALL;
  float lean = .16 + .98 * SWAY * g + .10 * sin(u_t * (1.7 + 1.6 * h) + h2 * 40. - w.x * 2.) * (.35 + g) + (h - .5) * .5;
  vec2 root = vec2(w.x - walk(), land(w) - 1.), tip = tall * vec2(sin(lean), cos(lean) * .96 + .04), mid = vec2(tip.x * .16 + (h2 - .5) * .1 * tall, tall * .56);
  vec2 p = mix(mix(vec2(0), mid, s), mix(mid, tip, s), s), dir = normalize(mix(mid, tip - mid, s) + vec2(0, 1e-4));
  float thick = ear ? .0012 + .0026 * smoothstep(.60, .76, s) * smoothstep(1.02, .84, s) : .0060 * pow(1. - s, .6) * (.55 + .9 * s * (1. - s) * 2.) + .0004;
  float px = thick * (.7 + .6 * h2) * FL / z * sqrt(260. / u_cols), soft = 5. * U * sat((1.75 * near - z) / near), wide = px + soft + .8 / min(u_s, 1.5);      // the nearest blades are out of focus
  v_w = px; v_b = soft; v_y = side * wide;
  vec2 at = vec2(VIEW.x * .5 + (root.x + p.x) * FL / z, horizon() + (root.y + p.y) * FL / z) + vec2(-dir.y, dir.x) * side * wide;
  ${colour}
  gl_Position = place(at);
}`;
  const BLADE_FS = `
in float v_y, v_w, v_b; in vec3 v_c;
void main() {
  float aa = .7 / min(u_s, 1.5) + v_b, x = v_y / max(v_w, .01);
  vec3 c = v_w > 1.4 ? v_c * (1. - .20 * bell(x * 5.) + .16 * x) : v_c;                // a crease down the middle, one half turned to the light
  paint(c, smoothstep(v_w + aa, v_w - aa, abs(v_y)) * min(1., .30 + v_w * 1.5) * (1. - .5 * sat(v_b - v_w)));
}`;
  const grid = (most, rows) => (w, h, px) => { const k = Math.min(1, Math.max(.3, Math.sqrt(px / 1e6))) * Math.min(1, Math.max(.45, Math.sqrt(w / h / 1.6))); return [Math.round(most * k), Math.round(rows * Math.min(1, Math.max(.45, Math.sqrt(px / 1e6))))]; };

  const MEADOW = `#define SKYLINE .60\n#define TALL 1.\n#define EARS .90\n#define SWAY 1.\n#define REACH 1.\n` + FIELD + `
// by day: fresh green, full summer, straw. By night: the same under the moon
vec3 grassLow() { return DAY ? mood(vec3(.13, .17, .07), vec3(.11, .16, .06), vec3(.20, .17, .08)) : mood(vec3(.010, .026, .032), vec3(.010, .022, .036), vec3(.020, .021, .034)); }
vec3 grassTop() { return DAY ? mood(vec3(.50, .58, .27), vec3(.43, .54, .21), vec3(.67, .58, .32)) : mood(vec3(.10, .17, .19), vec3(.085, .14, .20), vec3(.13, .15, .21)); }
vec3 sheen() { return DAY ? mood(vec3(.86, .87, .62), vec3(.80, .84, .56), vec3(.97, .85, .60)) : mood(vec3(.38, .54, .60), vec3(.34, .47, .62), vec3(.46, .49, .62)); }
vec3 haze() { return DAY ? mood(vec3(.95, .86, .80), vec3(.84, .92, .95), vec3(.99, .86, .66)) : mood(vec3(.10, .16, .22), vec3(.09, .14, .23), vec3(.14, .14, .22)); }
vec3 zenith() { return DAY ? mood(vec3(.38, .58, .84), vec3(.20, .50, .84), vec3(.44, .60, .80)) : mood(vec3(.012, .026, .060), vec3(.010, .020, .058), vec3(.022, .018, .055)); }
vec2 lamp() { return VIEW * vec2(.5 + .40 * sin(u_t * .0091 + u_seed * 2.), .83 + .06 * sin(u_t * .013 + u_seed)); }        // the sun, or the moon
`;

  const GARDEN = `#define SKYLINE .66\n#define TALL .92\n#define EARS .97\n#define PACE .075\n#define SWAY .46\n#define REACH .52\n` + FIELD + `
vec3 leafDark() { return DAY ? mood(vec3(.10, .15, .08), vec3(.08, .14, .06), vec3(.13, .14, .06)) : mood(vec3(.008, .020, .024), vec3(.008, .017, .027), vec3(.014, .017, .026)); }
vec3 leafLit() { return DAY ? mood(vec3(.42, .53, .28), vec3(.38, .51, .21), vec3(.55, .54, .26)) : mood(vec3(.065, .115, .12), vec3(.055, .10, .13), vec3(.085, .10, .13)); }
vec3 haze() { return DAY ? mood(vec3(.98, .87, .84), vec3(.93, .95, .90), vec3(1., .87, .66)) : mood(vec3(.105, .115, .20), vec3(.075, .11, .20), vec3(.15, .10, .19)); }
vec3 zenith() { return DAY ? mood(vec3(.50, .68, .92), vec3(.36, .64, .92), vec3(.66, .70, .82)) : mood(vec3(.018, .022, .062), vec3(.010, .020, .060), vec3(.030, .016, .058)); }
vec2 lamp() { return VIEW * vec2(.5 + .40 * sin(u_t * .0091 + u_seed * 2.), .90 + .05 * sin(u_t * .013 + u_seed)); }
// what grows where: kind, how densely, how tall. Each kind keeps to drifts of its own
vec3 pick(vec2 w, float h, float h2) {
  vec2 q = w * vec2(.22, .15) + u_seed; float a = gn(q) + .3 * gn(q * 2.7), b = gn(q * .8 + 40.) + .3 * gn(q * 2.4 + 9.);
  if (h > .80) { float k = floor(h2 * 4.99); return vec3(k, .8, k > 3.5 ? .78 : 1.); }
  if (a > .17) return vec3(0., .62, 1.06);
  if (b > .12) return vec3(2., 1.2, 1.02);
  if (a < -.24) return vec3(3., 1.1, 1.14);
  return h2 > .32 ? vec3(1., 1.05, .86) : vec3(4., 1.2, .84);
}
void petal(int t, float h, float h2, out vec3 c, out vec3 m) {
  m = vec3(.97, .74, .14);
  if (t == 0) { c = mix(mix(vec3(.84, .10, .07), vec3(.97, .27, .12), h2), vec3(.99, .44, .36), step(.84, h)); m = vec3(.13, .10, .09); }
  else if (t == 1) c = mix(vec3(.99, .98, .95), vec3(.99, .93, .88), h);
  else if (t == 2) { c = mix(vec3(.24, .34, .90), vec3(.50, .36, .90), h2 * h); m = vec3(.27, .15, .55); }
  else if (t == 3) c = mix(vec3(.96, .55, .74), mix(vec3(.99, .86, .92), vec3(.80, .22, .52), step(.6, h2)), h);
  else c = vec3(.99, .80, .16);
  if (!DAY) { float l = dot(c, vec3(.3, .5, .2)); c = mix(vec3(l), c, .62) * vec3(.42, .50, .80) + vec3(.0, .012, .05); m *= vec3(.40, .42, .52); }
}
vec3 hue(vec2 w) { vec3 k = pick(w, .5, .7), c, m; petal(int(k.x + .5), .5, .5, c, m); return c; }
`;

  /* the air of Skylark: where we look from, where the sun (or the moon) is, and the colour of every direction */
  const SKY = `
#define FOC (760. * U)
vec3 eye() { return vec3(u_t * .020, 1.12 + .16 * sin(u_t * .017 + u_seed), u_t * .085); }
vec3 look(vec2 p) {
  vec3 d = normalize(vec3((p - VIEW * vec2(.5, .56)) / FOC, 1.)); float a = -.045 + .07 * sin(u_t * .0143 + u_seed), b = .02 * sin(u_t * .023);
  d.xy = rot(b) * d.xy; d.yz = rot(a) * d.yz; d.xz = rot(.55 * sin(u_t * .0061 + u_seed)) * d.xz; return d;
}
vec3 mood(vec3 a, vec3 b, vec3 c) { float h = sin(u_hue); return h > 0. ? mix(b, c, h) : mix(b, a, -h); }                 // rosy, blue, golden
vec3 sunDir() { float a = .55 * sin(u_t * .0061 + u_seed); return normalize(vec3(-sin(a) * 1. + .42 * sin(u_t * .0089 + 1.), DAY ? .30 - .12 * sin(u_hue) * sin(u_hue) : .30, cos(a))); }
vec3 sunCol() { return DAY ? mood(vec3(1.25, .86, .68), vec3(1.22, 1.14, 1.02), vec3(1.35, .92, .58)) : mood(vec3(.24, .29, .40), vec3(.20, .29, .42), vec3(.30, .29, .36)); }
vec3 shade() { return DAY ? mood(vec3(.60, .54, .74), vec3(.48, .62, .86), vec3(.64, .52, .66)) : mood(vec3(.060, .070, .130), vec3(.042, .072, .130), vec3(.075, .064, .115)); }
vec3 air(vec3 d) {
  float y = sat(d.y * 1.9 + .06), w = pow(sat(dot(normalize(d.xz + 1e-4), normalize(sunDir().xz))) , 3.);
  vec3 hi = DAY ? mood(vec3(.30, .46, .76), vec3(.13, .40, .80), vec3(.30, .48, .76)) : mood(vec3(.010, .018, .050), vec3(.006, .018, .050), vec3(.016, .015, .046));
  vec3 lo = DAY ? mood(vec3(.94, .74, .74), vec3(.74, .87, .96), vec3(1., .80, .60)) : mood(vec3(.075, .085, .155), vec3(.050, .095, .165), vec3(.105, .085, .145));
  return mix(lo * (1. + .12 * w), hi, pow(y, .58));
}
`;

  /* where flower number n stands, which kind it is and how it leans: for its stem and for its head */
  const FLOWER = `
uniform float u_cols, u_rows; uniform int u_base;
float z, h, h2, h3, g, tall, lean; vec2 root; vec3 kind;
float blurAt(float z) { return clamp(abs(1. / z - 1. / 2.1) * 17. * U, 0., 15. * U) * step(z, 2.1) + smoothstep(8., 30., z) * 1.2 * U; }    // the eye rests a few steps ahead
bool flower() {
  int n = gl_InstanceID + u_base; float ix = float(n % int(u_cols)), iy = float(n / int(u_cols));
  z = FAR * pow(nearest() / FAR, (iy + h11(iy + 8.)) / u_rows); float gap = z * (VIEW.x * 1.16 + 90. * U) / FL / u_cols;
  float k = floor(walk() / gap) + ix - floor(u_cols * .5); h = h21(vec2(k, iy) + 7. + u_seed); h2 = h21(vec2(iy, k) + 77. + u_seed); h3 = h21(vec2(k, iy * 3.) + 150.);
  vec2 w = vec2((k + h2) * gap, z); g = wind(w); kind = pick(w, h, h2);
  float much = kind.y * mix(.085, .27, smoothstep(2., 16., z)) * 150. / u_cols; if (h3 > much) return false;
  h3 /= much;
  tall = (mix(.40, .74, h2) + .26 * smoothstep(.72, 1., h) * step(z, 9.)) * (.8 + .4 * n01(w * .35 + 20.)) * kind.z;
  lean = .10 + .40 * g + .06 * sin(u_t * (1.3 + h) + h2 * 40. - w.x * 2.) * (.4 + g) + (h3 - .5) * .3;
  root = vec2(w.x - walk(), land(w) - 1.); return true;
}
`;

  /* the picture that Impasto paints: what colour is at p (height 1), which way a brush would go there, and how big a stroke */
  const CANVAS = `
vec2 star(int i) { float fi = float(i), a = VIEW.x / VIEW.y; vec2 h = h22(vec2(fi, 3.) + floor(u_seed)); return vec2(fract((fi + .15 + .7 * h.x) / 9. + u_t * .00045) * 1.3 * a - .15 * a, .50 + .44 * h.y + .012 * sin(u_t * .05 + fi)); }
float brow(float x) { return .255 + .075 * gn(vec2(x * 1.5 + u_t * .0011, u_seed)) + .030 * gn(vec2(x * 4.1 + u_t * .0011, 7.)) + .02 * sin(u_t * .017); }
vec3 scene(vec2 p, out vec2 dir, out float size) {
  float a = VIEW.x / VIEW.y, T = u_t, m = sin(u_hue); size = 1.;
  vec2 mc = vec2(a * (.5 + .38 * sin(T * .0061 + u_seed)), .80 + .05 * sin(T * .009));                                                      // the moon, or the sun
  float hill = brow(p.x), up = p.y - hill;
  // the sky streams from left to right and winds itself around two great eddies, the moon and every star
  vec2 f = vec2(1., .22 * sin(p.x * 3.4 + T * .02 + u_seed) + .28 * gn(p * 2.3 + T * .012)); float eddy = 0.;
  for (int i = 0; i < 2; i++) { float fi = float(i); vec2 c = vec2(a * (.34 + .36 * fi + .06 * sin(T * .007 + fi * 3.)), .60 + .09 * sin(fi * 2. + 1. + T * .0083)), d = p - c; float r = length(d), w = exp(-r * r / .030) * 5.2; f += w * vec2(-d.y, d.x) / .10 * (fi < .5 ? 1. : -1.) + w * .16 * -d / .1; eddy += exp(-r * r / .022); }
  float glow = 0., rings = 0.; vec3 lightC = vec3(0);
  for (int i = 0; i < 9; i++) { vec2 d = p - star(i); float r = length(d), R = .030 + .028 * h11(float(i) * 3.3), w = exp(-pow(r / (R * 1.5), 2.)); f = mix(f, vec2(-d.y, d.x) / max(r, .004) * 1.6, sat(w * 1.6)); glow = max(glow, exp(-pow(r / (R * .92), 2.))); rings += w * sin(r / R * 15. - T * .25); }
  { vec2 d = p - mc; float r = length(d), w = exp(-pow(r / .17, 2.)); f = mix(f, vec2(-d.y, d.x) / max(r, .004) * 1.6, sat(w * 1.7)); glow = max(glow, 1.15 * exp(-pow(r / .088, 2.))); rings += w * sin(r * 190. - T * .2); }
  float band = gn(vec2(dot(p, normalize(vec2(-f.y, f.x) + 1e-4)) * 16., dot(p, normalize(f + 1e-4)) * 1.5)) + .5 * gn(p * 13. + T * .01);
  vec3 c; dir = normalize(f + 1e-4);
  if (DAY) { c = mix(vec3(.28, .55, .78), vec3(.55, .78, .86), sat(.5 + band)); c = mix(c, vec3(.93, .95, .90), sat(eddy * .8 + .9 * smoothstep(.10, .6, gn(p * vec2(2.2, 4.4) + vec2(T * .01, u_seed))) + .3 * band)); c = mix(c, vec3(1., .88, .50), sat(1.1 * exp(-pow(length(p - mc) / .13, 2.)) + .14 * rings * exp(-length(p - mc) * 5.))); c = mix(c, vec3(1., .97, .78), smoothstep(.055, .035, length(p - mc))); c = mix(c, vec3(.72, .86, .80), .5 * smoothstep(.22, .0, up)); }
  else { c = mix(vec3(.030, .065, .22), vec3(.10, .24, .50), sat(.45 + band)); c = mix(c, vec3(.34, .52, .66), sat(eddy * .75 + .25 * band) * .85); c = mix(c, vec3(.22, .44, .50), .55 * smoothstep(.20, .0, up + .03 * band)); c = mix(c, vec3(.94, .74, .28), sat(glow * 1.15 + .22 * rings)); c = mix(c, vec3(1., .94, .66), smoothstep(.72, 1., glow)); }
  size *= mix(1., .62, sat(glow * 1.4));
  // mountains, blue, their strokes running down the slopes
  float far = hill + .060 + .055 * gn(vec2(p.x * 2.3 + T * .0006, 3.)) + .018 * gn(vec2(p.x * 7., 5.));
  if (p.y < far) { float s = gn(vec2(p.x * 9. + p.y * 7., p.y * 11.)); c = DAY ? mix(vec3(.30, .42, .62), vec3(.56, .66, .76), sat(.5 + s)) : mix(vec3(.030, .060, .17), vec3(.10, .19, .34), sat(.5 + s)); dir = normalize(vec2(1., .9 * gn(vec2(p.x * 3., 2.)) - .35)); size = .72; }
  if (p.y < hill) {
    float d = hill - p.y, near = sat(d / .26); vec2 q = vec2(p.x + T * .0011 * (1. + near), d); float sway = gn(vec2(q.x * 3. - T * .10, d * 5.));
    if (DAY) {                                                                            // wheat, rows of it, wind in the ears; poppies along the way
      float s = gn(q * vec2(26., 9.)) + .8 * sway; c = mix(vec3(.72, .48, .13), vec3(.98, .82, .34), sat(.5 + s)); c = mix(c, vec3(.45, .55, .22), smoothstep(.15, .5, gn(vec2(q.x * 4., d * 14.) + 9.)) * .8); c = mix(c, vec3(.86, .20, .12), step(.78, h21(floor(q * 74.))) * smoothstep(.1, .35, gn(q * vec2(3.5, 8.) + 20.)));
      dir = normalize(vec2(.45 + 1.1 * sway, 1.)); size = mix(.42, 1., near);
    } else {                                                                              // fields, and a village with its lamps lit
      float s = gn(q * vec2(17., 15.)); c = mix(vec3(.022, .060, .085), vec3(.085, .18, .17), sat(.5 + s + .5 * sway)); dir = normalize(vec2(1., .55 * gn(vec2(q.x * 4., d * 7.)))); size = mix(.5, 1., near);
      vec2 v = vec2(q.x * 15., (d - .034 - .02 * gn(vec2(q.x * 3., 1.))) * 24.), id = floor(v); float h = h21(id + floor(u_seed)), town = smoothstep(-.02, .25, gn(vec2(q.x * 1.3, 40.))); vec2 w = fract(v) - .5;
      if (town > .3 && id.y > -1.5 && id.y < 2.5 && h < .8) { float roof = .30 - abs(w.x) * .8; if (abs(w.x) < .40 && w.y < .36 && w.y > -roof - .06) { bool tile = w.y < .02; c = tile ? vec3(.17, .12, .17) : vec3(.10, .15, .25); dir = tile ? normalize(vec2(1., w.x > 0. ? -.7 : .7)) : vec2(0., 1.); size = .30; if (!tile && abs(w.x) < .15 && h < .55) { c = vec3(1., .72, .26); dir = vec2(1., 0.); size = .22; } } }
    }
  }
  // cypresses, flames of dark green that reach into the sky
  for (int i = 0; i < 3; i++) { float fi = float(i), cx = fract(.13 + fi * .37 + h11(fi + floor(u_seed)) * .2 - T * .00042 * (1. + .3 * fi)) * (a + .5) - .25, H = i == 0 ? .74 : .30 + .12 * fi, base = brow(cx) - .06 - .03 * fi, y = (p.y - base) / H; if (y < 0. || y > 1.) continue;
    float w = H * .135 * pow(y + .03, .33) * pow(1. - y, .72) * (1. + .30 * gn(vec2(y * 7., fi * 9. + T * .05))), x = p.x - cx - .016 * sin(y * 5. + T * .21 + fi) * y; if (abs(x) < w) { float s = gn(vec2(x / w * 2.2, y * 9. - T * .03 + fi)); c = DAY ? mix(vec3(.07, .17, .11), vec3(.26, .40, .17), sat(.45 + s)) : mix(vec3(.012, .030, .030), vec3(.085, .125, .075), sat(.42 + s)); dir = normalize(vec2(-x / w * .42 + .5 * cos(y * 11. + T * .15) * .5, 1.)); size = .78; } }
  return c;
}
`;

  /* ── Apex: the track, and where everybody is on it. Distances are in car lengths of 112 ── */
  const TRACK = `
#define SPEED 520.
#define W0 104.
float road(float s) { return 210. * sin(s / 1500. + u_seed) + 120. * sin(s / 870. + 2. + u_seed * 2.); }                       // the middle line, seen from a camera that runs along
float slope(float s) { return .14 * cos(s / 1500. + u_seed) + .138 * cos(s / 870. + 2. + u_seed * 2.); }
float bendK(float s) { return -.0000933 * sin(s / 1500. + u_seed) * 1. - .000158 * sin(s / 870. + 2. + u_seed * 2.) ; }
float racing(float s) { return clamp(bendK(s) * 210000., -46., 46.); }                     // the line through the corners
float camS() { return u_t * SPEED; }
float heading() { return u_t * .021 + u_seed; }
vec2 mid() { return VIEW * .5 + u_orb * .6; }
vec2 world(vec2 p) { vec2 q = rot(-heading()) * (p - mid()) / U * 1.02; float s = q.x + camS(); return vec2(s, (q.y + road(camS()) + slope(camS()) * 0. - road(s)) * (1. / sqrt(1. + slope(s) * slope(s)))); }
vec2 screen(vec2 w) { vec2 q = vec2(w.x - camS(), w.y * sqrt(1. + slope(w.x) * slope(w.x)) + road(w.x) - road(camS())); return mid() + rot(heading()) * q * U / 1.02; }
// car i at time t: s, side, the way it points, steering
vec4 racerAt(int i, float t) {
  float fi = float(i), pair = floor(fi * .5), second = mod(fi, 2.); float s0 = t * SPEED + ((pair - 1.5) * 400. + 100. * sin(t * (.071 + .013 * pair) + pair * 2.3 + u_seed));
  float fight = .5 + .5 * sin(t * (.23 + .031 * pair) + pair * 1.9 + u_seed); fight = smoothstep(.45, .95, fight);                                                    // now line astern, now side by side
  float s = s0 - second * mix(150., 22., fight) + 14. * sin(t * .6 + fi * 3.); float y = racing(s) * .75 + (second < .5 ? -1. : 1.) * mix(6., 24.5, fight) + 4. * sin(t * .9 + fi * 5.) * (1. - fight);
  y += fight * (second < .5 ? 1. : -1.) * 4.6 * pow(.5 + .5 * sin(t * 2.1 + pair), 9.); return vec4(s, y, 0., 0.);
}
vec4 racer(int i) { vec4 a = racerAt(i, u_t), b = racerAt(i, u_t + .12); float turn = (b.y - a.y) / max(b.x - a.x, 1.); a.z = atan(turn); a.w = clamp(turn * 6. + bendK(a.x) * 2200., -1., 1.); return a; }
// do the two cars of a pair touch at time t, and where?
float touch(int p, float t, out vec2 at) { vec4 a = racerAt(p * 2, t), b = racerAt(p * 2 + 1, t); at = vec2(mix(a.x, b.x, .5) - 8., mix(a.y, b.y, .5)); return smoothstep(44., 41., abs(a.y - b.y)) * step(abs(a.x - b.x), 90.); }
vec3 livery(float k) { k = mod(k, 8.); return k < 1. ? vec3(.80, .06, .07) : k < 2. ? vec3(.10, .20, .62) : k < 3. ? vec3(.93, .45, .06) : k < 4. ? vec3(.05, .52, .47) : k < 5. ? vec3(.88, .89, .91) : k < 6. ? vec3(.04, .30, .20) : k < 7. ? vec3(.94, .48, .68) : vec3(.95, .80, .12); }
`;
  /* a spark of hot metal: white, yellow, orange, red, gone. By day it is a hot colour and not a light */
  const SPARK = KIT + PIX + `
in vec2 v_q; in float v_a, v_hot, v_r, v_l;
void main() {
  float d = length(vec2(max(0., abs(v_q.x) - v_l), v_q.y)) / max(v_r, .01), core = exp(-d * d * 1.5), halo = exp(-d * 1.45) * .26; vec3 k = mix(vec3(1., .96, .84), vec3(1., .66, .24), smoothstep(0., .35, v_hot)); k = mix(k, vec3(1., .26, .06), smoothstep(.35, 1., v_hot));
  float a = (core + halo) * v_a; if (DAY) k = mix(vec3(1., .80, .35), vec3(.93, .30, .04), smoothstep(0., .5, v_hot)); vec3 c = mix(k, vec3(1., .98, .92), (DAY ? .8 : .5) * core * (1. - v_hot)) * a * 1.3; if (u_lit < .5) c.b *= .9; o = vec4(c * u_fade * power(), DAY ? sat(a) * u_fade : 0.);
}`;

  /* ── Flint: when and where the stones meet. Two pairs, each in its own time ── */
  const CLASH = `
#define FLOOR (VIEW.y * (.15 + .02 * sin(u_t * .017)))
struct Clash { vec2 at, a, b; float age, hot, flash, ra, rb, sa, sb, id, tilt, there; };
Clash clash(int n, float t) {
  Clash c; float fn = float(n), T = 15. + 4.3 * fn, cy = t / T + .5 * fn + h11(fn + floor(u_seed)), k = floor(cy), u = (cy - k) * T; vec2 h = h22(vec2(k, fn) + u_seed), g = h22(vec2(fn, k) + 31. + u_seed);
  float hit = 5.2 + 3.2 * g.x; c.age = u - hit; c.id = k * 2. + fn + floor(u_seed); c.tilt = (g.y - .5) * 1.3;
  c.at = VIEW * vec2(mix(.20, .80, fract(h.x * .5 + .5 * fn)), mix(.46, .76, h.y)); vec2 d = vec2(cos(c.tilt), sin(c.tilt)); c.ra = mix(46., 92., g.x) * U; c.rb = mix(40., 74., h.y) * U;
  float s = c.age < 0. ? -c.age : 0., far = 34. * s + 30. * s * s * .55 + 190. * smoothstep(3., 9., s); vec2 lift = vec2(-d.y, d.x) * 12. * s;                          // slowly at first, then all at once
  float w = max(c.age, 0.), back = 150. * (1. - exp(-w * 1.1)) + 42. * w; if (c.age > 0.) { far = back; lift = vec2(-d.y, d.x) * (26. * w) * (g.x - .5) * 2.; }
  c.a = c.at - d * (c.ra * .93 + far * U) + lift * U; c.b = c.at + d * (c.rb * .93 + far * 1.25 * U) - lift * 1.2 * U; float r = c.age < 0. ? c.age * .22 : c.age * .85 * exp(-c.age * .08); c.sa = h.x * 9. + r; c.sb = h.y * 9. - r * 1.4;
  c.hot = c.age < 0. ? 0. : exp(-c.age * 1.5) * (.86 + .14 * sin(t * 31.)); c.flash = c.age < 0. ? 0. : exp(-c.age * 15.); c.there = smoothstep(0., 1.6, u) * smoothstep(T, T - 2., u); return c;
}
`;

  /* ── Hanabi: eight shells in the air, each with its own colours and its own way to open ── */
  const SHELLS = `
#define SHELLN 12
#define RISE 1.7
#define LOW 3.3                                                  // how much flatter the picture in the water is
#define SHORE (VIEW.y * (.22 + .03 * sin(u_t * .015 + u_seed)))
struct Shell { vec2 at, from; float age, life, size, id, hue, hue2; int kind; };
Shell shell(int n, float t) {
  Shell s; float fn = float(n), T = 7.4 + 1.3 * mod(fn * 2.6, 4.), cy = t / T + h11(fn * 3.1 + floor(u_seed)), k = floor(cy), u = (cy - k) * T; vec2 h = h22(vec2(k, fn) + u_seed), g = h22(vec2(fn, k) + 17. + u_seed);
  s.age = u - RISE; s.id = k * 12. + fn; s.at = vec2(VIEW.x * mix(.08, .92, h.x), mix(SHORE, VIEW.y, mix(.44, .88, h.y))); s.from = vec2(mix(VIEW.x * .5, s.at.x, .72), SHORE); s.kind = int(floor(g.x * 4.99)); s.hue = g.y * TAU; s.hue2 = s.hue + 1.6 + 1.5 * h.x;
  s.size = mix(310., 560., g.x * .4 + .6 * h11(k + fn * 9.)) * U * (s.kind == 2 ? .92 : 1.); s.life = (s.kind == 2 ? 5.6 : s.kind == 3 ? 4. : 3.7); return s;
}
vec2 climb(Shell s, float t) { float x = clamp(t / RISE, 0., 1.05), e = 1. - (1. - x) * (1. - x); return vec2(mix(s.from.x, s.at.x, x) + 5. * U * sin(t * 9.), mix(s.from.y, s.at.y, e)); }
vec3 tint(Shell s, float part) { return s.kind == 2 ? vec3(1., .74, .36) : lch(.76, .19, mix(s.hue, s.hue2, step(.5, part))); }
`;

  /* night over a far shore: how high it stands, and the spruces that grow there (Aurora, Stars, Fireflies) */
  const NIGHT = `
#define ICE (VIEW.y * (.255 + .035 * sin(u_t * .017 + u_seed)))
vec3 sat3(vec3 c) { return clamp(c, 0., 1.); }
vec3 ray(vec2 p) { vec3 d = normalize(vec3((p - vec2(VIEW.x * .5, ICE)) / (780. * U), 1.)); d.xz = rot(.5 * sin(u_t * .0047 + u_seed)) * d.xz; return d; }
// a row of spruces, H high, one every gap: a mast, and branches that hang
float spruces(vec2 p, float H, float gap, float k) {
  float a = 0., ci = floor(p.x / gap);
  for (int j = -1; j <= 1; j++) {
    float id = ci + float(j), h = h11(id * 3.7 + k * 41. + u_seed), g = h11(id * 1.9 + k * 13. + 5.); if (g > .30 + 1.1 * n01(vec2(id * .13, k * 7. + u_seed))) continue;
    float tall = H * (.45 + .85 * h * h + .25 * g), y = p.y / tall, x = (p.x - (id + .15 + .7 * g) * gap) / tall; if (y > 1.03 || abs(x) > .34) continue; y = max(y, 0.);
    float rows = clamp(tall / (3.4 * U), 7., 20.), e = (y + abs(x) * .75) * rows + (x > 0. ? .45 : 0.) + .5 * gn(vec2(x * 30., y * 20. + id)), at = fract(e), w = (.010 + .235 * pow(1. - y, .88)) * (.52 + .62 * (1. - at)) * (.72 + .5 * h11(floor(e) + id * 9. + (x > 0. ? 3. : 0.)));
    a = max(a, cover((abs(x) - w) * tall * .8) * step(p.y, tall));
  }
  return a;
}
`;
  const GLADE = `#define SKYLINE .47\n#define TALL .86\n#define EARS .88\n#define SWAY .42\n#define REACH .80\n` + FIELD + `
vec3 grassLow() { return DAY ? vec3(.12, .13, .07) : vec3(.012, .022, .024); }
vec3 grassTop() { return DAY ? mood(vec3(.42, .42, .22), vec3(.38, .44, .20), vec3(.50, .40, .20)) : mood(vec3(.105, .165, .145), vec3(.088, .158, .150), vec3(.135, .145, .125)); }
vec3 haze() { return DAY ? mood(vec3(.90, .74, .66), vec3(.86, .80, .64), vec3(.95, .70, .50)) : mood(vec3(.165, .145, .225), vec3(.105, .165, .215), vec3(.225, .140, .175)); }
vec3 zenith() { return DAY ? mood(vec3(.52, .56, .76), vec3(.54, .68, .80), vec3(.62, .58, .72)) : mood(vec3(.034, .046, .125), vec3(.022, .052, .120), vec3(.052, .038, .118)); }
vec3 low() { return DAY ? mood(vec3(1., .56, .36), vec3(1., .74, .36), vec3(1., .50, .22)) : mood(vec3(.40, .17, .13), vec3(.26, .20, .12), vec3(.52, .22, .09)); }                 // what is left of the sun
vec3 wood() { return DAY ? vec3(.14, .15, .11) : vec3(.006, .009, .012); }
`;

  const SRC = {
    breeze: {
      fs: KIT + PIX + MEADOW + `
void main() {
  vec2 V = VIEW, p = here(), L = lamp(); float hz = horizon(), up = (p.y - hz) / V.y, near = length((p - L) / V.y);
  vec3 c = mix(haze(), zenith(), pow(sat(up * 2.1 + .02), .75));
  if (!DAY) c += stars(p + vec2(u_t * 1.6, 0) + u_orb, .5) * smoothstep(.02, .3, up);
  c += (DAY ? vec3(.34, .27, .15) * exp(-near * 3.2) + vec3(.9, .75, .5) * exp(-near * 13.) : vec3(.10, .15, .22) * exp(-near * 4.5) + vec3(.16, .19, .22) * exp(-near * 20.));
  // high, combed clouds, in perspective: they gather towards the horizon
  vec2 q = vec2((p.x - V.x * .5) / V.y, 1.) / (max(up, 0.) + .16); q = q * vec2(.55, .9) + vec2(u_t * .012 + u_seed, 0.);
  q += .5 * vec2(gn(q * .8), gn(q * .8 + 5.));
  float cl = smoothstep(.02, .85, gn(q * vec2(.9, 1.3)) + .55 * gn(q * vec2(2.1, 3.4) + 3.) + .28 * gn(q * vec2(4.6, 8.)) + .13 * gn(q * vec2(10., 19.)) + .12);
  over(c, DAY ? mix(vec3(1.), vec3(1., .96, .88), exp(-near * 3.)) : haze() * 1.5 + vec3(.26, .30, .36) * exp(-near * 5.), cl * smoothstep(-.01, .12, up) * (DAY ? .80 : .55));
  float disc = length(p - L) - 30. * U;
  if (!DAY) { vec2 m = (p - L) / (30. * U); over(c, vec3(.93, .93, .86) * (.86 + .22 * fbm(m * 1.3 + 3.)), cover(disc)); } else c += vec3(3., 2.7, 2.2) * smoothstep(14. * U, -18. * U, disc);
  // birds cross now and then, high up
  float way = 1., lap = u_t * .016 + u_seed; vec2 b = vec2(mix(-.35, 1.35, fract(lap)) * V.x, hz + V.y * (.14 + .17 * h11(floor(lap) + 3.) + .03 * sin(u_t * .1)));
  over(c, DAY ? vec3(.17, .21, .26) : vec3(.005, .01, .02), flock(p, b, 9. * U, way, floor(lap)) * .9);
  // three rows of hills, blue with distance, the last with trees on it
  float x = (p.x - V.x * .5) / FL + walk() * .02;
  for (int i = 0; i < 3; i++) {
    float fi = float(i), sx = x * (1. + fi * .9) + walk() * .02 * fi * fi + fi * 31. + u_seed;
    float top = hz + FL * (.088 - .030 * fi + (.075 - .02 * fi) * gn(vec2(sx * 1.7, fi)) + .010 * gn(vec2(sx * 7., fi)));
    if (i == 2) { float wood = smoothstep(-.25, .3, gn(vec2(sx * 3.1, 3.))), crown = 0.;
      for (int j = 0; j < 3; j++) {                                   // round crowns, one behind another
        float fj = float(j), tx = sx * (34. - 8. * fj) + fj * 9., ti = floor(tx), r = .34 + .36 * h11(ti + fj * 40.), d = (fract(tx) - .5 - .3 * (h11(ti * 1.7 + 9.) - .5)) / r;
        crown = max(crown, (sqrt(max(0., 1. - d * d)) * (.5 + .5 * r)) * (.7 + .5 * h11(ti * 2.3 + fj)));
      }
      top += FL * (.019 * crown * (1. + .16 * gn(vec2(sx * 260., p.y * .11 / U))) + .004) * wood; }
    vec3 k = mix(mix(grassLow(), grassTop(), DAY ? .35 : .18), haze(), .80 - .21 * fi);
    float leaf = fbm(vec2(sx * (60. + 30. * fi), (p.y - hz) / FL * (70. + 50. * fi)) + fi * 9.);                            // woods and fields on them, lit from the side of the sun
    k *= 1. + (.07 + .05 * fi) * leaf * (i == 2 ? 1.6 : 1.); k += (i == 2 ? .10 : .03) * haze() * smoothstep(FL * .02, 0., top - p.y) * (.6 + leaf);
    k = mix(k, haze(), sat((top - p.y) / (FL * .10)) * .40);
    over(c, k, cover(p.y - top));
  }
  // the ground between the blades
  float z = FL / max(hz - p.y, 1.); vec2 w = vec2((p.x - V.x * .5) * z / FL + walk(), min(z, FAR)); float g = mix(wind(w), .35, smoothstep(12., 34., z));
  vec3 k = mix(mix(grassLow(), grassTop(), .30 + .4 * g), haze(), smoothstep(6., FAR * 1.25, w.y) * .55);
  over(c, k, smoothstep(5. * U, -5. * U, p.y - hz - FL / FAR * land(vec2(x * FAR, FAR)) - 2.));
  done(finish(c));
}`,
      grid: grid(270, 215),
      over: [{ verts: 12, vs: KIT + MEADOW + BLADE(`
  float fog = smoothstep(5., FAR * 1.25, z) * .62, glow = exp(-abs(at.x - lamp().x) / (VIEW.y * .42)), dry = n01(w * .6 + 50.);
  vec3 top = mix(grassTop(), grassTop().grb * vec3(1.08, .98, .9), (dry - .35) * (DAY ? .6 : .2)) * (.56 + .74 * h);
  if (h2 > .90) top = mix(top, sheen() * .78, .7);                           // last year's stalks
  float shine = smoothstep(.1, 1., g) * smoothstep(.15, 1., s) * (.15 + .85 * h2 * h2);           // leaning blades show their pale side: that is the wave
  v_c = mix(grassLow() * (.6 + .5 * h2), top, pow(s, 1.15) * (.66 + .34 * g));
  v_c = mix(v_c, mix(sheen(), top, .35 * h) * (.82 + .25 * h2), shine * (.62 + .38 * glow));
  v_c += top * (DAY ? .75 : .9) * glow * s * s * (.3 + .7 * h);                        // the sun shines through them
  if (ear) v_c = mix(v_c, mix(sheen() * (DAY ? vec3(.92, .80, .62) : vec3(.7)), top, .35 * h2) * (.55 + .5 * h2 + .35 * glow), smoothstep(.45, .75, s) * .85);
  v_c = mix(v_c, haze(), fog);`), fs: KIT + PIX + BLADE_FS }],
    },

    bloom: {
      fs: KIT + PIX + GARDEN + `
// what stands far behind the field is out of focus: soft trees, and discs of light between their leaves
void main() {
  vec2 V = VIEW, p = here(), L = lamp(); float hz = horizon(), up = (p.y - hz) / V.y, near = length((p - L) / V.y);
  vec3 c = mix(haze(), zenith(), pow(sat(up * 1.7), .8));
  if (!DAY) c += stars(p + vec2(u_t * 1.6, 0) + u_orb, .34) * smoothstep(.1, .5, up);
  c += (DAY ? vec3(.42, .28, .10) : vec3(.12, .13, .20)) * (exp(-near * 2.6) + 1.8 * exp(-near * 9.));
  float x = (p.x - V.x * .5) / FL + walk() * .05;
  for (int i = 0; i < 3; i++) {
    float fi = float(i), sx = x * (1. + .7 * fi) + fi * 17. + u_seed, blur = FL * (.030 - .007 * fi);
    float top = hz + FL * ((.20 - .06 * fi) * (.55 + .8 * gn(vec2(sx * 2.3, fi))) + .050 * gn(vec2(sx * 9., fi + 4.)) + .022 * gn(vec2(sx * 24., fi)));
    vec3 k = mix(leafDark(), haze(), .66 - .20 * fi) + (DAY ? .10 : .03) * gn(vec2(sx * 11., p.y / FL * 11. + fi)) ;
    over(c, k, smoothstep(blur, -blur, p.y - top));
  }
  for (int i = 0; i < 2; i++) {                                                        // light between the leaves
    float fi = float(i), S = (62. + 40. * fi) * U; vec2 q = p + vec2(walk() * FL * .05 * (1. + fi), 0.) + fi * 77., id = floor(q / S), h = h22(id + fi * 9. + u_seed), f = fract(q / S) - .5 - (h - .5) * .5;
    float on = smoothstep(.45, .9, h11(id.x * 3.1 + id.y * 17.7 + fi + u_seed) * (.8 + .3 * sin(u_t * .5 + h.x * TAU)));
    float d = length(f) * S - S * (.13 + .12 * h.y), high = (p.y - hz) / FL;
    c += (DAY ? vec3(1., .88, .58) * .30 : vec3(.42, .48, .70) * .22) * smoothstep(3. * U, -3. * U, d) * (.75 + .25 * smoothstep(-5. * U, 0., d)) * on * smoothstep(.0, .05, high) * smoothstep(.15, .06, high);
  }
  float z = FL / max(hz - p.y, 1.); vec2 w = vec2((p.x - V.x * .5) * z / FL + walk(), min(z, FAR));
  // the far end of the field: petals run together into bands of colour
  vec3 k = mix(leafDark(), leafLit(), .45); float many = smoothstep(5., 26., w.y);
  k = mix(k, mix(hue(w), leafLit() * 1.3 + vec3(.14, .05, .10) * (DAY ? 1. : .25), smoothstep(12., 34., z) * .8), many * .55 * mix(.7 + .5 * n01(w * vec2(2.4, .9)), .9, smoothstep(14., 30., z))); k = mix(k, mix(haze(), leafLit(), .45), smoothstep(10., 44., z) * .80);
  over(c, k, smoothstep(5. * U, -5. * U, p.y - hz - FL / FAR * land(vec2(x * FAR, FAR))));
  done(finish(c));
}`,
      grid: grid(150, 140), bands: 24,
      over: [
        { verts: 12, vs: KIT + GARDEN + BLADE(`
  v_c = mix(leafDark(), leafLit() * (.72 + .5 * h), pow(s, 1.1) * (.62 + .38 * g)) + (DAY ? vec3(.18, .15, .0) : vec3(.02, .03, .05)) * s * s * exp(-abs(at.x - lamp().x) / (VIEW.y * .5));
  v_c = mix(v_c, haze(), smoothstep(6., FAR * 1.25, z) * .55);`), fs: KIT + PIX + BLADE_FS },
        { verts: 8, vs: KIT + GARDEN + FLOWER + `
out float v_y, v_w, v_b; out vec3 v_c;
void main() {
  gl_Position = vec4(0, 0, 2, 1); v_y = v_w = v_b = 0.; v_c = vec3(0);
  if (!flower() || z > 14.) return;
  float s = float(gl_VertexID / 2) / 3., side = float(gl_VertexID & 1) * 2. - 1.; vec2 tip = tall * vec2(sin(lean), cos(lean)), mid = vec2(0., tall * .6);
  vec2 p = mix(mix(vec2(0), mid, s), mix(mid, tip, s), s), dir = normalize(mix(mid, tip - mid, s) + vec2(0, 1e-4));
  v_w = .0024 * FL / z; v_b = blurAt(z) * .6; float wide = v_w + v_b + 1.; v_y = side * wide;
  v_c = mix(mix(leafDark(), leafLit() * .85, s), haze(), smoothstep(7., FAR * 1.2, z) * .55);
  gl_Position = place(vec2(VIEW.x * .5 + (root.x + p.x) * FL / z, horizon() + (root.y + p.y) * FL / z) + vec2(-dir.y, dir.x) * side * wide);
}`, fs: KIT + PIX + BLADE_FS },
        { verts: 4, vs: KIT + GARDEN + FLOWER + `
out vec2 v_q; out vec4 v_h; out vec3 v_c, v_m; flat out int v_k; out float v_r, v_b, v_up, v_f;
void main() {
  gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_h = vec4(0); v_c = v_m = vec3(0); v_k = 0; v_r = v_b = v_up = v_f = 0.;
  if (!flower()) return;
  vec2 top = root + tall * vec2(sin(lean), cos(lean));
  int t = int(kind.x + .5); float size = (t == 0 ? .064 : t == 1 ? .046 : t == 2 ? .038 : t == 3 ? .060 : .030) * mix(.66, 1.22, h3);
  v_r = size * FL / z; v_f = smoothstep(7., FAR * 1.2, z) * .55; v_b = blurAt(z);
  float wide = v_r * 1.25 + v_b * 1.3 + 1.5; vec2 c = corner(); v_q = c * wide;
  v_up = clamp(-top.y * 1.35 + .22 * (h2 - .5), .20, .96);                            // how far from above it is seen
  v_h = vec4(h, h2, h3, g); v_k = t; petal(t, h, h2, v_c, v_m); v_c *= .80 + .30 * h3;
  gl_Position = place(vec2(VIEW.x * .5 + top.x * FL / z, horizon() + top.y * FL / z) + rot(-lean * .5) * v_q);
}`, fs: KIT + PIX + GARDEN + `
in vec2 v_q; in vec4 v_h; in vec3 v_c, v_m; flat in int v_k; in float v_r, v_b, v_up, v_f;
void main() {
  float soft = v_b / v_r + .8 / (v_r * min(u_s, 1.5));
  vec2 q = rot((v_h.y - .5) * (v_k == 0 ? .8 : 1.5)) * v_q / v_r;                                                 // every face is turned its own way
  if (v_r < 2.2) { paint(mix(v_c * .92, haze(), v_f), smoothstep(1. + soft, 1. - soft, length(q * vec2(1., 1.6)) * 1.1) * min(1., v_r * .75)); return; }      // far away: a fleck of colour
  float bowl = v_k == 0 ? .34 : v_k == 2 ? .30 : v_k == 4 ? .40 : v_h.x > .55 ? -.16 : .16, side = sqrt(1. - v_up * v_up), y0 = q.y;
  q.y = (y0 + .12 * bowl) / v_up; for (int i = 0; i < 3; i++) q.y = (y0 + bowl * side * (.35 - min(dot(q, q), 1.2))) / v_up;       // the petals curve up out of the heart
  float d = length(q), an = atan(q.y, q.x) + v_h.x * TAU, deep = length(vec2(q.x, (y0 + .26 * side * (v_k == 0 ? 1. : 0.)) / max(v_up, .45)));       // deep: from the bottom of the cup
  float n = v_k == 0 ? 4. : v_k == 1 ? 17. : v_k == 2 ? 11. : v_k == 3 ? 8. : 5., part = an / TAU * n, id = floor(part), f = fract(part) - .5;
  float hp = h11(id + v_h.y * 50.), edge, fine = exp(-soft * 5.);
  vec3 c = v_c; float cup = 0.;
  if (v_k == 0) {                                                                    // poppy: a few broad, crumpled, silken petals
    edge = .88 + .12 * hp - .30 * f * f + .07 * gn(vec2(an * 2.5, v_h.x * 30.)) + .03 * gn(vec2(an * 11., v_h.x * 60.));
    float fold = gn(vec2(an * 3.2, v_h.y * 40. + d * .8)), lap = smoothstep(.5, .36, abs(f));
    c *= .60 + .46 * d + .34 * fold * fine + .16 * (hp - .5) + .10 * gn(vec2(an * 17., v_h.x * 90. + d * 1.5)) * fine * smoothstep(.15, .6, d); c *= mix(.80, 1., lap * sat(d * 1.6) + 1. - sat(d * 1.6));
    c = mix(c, vec3(.16, .04, .06) * (DAY ? 1. : .5), smoothstep(.34, .12, deep) * (DAY ? .72 : .6));
    cup = .30 * smoothstep(-.2, 1., -q.y) ;
  } else if (v_k == 2) {                                                             // cornflower: a ragged crown of little trumpets
    edge = (.66 + .30 * hp) * (1. - .24 * abs(f)) + .10 * cos(f * 19.) * smoothstep(.5, .9, d);
    edge *= mix(1., smoothstep(.5, .25, abs(f)), smoothstep(.45, .85, d) * .55);
    c *= .62 + .5 * d + .14 * cos(f * 24.) * fine;
  } else {                                                                           // daisies, cosmos and buttercups
    float w = v_k == 1 ? .46 : v_k == 3 ? .52 : .56; edge = (.90 + .10 * hp) * pow(max(0., 1. - pow(abs(f) / w, v_k == 1 ? 3.4 : 4.)), .5);
    c *= .78 + .24 * d + .07 * cos(f * (v_k == 1 ? 12. : 26.)) * fine; c *= 1. - .22 * smoothstep(.30, .5, abs(f)) * fine;
  }
  c *= 1. - .38 * smoothstep(.25, -.9, q.y) * (bowl > 0. ? 1. : .5);                     // one side lies in the shade of the other
  if (v_k == 1) c *= .82 + .18 * smoothstep(.3, .75, d);
  float heart = (v_k == 1 ? .30 : v_k == 2 ? .26 : v_k == 3 ? .20 : v_k == 0 ? .13 : .24), a = smoothstep(edge + soft, edge - soft, d);
  float hd = v_k == 0 ? deep : length(q - vec2(0, .03)), bump = .84 + .34 * n01(q * 16. + v_h.y * 30.) + .45 * (q.y + .1);
  c = mix(c, v_m * bump, smoothstep(heart + soft * .8, heart - soft * .8, hd) * .95);
  vec3 back = (DAY ? vec3(.16, .10, .02) : vec3(.015, .02, .05)) * (1. - sat(d)) ;      // light shining through the petals
  paint(mix(c + back + cup * v_c * .3, haze(), v_f), a * mix(1., .86, sat(v_b / (9. * U))));
}` }],
    },

    /* ── Komorebi ── a wood in the morning: trunks behind trunks in the mist, and the sun between them */
    komorebi: { fs: KIT + PIX + `
vec3 sun3, glow, leafy, barky; vec2 L;
// one scatter of leaves, each lying its own way: x how much of a leaf is here, y which one it is
vec2 leaf(vec2 q, float k) {
  vec2 id = floor(q), best = vec2(-9., 0.);
  for (int j = 0; j < 4; j++) {
    vec2 i = id + vec2(j & 1, j >> 1) - step(fract(q), vec2(.5)), h = h22(i + k); vec2 c = rot(h.x * 31.) * (q - i - .5 - (h - .5) * .7);
    float a = 1. - length(vec2(c.x * 1.55, c.y * (2.7 + 1.6 * abs(c.x)))); if (a > best.x) best = vec2(a, h.y);
  }
  return best;
}
// how deep into the leaves of a layer p lies: clumps, then sprays
float clumps(vec2 q, float fi) { return gn(q * .9 + fi * 7.) + .55 * gn(q * 2.3 + 3.) + .36 * gn(q * 5.6 - 1.) + .20 * gn(q * 12. + 2.); }
void main() {
  vec2 V = VIEW, p = here(); float m = V.y, mood = sin(u_hue);                           // spring at one end of the mood, autumn at the other
  L = V * vec2(.5 + .36 * sin(u_t * .0097 + u_seed * 2.), .66 + .10 * sin(u_t * .0131 + u_seed));
  float fall = smoothstep(.25, .95, mood), near = length((p - L) * vec2(1., .9)) / m, floorY = m * (.20 + .035 * sin(u_t * .017 + u_seed));
  sun3 = DAY ? mix(vec3(1.35, 1.25, .92), vec3(1.45, 1.10, .68), fall) : vec3(.42, .56, .78);
  glow = DAY ? mix(vec3(.80, .88, .58), vec3(.93, .80, .55), fall) : vec3(.050, .095, .135);
  leafy = DAY ? mix(vec3(.50, .66, .14), vec3(.88, .50, .10), fall) : mix(vec3(.05, .12, .11), vec3(.11, .09, .09), fall);
  barky = DAY ? vec3(.17, .145, .11) : vec3(.016, .022, .030);
  vec3 c = mix(glow * (DAY ? .62 : .42), glow, exp(-near * 1.5)) + sun3 * ((DAY ? .55 : .34) * exp(-near * 3.) + .9 * exp(-near * near * 90.));
  float an = atan(p.y - L.y, p.x - L.x), wave = gn(vec2(p.x / m * 1.3 + u_t * .014, u_t * .02));
  // the light in the mist falls in shafts, cut out by the crowns; they shift as the leaves move
  float ray = .62 * n01(vec2(an * 4.5, u_t * .04 + u_seed)) + .38 * n01(vec2(an * 13. + 3., u_t * .07)); ray = smoothstep(.34, .90, ray) * exp(-near * 1.35) * smoothstep(0., .12, near);
  float move = u_t * 3.1 * U + u_orb.x * .5;
  for (int i = 0; i < 6; i++) {
    float fi = float(i), z = fi / 5., par = mix(.22, 2.1, z * z), x = p.x + move * par + fi * 733., fog = pow(1. - z, 1.25) * .90 + .02;
    float blur = max(.8, mix(1.6, .5, sat(z * 1.6)) * U + 5.5 * U * smoothstep(.84, 1., z));       // the first trees stand too close to be sharp
    vec3 mist = mix(glow * (DAY ? .74 : .55), glow + sun3 * .32, exp(-near * 2.2));
    // the ground of this layer: a low bank, its dapples of sun, and what grows on it
    float bank = floorY * (1.52 - 1.35 * z) + m * .022 * gn(vec2(x / (210. * U * (1. + z)), fi * 3.));
    float fern = m * (.008 + .035 * z) * (.5 + gn(vec2(x / ((7. + 20. * z) * U), fi)) + .7 * gn(vec2(x / ((2.2 + 6. * z) * U), fi + 5.)));
    if (i > 0) {
      vec2 g = vec2(x / ((60. + 150. * z) * U), (p.y - bank) / ((9. + 30. * z) * U));
      float sunny = smoothstep(.08, .55, gn(g * 1.1 + wave * .4) + .5 * gn(g * 2.7 + 4.) + .25 * (exp(-abs(p.x - L.x) / (m * .5)) - .3));
      vec3 k = mix(mix(barky * .8, leafy * .50, .55 + .5 * gn(g * vec2(3., 5.))), leafy * 1.05 + sun3 * .16, sunny * .82);
      k *= .75 + .5 * n01(vec2(x, p.y) / ((2.4 + 5. * z) * U));
      over(c, mix(k, mist, fog), smoothstep(blur, -blur, p.y - bank - max(fern, 0.)));
    }
    // trunks
    float cell = mix(46., 560., pow(z, 1.7)) * U, ci = floor(x / cell);
    for (int j = -1; j <= 1; j++) {
      float id = ci + float(j), h = h11(id * 3.7 + fi * 41. + u_seed), h1 = h11(id * 1.9 + fi * 13. + 5. + u_seed); if (h1 > .80) continue;
      float w = mix(2.6, 38., pow(z, 1.5)) * U * (.55 + .8 * h * h), up = (p.y - bank) / m;
      float cx = (id + .2 + .6 * h11(id * 7.7 + fi)) * cell + (h - .5) * .12 * (p.y - bank) + w * (.75 * gn(vec2(up * 1.7, id)) + .12 * gn(vec2(up * 7., id + 4.)));
      float r = w * (1. - .34 * up) * (1. + .55 * exp(-max(up, 0.) * 26.)), dx = x - cx;
      if (abs(dx) > r + blur * 2. || p.y < bank - 4. * U) continue;
      float e = dx / r, side = (L.x - p.x) > 0. ? 1. : -1., bark = gn(vec2(dx / (3.4 * U + w * .09), p.y / (19. * U + w * .7)) + h * 50.) + .6 * gn(vec2(dx / (1.5 * U + w * .03), p.y / (7. * U + w * .22)));
      float rim = pow(sat(e * side * .5 + .5), 5.) * exp(-near * 1.1), moss = smoothstep(.1, .6, gn(vec2(e * 1.3 + h * 9., p.y / (70. * U))) + .25 - up * 1.2);
      vec3 k = mix(barky * (1. + .55 * bark * smoothstep(.1, .5, z)), leafy * .36, moss * .55) * (.72 + .5 * sat(.5 + e * side * .5)) + sun3 * rim * (DAY ? .42 : .30);
      k += sun3 * leafy * .55 * smoothstep(.10, .6, gn(vec2(x, p.y) / (30. * U * (1. + z)) + fi * 5. + wave) + .5 * gn(vec2(x, p.y) / (11. * U * (1. + z)) + 3.)) * (.5 + .5 * e * side) * (DAY ? 1. : .5);      // spots of sun on the bark
      over(c, mix(k, mist, fog), smoothstep(blur, -blur, abs(dx) - r));
    }
    // the crowns: dense above, a few sprays hanging lower, lit from behind
    float S = mix(150., 420., z) * U; vec2 q = vec2(x, p.y) / S + vec2(.02 * sin(u_t * .6 + p.y / S * 3. + fi), .012 * sin(u_t * .9 + x / S * 4.)) * (1. + z);
    float f = clumps(q, fi + u_seed), hang = (p.y / m - mix(.60, .93, z * z)) * mix(3.4, 2.6, z) + .28 * gn(vec2(x / S * .7, fi * 3.)) * 2.;
    float d = f + hang - .12, a = 0.; vec3 k = vec3(0);
    if (d > -.75) {
      float fine = mix(30., 21., z), thin = exp(-max(d, 0.) * 2.1), soft = .10 + .5 * smoothstep(.84, 1., z);
      vec2 l1 = leaf(q * fine, fi * 13.), l2 = leaf(q * fine * 1.37 + 7.7, fi * 13. + 5.);
      float back = smoothstep(.10, .55, d), on1 = smoothstep(-.05, soft, l1.x + min(0., d * 2.2 + .15)), on2 = smoothstep(-.05, soft, l2.x + min(0., d * 2.2));
      vec3 dark = leafy * .20 + barky * .25, lit1 = leafy * (.55 + .75 * l1.y) + sun3 * .20 * exp(-near * 2.);
      k = mix(dark, leafy * .62, thin * (.6 + .5 * n01(q * 9.)));
      k = mix(k, mix(dark, leafy * (.34 + .5 * l2.y), .35 + .65 * thin), on2); k = mix(k, mix(dark * 1.5, lit1, .22 + .78 * thin), on1);
      k += sun3 * leafy * (DAY ? .9 : .8) * thin * exp(-near * 2.4) * (.4 + .6 * l1.y);
      a = (i == 0 ? .5 : .96) * max(back, max(on1, on2) * smoothstep(-.75, -.2, d));
    }
    over(c, mix(k, mist, fog * .92), a);
    c += sun3 * ray * (DAY ? .125 : .075) * (1. - .35 * z);
  }
  // leaves and motes that drift down through the light
  for (int i = 0; i < 3; i++) {
    float fi = float(i), S = (150. + 90. * fi) * U; vec2 q = p + vec2(move * (.8 + .5 * fi) + 24. * U * sin(u_t * .3 + fi), u_t * (9. + 7. * fi) * U) + fi * 311., id = floor(q / S), h = h22(id + fi * 9. + u_seed), g = h22(id.yx + 51. + fi);
    vec2 f = q - (id + .25 + .5 * h) * S - vec2(sin(u_t * (.7 + h.x) + h.y * TAU), .4 * cos(u_t * (.9 + h.y))) * S * .12; float on = exp(-near * 1.7);
    if (g.x < .22 + .25 * fall) { f = rot(u_t * (h.x - .5) * 2. + h.y * 9.) * f; float turn = .25 + .75 * abs(sin(u_t * (.8 + h.y) + h.x * 9.)), r = (2.6 + 2.4 * fi) * U; over(c, leafy * (.8 + .6 * h.x) + sun3 * .25 * on, smoothstep(.9 + .8 * fi, -.9, (length(f / vec2(1., .5 * turn)) - r) * .6)); }
    else if (g.x > .62) c += sun3 * (.10 + .55 * ray) * on * exp(-dot(f, f) / (U * U * (1.3 + 2.5 * fi * fi))) * .8;
  }
  c += sun3 * (DAY ? .16 : .09) * exp(-near * 2.6);                                          // the air itself lights up around the sun
  done(finish(c));
}` },

    /* ── Skylark ── above a sea of clouds. The clouds have depth: each ray of sight walks through them */
    skylark: { vol: true,
      far: { mp: .42, fs: KIT + PIX + SKY + `
float vn(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture(u_vol, (i + f + .5) / 32.).r; }
float dens(vec3 p, bool fine) {
  vec3 q = p * vec3(.62, .80, .62) + vec3(u_seed * 3., 0., u_seed);
  float big = vn(q * .33 + 7.), f = .52 * vn(q) + .27 * vn(q * 2.03 + 1.7);
  f += fine ? .15 * vn(q * 4.1 + 3.1) + .085 * vn(q * 8.3) + .045 * vn(q * 16.9) : .135;
  return sat((f + .62 * (big - .5) - .40 - .17 * (p.y + 1.55)) * 7.) * smoothstep(-2.5, -1.9, p.y);          // heaped up here, open there; flat underneath
}
void main() {
  vec3 rd, ro = eye(); rd = look(here()); vec3 S = sunDir(), sunC = sunCol(), low = shade();
  float t = rd.y < 0. ? max(0., (.62 - ro.y) / rd.y) : 0., end = rd.y > 0. ? min(26., (.62 - ro.y) / max(rd.y, 1e-3)) : min(26., (-2.5 - ro.y) / min(rd.y, -1e-3));
  if (ro.y > .62 && rd.y >= 0.) end = 0.;
  float T = 1.; vec3 sum = vec3(0); float mu = dot(rd, S), fwd = .55 + 1.5 * pow(sat(mu * .5 + .5), 9.);
  t += .09 * (.5 + .5 * t * .1) * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)) + .618 * mod(u_frame, 8.)));
  for (int i = 0; i < 72; i++) {
    if (t > end || T < .02) break;
    vec3 p = ro + rd * t; float d = dens(p, t < 11.), step = max(.055, .021 * t);
    if (d > .004) {
      float lit = exp(-(dens(p + S * .16, false) * .9 + dens(p + S * .42, false) * 1.25 + dens(p + S * .95, false) * 1.5));
      vec3 k = low * (.34 + .42 * sat((p.y + 2.) * .6)) + sunC * lit * fwd * .92 * (1. - .55 * exp(-d * 5.));       // thin edges scatter less: the powder look of a real cloud
      k = mix(air(rd), k, exp(-t * .075));
      float a = (1. - exp(-d * step * 9.)) * smoothstep(26., 17., t); sum += T * a * k; T *= 1. - a;
    } else step *= 1.9;
    t += step;
  }
  vec3 k = T < .995 ? sum / (1. - T) : air(rd); o = vec4(pow(k * .5, vec3(.5)) + grain(), T);                        // the square root keeps the dark ones smooth
}` },
      fs: KIT + PIX + SKY + `
void main() {
  vec2 p = here(), uv = clamp(gl_FragCoord.xy / u_res * u_farsize, vec2(0), u_farsize - .6 / vec2(textureSize(u_far, 0)));
  vec3 rd = look(p), S = sunDir(); float mu = max(0., dot(rd, S)); vec4 f = texture(u_far, uv);
  vec3 c = air(rd);
  if (DAY) c += sunCol() * (.16 * pow(mu, 12.) + .5 * pow(mu, 220.) + 4. * smoothstep(.99955, .9998, mu));
  else {
    c += stars(p + u_orb + vec2(u_t * 2., 0.), .62) * smoothstep(-.02, .22, rd.y);
    vec3 X = normalize(cross(vec3(0, 1, 0), S)), Y = cross(S, X); vec2 m = vec2(dot(rd, X), dot(rd, Y)) / .030; float r = length(m), px = 1.4 / (.030 * FOC * u_s);
    c += sunCol() * (.10 * pow(mu, 30.) + .30 * pow(mu, 400.));
    c = mix(c, vec3(1.0, .97, .86) * (.80 + .35 * fbm(m * 1.3 + 3.)) * (1. - .25 * r * r), smoothstep(1. + px, 1. - px, r));
  }
  // thin, high ice clouds
  if (rd.y > .0) { vec2 q = rd.xz / (rd.y + .10) * .55 + u_t * .004 + u_seed; q += .4 * gn(q * .7); float ci = smoothstep(.05, .8, gn(q * vec2(.8, 2.2)) + .5 * gn(q * vec2(1.9, 5.3) + 3.) + .25 * gn(q * vec2(4.1, 12.))); c = mix(c, c + sunCol() * (DAY ? .30 : .05), ci * smoothstep(.0, .2, rd.y) * .8); }
  c = mix(f.rgb * f.rgb * 2., c, f.a);
  // birds: one flock far off, one close enough to count
  for (int i = 0; i < 2; i++) {
    float fi = float(i), way = h11(fi * 7. + u_seed) > .5 ? 1. : -1., lap = u_t * (.0125 + .008 * fi) + fi * .47 + u_seed, n = floor(lap), x = fract(lap); if (way < 0.) x = 1. - x;
    vec2 at = VIEW * vec2(mix(-.28, 1.28, x), .48 + .30 * h11(n * 3.1 + fi) + .05 * sin(u_t * .11 + fi * 2.)); float s = (8. + 11. * fi) * U;
    float a = flock(p, at, s, way, n + fi * 50.);
    over(c, DAY ? mix(vec3(.13, .15, .19), air(rd), .30 - .22 * fi) : mix(vec3(.008, .011, .02), air(rd), .1), a);
  }
  done(finish(c));
}` },

    /* ── First Light ── ranges behind ranges, mist in the valleys, all of it once more in a lake */
    light: { fs: KIT + PIX + `
vec3 top3, low3, warm, rock; vec2 L; float shore, M;
float ridge(float x, float fi) {                                                         // sharp crests: the folds of the noise, laid over each other
  float a = .0, s = 1.; x = x * (1.25 - .07 * fi) + fi * 17.3 + u_seed;
  for (int k = 0; k < 6; k++) { float n = gn(vec2(x, fi * 5. + float(k))); a += s * (.42 - abs(n)); x = x * 2.07 + 3.7; s *= .47; }
  return a;
}
vec3 scene(vec2 p, float soft) {
  float up = (p.y - shore) / M, near = length((p - L) / M); 
  vec3 c = mix(low3, top3, pow(sat(up * 1.55), .62));
  c += warm * (.52 * exp(-near * 2.7) + .30 * exp(-abs(up - (L.y - shore) / M) * 7.) * exp(-abs(p.x - L.x) / M * 1.1));
  vec2 q = vec2(p.x / M * 1.3 + u_t * .004, up * 7.5) + u_seed; q += .45 * vec2(gn(q * 1.1), gn(q * 1.1 + 6.));                  // bars of cloud, lit from below
  float cl = smoothstep(.06, .62, gn(q) + .5 * gn(q * vec2(2.3, 2.1) + 5.) + .32 * gn(q * vec2(5.7, 4.3)) + .2 * gn(q * vec2(13., 8.))) * smoothstep(.16, .42, up) * smoothstep(1.1, .5, up);
  c = mix(c, mix(top3 * 1.05 + low3 * .18, low3 + warm * .75, exp(-near * 1.5) * .9 + .08), cl * .72);
  if (!DAY) c += stars(p + u_orb + vec2(u_t * 1.3, 0.), .55) * smoothstep(.25, .8, up) * (1. - cl);
  c += warm * (DAY ? 3.4 : 1.7) * smoothstep(26. * U, 14. * U, length(p - L));
  float walk = u_t * .0021 + u_orb.x / M * .1;
  for (int i = 0; i < 7; i++) {
    float fi = float(i), z = fi / 6., x = (p.x - VIEW.x * .5) / M + walk * (1. + 5. * z * z), h = ridge(x, fi);
    float high = mix(.40, .065, pow(z, .80)) + h * mix(.165, .050, z), edge = high * M;
    float base = edge;
    if (i > 2 && soft < .5) for (int j = 0; j < 3; j++) {                                   // pines on the nearer ones, no two alike
      float fj = float(j), tx = x * (330. - 42. * fi) * (1. + .37 * fj) + fj * 5.3, ti = floor(tx), h1 = h11(ti * 3.1 + fi + fj * 50.), e = abs(fract(tx) - .5 - .3 * (h11(ti + 7.) - .5));
      float tree = max(0., 1. - e * (2.4 + 1.5 * h1) * (1. + .25 * gn(vec2(p.y / U * .8, ti)))) * (.25 + .95 * h1 * h1);
      edge = max(edge, base + M * (.0035 + .0042 * (fi - 2.)) * tree * smoothstep(-.35, .25, gn(vec2(x * 5., fi))));
    }
    float d = (p.y - shore) - edge; if (d > 2. + soft) continue;
    float deep = (base - p.y + shore) / M, far = pow(1. - z, .85);
    // faces of rock: the same folds, seen from the side the light comes from
    float face = ridge(x + deep * .55, fi) - ridge(x + deep * .55 + .012, fi), side = (L.x - p.x) > 0. ? 1. : -1.;
    vec2 rq = vec2(x, deep) * (1. + .25 * fi); rq += .03 * vec2(gn(rq * 19.), gn(rq * 19. + 7.)); float facet = (gn(rq * vec2(9., 7.) + fi) + .6 * gn(rq * vec2(25., 17.) + 3.) + .42 * gn(rq * vec2(60., 46.)) + .25 * gn(rq * vec2(150., 110.))) * (i < 3 ? 1. : .5);
    vec3 k = rock * (1. + .55 * facet * (1. - .5 * z)) + warm * .36 * sat(face * side * 26. * (1. - z * .6) + .30 * facet) * exp(-deep * 7.) * (1. - z * .7);
    if (i < 3) k = mix(k, low3 * .9 + warm * .30, smoothstep(.10, .45, facet + .5 - deep * (7. + 3. * fi)) * .55);      // old snow near the tops
    k = mix(k, mix(low3, top3, .22) * .96 + warm * .16 * exp(-near * 1.4), far * .84 + .02);
    float mist = smoothstep(.0, .15, deep + .05 * gn(vec2(x * 3. + u_t * .01, deep * 9. + fi))) * (.90 - .42 * z);
    k = mix(k, low3 * .98 + warm * .24 * exp(-near * 1.2), mist * .86);
    c = mix(c, k, smoothstep(.8 + soft, -.8 - soft, d));
  }
  return c;
}
void main() {
  vec2 V = VIEW, p = here(); M = min(V.y, V.x * 1.1); float m = sin(u_hue), a = sat(m), b = sat(-m);
  shore = V.y * (.30 + .045 * sin(u_t * .019 + u_seed) + .02 * sin(u_t * .0077));
  L = vec2(V.x * (.5 + .34 * sin(u_t * .0083 + u_seed * 2.)), shore + M * (.40 + .09 * sin(u_t * .0117 + u_seed)));
  if (DAY) {
    top3 = mix(mix(vec3(.36, .55, .80), vec3(.44, .50, .76), a), vec3(.28, .58, .86), b); low3 = mix(mix(vec3(.96, .83, .76), vec3(.98, .74, .66), a), vec3(.84, .91, .95), b);
    warm = mix(mix(vec3(1., .66, .36), vec3(1., .48, .34), a), vec3(.85, .74, .52), b); rock = mix(vec3(.17, .21, .29), vec3(.15, .22, .25), b);
  } else {
    top3 = mix(mix(vec3(.030, .038, .115), vec3(.060, .030, .120), a), vec3(.014, .040, .095), b); low3 = mix(mix(vec3(.235, .17, .30), vec3(.34, .15, .24), a), vec3(.09, .20, .29), b);
    warm = mix(mix(vec3(.62, .28, .20), vec3(.72, .24, .14), a), vec3(.22, .38, .46), b); rock = vec3(.020, .026, .048);
  }
  vec3 c;
  if (p.y > shore) c = scene(p, 0.);
  else {
    float deep = (shore - p.y) / M, z = .05 / (deep + .012);                              // the lake, in perspective: small waves far away, long ones near
    vec2 w = vec2((p.x - V.x * .5) / M * z * 9., z * 26.) + vec2(u_t * .05, -u_t * .22);
    vec2 n = vec2(gn(w * vec2(1., 1.)) + .5 * gn(w * vec2(2.3, 2.1) + u_t * .1), gn(w * 1.1 + 9.) + .5 * gn(w * vec2(2.2, 2.6) - u_t * .13 + 4.));
    float calm = smoothstep(-.25, .35, gn(vec2(p.x / M * .9 + u_t * .008, deep * 11. + u_t * .012)));              // breaths of wind leave bands on the water
    n *= (.35 + .9 * calm) * smoothstep(.0, .06, deep);
    c = scene(vec2(p.x + n.x * M * .012 * (1. + deep * 5.), shore + (shore - p.y) * 1.04 + n.y * M * (.012 + .085 * deep)), 1. + 3. * calm);
    c = mix(c, top3 * .55 + rock * .30, .10 + .62 * smoothstep(.0, .36, deep) * (.72 + .5 * n.y));
    c += warm * .9 * pow(sat(n.y * .8 + .25), 3.) * exp(-abs(p.x - L.x) / M * 4.5) * (1. - .6 * deep);
    c = mix(c, low3 + warm * .2, .55 * exp(-deep * 42.));
  }
  float veil = smoothstep(-.10, .55, gn(vec2(p.x / M * 1.3 - u_t * .012, (p.y - shore) / M * 7. + u_t * .006)) + .5 * gn(vec2(p.x / M * 3. - u_t * .02, (p.y - shore) / M * 15.)));
  c = mix(c, low3 + warm * .12, veil * exp(-abs(p.y - shore) / M * 17.) * .60);                       // mist on the water
  float lap = u_t * .011 + u_seed; vec2 bd = vec2(mix(1.25, -.25, fract(lap)) * V.x, shore + M * (.30 + .22 * h11(floor(lap) + 9.)));
  over(c, mix(rock * .7, top3, .2), flock(p, bd, 7. * U, -1., floor(lap)) * .9);
  done(finish(c));
}` },

    /* ── Water ── the eye is held exactly where air and water meet: a dusk sky above, folds of light
       below, and between them the surface, seen edge on, a bright line that never lies still */
    water: { fs: KIT + PIX + `
vec3 deepC, blueC, paleC, skyHi, skyLo, rimC;
// the surface: long swells, and ripples that ride on them
float swell(float x) {
  float T = u_t;
  return .155 * sin(x * 2.1 - T * .23 + u_seed) + .075 * sin(x * 3.9 + T * .17 + 1.3 + u_seed) + .060 * gn(vec2(x * 2.2 - T * .12, T * .05 + u_seed))
       + (.0045 * sin(x * 15. - T * .95 + 2. * sin(x * 2. + T * .2)) + .0026 * sin(x * 31. + T * 1.5) + .0012 * sin(x * 74. - T * 2.6)) * (.25 + 1.5 * n01(vec2(x * 1.6 - T * .15, 9.))) + .007 * gn(vec2(x * 6. - T * .4, T * .2));
}
vec3 sky(vec2 q) {
  float h = q.y; vec3 c = mix(skyLo, skyHi, smoothstep(-.12, .62, h + .05 * gn(q * 1.2 + u_t * .02)));
  c += rimC * .16 * exp(-pow((h + .02) * 4.2, 2.));
  float far = .07 * sin(q.x * 2.7 + u_t * .05 + u_seed) + .05 * gn(vec2(q.x * 2.3 - u_t * .03, u_seed)) - .02;             // other waves, far behind and out of focus
  c = mix(c, mix(blueC, paleC, .35 + .6 * gn(vec2(q.x * 2. + u_t * .03, h * 6.))) * .9, smoothstep(.055, -.055, h - far));
  return c;
}
void main() {
  vec2 V = VIEW, q = (here() + u_orb - .5 * V) / sqrt(V.x * V.y); float m = sin(u_hue), a = sat(m), b = sat(-m), T = u_t;
  if (DAY) {
    skyHi = mix(mix(vec3(.44, .58, .96), vec3(.56, .70, .98), b), vec3(.66, .52, .94), a); skyLo = mix(mix(vec3(.94, .83, .96), vec3(.90, .95, .98), b), vec3(1., .80, .78), a);
    deepC = mix(vec3(.10, .26, .66), vec3(.06, .40, .60), b); blueC = mix(vec3(.24, .52, .93), vec3(.20, .66, .84), b); paleC = mix(vec3(.84, .90, 1.), vec3(1., .88, .90), a * .8); rimC = vec3(1.);
  } else {
    skyHi = mix(mix(vec3(.050, .018, .36), vec3(.012, .060, .28), b), vec3(.17, .020, .30), a); skyLo = mix(mix(vec3(.40, .27, .74), vec3(.16, .42, .66), b), vec3(.72, .28, .50), a);
    deepC = mix(vec3(.004, .006, .14), vec3(.002, .030, .11), b); blueC = mix(vec3(.012, .17, .72), vec3(.010, .28, .56), b); paleC = mix(mix(vec3(.42, .50, .88), vec3(.34, .68, .80), b), vec3(.72, .48, .80), a); rimC = mix(vec3(.72, .82, 1.), vec3(1., .80, .82), a * .7);
  }
  float tilt = .46 * sin(T * .021 + u_seed * 2.) + .10 * sin(T * .057); q.y -= .10 * sin(T * .027 + 1.);                 // the camera rolls with the sea
  vec2 w = rot(-tilt) * q; float s = swell(w.x), ds = (swell(w.x + .004) - swell(w.x - .004)) / .008, d = (w.y - s) / sqrt(1. + ds * ds);
  float px = 1. / (sqrt(V.x * V.y) * min(u_s, 1.5));
  vec3 air3 = sky(w), c = air3;
  if (d < .03) {
    float k = -d;                                                                        // how far under the surface
    // water bends what is behind it, most of all near the surface
    vec2 r = w + vec2(-ds * .30, .42) * exp(-max(k, 0.) * 5.) * .55 + .05 * vec2(gn(w * 2. + T * .05), gn(w * 2. - T * .04 + 5.));
    vec3 u = mix(blueC, deepC, smoothstep(.0, .75, k + .22 * gn(w * 1.3 + vec2(T * .03, 7.)) + .10));
    for (int i = 0; i < 4; i++) {                                                         // the undersides of other waves: each a soft fold, pale on its crest and dark behind it
      float fi = float(i), x = w.x + fi * 1.7, T2 = T * (.06 + .018 * fi);
      float y = -.10 - .165 * fi + (.15 + .03 * fi) * sin(x * (1.9 - .18 * fi) + T2 * 2.4 + fi * 2.1 + u_seed) + .11 * gn(vec2(x * 1.5 - T2, fi * 4. + T2 * .5)) + .25 * s;
      float e = w.y - y, blur = .012 + .05 * n01(vec2(x * 1.1 + T2, fi * 9.)) + .012 * fi;
      float crest = smoothstep(blur, -blur, e), into = max(-e, 0.), lit = n01(vec2(x * 1.3 - T2 * 1.5, fi * 3. + 2.));
      // fine lines run along the fold, like combed glass
      float comb = gn(vec2(x * .9 + fi, (e + .05 * sin(x * 3. + T2)) * 24.)) + .5 * gn(vec2(x * 1.7 - T2, e * 61. + fi)); 
      vec3 f = mix(mix(blueC, paleC, smoothstep(.25, .85, lit) * .9), deepC, smoothstep(.0, .34, into)) + paleC * .13 * comb * exp(-into * 6.) * smoothstep(.3, .7, n01(vec2(x * 2. + 9., fi + T2)));
      u = mix(u, deepC, exp(-max(e, 0.) / (.05 + .05 * lit)) * (1. - crest) * .80);
      u = mix(u, f, crest * .93);
    }
    vec3 through = sky(vec2(r.x, r.y * 1.25)); float fres = exp(-max(k, 0.) * (7. + 4. * gn(vec2(w.x * 3., T * .1))));
    u = mix(u, mix(through, paleC, .22), fres * .58);                                     // the sky, seen through the skin of the water
    // caustics: a net of light that the ripples throw into the water
    vec2 g = w * 7. + vec2(T * .10, T * .06); g += .8 * vec2(gn(g * .6 + T * .09), gn(g * .6 - T * .08 + 4.)); float net = 1. - abs(gn(g)) * 3.2; net = pow(sat(net), 2.2) * n01(g * .7 + 3.);
    u += paleC * net * .13 * exp(-k * 3.2) * smoothstep(.0, .12, k);
    // bubbles on their way up
    for (int i = 0; i < 2; i++) { float fi = float(i), S = .13 + .09 * fi; vec2 z = w + vec2(.008 * sin(T * 1.1 + w.y * 6.), -T * (.020 + .012 * fi)) + fi * 3.; vec2 id = floor(z / S), h = h22(id + fi * 7. + u_seed); if (h.x > .24) continue;
      float R = .0016 + .0042 * h.y * h.y, l = length(z - (id + .25 + .5 * h.yx) * S); u += rimC * (.42 * smoothstep(px * 1.5, 0., abs(l - R)) + .5 * smoothstep(R * .5, 0., length(z - (id + .25 + .5 * h.yx) * S - vec2(-.35, .35) * R)) + .05 * step(l, R)) * smoothstep(.02, .08, k); }
    c = mix(air3, u, smoothstep(px, -px, d));
  }
  // the line itself: a skin of water, lit from above, splitting the light a little
  float thick = .0009 + .0013 * n01(vec2(w.x * 3. - T * .2, 2.)), glint = .45 + .75 * n01(vec2(w.x * 2.2 + T * .12, T * .07)) + .8 * pow(n01(vec2(w.x * 11. - T * .8, 5.)), 5.);
  c = mix(c, deepC, exp(-pow((d + .0062) / .0050, 2.)) * .42);
  vec3 line = vec3(exp(-pow((d - .0006) / thick, 2.)), exp(-pow(d / thick, 2.)), exp(-pow((d + .0006) / thick, 2.)));
  c = mix(c, rimC * 1.12, line * min(glint, 1.) * (DAY ? .95 : .92)); c += rimC * .09 * exp(-abs(d) / .018) * glint;
  done(finish(c));
}` },

    /* ── Endless Summer ── a playing field from high above, late in the day. From up there a child is
       a head and two shoulders: it is the long shadow that shows them running, jumping, dancing */
    summer: { fs: KIT + '#define ZOOM (1.42 * U)\n' + PIX + `
const vec2 SUN = vec2(.86, -.51);                                                         // the way the shadows fall
const float CELL = 430.;
vec2 cell; float kind, K;
vec3 shirt(float h) { h = fract(h) * 7.; return h < 1. ? vec3(.90, .17, .14) : h < 2. ? vec3(.97, .77, .14) : h < 3. ? vec3(.95, .95, .92) : h < 4. ? vec3(.13, .42, .82) : h < 5. ? vec3(.96, .48, .60) : h < 6. ? vec3(.10, .62, .58) : vec3(.96, .50, .12); }
vec3 hair(float h) { h = fract(h * 7.3); return h < .4 ? vec3(.10, .07, .05) : h < .65 ? vec3(.27, .15, .08) : h < .85 ? vec3(.62, .42, .19) : vec3(.50, .20, .08); }
vec3 skin(float h) { h = fract(h * 3.7); return h < .3 ? vec3(.42, .26, .17) : h < .6 ? vec3(.66, .44, .30) : vec3(.90, .68, .54); }
// where child j of a cell is: place, the way it faces, and how high it is off the ground. v: how fast it runs
vec4 child(int j, out float v) {
  float fj = float(j), h = h11(fj * 7.1 + K * 90.), T = u_t; v = 1.;
  if (kind < 1.) { float a = fj * TAU / 8. + T * .42; v = .8; return vec4(vec2(cos(a), sin(a)) * (58. + 5. * sin(T * 1.3)), a + 3.14, 0.); }          // ring a ring o' roses
  if (kind < 2.) {                                                                        // everybody after the ball
    vec2 b = 104. * vec2(sin(T * .31 + K * 9.), .72 * sin(T * .47 + K * 5.)); float lag = .5 + .55 * fj; vec2 p = 104. * vec2(sin((T - lag) * .31 + K * 9.), .72 * sin((T - lag) * .47 + K * 5.)) + (h22(vec2(fj, K * 50.)) - .5) * (40. + 14. * fj);
    vec2 d = b - p; v = 1.25; return vec4(p, atan(d.y, d.x), 0.);
  }
  if (kind < 3.) { float a = fj * TAU / 10. + T * .10; v = .35; return vec4(vec2(cos(a), sin(a)) * 74., a + 3.14, 0.); }                                // round the parachute
  if (kind < 4.) {                                                                        // running with a kite, and a friend behind
    float a = T * .22 + K * 9. - fj * .30; vec2 p = vec2(cos(a) * 92., sin(a * 2.) * 46.) + vec2(0., -46.), d = vec2(-sin(a) * 92., cos(a * 2.) * 92.); v = 1.1; return vec4(p, atan(d.y, d.x), 0.);
  }
  if (kind < 5.) {                                                                        // tag: a winding chase
    float a = T * .36 - fj * .34 - .08 * sin(T * .7 + fj); vec2 p = 112. * vec2(sin(a + K * 7.), .80 * sin(a * 1.62 + K * 3.)), d = vec2(cos(a + K * 7.), 1.3 * cos(a * 1.62 + K * 3.)); v = 1.35; return vec4(p, atan(d.y, d.x), 0.);
  }
  if (kind < 6.) { if (j < 2) { v = .15; return vec4(fj < .5 ? -52. : 52., 0., fj < .5 ? 0. : 3.14, 0.); } v = .2; return vec4((fj - 3.) * 21., 0., 1.57, 13. * abs(sin(T * 2.6 + .12 * fj))); }        // a long skipping rope
  float a = fj * 1.35 + K * 9. + .15 * sin(T * .3 + fj), R = 66. + 26. * sin(T * .5 + fj * 2.2); v = .9; return vec4(vec2(cos(a), sin(a)) * R, a + 3.14, 4. * abs(sin(T * 3. + fj)));     // in and out of the sprinkler
}
int crowd() { return kind < 1. ? 8 : kind < 2. ? 7 : kind < 3. ? 10 : kind < 4. ? 2 : kind < 5. ? 6 : kind < 6. ? 5 : 7; }
// the shadow of a running child: the figure as the sun sees it, laid out on the grass
float shade(vec2 q, float face, float v, float ph, float air) {
  float a = dot(q, SUN) / 1.45 - air * 1.0, b = dot(q, vec2(-SUN.y, SUN.x)); if (a < -6. || a > 52. || abs(b) > 24.) return 0.;
  float turn = sin(face - atan(SUN.y, SUN.x)); turn = abs(turn) < .35 ? .35 * (turn < 0. ? -1. : 1.) : turn;                                      // from the front a stride looks narrow
  vec2 w = vec2(b, a); float s = sin(ph) * v, c2 = cos(ph) * v;
  float d = seg(w, vec2(0, 19), vec2(8. * s * turn, 9. + 1.5 * max(0., c2))) - 2.4; d = min(d, seg(w, vec2(8. * s * turn, 9. + 1.5 * max(0., c2)), vec2((11. * s - 3.) * turn, 1. + 4. * max(0., -c2))) - 1.9);
  d = min(d, seg(w, vec2(0, 19), vec2(-8. * s * turn, 9. + 1.5 * max(0., -c2))) - 2.4); d = min(d, seg(w, vec2(-8. * s * turn, 9. + 1.5 * max(0., -c2)), vec2((-11. * s - 3.) * turn, 1. + 4. * max(0., c2))) - 1.9);
  d = min(d, seg(w, vec2(0, 20), vec2(1.5 * turn, 31.)) - 4.3);
  d = min(d, seg(w, vec2(2. * turn, 32.), vec2(-9. * s * turn, 24. + 3. * v)) - 1.7); d = min(d, seg(w, vec2(2. * turn, 32.), vec2(10. * s * turn, 25. + 4. * v)) - 1.7);
  d = min(d, length(w - vec2(2.5 * turn, 41.)) - 5.2);
  float soft = .7 + a * .035; return smoothstep(soft, -soft, d);
}
void kid(inout vec3 c, vec2 q, float face, float v, float ph, float h, float air, float reach) {
  q -= vec2(-.25, .55) * air; q /= 1. + air * .012; if (dot(q, q) > 400.) return; q = rot(face) * q;                                               // q.x: the way it faces
  float s = sin(ph) * v; vec3 sk = skin(h), sh = shirt(h * 5.3 + K), leg = fract(h * 11.) < .5 ? vec3(.16, .22, .36) : sh * .55; float light = .82 + .30 * smoothstep(5., -5., dot(rot(face) * SUN, q));
  over(c, leg * light, cover(min(seg(q, vec2(-1., -2.6), vec2(7.5 * s, -2.8)), seg(q, vec2(-1., 2.6), vec2(-7.5 * s, 2.8))) - 2.2));
  over(c, vec3(.9) * light, cover(min(length(q - vec2(8.5 * s + 1., -2.8)) , length(q - vec2(-8.5 * s + 1., 2.8))) - 1.9));
  vec2 hl = mix(vec2(-6.5 * s, 8.6), vec2(4., 13.), reach), hr = mix(vec2(6.5 * s, -8.6), vec2(4., -13.), reach);
  over(c, sk * light, cover(min(seg(q, vec2(0., 6.), hl), seg(q, vec2(0., -6.), hr)) - 1.55));
  over(c, sh * light, cover((length(q / vec2(4.3, 7.6)) - 1.) * 4.6));
  over(c, sk * light, cover(length(q - vec2(2.6, 0.)) - 3.9)); vec3 hc = hair(h);
  float cap = step(.72, fract(h * 17.)); if (cap > .5) { hc = shirt(h * 9. + .3); over(c, hc * .85 * light, cover(length((q - vec2(5., 0.)) / vec2(1., 1.1)) - 3.1)); }
  over(c, hc * light * (1. + .25 * gn(q * .9 + h * 40.)), cover(length(q - vec2(.9, 0.)) - 4.7)); over(c, hc * 1.5 + .06, .35 * smoothstep(3., 0., length(q - vec2(.9, 0.) + rot(face) * SUN * 2.)));
}
float canopy(vec2 q, float R, float k) { float a = atan(q.y, q.x); return length(q) - R * (.84 + .16 * gn(vec2(a * 1.6, k * 9.)) * 2. + .05 * gn(vec2(a * 5., k * 5.))); }
void main() {
  vec2 W = here() / (1.42 * U) + vec2(u_t * 7.5, u_t * 3.1) + u_orb * .6 + u_seed * vec2(511., 277.); float T = u_t;
  // mown grass: broad stripes, patches of clover, and the blades themselves
  float warm = sin(u_hue) * .5 + .5; vec2 st = rot(.42) * W; float band = smoothstep(-.10, .10, sin(st.x * TAU / 118.)), patchy = fbm(W / 210.), blades = gn(W * vec2(.55, .42)) + .7 * gn(W * 1.15 + 9.);
  vec3 g = mix(vec3(.29, .40, .17), vec3(.40, .47, .20), .5 * band + .5 * warm); g *= .93 + .17 * patchy + .15 * blades; g = mix(g, vec3(.56, .53, .27), smoothstep(.25, .8, fbm(W / 95. + 30.)) * .42);
  { vec2 i = floor(W / 9.), h = h22(i); float n = smoothstep(.05, .5, gn(W / 160. + 20.)); g = mix(g, vec3(.95, .94, .86), step(h.x, .22 * n) * smoothstep(1.5, .7, length(W - (i + .2 + .6 * h.yx) * 9.))); }       // daisies
  float path = abs(W.y - 250. * gn(vec2(W.x / 700., 3.)) - 60. * gn(vec2(W.x / 190., 7.)) - (floor(W.y / 1720. + .5)) * 1720.) - 21. - 3. * gn(W / 17.); vec3 sandy = vec3(.78, .68, .50) * (.93 + .12 * gn(W / 5.) + .10 * gn(W / 31.));
  g = mix(g, g * .82, smoothstep(9., 0., path) * .6); g = mix(g, sandy, smoothstep(1.6, -1.6, path));
  vec3 c = g, glow = vec3(0); cell = floor(W / CELL); K = h21(cell + floor(u_seed)); kind = floor(K * 7.); K = fract(K * 7.);
  vec2 q = W - (cell + .5) * CELL - (h22(cell + 5.) - .5) * 46.; int n = crowd(); float dark = 0., v;
  // what they play with, as far as it lies on the ground
  if (kind > 5.5) { float r = length(q); over(c, c * vec3(.74, .80, .78), .55 * smoothstep(96., 30., r + 12. * gn(q / 14.))); }
  if (kind > 2.5 && kind < 3.5) {                                                          // a picnic blanket to come back to
    vec2 b = rot(.5 + K) * (q - vec2(26., 78.)); float e = max(abs(b.x) - 37., abs(b.y) - 28.); over(c, c * .45, .6 * smoothstep(4., -3., max(abs(b.x - 2.) - 37., abs(b.y + 2.5) - 28.)));
    vec2 f = step(.5, fract(b / 9.4)); over(c, mix(vec3(.95, .92, .86), vec3(.78, .12, .12), .5 * (f.x + f.y)) * (.92 + .1 * gn(b / 9.)), cover(e));
    dark = max(dark, .5 * smoothstep(1.5, -1.5, max(abs(b.x + 16.) - 11., abs(b.y - 9.) - 8.))); over(c, vec3(.62, .42, .22) * (.85 + .25 * step(.5, fract(b.x / 3.))), cover(max(abs(b.x + 19.) - 9., abs(b.y - 11.) - 6.5)));
    over(c, vec3(.35, .62, .22), cover(length(b - vec2(13., -6.)) - 6.5)); over(c, vec3(.93, .25, .25), cover(length(b - vec2(13., -6.)) - 5.3)); over(c, vec3(.96), cover(length(b - vec2(2., 12.)) - 4.6)); over(c, vec3(.96, .72, .2), cover(length(b - vec2(2., 12.)) - 2.6));
  }
  // shadows first, all of them, then the children on top
  for (int j = 0; j < n; j++) {
    vec4 k = child(j, v); float h = h11(float(j) * 3.3 + K * 70.), ph = T * (5.2 + 1.6 * h) * min(1., .5 + v * .5) + h * TAU; vec2 d = q - k.xy;
    dark = max(dark, shade(d, k.z, v, ph, k.w)); dark = max(dark, .5 * smoothstep(9., 2., length(d - SUN * (3. + k.w))));
    if (!DAY) { vec2 l = d - rot(-k.z) * vec2(9., 5.); float r2 = dot(l, l); glow += mix(vec3(1., .50, .22), shirt(h * 3.) * 1.1, .15) * (.55 * exp(-r2 / 300.) + .30 * exp(-r2 / 2600.)) * (.9 + .1 * sin(T * 7. + h * 40.)); }
  }
  if (kind > .5 && kind < 1.5) { vec2 b = 104. * vec2(sin(T * .31 + K * 9.), .72 * sin(T * .47 + K * 5.)), d = q - b; float up = 9. * abs(sin(T * 1.9)); dark = max(dark, smoothstep(1., -1., length((d - SUN * (5. + up)) * vec2(.85, 1.)) - 4.4)); }
  if (kind > 2.5 && kind < 3.5) { vec2 kp = child(0, v).xy + vec2(-74., 62.) + 11. * vec2(sin(T * .8), cos(T * 1.1)), d = rot(.7 + .25 * sin(T * 1.2)) * (q - kp - SUN * 74.); dark = max(dark, .8 * smoothstep(3., -3., (abs(d.x) * 1.35 + abs(d.y)) - 17.)); }
  if (kind > 1.5 && kind < 2.5) { dark = max(dark, smoothstep(4., -4., length(q - SUN * 16.) - 64.)); }
  // trees stand where four cells meet
  vec2 tc = floor(W / CELL + .5); float tk = h21(tc + 71. + floor(u_seed)), TR = tk < .62 ? 46. + 62. * fract(tk * 9.) : 0.; vec2 tq = W - tc * CELL - (h22(tc + 9.) - .5) * 60.;
  if (TR > 0.) { float a = dot(tq, SUN), b = dot(tq, vec2(-SUN.y, SUN.x)); vec2 along = tq - SUN * clamp(a, 0., TR * 1.05); dark = max(dark, smoothstep(6., -6., canopy(along, TR, tk)) * .96); }
  float cloud = smoothstep(.02, .55, fbm(W / 1150. + vec2(T * .012, T * .007))) * .46; dark = max(dark * (1. - .6 * cloud), cloud);
  c *= mix(vec3(1.10, 1.02, .84), vec3(.34, .45, .52), dark);                               // in the shade only the blue of the sky is left
  if (kind < .5) for (int j = 0; j < 8; j++) { vec2 a = child(j, v).xy, b = child((j + 1) % 8, v).xy; over(c, skin(h11(float(j) * 3.3 + K * 70.)), cover(seg(q, mix(a, b, .15), mix(a, b, .85)) - 1.5)); }        // hand in hand
  if (kind > 1.5 && kind < 2.5) {                                                          // the parachute, filling and sinking
    float r = length(q), an = atan(q.y, q.x) + T * .10, lift = .5 + .5 * sin(T * .9), part = an / TAU * 12.; vec3 k = shirt((floor(part) + .5) / 7. + .001);
    float wave = .5 * sin(r * .16 - T * 2.6 + 2. * sin(an * 3.)) + .5 * sin(an * 5. + T * 1.7), lit = dot(normalize(q + 1e-3), -SUN) * (r / 66.) * (.35 + .5 * lift) + .22 * wave * smoothstep(0., 40., r);
    k *= .86 + .42 * lit - .10 * smoothstep(.06, .0, abs(fract(part) - .5) - .42); if (r < 9.) k = vec3(.97) * (.9 + .3 * lit); over(c, k, cover(r - 67. - 1.6 * sin(an * 10. + T * .9)));
  }
  if (kind > 4.5 && kind < 5.5) { float a = T * 2.6, y = 15. * cos(a), e = (1. - pow(q.x / 46., 2.)); over(c, vec3(.97, .93, .80), cover(max(abs(q.y - y * max(e, 0.)) - .9, abs(q.x) - 46.))); }
  for (int j = 0; j < n; j++) {
    vec4 k = child(j, v); float h = h11(float(j) * 3.3 + K * 70.), ph = T * (5.2 + 1.6 * h) * min(1., .5 + v * .5) + h * TAU;
    kid(c, q - k.xy, k.z, v, ph, h, k.w, kind < .5 ? 1. : kind > 1.5 && kind < 2.5 ? .55 : 0.);
  }
  if (kind > .5 && kind < 1.5) { vec2 b = 104. * vec2(sin(T * .31 + K * 9.), .72 * sin(T * .47 + K * 5.)), d = q - b - vec2(0., 5. * abs(sin(T * 1.9))); over(c, vec3(.97) * (.80 + .25 * smoothstep(4., -4., dot(d, SUN))), cover(length(d) - 4.6)); over(c, vec3(.1), cover(length(d - 1.6 * vec2(cos(T * 3.), sin(T * 3.))) - 1.3)); }
  if (kind > 2.5 && kind < 3.5) {                                                          // the kite, high up, its tail behind it
    vec2 hand = child(0, v).xy, kp = hand + vec2(-74., 62.) + 11. * vec2(sin(T * .8), cos(T * 1.1)), d = rot(.7 + .25 * sin(T * 1.2)) * (q - kp);
    over(c, vec3(.95), .55 * cover(seg(q, hand, kp) - .5)); float e = abs(d.x) * 1.35 + abs(d.y) - 20.; vec3 k = d.x * d.y > 0. ? vec3(.93, .20, .18) : vec3(.98, .78, .16); over(c, k * (.9 + .012 * d.y), cover(e * .7));
    float ty = -d.y - 20.; if (ty > 0. && ty < 62.) over(c, mix(vec3(.13, .42, .82), vec3(.98, .78, .16), step(.5, fract(ty / 14.))), cover(abs(d.x - 5. * sin(ty * .16 - T * 4.) * ty / 40.) - mix(1., 3.2, step(.62, fract(ty / 14.)))));
  }
  if (kind > 5.5) {                                                                        // the sprinkler: arcs of drops, a breath of rainbow
    float r = length(q), an = atan(q.y, q.x), jet = 0.; for (int j = 0; j < 3; j++) { float s = an - T * .9 - float(j) * TAU / 3. + r * .012; jet += exp(-pow((fract(s / TAU + .5) - .5) * TAU * 7., 2.)); }
    float drops = smoothstep(.35, .9, n01(vec2(an * 30., r * .28 - T * 9.))); c += vec3(.95, 1., 1.) * jet * (.22 + .8 * drops) * smoothstep(90., 20., r) * smoothstep(2., 8., r) * .6;
    c += .09 * (.5 + .5 * cos(TAU * ((r - 58.) / 24. + vec3(0., .33, .67)))) * smoothstep(13., 0., abs(r - 60.)) * smoothstep(-.1, .8, dot(normalize(q + 1e-3), SUN)); over(c, vec3(.25), cover(r - 3.));
  }
  if (TR > 0.) {                                                                            // crowns: heaps of leaves, lit from the low sun
    vec2 d = tq - vec2(-.10, .16) * TR; float e = canopy(d, TR, tk); if (e < 8.) {
      float h1 = gn(d / 19. + tk * 9.) + .6 * gn(d / 8.5) + .45 * gn(d / 3.8), h2 = gn((d + SUN * 2.6) / 19. + tk * 9.) + .6 * gn((d + SUN * 2.6) / 8.5) + .45 * gn((d + SUN * 2.6) / 3.8);
      float l = .50 - .50 * dot(d, SUN) / TR + (h1 - h2) * 1.15 + .18 * h1; vec3 k = mix(vec3(.07, .15, .07), mix(vec3(.45, .55, .15), vec3(.62, .56, .16), fract(tk * 31.)), sat(l)); over(c, k, smoothstep(1.4, -1.4, e + 5. * h1)); }
  }
  // birds between us and the field, and their shadows on it
  float lap = T * .021 + u_seed; vec2 bd = vec2(mix(-.3, 1.3, fract(lap)), .2 + .6 * h11(floor(lap))) * VIEW; 
  c *= 1. - .35 * flock(here() - vec2(46., -58.) * U, bd, 11. * U, 1., floor(lap)); over(c, vec3(.96, .96, .93), flock(here(), bd, 13. * U, 1., floor(lap)) * .95);
  if (!DAY) { float l = dot(c, vec3(.3, .55, .15)); vec3 moon = mix(vec3(l), c, .35) * vec3(.20, .30, .50); glow = glow / (1. + .45 * glow); c = moon + c * glow * 1.05 + vec3(.05, .025, .008) * glow; }         // night: every child carries a lantern
  done(finish(c));
}` },

    /* ── Wanderers ── planets on their slow ways, each turning, lit by one sun far outside the picture */
    wanderers: { vol: true, fs: KIT + PIX + `
vec3 S3;
float vn(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture(u_vol, (i + f + .5) / 32.).r * 2. - 1.; }
float v3(vec3 p) { return vn(p) + .5 * vn(p * 2.03 + 1.7) + .25 * vn(p * 4.1 + 3.1) + .125 * vn(p * 8.3 + 7.); }
float v5(vec3 p) { return v3(p) + .0625 * vn(p * 16.7) + .032 * vn(p * 33.); }
vec3 sky(vec2 p) {
  vec2 q = p / (900. * U) + u_seed;
  if (DAY) { vec3 hi = lch(.72, .085, 4.35 + .5 * sin(u_hue)), lo = lch(.93, .045, 1.1 + .6 * sin(u_hue)); float h = p.y / VIEW.y + .10 * gn(q * 1.2 + u_t * .004); vec3 c = mix(lo, hi, smoothstep(-.1, 1.1, h));
    float cl = smoothstep(.0, .9, fbm(q * vec2(1.4, 4.2) + vec2(u_t * .008, 0.)) + .1); return mix(c, vec3(1., .985, .96), cl * .55); }
  float band = fbm(rot(.5) * q * vec2(.8, 2.1) + u_t * .002), dust = fbm(q * 3.1 + 20.); vec3 c = vec3(.006, .007, .014);
  c += lch(.42, .09, 4.9 + 1.1 * sin(u_hue)) * smoothstep(-.1, .9, band - .35 * max(dust, 0.)) * .30 + lch(.45, .10, .6 + sin(u_hue)) * smoothstep(.25, 1., band + .3 * dust) * .16;
  return c + stars(p + u_orb + vec2(u_t * 1.1, u_t * .4), .9) * (.8 + .6 * smoothstep(0., .7, band));
}
// one planet: kind 0 a banded giant with rings, 1 an ocean world, 2 a desert, 3 an ice giant, 4 a bare moon
void planet(inout vec3 c, vec2 p, vec2 at, float R, int kind, float tilt, float k) {
  vec2 q = rot(tilt) * (p - at) / R; float d = length(q), px = 1.2 / (R * min(u_s, 1.5)); vec3 L = S3; L.xy = rot(tilt) * L.xy;
  vec3 airC = kind == 1 ? vec3(.36, .62, 1.) : kind == 2 ? vec3(1., .62, .42) : kind == 3 ? vec3(.45, .85, .95) : vec3(1., .82, .58); float thick = kind == 1 ? .055 : kind == 4 ? .0 : .03;
  float rl = 9.; vec2 rq = vec2(q.x, q.y / .27); if (kind == 0) rl = length(rq);
  vec3 ringC = vec3(0); float ringA = 0.;
  if (rl > 1.22 && rl < 2.35) {
    float g = gn(vec2(rl * 34., 3.)) + .6 * gn(vec2(rl * 90., 8.)); ringA = smoothstep(1.22, 1.34, rl) * smoothstep(2.35, 2.27, rl) * (.62 + .40 * g) * (1. - .92 * smoothstep(.030, .012, abs(rl - 1.955))) * mix(.45, 1., smoothstep(1.42, 1.56, rl));
    vec3 w = vec3(rq.x, 0., -rq.y); float sh = length(w - vec3(L.x, L.y * .96, L.z) * dot(w, L)); float dark = dot(w, L) < 0. ? smoothstep(1.03, .95, sh) : 0.;       // the planet's shadow falls across them
    ringC = mix(vec3(.80, .70, .56), vec3(.95, .89, .79), sat(.5 + g)) * (DAY ? vec3(.86, .82, .78) : vec3(.78 * (1. - .94 * dark))); ringA = sat(ringA) * (DAY ? 1. - .9 * dark : 1.);
  }
  if (ringA > 0. && q.y > 0.) c = mix(c, ringC, ringA * (DAY ? .8 : .86));                                  // the far half passes behind
  if (d > 1. && thick > 0.) { float side = sat(dot(normalize(vec3(q, .15)), L) * 1.3 + .25); c += airC * exp(-(d - 1.) / thick) * side * (DAY ? .12 : .42) * smoothstep(1.35, 1., d); }
  if (d < 1. + px) {
    vec3 n = vec3(q, sqrt(max(0., 1. - d * d))), m = n; float spin = u_t * (kind == 0 ? .030 : .018) + k * 9.; m.yz = rot(.27) * m.yz; m.xz = rot(spin) * m.xz;
    vec3 col; float spec = 0., rough = 0.; float nl = dot(n, L);
    if (kind == 0) {
      float lat = m.y + .035 * v3(m * vec3(2.2, 9., 2.2) + k) + .012 * v3(m * vec3(7., 22., 7.)), b = .5 + .5 * sin(lat * 15. + 2. * vn(vec3(lat * 5., k, 1.))), fine = v3(vec3(m.x * 1.6, lat * 30., m.z * 1.6) + k);
      col = mix(vec3(.70, .47, .30), vec3(.95, .86, .70), b); col = mix(col, vec3(.55, .33, .22), smoothstep(.5, 1., sin(lat * 7. + 1.)) * .5); col *= .93 + .15 * fine;
      vec2 s = vec2(atan(m.x, m.z) - .6, (m.y + .32) * 2.1); float sp = length(s); col = mix(col, vec3(.80, .36, .22) * (.9 + .25 * sin(sp * 50. - 4. * atan(s.y, s.x))), smoothstep(.34, .22, sp) * .85);
      float cut = q.y < 0. ? 1. : 1.; vec3 h = n - L * (n.y / max(abs(L.y), .05)) * sign(L.y) * cut; float rr = length(h.xz); if (L.y * n.y < 0.) col *= 1. - .55 * smoothstep(1.24, 1.4, rr) * smoothstep(2.3, 2.1, rr);      // and theirs across it
    } else if (kind == 1) {
      float land = v5(m * 1.9 + k * 5.), cl = v5(m * vec3(2.4, 3.6, 2.4) + .6 * v3(m * 2.1 + vec3(u_t * .006, 0., 4.)) + vec3(-u_t * .010, k, 9.)), shore = smoothstep(.10, .13, land);
      vec3 sea = mix(vec3(.015, .085, .24), vec3(.04, .36, .46), smoothstep(-.12, .11, land)), ground = mix(vec3(.16, .30, .12), vec3(.62, .50, .30), smoothstep(-.3, .35, v3(m * 3.3 + 20.) - abs(m.y) * .2 + .1)); ground = mix(ground, vec3(.30, .24, .19), smoothstep(.45, .8, land));
      col = mix(sea, ground, shore); col = mix(col, vec3(.95, .97, 1.), smoothstep(.80, .87, abs(m.y) + .09 * v3(m * 5.))); spec = (1. - shore); float a = smoothstep(.06, .62, cl); col = mix(col, vec3(1.), a * .94); spec *= 1. - a;
    } else if (kind == 2) {
      float f = v5(m * 2.3 + k), g = v5(m * 6.1 + k + f); col = mix(vec3(.58, .27, .14), vec3(.90, .57, .34), smoothstep(-.6, .6, f)); col = mix(col, vec3(.30, .15, .11), smoothstep(.15, .7, v3(m * 1.5 + 30.)) * .65); col *= .92 + .22 * g; col = mix(col, vec3(.97, .94, .90), smoothstep(.87, .91, m.y + .05 * g)); rough = g;
    } else if (kind == 3) {
      float lat = m.y + .03 * v3(m * vec3(2., 6., 2.) + k); col = mix(vec3(.16, .42, .74), vec3(.48, .83, .90), .5 + .5 * sin(lat * 6. + 1.)); float w = v3(vec3(m.x * 2., lat * 26., m.z * 2.) + vec3(u_t * .01, 0., 0.)); col = mix(col, vec3(.95, .99, 1.), smoothstep(.45, .95, w) * .6); col *= .97 + .05 * w;
    } else {
      float f = v5(m * 3. + k), cr = 0.; for (int i = 0; i < 3; i++) { float s = 3.2 * pow(2.1, float(i)); vec3 g = m * s + k * 7. + float(i) * 3.7, id = floor(g), w = fract(g) - .5; float h = h21(id.xy + id.z * 17.3), r = .16 + .26 * h; vec3 o = (vec3(h, fract(h * 7.), fract(h * 31.)) - .5) * .4; float e = length(w - o) / r; if (h > .35) cr += (smoothstep(.75, 1., e) * smoothstep(1.25, 1., e) * .6 - smoothstep(1., .55, e) * .55) * (dot(normalize(w - o + 1e-3), L) * -.9 + .35) / (1. + float(i) * .4); }
      col = mix(vec3(.38, .37, .37), vec3(.72, .70, .67), smoothstep(-.6, .7, f)) * (1. + .55 * cr); rough = f;
    }
    nl += rough * .10 * sat(1.2 - nl); float lit = smoothstep(-.10, .55, nl) * (.35 + .65 * sat(nl)) * 1.45, rim = pow(1. - n.z, 2.6);
    vec3 s = col * lit; s += vec3(1., .93, .80) * spec * pow(sat(dot(reflect(-L, n), vec3(0, 0, 1))), 26.) * .75;
    s = mix(s, airC * sat(nl + .25) * 1.05, rim * (thick > 0. ? .75 : .0)); s += airC * vec3(1., .45, .22) * bell((nl - .04) * 9.) * (thick > 0. ? .10 : 0.);               // a thin red dusk
    float a = smoothstep(1. + px, 1. - px, d);
    if (DAY) { float seen = smoothstep(-.16, .42, nl) * .93; vec3 haze = c; s = mix(haze, mix(s, haze * 1.02, .20 + .25 * rim), seen); } else s += vec3(.004, .006, .012) + sky(vec2(0)) * 0.;        // by day the dark side is the colour of the sky, like our own moon at noon
    c = mix(c, s, a);
  }
  if (ringA > 0. && q.y <= 0.) c = mix(c, ringC, ringA * (DAY ? .8 : .88));
}
vec2 way(float a, float b, float r, float h) { return VIEW * (.5 + r * vec2(sin(u_t * a + h * 7. + u_seed * 2.), .86 * sin(u_t * b + h * 13. + u_seed))); }
void main() {
  vec2 p = here() + u_orb * .3; S3 = normalize(vec3(cos(u_t * .007 + u_seed), .42 + .2 * sin(u_t * .0053), .42)); vec3 c = sky(p);
  vec2 far = way(.0113, .0089, .44, .1), g = way(.0061, .0083, .37, .5), o = way(.0083, .0067, .42, .83), i = way(.0097, .0121, .46, .31);
  planet(c, p, far, 34. * U, 2, .4, 3.);
  planet(c, p, i, 66. * U, 3, -1.2, 5.);
  float a = u_t * .041; vec2 mo = vec2(cos(a), sin(a) * .22) * 300. * U; bool front = sin(a) < 0.; mo = rot(.38) * mo;
  if (!front) planet(c, p, g + mo, 17. * U, 4, 0., 1.);
  planet(c, p, g, 168. * U, 0, -.38 + .05 * sin(u_t * .01), 1.);
  if (front) planet(c, p, g + mo, 17. * U, 4, 0., 1.);
  planet(c, p, o, 118. * U, 1, .41, 2.);
  float b = u_t * .057 + 2.; planet(c, p, o + vec2(cos(b), sin(b) * .5) * 205. * U, 25. * U, 4, .2, 7.);
  done(finish(c));
}` },

    /* ── Deep Field ── a slow flight past galaxies. By night light on black; by day ink on a glass plate */
    deep: {
      fs: KIT + PIX + `
void main() {
  vec2 p = here() - VIEW * .5; vec3 c = DAY ? u_paper * vec3(.975, .97, .955) : vec3(.0035, .004, .009);
  float veil = fbm(p / (760. * U) + u_seed + u_t * .002); vec3 all = vec3(0);
  // the ones too far to come any closer: thousands of specks, each a galaxy
  for (int i = 0; i < 4; i++) {
    float fi = float(i), S = (26. + 17. * fi) * max(U, .55), zoom = exp(-fract(u_t * .0011 + fi * .25) * .7); vec2 q = rot(u_t * .0011 + fi) * p * zoom + fi * 411., id = floor(q / S), h = h22(id + fi * 17. + u_seed), g = h22(id.yx + 31. + fi); if (g.x > .58 + .5 * veil) continue;
    vec2 f = rot(h.x * TAU) * (q - (id + .2 + .6 * h) * S); f.y *= 1. + 2.6 * g.y * g.y; float R = (.55 + 1.5 * pow(h11(h.y * 99.), 5.)) * mix(1., 1.3, fi / 3.), e = length(f), life = sin(3.1416 * fract(u_t * .0011 + fi * .25));
    vec3 k = mix(vec3(.62, .76, 1.), vec3(1., .74, .50), smoothstep(.3, .8, h11(h.x * 51.))); all += k * (exp(-e * e / (R * R * 1.6)) * .85 + .13 * exp(-e / (R * 1.9))) * (.35 + .75 * g.y) * life;
  }
  all += (vec3(.05, .05, .09) * smoothstep(-.1, .8, veil)) * .30;
  done(finish(DAY ? c * exp(-all * vec3(.95, .85, .68) * 1.5) : c + all));
}`,
      grid: () => [1, 44],
      over: [{ verts: 4, vs: KIT + `
uniform float u_cols, u_rows; uniform int u_base;
out vec2 v_q; flat out vec4 v_h, v_g; out float v_a, v_px;
void main() {
  float i = float(gl_InstanceID + u_base), T = 150., c = u_t / T + (u_rows - i) / u_rows * 1., k = floor(c), age = fract(c); vec2 h = h22(vec2(i, k) + u_seed), g = h22(vec2(k, i) + 70. + u_seed);
  float z = mix(7.5, .28, age); vec2 dir = (h - .5) * vec2(2.2, 2.0); float l = length(dir); dir *= max(1., .34 / max(l, .05));                       // none of them comes straight at us
  float R = mix(88., 300., g.x * g.x * g.x) * U / z, roll = (g.y - .5) * u_t * .02;
  vec2 drift = .10 * vec2(sin(u_t * .013 + u_seed), cos(u_t * .011)); vec2 at = VIEW * .5 + (dir / z + drift) * vec2(VIEW.x, VIEW.y) * .62;
  float wide = R * 1.7; vec2 q = corner(); v_q = rot(h.x * TAU + roll) * q * 1.7; v_h = vec4(h, g); v_g = vec4(h11(i * 3.1 + k), h11(i * 5.7 + k + 3.), h11(i * 9.1 + k + 5.), i); v_px = R;
  v_a = smoothstep(0., .16, age) * smoothstep(1., .90, age) * (.72 + .5 * g.y);
  gl_Position = R < 1.2 ? vec4(0, 0, 2, 1) : place(at + q * wide);
}`, fs: KIT + PIX + `
in vec2 v_q; flat in vec4 v_h, v_g; in float v_a, v_px;
void main() {
  float type = v_g.x, inc = type < .18 ? mix(.62, .95, v_h.y) : type > .82 ? .13 : mix(.28, .96, pow(v_h.y, .7)); vec2 q = vec2(v_q.x, v_q.y / inc); float r = length(q), flat0 = length(v_q * vec2(1., 1.25)); if (r > 1.6 && flat0 > .5) discard;
  vec3 old = mix(vec3(1., .80, .54), vec3(1., .88, .70), v_g.y), young = mix(vec3(.44, .62, 1.), vec3(.66, .74, 1.), v_g.z), l = vec3(0); float fine = smoothstep(14., 70., v_px), seed = v_g.w * 7.3 + v_g.y * 40.;
  float core = exp(-pow(flat0 / .050, 1.1)) * 1.5 + .55 * exp(-pow(flat0 / .15, 1.1));
  if (type < .18) { l = old * (core * 1.1 + .62 * exp(-pow(r / .24, .8)) * 1.1); }                                                       // an elliptical: old stars and nothing else
  else {
    float an = atan(q.y, q.x), lg = log(max(r, .012)), tight = mix(2.4, 4.6, v_g.y), arms = v_g.z < .72 ? 2. : 3., w = .55 * gn(q * 3.1 + seed) + .30 * gn(q * 7.3 + seed), ph = arms * (an + tight * lg * (v_g.z > .5 ? 1. : -1.) - u_t * .006) + w * 2.1;
    float arm = pow(.5 + .5 * cos(ph), 2.1), lane = pow(.5 + .5 * cos(ph + 1.15), 7.), disc = exp(-r / .27) * smoothstep(1.45, .75, r), cloud = gn(q * 9. + seed) + .6 * gn(q * 21. + seed) + .4 * gn(q * 47.);
    l = old * (core + .34 * disc) + young * disc * arm * smoothstep(.05, .26, r) * (1.55 + 1.3 * cloud * fine);
    l += vec3(1., .36, .46) * smoothstep(.52, .95, n01(q * 15. + seed) + .22 * arm - .10) * arm * disc * smoothstep(.14, .3, r) * 2.0 * fine;                          // clouds where stars are being born
    { vec2 g = q * 46., i = floor(g); float h = h21(i + floor(seed)); l += young * smoothstep(.45, .0, length(fract(g) - .5)) * step(.86, h) * disc * (.5 + 1.7 * arm) * fine * 1.3; }
    l *= 1. - .78 * lane * smoothstep(.06, .22, r) * smoothstep(1.2, .6, r) * (.5 + .5 * n01(q * 11. + seed)) * (.3 + .7 * fine);
    if (inc < .30) { float y = v_q.y / .030; l += old * .75 * exp(-flat0 * flat0 * 30.); l *= 1. - .86 * bell(y + 1.6 * gn(vec2(v_q.x * 9., seed)) * fine) * smoothstep(1.05, .2, abs(v_q.x)); }      // seen edge on: a line of dust
  }
  l *= v_a; float e = max(l.r, max(l.g, l.b)); if (e < .004) discard;
  if (DAY) { vec3 t = exp(-l * vec3(.75, .82, .66) * 1.35); float a = 1. - min(t.r, min(t.g, t.b)); vec3 k = (t - (1. - a)) / max(a, 1e-3); a *= u_fade; o = vec4(k * .75 * finish(vec3(1.)) * power() * a, a); }      // ink, a little blue in the cores and warm in the arms
  else o = vec4((l / (1. + .35 * l)) * vec3(1., 1., .93) * u_fade * power() + grain() * .5, 0.);
}` }] },

    /* ── Impasto ── a painting made of strokes that are never finished: each is laid on, drifts with
       the swirl it belongs to, and is painted over. By night a sky of whirling stars, by day wheat */
    impasto: {
      fs: KIT + PIX + CANVAS + `
void main() {
  vec2 p = here(); vec2 dir; float size; vec3 c = scene(p / VIEW.y, dir, size) * .80;
  vec2 w = p / (2.6 * U); float weave = .5 + .5 * sin(w.x * 3.14) * sin(w.y * 3.14); c *= .88 + .16 * weave;
  done(DAY ? c * mix(vec3(1), u_paper / max(u_paper.r, .01), .7) : c);
}`,
      grid: (w, h, px) => [1, Math.round(9500 * Math.min(1, Math.max(.16, px / 9e5)))],
      over: [{ verts: 12, vs: KIT + CANVAS + `
uniform float u_rows; uniform int u_base;
out vec2 v_s; out vec3 v_c; out float v_a, v_h, v_w, v_l; flat out vec2 v_lit;
void main() {
  float i = float(gl_InstanceID + u_base), tier = i / u_rows, T = mix(34., 17., tier) * (.8 + .5 * h11(i * 1.3)), cy = u_t / T + h11(i * 7.7 + 3.), k = floor(cy), age = fract(cy); vec2 h = h22(vec2(i, k) + u_seed), g = h22(vec2(k, i * 1.7) + 40. + u_seed);
  vec2 a = (h * 1.12 - .06) * vec2(VIEW.x / VIEW.y, 1.), dir; float size; vec3 c0 = scene(a, dir, size);
  a += dir * (age - .5) * T * .0019 * size; vec3 c = scene(a, dir, size); float more = sqrt(9500. / u_rows);
  float big = mix(1.5, .62, tier) * mix(.72, 1.25, g.x) * size * more, len = 76. * U * big / VIEW.y, wide = 8.6 * U * big;
  float s = float(gl_VertexID / 2) / 5., side = float(gl_VertexID & 1) * 2. - 1.; vec2 d1, d2; float z; scene(a + dir * len * .5, d1, z); scene(a - dir * len * .5, d2, z); if (dot(d1, dir) < 0.) d1 = -d1; if (dot(d2, dir) < 0.) d2 = -d2;
  float u = (s - .5) * len; vec2 dd = normalize(mix(mix(d2, dir, sat(s * 2.)), d1, sat(s * 2. - 1.)) + 1e-4), at = a + dir * u + (u > 0. ? (d1 - dir) : -(d2 - dir)) * abs(u) * .5;
  float drawn = smoothstep(0., .07, age) * 1.25;                                          // the brush takes its time
  v_s = vec2(s, side); v_h = g.y * 90.; v_w = wide; v_l = len * VIEW.y; v_a = smoothstep(1., .82, age) * step(s - .2, drawn) * sat((drawn - s) * 6. + .2);
  float warmth = (g.x - .5), light = (g.y - .5); v_c = c * (1. + .26 * light) + vec3(.055, .020, -.050) * warmth * (DAY ? 1.2 : .8);
  v_lit = vec2(dot(vec2(-dd.y, dd.x), vec2(-.55, .84)), dot(dd, vec2(-.55, .84)));
  gl_Position = place(at * VIEW.y + vec2(-dd.y, dd.x) * side * wide);
}`, fs: KIT + PIX + `
in vec2 v_s; in vec3 v_c; in float v_a, v_h, v_w, v_l; flat in vec2 v_lit;
float hair(float y, float x) { return gn(vec2(x * .55, y * 4.2 + v_h)) * .8 + .5 * gn(vec2(x * .9 + 4., y * 10. + v_h)); }                        // the marks of the bristles
void main() {
  float x = v_s.x, y = v_s.y, r = hair(y, x * v_l / (v_w * 7.)), e = 1. - abs(y) - .16 * gn(vec2(x * 7., v_h + sign(y) * 3.)), ends = min(x, 1. - x) * v_l / v_w * .9 + .35 * r - .12 * abs(y);
  float a = smoothstep(.02, .22, e) * smoothstep(.0, .45, ends + .18) * v_a; a *= smoothstep(-.75, -.35, r + 1.1 * (1. - x));
  float ridge = smoothstep(.45, .12, abs(1. - abs(y) - .18)) * sign(y), up = (hair(y + .10, x * v_l / (v_w * 7.)) - r) * -5.;                     // paint piles up along the edges of a stroke
  float l = v_lit.x * (.55 * up + .62 * ridge) + v_lit.y * .22 * (x - .5); vec3 c = v_c * (1. + .30 * l + .12 * r); c += (DAY ? .11 : .055) * pow(sat(l * .8), 2.);
  c = DAY ? c * mix(vec3(1), u_paper / max(u_paper.r, .01), .7) : c; if (u_lit < .5) c.b *= .9; a = sat(a); o = vec4((mix(ground(), c, u_fade) * power() + grain()) * a, a);
}` }] },

    /* ── Afterglow ── only colour. Light wells up in one place, spreads, cools and sinks away */
    afterglow: { fs: (KIT + PIX + `
vec3 stop3(float k) { return DUSK[int(mod(k + floor(u_seed), float(STOPS)))] * (DAY ? vec3(1., 1.1, 1.1) : vec3(1.)) + (DAY ? vec3(0.) : vec3(0.)); }
vec3 ramp(float x) { float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); vec3 a = stop3(i), b = stop3(i + 1.), c = mix(a, b, f); float want = mix(length(a.yz), length(b.yz), f); c.yz *= min(1.5, mix(1., want / max(length(c.yz), 1e-3), .55)); return c; }
void main() {
  vec2 V = VIEW, q = (here() + u_orb - .5 * V) / sqrt(V.x * V.y); float T = u_t;
  vec2 at = vec2(.42 * V.x, .42 * V.y) / sqrt(V.x * V.y) * vec2(sin(T * .019 + u_seed), sin(T * .0147 + u_seed * 1.7)), d = q - at;
  d += .16 * vec2(gn(q * 1.1 + T * .018), gn(q * 1.1 - T * .016 + 9.)) + .06 * vec2(gn(q * 2.3 - T * .02 + 4.), gn(q * 2.3 + T * .024));
  float turn = T * .013 + u_seed, sq = .5 + .5 * sin(T * .011); vec2 r = rot(turn) * d; float round2 = length(r * vec2(1., 1.25)), flat1 = abs(r.y + .25) * 1.25, f = mix(round2, flat1, .15 + .7 * sq);       // now a sun, now a horizon
  vec3 c = ramp(f * 4.6 - T * .036 + 400. + .35 * gn(q * 1.2 - T * .012 + 50.));                  // new colours are born in the middle and travel outwards
  if (DAY) c = vec3(mix(c.x, .90, .70) + .05 * exp(-f * f * 9.), c.yz * .78); else c.x = clamp(c.x * mix(1.12, .50, smoothstep(.05, 1.05, f)) , .02, .9);
  vec3 k = lch(c.x, length(c.yz), atan(c.z, c.y + 1e-5)); k += (h21(gl_FragCoord.xy * .73 + 7.3 * mod(u_frame, 11.)) - .5) * (DAY ? .016 : .020);          // a breath of film grain
  done(DAY ? k * mix(vec3(1), u_paper / max(u_paper.r, .01), .85) : k);
}`).replace('vec3 stop3', DUSK_GLSL + '\nvec3 stop3') },

    /* ── Apex ── racing cars from a helicopter. They draw level, touch wheels, and the sparks fly */
    apex: {
      fs: KIT + '#define ZOOM U\n' + PIX + TRACK + `
float box(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
// a car, nose to the right, 112 long: wings, wheels, pods, halo
void car(inout vec3 c, vec2 q, float id, float steer, float brake, vec2 sun) {
  if (abs(q.x) > 74. || abs(q.y) > 40.) return; float m = abs(q.y); vec2 a = vec2(q.x, m);
  vec3 body = livery(id) * .86, trim = mod(id, 3.) < 1. ? vec3(.86) : mod(id, 3.) < 2. ? vec3(.06, .065, .08) : livery(id + 3.) * .8, dark = vec3(.035, .037, .045); float shine = DAY ? 1. : .85;
  float tyres = 9.; for (int i = 0; i < 2; i++) { vec2 w = a - (i == 0 ? vec2(33., 19.5) : vec2(-34., 20.)); if (i == 0) w = rot(steer * (q.y > 0. ? 1. : -1.)) * w; tyres = min(tyres, box(w, i == 0 ? vec2(8.6, 4.) : vec2(9.2, 5.2), 1.8)); }
  over(c, dark * .4, cover(min(min(seg(a, vec2(31., 4.), vec2(33., 17.)), seg(a, vec2(36., 4.), vec2(34., 17.))), min(seg(a, vec2(-32., 5.), vec2(-34., 16.)), seg(a, vec2(-26., 6.), vec2(-34., 16.)))) - .8));
  over(c, dark + .05 * smoothstep(3., 0., abs(mod(q.x + u_t * 300., 5.) - 2.5)), cover(tyres)); { vec2 w = a - vec2(a.x > 0. ? 33. : -34., 20.); over(c, mix(vec3(.85, .12, .10), vec3(.95, .80, .15), step(.5, h11(id * 3.)))*.8, .7 * cover(abs(abs(w.y) - 2.6) - .35) * cover(abs(w.x) - 7.)); }
  float floor0 = box(a - vec2(-7., 0.), vec2(27., 15.5), 5.); over(c, dark * 1.2, cover(floor0));
  float nose = m - mix(2.6, 6.4, sat((56. - q.x) / 34.)); nose = max(nose, max(q.x - 56., 18. - q.x));
  float pod = m - (14. - 9.5 * smoothstep(-8., -36., q.x) - 7.5 * smoothstep(10., 22., q.x)); pod = max(pod, max(q.x - 21., -42. - q.x));
  float d = min(nose, pod); vec3 k = mix(body, trim, smoothstep(.5, -.5, m - 2.2 - 2. * smoothstep(0., -30., q.x))); k = mix(k, trim, step(9.5, m) * step(-12., q.x) * step(q.x, 6.));
  float round0 = sat(1. - m / 14.); k *= .74 + .34 * round0 + .22 * smoothstep(-6., 6., dot(vec2(0., q.y), -sun)) * shine; k += .25 * shine * bell((m - 4.5) * .8) * step(-34., q.x); over(c, k, cover(d));
  float fw = box(a - vec2(53. - .10 * m, 11.), vec2(4.6, 11.5), 1.5); over(c, mix(trim, body, step(.5, fract((q.x + .1 * m) * .22))) * (.9 + .1 * shine), cover(fw)); over(c, dark, cover(box(a - vec2(52., 22.3), vec2(6.4, .9), .5)));
  float rw = box(a - vec2(-50., 0.), vec2(5., 15.5), 1.); over(c, mix(body, dark, step(.8, fract(q.x * .2 + .1))) * (.86 + .2 * shine), cover(rw)); over(c, trim * .8, cover(box(a - vec2(-49., 15.6), vec2(7.5, .9), .4)));
  over(c, dark, cover(length((q - vec2(6., 0.)) / vec2(1.5, 1.)) * 1. - 5.4)); vec3 helm = livery(id * 2. + 3.); over(c, helm * (.8 + .3 * smoothstep(3., -3., dot(q - vec2(3., 0.), sun))), cover(length(q - vec2(3.5, 0.)) - 3.5)); over(c, dark, cover(box(q - vec2(5.6, 0.), vec2(.8, 2.3), .4)));
  over(c, dark * 1.6, cover(min(abs(length((q - vec2(6., 0.)) / vec2(1.35, 1.)) - 6.3) - .75, max(abs(q.y) - .7, abs(q.x - 15.) - 2.))));
  float lamp = exp(-dot(q - vec2(-57., 0.), q - vec2(-57., 0.)) / 22.); c += vec3(1., .07, .04) * lamp * (.5 + .9 * step(.5, fract(u_t * 3.1 + id * .37)) + brake);
}
void main() {
  vec2 p = here(), w = world(p), sun = rot(-heading()) * normalize(vec2(.7, -.55)); float s = w.x, y = w.y, lat = abs(y), px = 1. / u_s / U, smear = 1.;
  // everything on the ground is a little smeared, the way a fast picture is
  vec2 g = vec2(s * .10, y); float grass = gn(vec2(s / 150., y / 34.)) + .6 * gn(vec2(s / 46., y / 8.)) + .5 * gn(vec2(s / 24., y / 2.6)); vec3 turf = (DAY ? vec3(.30, .36, .18) : vec3(.20, .25, .14)) * (1. + .34 * grass); turf *= .93 + .14 * step(.5, fract(s / 460. + .002 * y));
  float side = y > 0. ? 1. : -1., edge = W0 + 16., run = edge + 90. + 60. * gn(vec2(s / 900., side * 4.)) + 110. * smoothstep(.1, .5, gn(vec2(s / 1600., side * 9.)));
  vec3 c = turf; vec3 gravel = vec3(.66, .58, .45) * (.90 + .16 * gn(vec2(s / 30., y / 5.)) + .12 * gn(vec2(s / 12., y / 2.)) ); over(c, gravel, smoothstep(3., -3., lat - run) * step(.0, gn(vec2(floor(s / 2600.), side * 3.)) + .25));
  vec3 apron = mix(vec3(.13, .30, .46), vec3(.55, .13, .12), step(.0, gn(vec2(floor(s / 2600.) * 1.7, side * 7.)))); over(c, apron * (.9 + .15 * gn(vec2(s / 90., y / 6.))), smoothstep(1.5, -1.5, lat - edge - 34.));
  over(c, vec3(.92), cover(abs(lat - edge - 34.) - 1.6));
  float rub = exp(-pow((y - racing(s)) / 26., 2.)), grit = gn(vec2(s / 60., y / 2.4)) + .6 * gn(vec2(s / 14., y / 1.1)); vec3 road = vec3(.235, .238, .25) * (1. + .09 * grit + .16 * gn(vec2(s / 420., y / 50.))); road *= 1. - .36 * rub * (.8 + .5 * gn(vec2(s / 300., y / 5.)));
  for (int i = 0; i < 2; i++) { float fi = float(i), z = floor(s / 1900. + fi * .5), b = racing(s) + 26. * gn(vec2(s / 260., z)) + (h11(z + fi) - .5) * 60.; road *= 1. - .40 * (cover(abs(abs(y - b) - 17.) - 3.2)) * smoothstep(.42, .30, abs(fract(s / 1900. + fi * .5) - .5)) * step(.45, h11(z * 3.1 + fi)); }     // where somebody braked too late
  over(c, road, smoothstep(1., -1., lat - W0)); over(c, vec3(.93), cover(abs(lat - W0 + 5.) - 1.9));
  float bend0 = smoothstep(.00022, .0005, abs(bendK(s))), kerb = fract(s / 46.), stripe = smoothstep(.5 - .13, .5 + .13, abs(kerb - .5) * 2.); over(c, mix(vec3(.86, .12, .11), vec3(.94), stripe) * (.95 + .08 * gn(vec2(s / 9., y / 3.))), cover(abs(lat - W0 - 7.) - 7.) * bend0);
  float gs = mod(s, 5200.); if (gs < 300.) { float gq = abs(gs - 60.); over(c, vec3(.95), cover(abs(gs - 60.) - 3.) * step(lat, W0)); vec2 ch = floor(vec2(gs - 100., y) / 9.); over(c, vec3(mod(ch.x + ch.y, 2.) * .9 + .04), step(100., gs) * step(gs, 127.) * step(lat, W0)); }
  // a wall of tyres, a fence, and people on the banks: a thousand coloured dots
  float wall = edge + 210. + 40. * sin(s / 1700.); over(c, mix(vec3(.90), vec3(.12, .25, .60), step(.5, fract(s / 240.))) * (.9 + .1 * gn(vec2(s / 80., y / 3.))), cover(abs(lat - wall) - 4.)); c *= 1. - .35 * smoothstep(26., 0., (lat - wall) * (dot(vec2(0., side), sun) > 0. ? 1. : -1.)) * step(0., (lat - wall) * (dot(vec2(0., side), sun) > 0. ? 1. : -1.));
  float stand = smoothstep(-.05, .05, gn(vec2(s / 1500., side * 11.)) ); if (lat > wall + 26. && lat < wall + 190. && stand > 0.) { vec2 f = vec2(s / 8.5, (lat - wall) / 9.), id = floor(f); float h = h21(id + side * 50.); vec2 o = fract(f) - .5; over(c, vec3(.40, .41, .44) * (.8 + .25 * step(.5, fract(f.y))), stand); over(c, livery(floor(h * 40.)) * (DAY ? .9 : .7), step(.16, h) * smoothstep(.46, .30, length(o * vec2(.55, 1.))) * stand); }
  else if (lat > wall + 60.) { vec2 f = vec2(s, y) / 120., id = floor(f); vec2 h = h22(id + 3.); vec2 q = (fract(f) - .5 - (h - .5) * .4) * 120.; float R = 26. + 24. * h.x; if (h.y < .62) { vec2 o = q - sun * R * .8; c *= 1. - .5 * smoothstep(8., -8., length(o) - R); float e = length(q) - R * (.9 + .2 * gn(vec2(atan(q.y, q.x) * 2., h.x * 9.))), t = gn(q / 9. + h * 9.) + .6 * gn(q / 4.); over(c, mix(vec3(.06, .12, .06), vec3(.34, .44, .17), sat(.5 - .5 * dot(q, sun) / R + .5 * t)), smoothstep(1.5, -1.5, e)); } }
  if (!DAY) {                                                                             // floodlights along the track, and the dark behind them
    float f = exp(-pow(max(lat - W0 - 60., 0.) / 210., 1.5)) * (.86 + .14 * sin(s / 210.)); c *= mix(vec3(.055, .075, .14), vec3(.78, .80, .86), f); }
  float soft = DAY ? .55 : .30;
  for (int i = 0; i < 8; i++) { vec4 k = racer(i); vec2 q = vec2(s, y) - k.xy; if (abs(q.x) > 130. || abs(q.y) > 90.) continue; q = rot(k.z) * q; vec2 sh = q - rot(k.z) * sun * 9.; c *= 1. - soft * smoothstep(3., -3., min(box(sh, vec2(54., 14.), 6.), min(box(vec2(abs(sh.x + .5) - 33., abs(sh.y) - 19.), vec2(9., 5.), 2.), box(sh - vec2(1., 0.), vec2(56., 20.), 8.) + 5.))); }
  for (int i = 0; i < 8; i++) { vec4 k = racer(i); vec2 q = vec2(s, y) - k.xy; if (abs(q.x) > 130. || abs(q.y) > 90.) continue; car(c, rot(k.z) * q, float(i), k.w * .25, 0., rot(k.z) * sun); }
  for (int i = 0; i < 4; i++) { vec2 at; float hot = touch(i, u_t, at); vec2 q = vec2(s, y) - at; c += vec3(1., .62, .25) * hot * (exp(-dot(q, q) / 5200.) * .34 + exp(-dot(q, q) / 300.) * .9) * (DAY ? .7 : 1.); }
  done(finish(c));
}`,
      grid: (w, h, px) => [1, px < 1e5 ? 400 : 2600],
      over: [{ verts: 4, vs: KIT + TRACK + `
uniform float u_cols, u_rows; uniform int u_base;
out vec2 v_q; out float v_a, v_hot, v_r, v_l;
void main() {
  float i = float(gl_InstanceID + u_base); int pair = int(mod(i, 5.)); vec2 h = h22(vec2(i, 3.1)), g = h22(vec2(i, 9.7)), at; float life = mix(.35, 1.25, h.x * h.x), T = life * 1.0, cy = u_t / T + g.x, k = floor(cy), age = (cy - k) * T, born = u_t - age; vec2 j = h22(vec2(i, k));
  float on; vec2 v0;
  if (pair < 4) { on = touch(pair, born, at); v0 = vec2(-SPEED * mix(.10, .75, j.x), (j.y - .5) * 330.); }
  else { int n = int(floor(h.y * 8.)); vec4 r = racerAt(n, born); at = r.xy + rot(-r.z) * vec2(-46., (j.y - .5) * 16.); on = .85 * step(.80, h11(float(n) * 3.3 + floor(born * .62))) * step(j.x, .7); v0 = vec2(-SPEED * mix(.25, .8, j.x), (j.y - .5) * 120.); }        // the plank scrapes the road
  gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_a = v_hot = v_r = v_l = 0.; if (on < .05 || (j.x + j.y) * .5 > .35 + on) return;
  // at is on the road; the camera has moved on since
  float drag = (1. - exp(-2.2 * age)) / 2.2; vec2 w = at + (vec2(SPEED, 0.) + v0) * drag, vel = (vec2(SPEED, 0.) + v0) * exp(-2.2 * age) - vec2(SPEED, 0.);
  w.y += 26. * gn(vec2(i, age * 3.)) * age; vec2 a = screen(w), b = screen(w - vel * .030), dir = normalize(a - b + 1e-4); float len = length(a - b) * .5, r = mix(1.0, 2.1, j.y) * U * (1. - .5 * age / life) + .35; vec2 c = corner(); 
  v_q = vec2(c.x * (len + r * 3.), c.y * r * 3.); v_r = r; v_hot = age / life; v_a = on * pow(1. - age / life, .8); gl_Position = place((a + b) * .5 + dir * v_q.x + vec2(-dir.y, dir.x) * v_q.y); v_l = len;
}`, fs: SPARK }] },

    /* ── Flint ── two stones drift towards each other in the dark, strike, and light up the room */
    flint: {
      fs: KIT + PIX + CLASH + `
// a stone: rough, lit from above, and by its own sparks when it strikes
float shape(vec2 q, float k) { float a = atan(q.y, q.x); return 1. + .16 * gn(vec2(cos(a), sin(a)) * 1.4 + k * 7.) * 2. + .05 * gn(vec2(cos(a), sin(a)) * 4.5 + k); }
void stone(inout vec3 c, vec2 p, vec2 at, float R, float spin, float k, float hot, vec2 hit, float alpha) {
  vec2 q = (p - at) / R; float d0 = length(q); if (d0 > 1.5) return; vec2 w = rot(spin) * q; float R0 = shape(w, k), d = d0 / R0; if (d > 1.04) return;
  float e = .02; vec3 n = vec3(q / R0, sqrt(max(.0, 1. - d * d))); vec2 tx = w * (1.6 + .5 * d * d); 
  #define ROUGH(o) (gn((tx + o) * 1.7 + k * 5.) + .55 * gn((tx + o) * 4.1 + k) + .32 * gn((tx + o) * 9.7) + .20 * gn((tx + o) * 23.) + .10 * gn((tx + o) * 51.))
  float f = ROUGH(vec2(0)); vec2 g = vec2(ROUGH(vec2(e, 0)) - f, ROUGH(vec2(0, e)) - f) / e; g = rot(-spin) * g; n = normalize(n - vec3(g * .17, 0.));
  float facet = smoothstep(.10, .5, gn(tx * 2.3 + 30.)); vec3 base = mix(DAY ? vec3(.30, .295, .30) : vec3(.15, .152, .165), DAY ? vec3(.47, .44, .41) : vec3(.25, .235, .23), sat(.5 + f)) * (1. - .25 * facet);
  float key = sat(dot(n, normalize(vec3(-.45, .75, .50)))), edge = pow(1. - n.z, 3.); vec3 s = base * ((DAY ? .42 : .12) + key * (DAY ? .95 : 1.25)) + vec3(.55, .70, 1.) * edge * sat(n.y * .7 + .5) * (DAY ? .10 : .34) + vec3(1.) * pow(sat(dot(n, normalize(vec3(-.3, .6, .9)))), 22.) * (DAY ? .10 : .07);
  vec2 l = (hit - p) / R; float ld = length(l); s += base * vec3(1., .52, .20) * hot * 7. * sat(dot(n, normalize(vec3(l, .35)))) / (1. + ld * ld * 2.2);
  s += vec3(1.6, .50, .12) * hot * exp(-ld * ld * 9.) * (1. + f) + vec3(1., .22, .04) * smoothstep(.05, .0, abs(gn(tx * 2.1 + 9.)) ) * hot * exp(-ld * 1.3) * .8;       // the place where they met glows on
  over(c, s, smoothstep(1. + 1.2 / R, 1. - 1.2 / R, d) * alpha);
}
void main() {
  vec2 V = VIEW, p = here(); float ground = FLOOR; vec3 c; vec2 q = (p - V * .5) / sqrt(V.x * V.y);
  float fl = smoothstep(34. * U, -30. * U, p.y - ground), deep = sat((ground - p.y) / ground);
  c = DAY ? mix(vec3(.90, .885, .86), vec3(.70, .70, .71), smoothstep(.1, .95, length(q - vec2(-.16, .16)))) : vec3(.085, .090, .115) * exp(-dot(q - vec2(-.1, .2), q - vec2(-.1, .2)) * 3.);
  float dusty = fbm(p / (330. * U) + vec2(u_t * .012, -u_t * .008)); c += (DAY ? -.015 : .007) * dusty;
  c = mix(c, DAY ? mix(vec3(.80, .79, .775), vec3(.60, .595, .59), deep) * (1. + .03 * gn(p / (3. * U)) + .05 * gn(p / (60. * U) * vec2(1., 4.))) : vec3(.040, .042, .052) * (1. - .5 * deep) * (1. + .4 * gn(p / (70. * U) * vec2(1., 4.)) + .25 * gn(p / (4. * U))), fl);
  for (int i = 0; i < 2; i++) {
    Clash k = clash(i, u_t); float hot = k.hot; vec2 l = p - k.at; float r2 = dot(l, l) / (U * U);
    vec3 fire = vec3(1., .50, .17); c += fire * hot * ((DAY ? .10 : .26) * exp(-r2 / 90000.) + (DAY ? .4 : .55) * exp(-r2 / 5200.)) ;
    if (fl > 0.) { vec2 f = vec2(p.x - k.at.x, (p.y - ground) * 3.2) / U; c += (DAY ? .25 : .50) * fl * fire * hot * exp(-dot(f, f) / 110000.) * (1. + .5 * gn(p / (9. * U) * vec2(1., 3.)));
      vec2 m = vec2(p.x, 2. * ground - p.y); for (int j = 0; j < 2; j++) { vec2 o = j == 0 ? k.a : k.b; float R = (j == 0 ? k.ra : k.rb); vec2 z = vec2((p.x - o.x) / R, (p.y - ground + .05 * R + deep * 60. * U) / (R * .28)); c *= 1. - (DAY ? .42 : .5) * fl * exp(-dot(z, z) * .9) * k.there; } }       // soft shadows underneath
    // smoke that hangs where they met
    float since = k.age; if (since > 0.) { vec2 z = (p - k.at - vec2(0., 26. * since * U)) / (U * (70. + 46. * since)); z += .55 * vec2(gn(z * 1.3 + k.id + since * .1), gn(z * 1.3 + 7. - since * .08)); float a = exp(-dot(z, z) * 1.5) * smoothstep(0., .5, since) * exp(-since * .55) * (.55 + .8 * n01(z * 2.1 + since * .2)); c = mix(c, DAY ? vec3(.62, .60, .59) : vec3(.11, .10, .105) + fire * hot * .5, a * .55); }
    stone(c, p, k.a, k.ra, k.sa, k.id, hot, k.at, k.there); stone(c, p, k.b, k.rb, k.sb, k.id + 3.7, hot, k.at, k.there);
    c += vec3(1.5, 1.15, .75) * k.flash * (exp(-r2 / 240.) * 2. + .35 * exp(-r2 / 6000.));
  }
  done(finish(c));
}`,
      grid: (w, h, px) => [1, px < 1e5 ? 400 : 2600],
      over: [{ verts: 12, vs: KIT + CLASH + `
uniform float u_cols, u_rows; uniform int u_base;
out vec2 v_q; out float v_a, v_hot, v_r, v_l;
vec2 fly(vec2 v, float drag, float t, vec2 at, out float fell) {                        // thrown, slowed by the air, pulled down, and off the floor again
  float e = (1. - exp(-drag * t)) / drag; vec2 p = at + v * e; p.y -= 330. * U * (t - e) / drag; fell = 0.; float h = p.y - FLOOR; if (h < 0.) { p.y = FLOOR + -h * .24 * exp(min(0., h / (60. * U)) * 1.2); p.y -= 0.; fell = 1.; } return p;
}
void main() {
  float i = float(gl_InstanceID + u_base); Clash k = clash(int(mod(i, 2.)), u_t); vec2 h = h22(vec2(i, k.id * 3.)), g = h22(vec2(k.id, i * 1.3)); float life = mix(.5, 3.4, pow(h.x, 2.6)), late = g.x < .16 ? g.y * .9 : .0, age = k.age - late;
  gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_a = v_hot = v_r = v_l = 0.; if (age <= 0. || age > life) return;
  float an = k.tilt + 1.5708 + (g.x < .5 ? 0. : 3.1416) + (h.y - .5) * mix(2.2, 3.1, g.y * g.y), sp = mix(140., 1350., pow(g.y, 1.7)) * U * (late > 0. ? .35 : 1.); vec2 v = sp * vec2(cos(an), sin(an)) + vec2(0., 90. * U); float drag = mix(1.1, 2.9, fract(h.y * 7.)), f;
  float s = float(gl_VertexID / 2) / 5., side = float(gl_VertexID & 1) * 2. - 1., trail = min(age, mix(.05, .16, h.x)), t = age - trail * (1. - s); vec2 a = fly(v, drag, t, k.at, f), b = fly(v, drag, t + .012, k.at, f), dir = normalize(b - a + vec2(1e-4, 0.));
  float r = mix(.75, 1.9, fract(h.x * 13.)) * U * (1. - .55 * age / life) + .35, wide = r * 3.; v_q = vec2(0., side * wide); v_r = r; v_hot = sat(age / life * .9 + (1. - s) * .25); v_a = pow(1. - age / life, .7) * s * s * (.75 + .25 * sin(u_t * 40. + i)) * mix(1., .55, f);
  gl_Position = place(a + vec2(-dir.y, dir.x) * side * wide);
}`, fs: SPARK }] },

    /* ── Hanabi ── fireworks over a bay. The Japanese word is made of fire and flower */
    hanabi: {
      fs: KIT + PIX + SHELLS + `
void main() {
  vec2 V = VIEW, p = here(); float shore = SHORE, M = sqrt(V.x * V.y); bool sea = p.y < shore; float deep = (shore - p.y) / shore; vec2 q = p;
  if (sea) { float z = 1. / (deep + .06); q.y = shore + (shore - p.y) * LOW; q.x += (gn(vec2(p.x / (26. * U) / sqrt(z), z * 9. - u_t * .5)) + .5 * gn(vec2(p.x / (11. * U) / sqrt(z), z * 23. + u_t * .8))) * (4. + 40. * deep) * U; }
  float up = (q.y - shore) / (V.y - shore), m = sin(u_hue) * .5 + .5;
  vec3 hi = DAY ? mix(vec3(.30, .38, .68), vec3(.36, .30, .62), m) : vec3(.010, .014, .042), lo = DAY ? mix(vec3(1., .70, .52), vec3(.98, .60, .60), m) : mix(vec3(.105, .075, .15), vec3(.060, .095, .155), m);
  vec3 c = mix(lo, hi, pow(sat(up), DAY ? .8 : .5)); float cl = smoothstep(.0, .8, fbm(vec2(q.x / (560. * U) + u_t * .004, up * 4.4 + u_seed))); c = mix(c, DAY ? vec3(1., .88, .82) : lo * 1.25, cl * (DAY ? .5 : .35) * smoothstep(1.1, .3, up));
  if (!DAY && !sea) c += stars(p + u_orb + vec2(u_t * .8, 0.), .4) * .6 * smoothstep(.1, .5, up);
  // every burst lights the air and the smoke of the ones before it
  float smoke = n01(q / (170. * U) + vec2(-u_t * .05, u_t * .012)) * n01(q / (64. * U) + vec2(-u_t * .08, 3.));
  for (int i = 0; i < SHELLN; i++) { Shell s = shell(i, u_t); if (s.age < 0.) continue; vec2 d = (q - s.at - vec2(26. * s.age, -10. * s.age) * U) / U; float r2 = dot(d, d), on = exp(-s.age * 1.15); c += tint(s, .4) * on * ((DAY ? .10 : .20) * exp(-r2 / 90000.) + .30 * smoke * exp(-r2 / 30000.) * (DAY ? .6 : 1.)) + (DAY ? vec3(.5) : vec3(.9, .9, .85)) * exp(-s.age * 16.) * exp(-r2 / 900.);
    c = mix(c, DAY ? vec3(.93, .84, .84) : vec3(.045, .045, .06), .34 * smoke * smoothstep(.4, 2., s.age) * exp(-s.age * .28) * exp(-r2 / 26000.)); }
  // far hills, and a town along the water
  float x = p.x / M + u_t * .0012 + u_seed; for (int i = 0; i < 2; i++) { float fi = float(i), top = shore + M * (.050 - .026 * fi + (.050 - .02 * fi) * gn(vec2(x * (2.1 + fi), fi * 7.)) + .008 * gn(vec2(x * 15., fi)));
    if (i == 1) { float tx = x * 74., ti = floor(tx), town = smoothstep(-.1, .2, gn(vec2(x * 2.2, 50.))); top = max(top, shore + M * (.008 + .034 * h11(ti) * h11(ti * 1.7 + 3.)) * town * step(.10, fract(tx))); }
    vec3 k = DAY ? mix(vec3(.52, .47, .62), vec3(.30, .30, .44), fi) : mix(vec3(.022, .022, .042), vec3(.007, .008, .016), fi); over(c, k, cover(q.y - top)); 
    if (i == 1) { vec2 w = vec2(x * 74. * 5., (q.y - shore) / M * 340.), id = floor(w); float h = h21(id); if (q.y < top && h < (DAY ? .10 : .22) * smoothstep(-.1, .2, gn(vec2(x * 2.2, 50.)))) { vec2 f = abs(fract(w) - .5); c += vec3(1., .74, .38) * (DAY ? .35 : .65) * step(max(f.x, f.y), .30) * (.4 + .6 * h11(h * 90.)) ; } } }
  if (sea) { float fres = .50 + .38 * exp(-deep * 5.); c = mix(DAY ? hi * .62 : vec3(.004, .007, .018), c, fres); float gl = gn(vec2(p.x / (30. * U), (1. / (deep + .05)) * 14. - u_t * .6)); c *= 1. + .25 * gl; c = mix(c, lo * (DAY ? 1. : .8), .35 * exp(-deep * 60.)); }
  done(finish(c));
}`,
      grid: (w, h, px) => [1, px < 1e5 ? 1440 : 6000],
      over: [0, 1].map(mirror => ({ verts: 10, vs: KIT + SHELLS + `
uniform float u_cols, u_rows; uniform int u_base; const float MIRROR = ${mirror}.;
out vec2 v_q; out vec3 v_c; out float v_a, v_r;
void main() {
  float i = float(gl_InstanceID + u_base); int n = int(mod(i, float(SHELLN))); float j = floor(i / float(SHELLN)), many = u_rows / float(SHELLN); Shell s = shell(n, u_t); vec2 h = h22(vec2(j, s.id)), g = h22(vec2(s.id, j * 1.7)); 
  gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_c = vec3(0); v_a = v_r = 0.; float S = float(gl_VertexID / 2) / 4., side = float(gl_VertexID & 1) * 2. - 1.;
  vec2 a, b; float r = 1.25 * U + .5, life = s.life * mix(.72, 1.1, h.x), al; vec3 k;
  if (s.age < 0.) {                                                                     // still climbing: one spark and the dust behind it
    if (j > 0.) return; float t = max(0., s.age + RISE - .30 * (1. - S)); a = climb(s, t); b = climb(s, t + .02); al = S * S * .55; k = vec3(1., .80, .52); r *= .9;
  } else {
    if (s.age > life) return; float z = (j + .5) / many * 2. - 1., an = j * 2.39996 + s.id; vec3 d = vec3(sqrt(1. - z * z) * vec2(cos(an), sin(an)), z); float sp = s.size * mix(.93, 1.05, g.x), part = 0.;
    if (s.kind == 1) { float w = s.id; d = vec3(cos(an), sin(an) * .34, sin(an) * .94); d.xy = rot(w) * d.xy; if (j > many * .55) { d = vec3(sqrt(1. - z * z) * vec2(cos(an), sin(an)), z); sp *= .42; part = 1.; } }                // a ring around a heart
    if (s.kind == 2) sp *= .96; if (s.kind == 3) { if (j > 220.) return; float arm = mod(j, 13.); an = arm * TAU / 13. + s.id; d = vec3(cos(an), sin(an), 0.) + vec3(g - .5, 0.) * .10; sp *= 1.12 * mix(.82, 1., h.y); }      // a palm
    if (s.kind == 4 && mod(j, 3.) < 1.) { sp *= .55; part = 1.; }
    float trail = s.kind == 2 ? .85 : s.kind == 3 ? .5 : .30 + .22 * h.y; trail = min(trail, s.age); float t = s.age - trail * (1. - S), drag = s.kind == 2 ? 1.5 : 2.1, e = (1. - exp(-drag * t)) / drag, e2 = (1. - exp(-drag * (t + .02))) / drag, fall = (s.kind == 2 ? 62. : 46.) * U;
    a = s.at + d.xy * sp * e - vec2(0., fall * (t - e) / drag * 2.) + vec2(7. * t * U, 0.); b = s.at + d.xy * sp * e2 - vec2(0., fall * (t + .02 - e2) / drag * 2.) + vec2(7. * (t + .02) * U, 0.);
    float f = s.age / life, tw = s.kind == 2 || f > .62 ? .55 + .45 * sin(u_t * (22. + 20. * h.y) + j) : 1.; al = pow(1. - f, .95) * pow(S, 1.5) * smoothstep(.0, .35, s.age + .08) * 1.35 * mix(1., tw, 1. - u_calm); k = mix(tint(s, part), vec3(1., .97, .88), .75 * exp(-s.age * 5.)); if (s.kind == 2) k = mix(k, vec3(1., .58, .22), f); r *= mix(1.25, .7, f) * mix(.45, 1., sat(s.age * 1.4)); al *= mix(.35, 1., sat(s.age * 1.6));
  }
  if (MIRROR > .5) { float sh = SHORE; a.y = sh - (a.y - sh) / LOW; if (a.y > sh) al = 0.; float dp = max(0., sh - a.y) / sh; a.x += (gn(vec2(a.x / (40. * U), a.y / (7. * U) + u_t * 1.1)) * (5. + 34. * dp)) * U; b = a + vec2(.0, -1.); al *= .62; r *= 1.5; } else if (a.y < SHORE) al = 0.;
  vec2 dir = normalize(b - a + vec2(1e-4, 0.)); float wide = r * 3.2; v_q = vec2(0., side * wide); v_r = r; v_c = k; v_a = al; gl_Position = place(a + vec2(-dir.y, dir.x) * side * wide);
}`, fs: KIT + PIX + `
in vec2 v_q; in vec3 v_c; in float v_a, v_r;
void main() { float d = abs(v_q.y) / v_r, core = exp(-d * d * 1.6), halo = exp(-d * 1.5) * .28; vec3 c = mix(v_c, vec3(1.), .55 * core) * (core + halo) * v_a * 1.25; if (DAY) c = mix(mix(v_c, vec3(dot(v_c, vec3(.33))), -.5) * vec3(1., .88, .95), vec3(1.), .62 * core * core) * sat((core + halo) * v_a * 1.3); if (u_lit < .5) c.b *= .9; o = vec4(max(c, 0.) * u_fade * power(), DAY ? sat((core + halo) * v_a * 1.3) * u_fade : 0.); }` })) },

    /* ── Jubilee ── for no reason at all, every now and then: confetti */
    jubilee: {
      fs: KIT + PIX + `
void main() {
  vec2 V = VIEW, p = here(), q = (p - .5 * V) / sqrt(V.x * V.y); float h = u_hue, T = u_t; vec2 w = q + .25 * vec2(gn(q * 1.2 + T * .02), gn(q * 1.2 - T * .018 + 7.));
  vec3 c = DAY ? mix(lch(.965, .022, h), lch(.90, .050, h + 1.5), smoothstep(-.5, .6, w.y + .4 * w.x)) : mix(lch(.17, .045, h + 3.6), lch(.085, .03, h + 4.6), smoothstep(-.45, .6, w.y - .3 * w.x));
  for (int i = 0; i < 16; i++) {                                                          // lights of a party, far out of focus
    float fi = float(i); vec2 g = h22(vec2(fi, 5.) + floor(u_seed)), at = (fract(g + vec2(.0021, .0013) * T * (1. + g.yx)) * 1.3 - .15) * V; float R = (26. + 62. * g.x * g.y * 2.) * U, d = length(p - at);
    float disc = smoothstep(R, R - 5. * U, d) * (.62 + .38 * smoothstep(R * .4, R, d)), on = .55 + .45 * sin(T * (.16 + .2 * g.x) + g.y * TAU); c += (DAY ? .085 : .085) * (DAY ? vec3(1.) : lch(.72, .13, h + g.y * 5.)) * disc * on; }
  c += (h21(gl_FragCoord.xy + 3.1 * mod(u_frame, 7.)) - .5) * .012; done(finish(c));
}`,
      grid: (w, h, px) => [1, px < 1e5 ? 420 : 1700], bands: 1,
      over: [{ verts: 4, vs: KIT + `
uniform float u_cols, u_rows; uniform int u_base;
out vec2 v_q; out vec3 v_c; out float v_a, v_soft, v_l; flat out float v_k; flat out vec2 v_size;
// six poppers; each goes off when it likes
void main() {
  float i = float(gl_InstanceID + u_base), n = mod(i, 6.), depth = i / u_rows; vec2 h = h22(vec2(i, 1.7)), g = h22(vec2(i, 8.3)), e = h22(vec2(i, 21.));
  float T = 21. + 3.7 * n, cy = u_t / T + h11(n + floor(u_seed)), k = floor(cy), age = (cy - k) * T - 7. * h11(k * 3.1 + n); gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_c = vec3(0); v_a = v_soft = v_l = v_k = 0.; v_size = vec2(1.);
  if (age < 0.) return; vec2 r = h22(vec2(k, n) + 9.); float from = r.x < .36 ? 0. : r.x < .72 ? 1. : 2.; float z = mix(1.9, .62, depth);                            // the last ones painted are the closest
  vec2 at = from < .5 ? vec2(-.02 * VIEW.x, VIEW.y * (.05 + .35 * r.y)) : from < 1.5 ? vec2(1.02 * VIEW.x, VIEW.y * (.05 + .35 * r.y)) : vec2(VIEW.x * (.25 + .5 * r.y), -20. * U);
  float an = (from < .5 ? .92 : from < 1.5 ? 2.22 : 1.57) + (h.x - .5) * 1.15, sp = mix(900., 3900., pow(h.y, .8)) * U * (from > 1.5 ? .9 : 1.) * sqrt(VIEW.y / (1000. * U) + .0); vec2 v = sp * vec2(cos(an), sin(an)); float drag = mix(2.4, 3.6, g.x), t = age, w = (1. - exp(-drag * t)) / drag;
  float term = mix(46., 105., g.y) * U; vec2 p = at + v * w - vec2(0., term * (t - w) * .85); float sway = smoothstep(.5, 2.5, t); p += sway * vec2(26. * sin(t * (1.1 + e.x) + e.y * TAU) + 30. * gn(vec2(t * .25, i * .37)), 9. * sin(t * (2.2 + 2. * e.x) + e.y * TAU)) * U;
  p = VIEW * .5 + (p - VIEW * .5) / mix(1., z, .35); float scale = U / z; if (p.y < -40. * U || p.y > VIEW.y + 300. * U) return;
  v_k = e.x < .70 ? 0. : e.x < .90 ? 1. : e.x < .945 ? 2. : 3.; v_size = (v_k < .5 ? vec2(8.5, 5.4) : v_k < 1.5 ? vec2(5.6) : v_k < 2.5 ? vec2(27., 9.) : vec2(8.)) * scale * mix(.8, 1.25, g.x);
  // tumbling in three dimensions
  float a = t * mix(1.6, 6.5, h.x) * (e.y > .5 ? 1. : -1.) + h.y * 20., b = t * mix(1.2, 4.6, g.y) + g.x * 20., c0 = t * .7 * (h.y - .5) + e.y * 20.; vec3 X = vec3(cos(a), 0., -sin(a)), Y = vec3(sin(a) * sin(b), cos(b), cos(a) * sin(b)), N = cross(X, Y); vec2 x2 = rot(c0) * X.xy, y2 = rot(c0) * Y.xy; N.xy = rot(c0) * N.xy; if (v_k > 1.5 && v_k < 2.5) { x2 = rot(.5 * sin(t * .9 + e.y * 9.) + e.y * 6.) * vec2(1., 0.); y2 = vec2(-x2.y, x2.x); }
  float blur = (depth > .955 ? 7. * (depth - .955) / .045 + 2. : .25 + .9 * (1. - depth)) * U; vec2 q = corner(), pad = 1. + (blur + 1.2) / v_size; v_q = q * v_size * pad; v_soft = blur;
  float hue = floor(h11(i * 3.3) * 6.) * 1.047 + .5 * sin(u_hue), face = N.z > 0. ? 1. : 0., light = abs(dot(N, normalize(vec3(-.35, .62, .70)))); vec3 k3 = h11(i * 5.9) < .24 ? vec3(.93, .70, .30) : h11(i * 5.9) < .34 ? vec3(.93, .93, .95) : lch(mix(.62, .74, g.x), .17, hue);
  v_c = k3 * mix(.50, 1.05, light) * mix(.82, 1., face) + vec3(1., .96, .88) * pow(light, 26.) * .75; v_c *= DAY ? 1. : .88; v_a = smoothstep(T * .96 - 7., T * .84 - 7., age) * smoothstep(0., .05, age); v_l = t;
  gl_Position = place(p + x2 * v_q.x + y2 * v_q.y);
}`, fs: KIT + PIX + `
in vec2 v_q; in vec3 v_c; in float v_a, v_soft, v_l; flat in float v_k; flat in vec2 v_size;
void main() {
  float d; vec3 c = v_c; float s = v_size.x;
  if (v_k < .5) { vec2 e = abs(v_q) - v_size; d = max(e.x, e.y); } else if (v_k < 1.5) d = length(v_q) - s;
  else if (v_k < 2.5) { float ph = v_q.x / s * 6.5 - v_l * 2., y = v_q.y - sin(ph) * v_size.y * .55, slope = cos(ph); d = max(abs(y) * .78 - v_size.y * (.16 + .24 * abs(slope)), abs(v_q.x) - s); c *= .62 + .5 * smoothstep(-.6, .7, slope); }          // curled ribbon
  else { float a = atan(v_q.y, v_q.x); d = length(v_q) * (1. + .38 * cos(a * 5.)) - s * .78; }
  paint(c, smoothstep(.7 + v_soft, -.7 - v_soft, d) * v_a);
}` }] },

    /* ── Aurora ── curtains of light a hundred kilometres high, over a frozen lake and its spruces */
    aurora: { vol: true,
      far: { mp: .26, fs: KIT + PIX + NIGHT + `
float vn(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture(u_vol, (i + f + .5) / 32.).r; }
// how bright the curtain is over one point of the earth: thin folded sheets, seen from below
float sheet(vec2 g) {
  float T = u_t * .035; vec2 q = g * .46 + vec2(u_seed * 3., T * .3); q += .85 * vec2(vn(vec3(q * .8, T)) - .5, vn(vec3(q * .8 + 9., T)) - .5); q += .22 * vec2(vn(vec3(q * 3.1, T * 3.)) - .5, vn(vec3(q * 3.1 + 5., T * 3.)) - .5);
  float a = 0.; for (int i = 0; i < 2; i++) { float fi = float(i), v = vn(vec3(q.x * (.35 + .1 * fi) + fi * 11., q.y * 2.1, T * .6 + fi * 7.)); a += exp(-pow(abs(v - .47 - .04 * fi) * 13., 1.15)) * (1. - .35 * fi); }
  return a * smoothstep(.16, .58, vn(vec3(q * .7 + 20., T * .8)));
}
void main() {
  vec3 rd = ray(here()), sum = vec3(0); float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)) + .618 * mod(u_frame, 8.)));
  if (rd.y > .01) for (int i = 0; i < 40; i++) {
    float h = (float(i) + j) / 40.; vec2 g = rd.xz / (rd.y + .10) * (1. + h * 1.15); float d = sheet(g); if (d < .004) continue;
    float rays = .45 + 1.1 * pow(vn(vec3(g * 7.5, u_t * .11)), 2.2);                                   // the fine pleats
    vec3 k = mix(vec3(.10, 1., .48), vec3(.16, .72, .78), smoothstep(.10, .45, h)); k = mix(k, mix(vec3(.55, .26, .95), vec3(.95, .20, .45), .5 + .5 * sin(u_hue)), smoothstep(.35, .95, h)); k = mix(vec3(.95, .30, .55), k, smoothstep(.0, .05, h));
    sum += k * d * rays * exp(-h * 2.9) * smoothstep(0., .03, h) * smoothstep(24., 7., length(g));
  }
  sum *= .135 * smoothstep(.01, .16, rd.y); sum = sum / (1. + .35 * sum); o = vec4(sqrt(sum * .6) + grain(), 1.);
}` },
      fs: KIT + PIX + NIGHT + `
vec3 glow(vec2 p) { vec2 uv = clamp(p / VIEW, vec2(.002), vec2(.998)) * u_farsize; vec3 c = texture(u_far, uv).rgb; return c * c / .6; }
vec3 sky(vec2 p) {
  float up = (p.y - ICE) / VIEW.y; vec3 a = glow(p), c = DAY ? mix(mix(vec3(.97, .74, .68), vec3(.94, .80, .84), .5 + .5 * sin(u_hue)), vec3(.34, .46, .74), pow(sat(up * 1.25), .6)) : mix(vec3(.022, .045, .070), vec3(.004, .008, .026), sat(up * 1.4));
  c += stars(p + vec2(u_t * 1.2, 0.) + u_orb, .75) * (DAY ? .35 * smoothstep(.25, .8, up) : 1.) * smoothstep(.0, .25, up) * (1. - .6 * sat(a.g)); return DAY ? 1. - (1. - c) * (1. - sat3(a * .85)) : c + a * 1.25;
}
void main() {
  vec2 p = here(); float ice = ICE, M = sqrt(VIEW.x * VIEW.y), x = p.x / M + u_t * .0017 + u_orb.x / M; vec3 c, snow = DAY ? vec3(.80, .80, .90) : vec3(.050, .075, .105), near = DAY ? vec3(.13, .16, .25) : vec3(.005, .009, .014); vec3 amb = glow(vec2(p.x, VIEW.y * .72)) * .5 + glow(vec2(p.x * .5 + VIEW.x * .25, VIEW.y * .55)) * .5;
  if (p.y > ice) c = sky(p);
  else {                                                                                   // the lake: clear ice here, blown snow there
    float deep = (ice - p.y) / ice, z = 1. / (deep + .07); vec2 w = vec2((p.x - VIEW.x * .5) / M * z + x * 1., z); float drift = smoothstep(-.10, .35, gn(w * vec2(.7, 1.6)) + .5 * gn(w * vec2(2.3, 4.1)) + .25 * gn(w * vec2(7., 9.)));
    vec2 n = vec2(gn(w * vec2(5., 2.)), gn(w * vec2(3., 1.5) + 7.)) * (2. + 16. * deep) * U; vec2 m = vec2(p.x + n.x, ice + (ice - p.y) * 2.3 + n.y); c = vec3(0); for (int i = 0; i < 5; i++) c += sky(m + vec2(0., (float(i) - 2.) * (5. + 26. * deep) * U)) * .2;
    c *= DAY ? vec3(.80, .85, .92) : vec3(.62); vec3 s = snow * (.85 + .35 * gn(w * vec2(9., 14.)) + .25 * gn(w * vec2(31., 40.))) * (DAY ? 1. : .8) + amb * (DAY ? .12 : .42); c = mix(c, s, drift * (DAY ? .9 : .82)); float crack = smoothstep(.035, .0, abs(gn(w * vec2(1.3, 1.9) + .4 * gn(w * 3.)))) * (1. - drift); c += (DAY ? .12 : .035) * crack + amb * crack * .25;
  }
  float hill = ice + M * (.040 + .055 * gn(vec2(x * 1.9, u_seed)) + .012 * gn(vec2(x * 8., 3.))); vec3 mt = mix(DAY ? vec3(.52, .55, .74) : vec3(.016, .027, .044), snow * .9, smoothstep(.0, .5, gn(vec2(x * 15., (p.y - ice) / M * 26.)) + .2)) + amb * (DAY ? .03 : .10);
  float fl = p.y > ice ? 1. : 0.; over(c, mt, cover(p.y - hill) * fl);
  for (int i = 0; i < 3; i++) { float fi = float(i), a = spruces(vec2(x * M * (1. + .35 * fi) + fi * 900. * U, p.y - ice + (fi * fi * 9. - 2.) * U), (30. + 34. * fi) * U, (13. + 11. * fi) * U, fi); over(c, mix(near, mt, .55 - .26 * fi) + amb * .035, a * (i == 2 ? 1. : 1.) * (p.y > ice - fi * fi * 9. * U ? 1. : 0.)); }
  c += (DAY ? .10 : .0) * vec3(1., .9, .88) * exp(-abs(p.y - ice) / (22. * U)); c += amb * .12 * exp(-abs(p.y - ice) / (26. * U));
  done(finish(c));
}` },

    /* ── Stars ── the Milky Way turning over a ridge: the sky as it is where no city is near */
    stars: { fs: KIT + PIX + NIGHT + `
float f6(vec2 p) { float a = 0., s = 1.; for (int i = 0; i < 6; i++) { a += s * gn(p); p = rot(.6) * p * 2.07 + 3.1; s *= .55; } return a; }
void main() {
  vec2 V = VIEW, p = here(); float M = sqrt(V.x * V.y); vec2 piv = vec2(V.x * .2, -1.15 * M), r = rot(-.42 * sin(u_t * .0031 + u_seed) - .2) * (p + u_orb * .5 - V * vec2(.5, .62) - vec2(-.3, -1.6) * M) + vec2(-.3, -1.6) * M;
  vec2 q = rot(-.95) * r / M; q.x += u_t * .0006; float up = p.y / V.y;
  vec3 c = DAY ? mix(vec3(1., .80, .66), vec3(.28, .44, .74), pow(sat((up - .12) * 1.15), .62)) : mix(vec3(.024, .030, .046), vec3(.005, .008, .020), sat(up * 1.3)); if (DAY) c = mix(c, c * mix(vec3(1.), vec3(1.02, .93, 1.06), .5 + .5 * sin(u_hue)), .8);
  // the band: a glow of stars too many to tell apart, split by clouds of dust
  float wob = .05 * gn(vec2(q.x * 1.3, 4.)), v = (q.y - wob) / .155, core = exp(-pow((fract(q.x * .32 + .5 + u_seed * .1) - .5) / .17, 2.)), b = exp(-v * v * (1.25 - .45 * core)), cl = f6(q * 3.4 + u_seed), fine = f6(q * 11. + 9.);
  float dust = smoothstep(.02, .62, f6(q * vec2(3.1, 5.2) + vec2(u_seed, 7.)) + .42 * exp(-pow(v * 2.1 + .8 * gn(vec2(q.x * 3., 1.)), 2.)) - .12) * exp(-v * v * .9);
  float light = b * (.42 + .55 * cl + .22 * fine + .62 * core); vec3 k = mix(vec3(.40, .50, .74), vec3(1., .76, .52), sat(.25 + .85 * core - .35 * abs(v))); vec3 mw = k * max(light, 0.) * (1. - .88 * dust * vec3(.86, .95, 1.)); mw += vec3(.85, .16, .26) * smoothstep(.45, .9, f6(q * 6.3 + 30.)) * b * .30 * (1. - dust);
  mw *= DAY ? .30 * smoothstep(.28, .8, up) : .52; c += mw; if (!DAY) c += mix(vec3(.05, .10, .055), vec3(.09, .06, .05), .5 + .5 * sin(u_hue)) * .5 * exp(-up * 3.) * (.8 + .5 * gn(vec2(up * 9., p.x / M * 2.)));                                   // airglow
  float aa = .5 / min(u_s, 1.5);
  for (int i = 0; i < 6; i++) {
    float fi = float(i), S = (i < 3 ? 6.5 + 4.5 * fi : mix(30., 150., (fi - 3.) / 2.)) * max(U, .6); vec2 g = r + fi * 517.3, id = floor(g / S), f = (fract(g / S) - .5) * S, h = h22(id + fi * 13. + u_seed), e = h22(id.yx + 47. + fi * 7. + u_seed); float keep = i < 3 ? .10 + .75 * sat(light * 1.3) * (1. - .8 * dust) : .55; if (e.x > keep) continue;
    float lum = pow(e.y, i < 3 ? 2.5 : 1.6), R = i < 3 ? .42 : mix(.55, 1.5, lum) * (.7 + .2 * (fi - 3.)), d = length(f - (h - .5) * S * .72), tw = .78 + .22 * sin(u_t * (1. + 3. * h.x) * mix(1., .4, u_calm) + h.y * TAU) * smoothstep(1., .2, up); vec3 hue = mix(vec3(.66, .79, 1.), h.x > .5 ? vec3(1., .78, .56) : vec3(1., .97, .92), step(.45, fract(e.y * 7.)));
    float a = smoothstep(R + aa, max(0., R - aa), d) * (i < 3 ? .14 + .5 * lum : .35 + .75 * lum) + (i > 3 ? .24 * lum * exp(-d * d / (R * R * 7.)) + .05 * lum * exp(-d / (R * 5.)) : 0.); c += hue * a * tw * (DAY ? .75 * smoothstep(.30 + .25 * (1. - lum), .95, up) : 1.);
  }
  if (u_calm < .5) { float n = floor(u_t / 17.), age = u_t - n * 17. - 9. * h11(n + u_seed); if (age > 0. && age < 1.) { vec2 at = h22(vec2(n, 3.) + u_seed), dir = normalize(vec2(at.x > .5 ? -1. : 1., -.35 - .4 * at.y)), z = p - V * (vec2(.1, .5) + vec2(.8, .45) * at) - dir * 760. * U * age; float al = dot(z, -dir), ac = abs(dot(z, vec2(-dir.y, dir.x))), tl = 260. * U * smoothstep(0., .4, age), a = al > 0. && al < tl ? 1. - al / tl : 0.; c += vec3(.85, 1., .95) * a * a * exp(-ac * ac / (1.1 * U * U + .5)) * smoothstep(1., .55, age); } }
  // the ridge, and the pines on it
  float x = p.x / M + u_t * .0012, rise = V.y * (.10 + .025 * sin(u_t * .013)), g1 = rise + M * (.060 + .075 * gn(vec2(x * 1.6, 2. + u_seed)) + .016 * gn(vec2(x * 7., 5.))), g2 = rise + M * (-.012 + .050 * gn(vec2(x * 2.3 + u_t * .0006, 9. + u_seed)) + .008 * gn(vec2(x * 13., 5.)));
  over(c, DAY ? mix(vec3(.44, .43, .60), vec3(.74, .58, .60), smoothstep(.1, .0, (g1 - p.y) / M)) : vec3(.011, .015, .025) + .006 * gn(p / (22. * U)), cover(p.y - g1)); c += (DAY ? vec3(.08, .05, .04) : vec3(.010, .014, .020)) * exp(-max(p.y - g2, 0.) / (40. * U));
  vec2 t = vec2(p.x + u_t * .0018 * M, p.y); float a = max(spruces(vec2(t.x, p.y - g2 + 4. * U), 46. * U, 19. * U, 1.), spruces(vec2(t.x + 400. * U, p.y - g2 + 6. * U), 92. * U, 47. * U, 2.)); over(c, DAY ? vec3(.12, .13, .21) : vec3(.0025, .0035, .006), max(a, cover(p.y - g2)));
  done(finish(c));
}` },

    /* ── Fireflies ── the last light behind a wood, tall grass, and the first of them coming out */
    fireflies: {
      fs: KIT + PIX + NIGHT + GLADE + `
void main() {
  vec2 V = VIEW, p = here(); float hz = horizon(), up = (p.y - hz) / V.y, M = sqrt(V.x * V.y), x = (p.x - V.x * .5) / FL + walk() * .05, side = abs(p.x / V.x - .5 - .3 * sin(u_t * .009 + u_seed));
  vec3 c = mix(haze(), zenith(), pow(sat(up * 1.7), .55)); c += low() * exp(-max(up, 0.) * 7.) * exp(-side * 2.2); float cl = smoothstep(.0, .7, fbm(vec2(x * 1.1 + u_t * .002, up * 7.)) + .1); c = mix(c, mix(zenith() * 1.4, low() * .8 + haze() * .5, exp(-max(up, 0.) * 5.)), cl * .5 * smoothstep(0., .1, up)); if (!DAY) c += stars(p + u_orb, .4) * smoothstep(.2, .6, up) * .8;
  for (int i = 0; i < 4; i++) {                                                          // trees behind trees; the dusk shines through their crowns
    float fi = float(i), sx = x * (1. + .8 * fi) + fi * 23. + u_seed, top = hz + FL * (.15 + .055 * fi) * (.62 + .75 * gn(vec2(sx * (2.1 - .2 * fi), fi))) ; vec2 q = vec2(sx / (1. + .8 * fi), (p.y - hz) / FL) * (8. + 2.5 * fi); float f = gn(q * vec2(.8, 1.)) + .55 * gn(q * 2.3 + 3.) + .38 * gn(q * 5.3) + .26 * gn(q * 12.) + .18 * gn(q * 27.);
    float d = (top - p.y) / FL * 9. + f * .95, trunk = 0., cell = .20 - .02 * fi, id = floor(sx / cell); float cx = (id + .2 + .6 * h11(id * 3.1 + fi)) * cell, w = .004 + .006 * h11(id * 7. + fi); trunk = smoothstep(w + .0015, w, abs(sx - cx - .004 * gn(vec2(up * 20., id)))) * smoothstep(-.06, .06, top - p.y) * step(top * 0. + hz - 9. * U, p.y);
    float a = smoothstep(.0, .34, d) * smoothstep(-.02 * fi, .05, (p.y - hz) / FL - .045 - .03 * f + .012 * fi); vec3 k = mix(wood(), haze() * .8 + low() * .30 * exp(-side * 2.), .58 - .19 * fi); k *= 1. + .30 * f * (DAY ? 1. : .6); over(c, k, max(a, trunk) * (.97)); c = mix(c, haze() * .85 + low() * .22, .16 * exp(-abs(p.y - hz) / (FL * .05)));
  }
  float z = FL / max(hz - p.y, 1.), mist = smoothstep(-.3, .5, gn(vec2(x * 2.3 - u_t * .01, up * 16.)) + .5 * gn(vec2(x * 5. - u_t * .018, up * 31.)));
  over(c, mix(mix(grassLow(), grassTop(), .5), haze(), smoothstep(4., 26., z) * .8), smoothstep(6. * U, -6. * U, p.y - hz)); c = mix(c, haze() + low() * .25 * exp(-side * 2.), mist * exp(-abs(p.y - hz - FL * .012) / (FL * .05)) * .62);
  done(finish(c));
}`,
      grid: grid(230, 170), bands: 20,
      over: [{ verts: 12, vs: KIT + GLADE + BLADE(`
  float fog = smoothstep(4., 30., z) * .8, back = exp(-abs(at.x / VIEW.x - .5 - .3 * sin(u_t * .009 + u_seed)) * 2.4);
  v_c = mix(grassLow() * (.5 + .7 * h2), grassTop() * (.5 + .8 * h), pow(s, 1.5)) + low() * (.03 + .10 * h * h) * s * s * s * back; if (ear) v_c += low() * .10 * smoothstep(.5, .8, s) * back; v_c = mix(v_c, haze(), fog);`), fs: KIT + PIX + BLADE_FS },
      { verts: 4, vs: KIT + GLADE + `
uniform float u_cols, u_rows; uniform int u_base;
out vec2 v_q; out float v_a, v_r, v_b;
void main() {
  gl_Position = vec4(0, 0, 2, 1); v_q = vec2(0); v_a = v_r = v_b = 0.; int n = gl_InstanceID + u_base; float ix = float(n % int(u_cols)), iy = float(n / int(u_cols)), H = h21(vec2(ix, iy) + 3.); if (H > 230. / (u_cols * u_rows)) return; H = h21(vec2(iy, ix) + 17.); float H2 = h21(vec2(ix * 1.7, iy * 2.3) + 29.);
  float z = 15. * pow(nearest() * .9 / 15., (iy + .5) / u_rows), T = 7. + 8. * h11(H * 91.), cy = u_t / T + h11(H * 47.), k = floor(cy), age = fract(cy), t = age * T; vec2 h = vec2(fract(H2 + k * .618), h21(vec2(iy + k * 7., ix))), g = vec2(h21(vec2(ix, iy + k * 5.) + 51.), h21(vec2(ix + k * 3., iy) + 87.));
  float x = (h.x - .5) * (VIEW.x * 1.25 / FL) * z + .22 * sin(t * .7 + g.x * TAU) + .12 * sin(t * 1.9 + g.y * TAU) + (g.x - .5) * .09 * t, y = -1. + mix(.25, 1.05, pow(h.y, 1.3)) + .10 * sin(t * .9 + g.y * 9.) + .05 * sin(t * 2.3 + g.x * 9.) + .02 * t;
  float pulse = pow(.5 + .5 * sin(t * (1.5 + g.y) + g.x * 9.), 2.2) * .85 + .15; v_a = smoothstep(0., .12, age) * smoothstep(1., .85, age) * mix(pulse, .8, u_calm); float R = clamp(.021 * FL / z, 2.2 * U + .5, 26. * U); v_b = smoothstep(1.9, .9, z) * 1.; v_r = R * mix(.28, 1., v_b); v_a *= mix(1., .45, v_b) * smoothstep(17., 7., z);
  vec2 c = corner(); float wide = R * 7.5; v_q = c * wide; gl_Position = place(vec2(VIEW.x * .5 + x * FL / z, horizon() + y * FL / z) + v_q);
}`, fs: KIT + PIX + `
in vec2 v_q; in float v_a, v_r, v_b;
void main() { float d = length(v_q) / v_r, edge = length(v_q) / (v_r / mix(.28, 1., v_b) * 7.5); if (edge > 1.) discard; vec3 k = DAY ? vec3(1., .88, .40) : mix(vec3(.80, 1., .28), vec3(1., .82, .25), .5 + .5 * sin(u_hue)); float core = mix(exp(-d * d * 1.3), smoothstep(1.06, .92, d) * (.55 + .2 * d), v_b), halo = (.30 * exp(-edge * 7.) + .10 * exp(-edge * 2.6)) * (1. - edge); vec3 c = (mix(k, vec3(1., 1., .85), .7 * core) * core + k * halo) * v_a * (DAY ? .9 : 1.1); if (u_lit < .5) c.b *= .9; o = vec4(c * u_fade * power(), 0.); }` }] },

    /* ── Ripples ── rain that has almost stopped, on a clear pond: stones below, leaves above, and koi between */
    ripples: { fs: KIT + PIX + `
vec2 slope; float amp;
vec3 stones(vec2 q, out float h) {                                                       // the bed: round stones of every size, some of them green
  vec3 c = DAY ? vec3(.30, .29, .22) : vec3(.030, .040, .046); h = 0.;
  for (int k = 0; k < 2; k++) { float S = (k == 0 ? 128. : 58.) * U; vec2 g = q / S + float(k) * 31., id = floor(g), f = fract(g); float best = 9., sec = 9.; vec2 bi = id, bd = vec2(0);
    for (int j = 0; j < 9; j++) { vec2 o = vec2(j % 3, j / 3) - 1., e = h22(id + o + float(k) * 7.); vec2 d = o + e - f; float l = length(d) * (.86 + .28 * e.y); if (l < best) { sec = best; best = l; bi = id + o; bd = d; } else sec = min(sec, l); }
    vec2 e = h22(bi + 3.3); if (k == 0 && e.x < .42) continue; float edge = sec - best, dome = smoothstep(.0, .42, edge); float t = gn(q / (9. * U) + e * 9.) + .5 * gn(q / (3.6 * U)); vec3 s = mix(mix(vec3(.46, .44, .38), vec3(.36, .31, .25), e.y), vec3(.58, .55, .50), step(.72, fract(e.x * 9.))); s = mix(s, vec3(.27, .34, .17), .5 * smoothstep(-.1, .5, gn(q / (60. * U) + 4.)));
    if (!DAY) s *= vec3(.19, .25, .31); s *= (.34 + .66 * dome) * (1. + .22 * t) * (1. + .55 * dot(normalize(bd + 1e-3), vec2(.55, -.8)) * (1. - dome * .6) * smoothstep(0., .1, best)); c = mix(c * (.55 + .45 * smoothstep(.0, .2, edge)), s, smoothstep(.02, .09, edge)); h = max(h, dome); }
  return c;
}
vec2 koiAt(int i, float t, out vec2 dir) { float fi = float(i), a = u_seed + fi * 2.4; vec2 w = vec2(.049 + .008 * fi, .037 + .007 * fi), p = VIEW * (.5 + .46 * vec2(sin(t * w.x + a), sin(t * w.y * 1.3 + a * 1.7))) + 40. * U * vec2(sin(t * .21 + fi), cos(t * .17 + fi)); dir = VIEW * .46 * vec2(cos(t * w.x + a) * w.x, cos(t * w.y * 1.3 + a * 1.7) * w.y * 1.3) + 40. * U * vec2(.21 * cos(t * .21 + fi), -.17 * sin(t * .17 + fi)); return p; }
// a koi from above, nose to the right; x along it 0 (nose) to 1 (root of the tail)
float fish(vec2 q, float L, float beat, out float x, out float y) {
  x = .5 - q.x / L; float bend = .075 * L * sin(x * 4.2 - beat) * (.15 + x * x * .95); y = q.y - bend; float w = L * .118 * pow(sat(x * 5.5 + .05), .55) * pow(sat(1.06 - x), .75) * 1.35; float d = max(abs(y) - w, max(-x, x - 1.02) * L);
  return d;
}
void main() {
  vec2 p = here(), V = VIEW; slope = vec2(0); amp = 0.;
  for (int i = 0; i < 11; i++) { float fi = float(i), T = 6.5 + 5. * h11(fi + .3), cyc = u_t / T + h11(fi + 9.), k = floor(cyc), age = fract(cyc) * T; vec2 d = p - (h22(vec2(fi, k) + u_seed) * (V + 120. * U) - 60. * U); float r = length(d) / U, R = age * 62., z = r - R;
    float e = exp(-pow(z / (11. + age * 9.), 2.)) * pow(1. - age / T, 1.4) * smoothstep(0., .12, age) * (1. + 1.8 * exp(-age * 1.6)), ph = z * (.42 - .020 * age); slope += d / max(length(d), 1.) * cos(ph) * e; amp += sin(ph) * e; float drop = exp(-age * 5.) * exp(-r * r / 60.); slope += d / max(length(d), 1.) * drop * 1.6; }
  vec2 w = p / (210. * U); slope += .20 * vec2(gn(w + u_t * vec2(.07, .04)), gn(w * 1.1 - u_t * vec2(.05, .07) + 5.)) + .09 * vec2(gn(w * 3.3 + u_t * .16), gn(w * 3.3 - u_t * .13 + 8.));
  float h; vec2 drift = vec2(u_t * 3.1, u_t * 1.7) * U + u_orb, b = p + slope * 15. * U; vec3 c = stones(b + drift, h);
  // a net of sunlight on the bed, pulled about by the ripples
  vec2 g = (b + drift * .6) / (88. * U) + .5 * slope; g += .7 * vec2(gn(g * .8 + u_t * .10), gn(g * .8 - u_t * .09 + 4.)); float net = pow(sat(1. - abs(gn(g) + .5 * gn(g * 2.1 + u_t * .08)) * 3.), 2.6); vec3 sun = DAY ? vec3(1., .93, .74) : vec3(.34, .44, .58); c += c * sun * net * (DAY ? 1.3 : 2.2); c = mix(c * (DAY ? .86 : 1.5), DAY ? vec3(.13, .25, .21) : vec3(.014, .040, .052), (DAY ? .46 : .34) + .14 * gn(p / (420. * U) + 3.));
  for (int pass = 0; pass < 2; pass++) for (int i = 0; i < 4; i++) {
    float fi = float(i), L = (215. + 70. * h11(fi * 3. + 1.)) * U, x, y; vec2 dir, at = koiAt(i, u_t, dir), f = normalize(dir), q = p + slope * 6. * U - at; if (pass == 0) q -= vec2(20., -30.) * U; if (dot(q, q) > L * L * .8) continue; q = vec2(dot(q, f), dot(q, vec2(-f.y, f.x))); float beat = u_t * (2.3 + .4 * fi) + fi * 2., d = fish(q, L, beat, x, y), px = .8 + .2 * U;
    float tail = 9.; { float tx = (x - .97) * L, ty = q.y - .075 * L * sin(4.07 - beat) * 1.1 - tx * .55 * sin(3.4 - beat); tail = max(abs(ty) - .035 * L - tx * .34 + .18 * tx * smoothstep(.10 * L, .26 * L, tx), max(-tx, tx - L * (.25 - .09 * exp(-pow(ty / (.028 * L), 2.))))); }
    vec2 fin = vec2(q.x - L * .22, abs(y) - L * .10); fin = rot(-.75 - .22 * sin(u_t * 1.3 + fi)) * fin; float fd = (length((fin - vec2(-L * .055, 0.)) / vec2(L * .085, L * .036)) - 1.) * L * .036; vec2 fin2 = rot(-.5) * vec2(q.x + L * .12, abs(y) - L * .075); fd = min(fd, (length((fin2 + vec2(L * .03, 0.)) / vec2(L * .045, L * .018)) - 1.) * L * .018);
    if (pass == 0) { c *= 1. - .48 * smoothstep(7. * U, -7. * U, min(d, min(tail, fd))); continue; }
    vec3 white = DAY ? vec3(.97, .93, .87) : vec3(.44, .48, .52), red = DAY ? vec3(.93, .29, .06) : vec3(.46, .15, .07), ink = DAY ? vec3(.09, .09, .11) : vec3(.02, .025, .032); float n1 = gn(vec2(x * 3.6, y / L * 7.) + fi * 11.3 + u_seed) + .25 * gn(vec2(x * 11., y / L * 22.) + fi), n2 = gn(vec2(x * 4.4, y / L * 9.) + fi * 23.); vec3 k = i == 2 ? mix(DAY ? vec3(.98, .70, .22) : vec3(.48, .33, .12), white, smoothstep(.1, .5, n1)) : mix(white, red, smoothstep(.02, .07, n1)); if (i == 1 || i == 3) k = mix(k, ink, smoothstep(.16, .20, n2) * .95);
    float wd = L * .118 * pow(sat(x * 5.5 + .05), .55) * pow(sat(1.06 - x), .75) * 1.35, e = y / max(wd, 1.), round0 = sqrt(max(0., 1. - e * e)); vec2 sc = vec2(x * 58., e * 7.); sc.x += .5 * mod(floor(sc.y), 2.); float scale = length(fract(sc) - .5); vec3 finC = mix(mix(white, k, .4), c, .45);
    over(c, finC * (.85 + .25 * sin(atan(fin.y, fin.x + L * .05) * 30.)), smoothstep(px, -px, fd)); over(c, finC * (.84 + .22 * sin((q.y) / L * 130.)), .92 * smoothstep(px, -px * 2., tail)); k *= (.52 + .52 * round0) * (1. - .10 * smoothstep(.3, .6, scale) * smoothstep(.2, .3, x)) ; k += (DAY ? .16 : .08) * bell((e + .22) * 4.) * smoothstep(.05, .2, x); k *= 1. + .5 * net * (DAY ? .6 : .8); k = mix(k, k * .6, bell((abs(e) - .0) * 14.) * smoothstep(.25, .35, x) * smoothstep(.75, .6, x) * .5);
    over(c, k, smoothstep(px, -px, d)); over(c, ink, smoothstep(1., -1., length(vec2(q.x - L * .415, abs(y) - L * .052)) - 2.3 * U)); c = mix(c, DAY ? vec3(.16, .27, .21) : vec3(.010, .026, .034), smoothstep(px, -px, d) * .10);
  }
  // what the surface shows of the sky: branches overhead, and light between them
  vec2 m = (p + slope * 120. * U) / (330. * U) + vec2(u_t * .006, u_seed); float leaf = gn(m) + .55 * gn(m * 2.3 + 2.) + .36 * gn(m * 5.1) + .22 * gn(m * 11. + .02 * sin(u_t)); float open = smoothstep(-.12, .30, leaf + .12); vec3 skyC = DAY ? mix(vec3(.74, .86, .95), vec3(.98, .90, .78), .5 + .5 * sin(u_hue)) : mix(vec3(.10, .16, .25), vec3(.15, .14, .24), .5 + .5 * sin(u_hue));
  float fres = DAY ? .27 : .36; c = mix(c, mix(DAY ? vec3(.10, .17, .10) : vec3(.006, .012, .014), skyC, open), fres * mix(.55, 1., open)); vec3 n = normalize(vec3(-slope * .55, 1.)); float sp = pow(sat(dot(n, normalize(vec3(-.30, .42, .88)))), 60.), flat0 = pow(sat(normalize(vec3(-.30, .42, .88)).z), 60.); c += skyC * (sp - flat0) * (DAY ? .75 : .85); c *= 1. + .16 * clamp(dot(slope, vec2(-.5, .8)), -1., 1.);
  done(finish(c));
}` },
  };

  NoSleepPatterns.add(LIST, SRC, 'dots');
}());
