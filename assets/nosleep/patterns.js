/* ==========================================================================
   No Sleep: the patterns behind the picker.
   Eleven WebGL2 patterns; the twelfth, the drifting dots, is plain CSS in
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
        right (Snow, Aurora, Fireflies). Trio changes all its colours every few
        seconds instead. Blue ages fastest, so it is held 10% lower.
     4. Dark versions sit on true black, where an OLED pixel is off (Trio: on a tint close to it).
     5. Brightness swells slowly and drops when nobody has touched anything
        for a while (u_dim; the page decides, and lets the reader choose).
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
    { id: 'snow',      name: 'Snow',      mp: 1.4 },
    { id: 'silk',      name: 'Silk',      mp: 1.0 },
    { id: 'trio',      name: 'Trio',      mp: 3.2,
      about: 'Idea by divine-benevolence. Look and colours inspired by <a href="https://x.com/ItsMaclouis" target="_blank" rel="noopener">Mac Louis ↗</a>' },
    { id: 'shimmer',   name: 'Shimmer',   mp: 3.2 },
    { id: 'plume',     name: 'Plume',     mp: 0.9 },
    { id: 'aurora',    name: 'Aurora',    mp: 0.6 },
    { id: 'stars',     name: 'Stars',     mp: 2.4 },
    { id: 'fireflies', name: 'Fireflies', mp: 1.2 },
    { id: 'ripples',   name: 'Ripples',   mp: 1.0 },
    { id: 'contours',  name: 'Contours',  mp: 2.4 },
    { id: 'lava',      name: 'Lava',      mp: 0.7 },
  ];

  /* Trio's colours, three at a time: ground, main, light. The look and the colours are inspired by
     the "color inspiration" posts of Mac Louis, https://x.com/ItsMaclouis. The order matters: each
     set shares a colour with the ones beside it (the last with the first), so that one can turn
     into the next. To add a set, put it between two relatives. */
  const TRIOS = [
    '#13160F #756B24 #C1E0A6',      /* olive, mint */
    '#1D2019 #478913 #97DD86',      /* fern, sage */
    '#141B13 #A49494 #A2E897',      /* mauve, mint */
    '#241426 #58236E #AAE493',      /* violet, sage */
    '#15121C #5A45B4 #F5732E',      /* violet, orange */
    '#2E2E2A #0065A4 #C67668',      /* blue, terracotta */
    '#100F16 #354D65 #8A98CA',      /* steel blue, periwinkle */
    '#001318 #1D4645 #B8D9E4',      /* deep teal, light blue */
    '#0C1A1C #17A9AB #F09BAE',      /* turquoise, pink */
    '#142A32 #947F8C #F0A4D4',      /* mauve, pink */
    '#1A191D #947F8C #B9AAA1',      /* mauve, sand */
    '#1E1E1F #8A1A31 #AFAFB0',      /* crimson, silver */
    '#14140B #5F5142 #D5A257',      /* umber, gold */
  ];
  /* as OKLab, where the way from one colour to another stays clean instead of going through grey */
  const oklab = hex => {
    const [r, g, b] = [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
  };
  const TRIO_GLSL = `const int SETS = ${TRIOS.length}; const vec3 INKS[${TRIOS.length * 3}] = vec3[](${
    TRIOS.flatMap(t => t.split(' ')).map(h => 'vec3(' + oklab(h).map(x => x.toFixed(4)).join() + ')').join()});`;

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
    /* a winter evening seen from a slow sledge: hills, firs and the odd snowman slide past, the
       horizon rises and sinks, and snow falls at every depth, sharp only where the eye is focused */
    snow: { fs: `
float U; vec3 hazeC, snowHi, snowLo, darkC; vec2 swirl;
const vec2 SUN = vec2(-.62, .60);
float cover(float d) { return smoothstep(.75, -.75, d * min(u_s, 1.5)); }            // a soft edge one pixel wide
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
void over(inout vec3 c, vec3 k, float a) { c = mix(c, k, clamp(a, 0., 1.)); }

// flakes from depth a to b (0 far, 9 near): size, speed, sway and blur all follow from the depth
void flakes(int a, int b, inout vec3 c) {
  float gust = 150. * sin(u_t * .043) + 70. * sin(u_t * .11 + 1.3) + 26. * sin(u_t * .31) + u_t * 9.;
  for (int i = a; i <= b; i++) {
    float fi = float(i), z = fi / 9., S = mix(17., 250., z * z);
    vec2 p = here() + u_orb + swirl * mix(.25, 1., z) + vec2(fi * 371.3 - gust * mix(.22, 1.5, z), fi * 173.1);
    float ix = floor(p.x / S), hx = h11(ix * 1.7 + fi * 57. + u_seed);
    p.y += u_t * mix(15., 104., z * z) * (.75 + .5 * hx) + hx * 977.;                 // each column falls at its own speed
    vec2 id = vec2(ix, floor(p.y / S)), f = (fract(p / S) - .5) * S;
    vec2 h = h22(id + fi * 31.7 + u_seed), g = h22(id.yx + fi * 11.3 + 90. + u_seed);
    if (g.x > .88) continue;
    float r = mix(.75, 5.6, z * z) * (.55 + .85 * g.y * g.y), blur = .55 + 13. * pow(max(0., z - .62), 1.6);
    float R = r + blur, sway = sin(u_t * (.5 + .9 * h.x) + h.y * TAU);
    vec2 q = f - (h - .5) * max(0., S * .84 - 2. * R) - vec2(sway * S * .07, 0);
    q = rot(u_t * (g.y - .5) * 1.6 + h.x * TAU) * q; q.y *= 1. + .35 * h.y;           // a tumbling clump, never a perfect disc
    float an = atan(q.y, q.x), d = length(q) * (1. + smoothstep(1., 0., z) * (.13 * sin(an * 3. + h.y * 9.) + .08 * sin(an * 5. + h.x * 9.)));
    float al = smoothstep(R, max(0., r - blur), d) * mix(.42, .95, smoothstep(0., .5, z)) * mix(1., .30, smoothstep(.66, 1., z));
    over(c, mix(mix(hazeC, snowHi, .55), u_lit > .5 ? vec3(1) : vec3(.86, .92, 1.), smoothstep(0., .45, z)), al);
  }
}

// the ground of layer i at world position x
float hill(float x, float i) { return (gn(vec2(x / (640. - 90. * i), i * 7.3 + u_seed)) * (120. - 16. * i) + gn(vec2(x / 150., i * 3.1)) * 9.) * U; }

// a fir, its drooping branches loaded with snow; q from the foot of the trunk, H its height
void fir(inout vec3 c, vec2 q, float H, float k, float fog) {
  float y = q.y / H, x = q.x / H; if (y < -.04 || y > 1.02 || abs(x) > .27) return;
  float rows = clamp(H / 8.5, 6., 19.), grit = gn(vec2(x * 38. + k * 50., y * 46.)), side = x + .035 * grit < 0. ? 0. : 3.;
  float e = (y + abs(x) * .62) * rows + side * .17 + .55 * gn(vec2(x * 9. + k * 31., y * 13.)) + .22 * grit, row = floor(e), at = e - row;
  float w = .205 * pow(clamp(1. - y, 0., 1.), .88) * (.74 + .42 * h11(row + side + k * 70.)) * (.80 + .30 * sin(at * 3.1416)) + .012 * grit * step(y, .97) + .002;
  over(c, mix(darkC * .8, hazeC, fog), cover(max(abs(x) - .013, abs(y - .02) - .05) * H));
  float a = cover((abs(x) - w) * H * .8) * smoothstep(.03, .06, y + abs(x) * .35);
  float load = smoothstep(.38, .72, at + grit * .55 + .16 * h11(row * 3.1 + k * 40. + side)) * smoothstep(1.02, .9, at);        // snow lies on top of a branch, needles hang below
  float turned = clamp(.50 - x / max(w, .01) * .42, 0., 1.), deep = .55 + .45 * smoothstep(.0, 1., abs(x) / max(w, .01));
  vec3 needles = darkC * (.7 + .9 * at) + .10 * snowLo * turned;
  over(c, mix(mix(needles, mix(snowLo * .8, snowHi, turned * deep), load * .86), hazeC, fog), a);
}

// one ball of snow, lit from the upper left, with the light the ground throws back
void ball(inout vec3 c, vec2 q, float r) {
  float d = length(q); if (d > r + 2.) return;
  vec3 n = vec3(q / r, sqrt(max(0., 1. - d * d / (r * r))));
  float l = clamp(dot(n, normalize(vec3(SUN, .62))), 0., 1.) + .07 * gn(q / r * 5. + r) + .16 * max(0., -n.y);
  over(c, mix(snowLo * .62, snowHi, smoothstep(-.02, .95, l)), cover(d - r));
}
void snowman(inout vec3 c, vec2 q, float k) {
  q /= U * (1.05 + .3 * k); if (abs(q.x) > 130. || q.y < -30. || q.y > 215.) return;
  float s = u_lit > .5 ? 1. : .62; vec3 coal = vec3(.035, .035, .045), twig = vec3(.20, .13, .09) * s, red = vec3(.74, .10, .12) * s;
  over(c, snowLo * .55, .6 * smoothstep(1., .2, length((q - vec2(26, -3)) / vec2(74, 11))));            // the shadow he throws
  float arm = min(seg(q, vec2(-28, 88), vec2(-78, 116)), min(seg(q, vec2(-62, 107), vec2(-70, 126)), seg(q, vec2(-62, 107), vec2(-84, 105))));
  arm = min(arm, min(seg(q, vec2(28, 88), vec2(76, 108)), min(seg(q, vec2(60, 101), vec2(72, 120)), seg(q, vec2(60, 101), vec2(82, 97)))));
  over(c, twig, cover(arm - 1.7));
  ball(c, q - vec2(0, 34), 44.); ball(c, q - vec2(1, 88), 33.); 
  for (int i = 0; i < 3; i++) over(c, coal, cover(length(q - vec2(5. - .5 * float(i), 74. + 13. * float(i))) - 2.7));
  ball(c, q - vec2(1, 132), 24.);
  float flap = sin(u_t * 2.1 + q.y * .06) * 3.5;                                                        // the scarf, its end in the wind
  vec2 t = q - vec2(17. + flap * smoothstep(108., 70., q.y), 92); float knit = .82 + .18 * sin(q.x * 1.1 + q.y * .5);
  over(c, red * knit * .85, cover(max(abs(t.x) - 6.5, abs(t.y) - 20.)));
  vec2 n = q - vec2(1, 112. + .006 * q.x * q.x); over(c, red * knit * (1.05 - .014 * q.x), cover(max(abs(n.x) - 25., abs(n.y) - 6.5)));
  for (int i = 0; i < 5; i++) { float x = float(i) - 2.; over(c, coal, cover(length(q - vec2(4. + x * 4.6, 119.5 + .9 * x * x)) - 1.5)); }
  over(c, coal, cover(min(length(q - vec2(-5, 139)), length(q - vec2(13, 139))) - 2.8));
  float nx = (q.x - 4.) / 27.; over(c, mix(vec3(.98, .50, .14), vec3(.62, .22, .05), smoothstep(-3., 4., 131. - q.y)) * s, cover(max(abs(q.y - 131. + nx * 2.) - 4.6 * (1. - nx), -nx * 27.)));
  vec2 b = rot(.10) * (q - vec2(-1, 153)); vec3 felt = vec3(.055, .055, .07) * (1.3 - .02 * b.x) + .05 * smoothstep(-8., -14., b.x);
  over(c, felt, cover(max(abs(b.x) - 17. - b.y * .05, abs(b.y - 19.) - 18.))); over(c, red * .9, cover(max(abs(b.x) - 17.4, abs(b.y - 6.) - 3.6)));
  over(c, felt, cover((length(b / vec2(29., 4.)) - 1.) * 4.));
  over(c, snowHi, cover((length((b - vec2(-1, 37)) / vec2(17.5, 4. + .5 * sin(b.x * .3 + 1.))) - 1.) * 4.));
  over(c, snowHi, cover((length((b - vec2(-21, 2.5)) / vec2(8., 2.4)) - 1.) * 2.4));
}

void main() {
  vec2 V = VIEW, p = here(); U = sqrt(V.x * V.y) / 1200.;
  float tint = 4.72 + .40 * sin(u_hue); bool day = u_lit > .5;
  hazeC = day ? lch(.90, .018, tint) : lch(.27, .058, tint);
  snowHi = day ? lch(.985, .008, tint) : lch(.80, .045, tint); snowLo = day ? lch(.80, .042, tint) : lch(.27, .075, tint);
  darkC = day ? vec3(.17, .25, .25) : vec3(.018, .035, .045);
  swirl = 30. * vec2(gn(p / 330. + vec2(u_t * .11, u_seed)), gn(p / 330. + vec2(9., u_t * .13)));
  float eye = V.y * (.42 + .17 * sin(u_t * .021 + u_seed) + .07 * sin(u_t * .0083 + 2.));                // the horizon never rests
  vec3 at[4]; int from = -1;                                                                             // x, height above the hill's zero, its ground
  for (int i = 0; i < 4; i++) {
    float fi = float(i), x = p.x + u_orb.x * .3 + u_t * U * (2.6 + 3.8 * fi + 1.5 * fi * fi) + fi * 911.;
    at[i] = vec3(x, p.y - eye + V.y * (.015 + .075 * fi + .022 * fi * fi), hill(x, fi));
    if (at[i].y < at[i].z - 2.) from = i;                                                               // nothing behind this one shows: skip it
  }
  vec3 c = hazeC;
  if (from < 0) {
    float up = (p.y - eye) / V.y, cloud = fbm(p / (520. * U) + vec2(u_t * .02, u_t * .006) + u_seed);
    c = day ? mix(hazeC, lch(.74, .045, tint), smoothstep(-.05, .75, up + cloud * .22))
            : hazeC * (exp(-max(up, 0.) * 4.6) * .95 + max(0., cloud) * .16 * smoothstep(.0, .3, up));
    flakes(0, 0, c);
  }
  for (int i = max(from, 0); i < 4; i++) {
    float fi = float(i), x = at[i].x, y = at[i].y, g = at[i].z, fog = .80 - .265 * fi;
    // the firs that stand behind the brow of this hill
    if (y > g - 2. && y < g + 420. * U) {
      float cell = (i == 0 ? 26. : i == 1 ? 46. : i == 2 ? 105. : 430.) * U, ci = floor(x / cell);
      for (int j = -1; j <= 1; j++) {
        float id = ci + float(j), h1 = h11(id * 3.7 + fi * 41. + u_seed), h2 = h11(id * 1.9 + fi * 13. + 5. + u_seed), tx = (id + .15 + .7 * h1) * cell;
        float H = (i == 0 ? 42. : i == 1 ? 84. : i == 2 ? 165. : 330.) * U * (.62 + .6 * h11(id * 7.1 + fi));
        if (abs(x - tx) > H * .27) continue;
        if (h2 > (i == 3 ? .5 : .30 + .75 * n01(vec2(tx / (cell * 9.), fi * 5. + u_seed)))) continue;    // in groves, with clearings between
        fir(c, vec2(x - tx, y - hill(tx, fi) + H * .03), H, h1, max(0., fog));
      }
    }
    // the snow on it: lit where it faces the light, blue in the hollows
    if (y < g + 2.) {
      float slope = (hill(x + 6. * U, fi) - g) / (6. * U), deep = (g - y) / U;
      float wave = gn(vec2(x / (210. * U) + deep * .006, deep / 74. + fi * 9.)), l = .50 - slope * 1.5 + .26 * wave + .30 * exp(-max(deep, 0.) / 13.) - .0012 * deep;
      vec3 s = mix(mix(snowLo, snowHi, clamp(l, 0., 1.) * (day ? 1. : .80)), hazeC, max(0., fog * .9));
      if (i > 1) {                                                                                     // crystals that catch the light for a moment
        vec2 w = vec2(x, deep * U) / 3.4, wi = floor(w); float k = h21(wi + fi * 77.), on = sin(u_t * (.8 + k * 1.7) + k * 400.);
        s += (day ? .10 : .42) * step(.972, h21(wi.yx + 13.)) * smoothstep(.93, 1., on) * smoothstep(.5, .1, length(fract(w) - .5));
      }
      over(c, s, cover(y - g));
    }
    if (i == 3) {
      float cell = 1900. * U, id = floor(x / cell), k = h11(id * 5.3 + u_seed), mx = (id + .25 + .5 * k) * cell;
      snowman(c, vec2(x - mx, y - hill(mx, 3.) + 26. * U), h11(id + 3.));
    }
    if (i == 0) flakes(1, 1, c); else if (i == 1) flakes(2, 3, c); else if (i == 2) flakes(4, 4, c);
  }
  flakes(5, 9, c);
  if (day) c *= mix(vec3(1), u_paper / max(u_paper.r, .01), .85);                                        // on sepia, the snow of a low sun
  done(c);
}` },

    /* sheets of coloured light that fold over each other: each one swells to a bright edge and
       breaks off there, and the edge splits the light a little, as glass does */
    silk: { fs: `
void main() {
  vec2 V = VIEW, q = (here() + u_orb - .5 * V) / sqrt(V.x * V.y) * 1.25 + u_seed; float T = u_t * .028;
  float H = .80 + u_hue - .7 * sin(u_hue); bool day = u_lit > .5;                    // round the whole wheel, longest at the orange
  vec2 w = q + .55 * vec2(gn(q * .9 + vec2(T, -T * .6)), gn(q * .9 + vec2(7.7 - T * .7, T)));
  w += .22 * vec2(gn(w * 1.7 - vec2(T * .9, 3.)), gn(w * 1.7 + vec2(5., T * 1.1)));
  float air = n01(w * .8 + vec2(-T, 4.));
  vec3 c = day ? mix(u_paper, lch(.90, .05, H + 3.7), air * .8) : lch(.05 + .27 * air * air, .015 + .085 * air, H + 3.6);
  for (int i = 0; i < 3; i++) {
    float fi = float(i); vec2 r = rot(fi * 1.9 + .3) * w * (.62 + .16 * fi) + vec2(fi * 5.1 + T * .5, -T * (.3 + .2 * fi));
    float f = gn(r) + .30 * gn(r * 1.9 + vec2(T, 8.)), ph = f * (1.9 + .3 * fi) + T * (.8 - .5 * fi) + fi * .37;
    float s = fract(ph), n = n01(r * 1.3 + 31. + T), px = fwidth(f) * 2.2 + 1e-4;
    float edge = clamp(mix(.006, .20, smoothstep(.42, .85, n)) + px, 0., .5);          // crisp here, out of focus there
    float body = smoothstep(.12, .95, s); body *= body * (.25 + .75 * body);
    float there = smoothstep(.30, .62, n01(r * .75 + 60. - T * .6));                   // a sheet is not everywhere
    #define CUT(o) smoothstep(1., 1. - edge, s + o)
    vec3 a = body * there * vec3(CUT(0.), CUT(.012), CUT(.03));                        // red reaches furthest
    float sheen = smoothstep(.35, .95, n01(r * vec2(2.1, 1.2) + vec2(ph * 1.4, T))) * s;
    float hue = H + .28 * (n - .5) + (i == 1 ? -.25 : 0.);
    vec3 k = day ? lch(.80 - .10 * s + .10 * sheen, .13 - .05 * sheen, hue) : lch(.40 + .27 * s + .13 * sheen, .20 - .06 * sheen, hue);
    c = mix(c, k, a * (day ? .85 : .94));
    float some = smoothstep(.45, .75, n01(r * .9 + 90. + T * .8)) * there;             // green just inside some edges, violet beyond them
    float rim = exp(-pow((s - .955) / (.022 + edge * .35), 2.)) * some, spill = exp(-s / .13) * smoothstep(0., .02 + px, s) * smoothstep(.5, .8, n01(r + 120. - T));
    c = mix(c, day ? lch(.80, .15, H + 1.65) : lch(.68, .20, H + 1.65), rim * .8);
    c = mix(c, day ? lch(.78, .12, H + 4.75) : lch(.52, .19, H + 4.75), spill * there * .75);
  }
  done(c);
}` },

    /* folds of soft light in three colours. A fold is one long curve: light on one side of it, sharp
       where the eye should rest, out of focus everywhere else. A picture is held for as long as the
       reader likes; then nothing is replaced: the same folds bend, one after the other, into their
       next shape, and the next colours run through them. The engine keeps the time (see pace) */
    trio: { fs: TRIO_GLSL + `
uniform float u_pic, u_move, u_span;                                                 // which picture; how far on the way to the next (0 while held); how much of its whole time is over
vec3 lab(vec3 c) {
  c = pow(c, vec3(2.2));
  vec3 m = pow(vec3(dot(c, vec3(.4122214708, .5363325363, .0514459929)), dot(c, vec3(.2119034982, .6806995451, .1073969566)), dot(c, vec3(.0883024619, .2817188376, .6299787005))), vec3(1. / 3.));
  return vec3(dot(m, vec3(.2104542553, .7936177850, -.0040720468)), dot(m, vec3(1.9779984951, -2.4285922050, .4505937099)), dot(m, vec3(.0259040371, .7827717662, -.8086757660)));
}
float ease(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (x * 6. - 15.) + 10.); }
// halfway between two opposite colours lies grey: keep most of the colour there
vec3 blend(vec3 a, vec3 b, float t) {
  vec3 c = mix(a, b, t); float has = length(c.yz), want = mix(length(a.yz), length(b.yz), t);
  c.yz *= min(1.6, mix(1., want / max(has, 1e-3), .75));
  return c;
}
vec3 colour(int k, int j) {                                                          // the sets in their order, one way round or the other
  int s = int(u_seed); vec3 c = INKS[3 * ((s + k * (s % 2 == 0 ? 1 : SETS - 1)) % SETS) + j];
  if (u_lit < .5) return j == 0 ? c * vec3(.72, 1., 1.) : vec3(c.x * 1.03, c.yz * 1.12);
  return j == 0 ? lab(u_paper) : j == 1 ? vec3(mix(c.x, .70, .60), c.yz * 1.35) : vec3(mix(c.x, .80, .55), c.yz * 1.35);
}
vec4 dice(int k, int i) { float s = floor(u_seed); return vec4(h22(vec2(k, float(i) * 9. + s)), h22(vec2(s + 40., float(k * 3 + i)))); }
void main() {
  vec2 q = (here() + u_orb - .5 * VIEW) / min(VIEW.x, VIEW.y);
  int k = int(u_pic); float s = floor(u_seed), x = u_move, T = u_t * .16;
  float turn = h11(float(k) + s) * TAU, run = clamp(.5 + .55 * dot(q, vec2(cos(turn), sin(turn))), 0., 1.);
  float pour = ease(clamp(x, 0., 1.) * 1.7 - run * .7);                              // the colours run across, from one side to the other
  vec3 deep = blend(colour(k, 0), colour(k + 1, 0), pour), main = blend(colour(k, 1), colour(k + 1, 1), pour), high = blend(colour(k, 2), colour(k + 1, 2), pour);
  if (u_calm > .5) x = u_span;                                                    // reduced motion: the bending takes all the time there is
  vec2 way = vec2(s * 3.7, 0.) + (float(k) + ease(x)) * vec2(.62, .38);              // the soft noise that shapes everything travels on
  vec3 c = blend(deep, main, (u_lit > .5 ? .34 : .42) * smoothstep(.0, .55, gn(q * .8 + way + 4. + T * .3)));
  for (int i = 0; i < 3; i++) {
    float fi = float(i), go = ease(x * 1.3 - fi * .15);
    vec4 r = mix(dice(k, i), dice(k + 1, i), go);
    vec2 p = q - vec2((fi - 1.) * .56 + .34 * (r.x - .5), .52 * (r.y - .5));
    p = rot(s + (float(k) + go) * .85 + fi * 2.1 + .9 * (r.z - .5) + .10 * sin(T + fi * 2.)) * p;
    p += .17 * vec2(gn(p * 1.1 + way + fi * 5. + T * .5), gn(p * 1.1 + way + fi * 5. + 31. - T * .4));
    float bend = 2.4 + 1.5 * r.w, ph = r.z * 5. + T * .7, tall = .20 - .10 * r.w;
    float d = (p.y + tall * sin(p.x * bend + ph)) / sqrt(1. + pow(tall * bend * cos(p.x * bend + ph), 2.));
    float far = abs(p.x - .16 * sin(T * .8 + r.w * 5.)) / .66, blur = .26 * smoothstep(.36, 1.15, far) + .75 * fwidth(d) + 1e-4;
    float edge = smoothstep(-blur, blur, d), along = exp(-pow(far * .84, 4.)), deepness = max(d, 0.);
    float sheet = edge * exp(-pow(deepness / (.30 + .18 * r.x), 1.8)) * along;
    float inner = smoothstep(.03, .36, deepness + .16 * sin(p.x * 2.2 + ph + fi));   // one colour lies along the curve, the other behind it
    c = mix(c, deep, (1. - edge) * exp(min(d, 0.) / .17) * along * .9);              // the far side of the curve falls into shade
    c = blend(c, i == 1 ? blend(main, high, inner) : blend(high, main, inner), sheet);
  }
  done(lch(c.x, length(c.yz), atan(c.z, c.y + 1e-5)));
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
  const EPOCH = 2400, HOLD = 7, MOVE = 3, METER = 3, HUE_SECS = 540, SEG = 6;
  const NAMES = ['res', 'org', 'orb', 's', 't', 'lit', 'fade', 'dim', 'hue', 'seed', 'frame', 'calm', 'even', 'paper', 'lvl', 'pitch', 'cols', 'rows', 'pic', 'move', 'span'];

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;

    const ledger = new Ledger(), byId = Object.fromEntries(LIST.map(p => [p.id, p]));
    const px = new Uint8Array(MW * MH * 4), bytes = new Uint8Array(CX * CY * 4);
    let progs, vao, tex, lost = false;
    let cur = null, next = null, fade = 0, t = 0, seed = 0, hue = Math.random() * 6.283, frame = 0, meter = METER;
    let quality = 1, slow = 0, stale = true;
    let pic = 0, since = -HOLD, hold = HOLD;                           /* Trio: the picture, and the seconds since its hold ended (below 0: still held) */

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
        gl.uniform1f(u.pic, v.pic); gl.uniform1f(u.move, Math.max(0, v.since / MOVE)); gl.uniform1f(u.span, (v.since + v.hold) / (v.hold + MOVE));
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
      pic = Math.floor(Math.random() * 40); since = -hold;
      t = Math.random() * 200; seed = Math.floor(Math.random() * 97) + Math.random();
    }

    /* Trio's clock, in real seconds. A new hold counts from when the picture came, and never cuts into it */
    function pace(dt, want) {
      if (want !== hold) { if (since < 0) since = Math.min(0, since + hold - want); hold = want; }
      since += dt;
      if (since >= MOVE) { since = Math.min(0, since - MOVE - hold); pic++; }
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
      /* look: { lit, paper: [r,g,b] 0..1, dim, speed, calm, hold (seconds Trio stays on a picture) } */
      frame(dt, look) {
        if (lost || !cur) return;
        t += dt * look.speed; pace(dt, look.hold || HOLD); hue = (hue + dt * 6.283 / HUE_SECS) % 6.283; frame++;
        const out = next || t > EPOCH;
        fade = Math.min(1, Math.max(0, fade + (out ? -dt / .5 : dt / .7)));
        if (out && fade === 0) { begin(next || cur); next = null; }

        /* a machine that cannot keep up gets fewer pixels, not fewer frames */
        slow = dt > .062 ? slow + 1 : Math.max(0, slow - .25);
        if (slow > 45 && quality > .25) { quality *= .7; slow = 0; stale = true; }
        if (stale) size();

        const v = { t, seed, hue, pic, since, fade: fade * fade * (3 - 2 * fade), even: look.lit ? .2 : 1, ...look, hold };      /* on paper the full correction would show as smudges, and paper wears evenly anyway */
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
        draw(id, w, h, w / 460, { t: 60 + clock, seed: 11.3, hue: hue + 1, fade: 1, even: 0, ...look, dim: 1, pic: 10 + Math.floor(clock / 7), since: clock % 7 - 4, hold: 4 });
        ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
      },
      /* The current pattern, live and small, into a 2D context: for its card on the home page.
         It keeps the time as frame() does, and leaves out the dimming and the wear correction.
         set() first; use it instead of frame(), not beside it. False if nothing was drawn. */
      live(secs, ctx, look) {
        if (lost || !cur) return false;
        t += secs * look.speed; pace(secs, look.hold || HOLD); frame++;
        const w = ctx.canvas.width, h = ctx.canvas.height;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        draw(cur, w, h, Math.min(w, h) / 700, { t, seed, hue, pic, since, fade: 1, even: 0, dim: 1, ...look, hold });
        ctx.drawImage(canvas, 0, 0);
        return true;
      },
      gl,
    };
  }

  window.NoSleepPatterns = { list: LIST, create, Ledger, cells: [CX, CY, UP] };
}());
