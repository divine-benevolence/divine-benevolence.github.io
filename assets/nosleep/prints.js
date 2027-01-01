/* ==========================================================================
   No Sleep: art prints and stones. Flat shapes, paint and polished slabs, each
   in several sets of colours that take turns, by day on a light ground and by
   night on a dark one.

     Ribbon        one long tube of colour, folded over itself
     Papercut      leaves cut from paper
     Gouache       broad strokes of paint on linen
     Corolla       the ring of petals of a flower, and the glow inside it
     Matryoshka    rounded squares within rounded squares
     Cairn         a stack of glass stones
     Lagoon        discs and dunes of clear colour
     Window Seat   a forest, from a train
     Evergreen     firs behind firs
     Pastoral      hills combed with a brush under a winding sky
     Willow        a tree by a lamp, in the wind
     Carrara, Malachite, Agate, Lapis, Labradorite   stones, cut and polished

   Written like scenes.js, with its KIT and PIX, for the engine in patterns.js.
   ========================================================================== */
(function () {
  'use strict';
  const N = window.NoSleepPatterns;
  if (!N || !N.kit) return;
  const { KIT, PIX } = N.kit;

  const LIST = [
    { id: 'ribbon',     name: 'Ribbon',      mp: 4 },
    { id: 'papercut',   name: 'Papercut',    mp: 6 },
    { id: 'gouache',    name: 'Gouache',     mp: 4 },
    { id: 'corolla',    name: 'Corolla',     mp: 6,   about: 'The corolla is the ring of petals of a flower. The word means little crown' },
    { id: 'matryoshka', name: 'Matryoshka',  mp: 6 },
    { id: 'cairn',      name: 'Cairn',       mp: 6,   about: 'A cairn is a stack of stones that walkers leave to show each other the way' },
    { id: 'lagoon',     name: 'Lagoon',      mp: 6 },
    { id: 'train',      name: 'Window Seat', mp: 3 },
    { id: 'evergreen',  name: 'Evergreen',   mp: 4.5 },
    { id: 'pastoral',   name: 'Pastoral',    mp: 4 },
    { id: 'willow',     name: 'Willow',      mp: 3.2 },
    { id: 'carrara',    name: 'Carrara',     mp: 3.6, about: 'White marble from Carrara in Tuscany, the stone of Michelangelo’s David. At night it is Nero Marquina, black marble from the Basque Country' },
    { id: 'malachite',  name: 'Malachite',   mp: 3.6 },
    { id: 'agate',      name: 'Agate',       mp: 3.6 },
    { id: 'lapis',      name: 'Lapis',       mp: 3.6, about: 'Lapis lazuli, blue with flecks of pyrite; painters once ground it into ultramarine. By day it is turquoise' },
    { id: 'labradorite', name: 'Labradorite', mp: 3,  about: 'A grey stone that flashes blue, green and gold when the light falls on it at the right angle. By day it is its pale sister, moonstone' },
  ];

  /* Sets of colours: K(j) is colour j of the set whose turn it is. Each set stays for `secs`, then turns
     into the next. In OKLab, where the way from one colour to another stays clean. */
  const tints = (secs, day, night) => {
    const n = day[0].split(' ').length, list = s => s.flatMap(x => x.split(' ')).map(h => 'vec3(' + N.oklab(h).map(v => v.toFixed(4)).join() + ')').join();
    return `
const vec3 DK[${day.length * n}] = vec3[](${list(day)}); const vec3 NK[${night.length * n}] = vec3[](${list(night)});
vec3 K(int j) {
  float a = u_t / ${secs.toFixed(1)} + floor(u_seed), f = smoothstep(.82, 1., fract(a)); int i = int(floor(a));
  return u_lit > .5 ? mix(DK[(i % ${day.length}) * ${n} + j], DK[((i + 1) % ${day.length}) * ${n} + j], f) : mix(NK[(i % ${night.length}) * ${n} + j], NK[((i + 1) % ${night.length}) * ${n} + j], f);
}
vec3 rgb(vec3 c) {
  vec3 m = vec3(c.x + .3963377774 * c.y + .2158037573 * c.z, c.x - .1055613458 * c.y - .0638541728 * c.z, c.x - .0894841775 * c.y - 1.2914855480 * c.z); m *= m * m;
  return pow(clamp(vec3(4.0767416621 * m.x - 3.3077115913 * m.y + .2309699292 * m.z, -1.2684380046 * m.x + 2.6097574011 * m.y - .3413193965 * m.z, -.0041960863 * m.x - .7034186147 * m.y + 1.7076147010 * m.z), 0., 1.), vec3(1. / 2.2));
}
vec3 T(int j) { return rgb(K(j)); }
`;
  };

  const PRINT = KIT + PIX + `
#define M min(VIEW.x, VIEW.y)
float edge(float d) { return clamp(.5 - d * u_s, 0., 1.); }                               // exactly one pixel of softness, whatever the screen
vec3 warm(vec3 c) { return DAY ? c * mix(vec3(1), u_paper / max(u_paper.r, .01), .85) : c; }
float fine() { return (h21(gl_FragCoord.xy * .71 + 3.3 * mod(u_frame, 13.)) - .5); }       // the grain of a good print
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r; }
`;

  /* where the willow stands, its limbs, and how far the light of the lamp reaches */
  const WILLOW = `
float tree() { return min(VIEW.y * .70, VIEW.x * (VIEW.x > VIEW.y ? .50 : .74)); }
float ground(float x) { return VIEW.y * (.205 + .02 * sin(u_t * .013 + u_seed)) + u_orb.y * .4 - (x - VIEW.x * .5) * .016 + 5. * U * sin(x / (190. * U)); }
float footX() { return VIEW.x * (.52 + .17 * sin(u_t * .0087 + u_seed * 2.)) + u_orb.x * .5; }
vec2 trunk(float s) { float x = footX(), H = tree(); return vec2(x - H * .13 * s * s - H * .03 * s, ground(x) - H * .012 + H * .30 * s); }
vec2 limb(int i) { float H = tree(); vec2 t = trunk(1.); return t + H * (i == 0 ? vec2(-.46, .20) : i == 1 ? vec2(.36, .24) : i == 2 ? vec2(-.22, .44) : i == 3 ? vec2(.14, .52) : vec2(.52, .34)); }
vec2 lampAt() { return vec2(footX() - tree() * (1.02 + .05 * sin(u_t * .011)), ground(0.) + tree() * .46); }
float lampOn(vec2 p) { float d = length((p - lampAt()) * vec2(1., 1.15)) / tree(); return (.74 * exp(-d * d * 2.7) + .34 * exp(-d * 1.7)) * (.97 + .03 * sin(u_t * 7.)); }
`;

  /* a slab on its way past, and the light of a tall window on its polish */
  const STONE = `
vec2 slab(vec2 p) { return rot(.16 * sin(u_t * .0043 + u_seed)) * (p + u_orb + vec2(u_t * 4.1, u_t * 2.3) * U - VIEW * .5) / (M * .62) + u_seed * vec2(1.7, .9); }
vec3 polish(vec3 c, vec2 p, float much) {
  vec2 q = (p - VIEW * (.5 + .5 * vec2(sin(u_t * .021 + u_seed), .6 * sin(u_t * .0153 + 1.)))) / M; q = rot(.42) * q; q.x += .25 * q.y * q.y; float pane = 0.; for (int i = 0; i < 3; i++) { float x = q.x - (float(i) - 1.) * .30; pane += smoothstep(.155, .05, abs(x)) * smoothstep(.75, .10, abs(q.y)); }
  float l = length((p / VIEW - .5) * vec2(1., .9)); c += much * (pane * (1. + .03 * gn(p / (2. * U))) + .35 * exp(-dot(q, q) * .9)) * vec3(1., .98, .94); return c * (1. - .22 * l * l) + fine() * .010;
}
`;

  const SRC = {
    /* A disc that runs along a curve and paints over its own trail. For each pixel the last disc that
       covers it counts, found by walking the curve backwards in strides that cannot miss it */
    ribbon: { fs: PRINT + tints(48, [
      '#F1EFEA #0A66DC #5B47A8 #F0101E #FF7A0E #FFC70B #FF4A10 #FF2440 #FF8FB0 #7A78D8 #1E58D8 #0A8F4C',
      '#F1EEE9 #07122E #6A0A24 #E00512 #FF4A06 #FF8A04 #FFB04A #FFE7B8 #FFF2C8 #FFD24A #FFC507 #F2640A',
      '#EEF0EE #0B3B3A #0E7C6B #35C0A0 #B8ECC8 #F4F7D2 #F7D774 #F79A5A #EF5E6E #A63A8C #4B2E83 #163A6B',
    ], [
      '#08090C #0A58C8 #5B47A8 #E0101E #FF6A0E #FFBE0B #FF4A10 #F0204A #F07AA4 #6A68D0 #1E58D8 #0A8F4C',
      '#0A0809 #101E4E #6A0A24 #D00512 #F84406 #FF8A04 #FFB04A #FFE2A8 #FFD86A #FFC507 #F2640A #8A1230',
      '#070A0B #0B4A48 #0E8C76 #35C0A0 #A8E4BC #E8E9B0 #F0C85A #F08A4A #E0506A #A63A8C #5B3EA0 #1C4E94',
    ]) + `
vec2 C(float s) {                                                                       // where the disc is at s, from 0 to 1
  float t = u_t * .045, L = max(VIEW.x, VIEW.y), m = M, k = L / m, a = s * k * 8.2; 
  float along = (s - .5) * 1.72 * L + m * (.27 * sin(a * 1.02 + 1.2 + t * 1.3 + u_seed) + .12 * sin(a * .47 - t + 2.)), across = m * (.345 * sin(a + t * 1.7 + u_seed) + .13 * sin(a * .43 - t * 1.1 + u_seed * 2.));
  return VIEW * .5 + u_orb * .5 + (VIEW.x > VIEW.y ? vec2(along, -across) : vec2(across, -along));
}
vec3 run(float s) { float x = s * 7.2 + u_t * .035, i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(K(1 + int(mod(i, 11.))), K(1 + int(mod(i + 1., 11.))), f); }
void main() {
  vec2 p = here(); float m = M, L = max(VIEW.x, VIEW.y), R = m * (.186 + .010 * sin(u_t * .05)), k0 = L / m, bend = 47. * k0 * L;
  vec3 c = T(0), over3 = vec3(0); float s = 1.03, part = 0., near = 1e5, last = 1e5, shadow = 0., px = 1. / u_s; bool out1 = true; float hit = -1.;
  for (int i = 0; i < 110; i++) {
    vec2 at = C(s), to = p - at; float d = length(to) - R, near1 = max(0., dot(to, C(s - .0008) - at) / (.0008 * length(to)) + bend * .0004); if (d < 0.) { hit = s; break; }
    if (d < px && 1. - d / px > part) { part = 1. - d / px; over3 = rgb(run(s)); }
    if (d > last + .001 && last < 60. * U && out1) { shadow = max(shadow, exp(-last / (11. * U))); out1 = false; } if (d < last) out1 = true; last = d;
    s -= max((sqrt(near1 * near1 + 2. * bend * max(d, 0.)) - near1) / bend, .00004);             // as far as the curve can go, bending its hardest, without reaching this pixel if (s < -.03) break;
  }
  if (hit > -.03) { vec3 k = run(hit); c = rgb(k); }
  else c *= 1. - .05 * smoothstep(.2, 1.1, length(p / VIEW - .5));
  c *= 1. - (DAY ? .20 : .34) * shadow * (hit > 0. ? 1. : .5); c = mix(c, over3, part); c += fine() * .014; done(warm(c));
}` },

    /* Leaves of coloured paper, three to a spray, lying on each other with the smallest of shadows */
    papercut: { fs: PRINT + tints(50, [
      '#F6F2D8 #035B49 #3B8676 #62B3A6 #0F4A5C #E8B25A', '#F7EDE2 #7A2E1F #C0573A #E79A6B #2F4858 #F2C879', '#EEF0F6 #27306B #5561B4 #98A2E0 #7A3B7C #F2B8A0', '#F3F1E6 #2F3E1E #6B8143 #A9BE77 #A3492B #EFC46B',
    ], [
      '#07110F #0B4A3D #2A7466 #57A99B #123F52 #C98F3A', '#120B09 #5E2115 #A34429 #D98557 #24404F #D9A84F', '#0A0B16 #232B66 #4A56AC #8A95DA #6A316E #D98F78', '#0B0E07 #2A3A18 #5C7236 #97AD63 #8A3B20 #D4A44C',
    ]) + `
vec2 bez(vec2 p, vec2 A, vec2 B, vec2 C) {                                              // distance to a curve, and how far along it
  vec2 a = B - A, b = A - 2. * B + C, c = a * 2., d = A - p; float kk = 1. / max(dot(b, b), 1e-4), kx = kk * dot(a, b), ky = kk * (2. * dot(a, a) + dot(d, b)) / 3., kz = kk * dot(d, a), P = ky - kx * kx, q = kx * (2. * kx * kx - 3. * ky) + kz, h = q * q + 4. * P * P * P;
  if (h >= 0.) { h = sqrt(h); vec2 x = (vec2(h, -h) - q) / 2., uv = sign(x) * pow(abs(x), vec2(1. / 3.)); float t = clamp(uv.x + uv.y - kx, 0., 1.); return vec2(length(d + (c + b * t) * t), t); }
  float z = sqrt(-P), v = acos(clamp(q / (P * z * 2.), -1., 1.)) / 3., m = cos(v), n = sin(v) * 1.732050808; vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0., 1.); float e = length(d + (c + b * t.x) * t.x), f = length(d + (c + b * t.y) * t.y); return e < f ? vec2(e, t.x) : vec2(f, t.y);
}
void main() {
  vec2 p = here() + u_orb * .4, V = VIEW; float m = M, T1 = u_t * .03, fib = gn(p / (1.7 * U) * vec2(1., .5)) + .6 * gn(p / (4.5 * U) + 9.); vec3 c = T(0) * (1. + .010 * fib);
  vec2 sun = normalize(vec2(-.5, .85));
  for (int g = 0; g < 3; g++) {
    float fg = float(g), a = fg * 2.0944 + .6 + .30 * sin(T1 * .9 + fg * 2. + u_seed) + u_t * .006 + u_seed; vec2 dir = vec2(cos(a), sin(a)), side = vec2(-dir.y, dir.x);
    vec2 root = V * .5 + dir * V * (.66 + .04 * sin(T1 + fg)), tip0 = V * .5 + dir * V * (.06 + .09 * sin(T1 * 1.3 + fg * 2.4)) + side * m * .24 * sin(T1 * .8 + fg * 1.7);
    float flip = mod(fg, 2.) * 2. - 1.; int n = g == 1 ? 1 : 3;
    for (int i = 0; i < n; i++) {
      float fi = float(i), w = sin(T1 * 2.1 + fg * 3. + fi * .55); vec2 off = (side * flip * .150 - dir * .075) * fi * m, tip = tip0 + off + side * w * .035 * m, r0 = root + off * .55 + dir * m * .25, mid = mix(r0, tip, .50) - side * flip * m * (.26 + .06 * w);
      vec2 b = bez(p, r0, mid, tip); float r = m * mix(.31, .084, pow(b.y, .80)) * (1. + .06 * sin(b.y * 5. + fg)), d = b.x - r;
      vec2 b2 = bez(p + sun * -5. * U, r0, mid, tip); float d2 = b2.x - m * mix(.31, .084, pow(b2.y, .80)) * (1. + .06 * sin(b2.y * 5. + fg));
      c *= 1. - (DAY ? .17 : .42) * smoothstep(10. * U, -6. * U, d2) * (1. - edge(d));
      vec3 k = T(g == 1 ? 5 : g == 2 && i == 0 ? 4 : 1 + i) * (1. + .016 * fib); k *= 1. + .05 * smoothstep(2.2 * U, 0., abs(d + 1.3 * U)) * dot(normalize(vec2(dFdx(d), dFdy(d)) + 1e-5), sun) * 2.; c = mix(c, k, edge(d));
    }
  }
  c += fine() * .012; done(warm(c));
}` },

    /* Six broad strokes at a time. A brush lays each one down, it dries, and is gone when the next comes near */
    gouache: { fs: PRINT + tints(64, [
      '#E9E8E4 #0E9E92 #BDEBE2 #4E8FF6 #D5E2FC #0A93FA #1A5FD0 #7CC0FB #D2EAFD', '#ECEDED #F0266A #FBC3D6 #F89A1E #FBE3B4 #FF4306 #B41404 #F7A184 #FBDACB', '#EBEAE4 #5B3FC0 #D5CBF4 #E9477E #F9CBDA #1B2A6B #0B1440 #F3B63C #FAE6B6', '#EBEBE4 #2F6B3A #C4DDB4 #C9A227 #F1E3A4 #0F4C4A #07302F #E07A3F #F6CFB4',
    ], [
      '#15171A #0B8D82 #8AD6C9 #3F7FE8 #A9C4F4 #0A83E4 #0B3F9A #5FAAEA #B4D8F6', '#171516 #DC1F5E #F29DBA #EC8E18 #F4CF8C #F23E06 #860E04 #EC8A6A #F4BFA8', '#14131A #6448D0 #B7A8EC #DC3D74 #F0A6BF #33459E #141F5C #E6A930 #F2D48C', '#131613 #2F7A40 #A4CC90 #BE981F #E4D080 #15625F #08403E #D06C34 #EEB48F',
    ]) + `
float weave(vec2 p) { vec2 w = p / (1.9 * U); return sin(w.x * 3.14159) * sin(w.y * 3.14159 + .4 * sin(w.x * .7)) * .5 + .8 * gn(vec2(w.x * .9, w.y * .12)) + .8 * gn(vec2(w.x * .12, w.y * .9) + 7.); }
// how thick the paint lies at x along the stroke and y across it, both from 0 (start, lower edge) to 1
float paintAt(vec2 q, float id, float Lw, float load) {
  float y = q.y, x = q.x; float hair = gn(vec2(y * 21. + id * 9., x * Lw * .30)) + .42 * gn(vec2(y * 52. + id, x * Lw * .50 + 3.)) + .15 * gn(vec2(y * 130., x * Lw * .9));
  float body = .46 + .24 * hair, lip = exp(-pow((y - .955 + .03 * gn(vec2(x * 5., id))) / .035, 2.)) * smoothstep(.12, .5, x) * smoothstep(1.02, .86, x) * (1.1 + .9 * gn(vec2(x * 6., id + 5.)));         // paint pushed up along the top
  return body + lip * load + .16 * smoothstep(.55, 1., y) * load;
}
void main() {
  vec2 p = here() + u_orb * .3, V = VIEW, sun = normalize(vec2(-.45, .9)); float m = M, wv = weave(p); vec3 c = T(0); float vign = length((p / V - vec2(.35, .7)) * vec2(1., 1.1)); c *= 1.02 - .13 * vign * vign; c *= 1. + .030 * wv;
  float turn = u_t / 9. + u_seed * 3.; 
  for (int j = 5; j >= 0; j--) {                                                         // the oldest first
    float n = floor(turn) - float(j), age = (turn - n) * 9.; vec2 h = h22(vec2(n, 3.)), g = h22(vec2(n, 11.)); int pair = int(mod(n, 4.)); float slot = mod(n * 2. + 1. + step(3., mod(n, 6.)), 6.);
    bool left = h.x > .35; float wide = V.x > V.y ? m * mix(.20, .29, g.x) : m * mix(.30, .42, g.x), Ln = mix(.62, .95, g.y) * min(V.x, m * 1.45);
    vec2 a = vec2(left ? (V.x > V.y ? V.x * (.04 + .36 * h.y) - m * .1 : -m * .08) : V.x - (V.x > V.y ? V.x * (.04 + .36 * h.y) - m * .1 : -m * .08), V.y * (.10 + .80 * (slot + .5) / 6.)); float tilt = mix(-.05, .24, g.x);
    vec2 q = p - a; if (!left) q.x = -q.x; q = rot(tilt) * q; float x = q.x / Ln, arc = Ln * .085 * (4. * x * (1. - x)) * (h.y > .5 ? 1. : -.7) - .05 * Ln * x; float swell = .80 + .34 * smoothstep(-.1, .5, x) - .26 * smoothstep(.6, 1.05, x), y = (q.y - arc) / (wide * swell) + .5;
    if (x < -.12 || x > 1.16 || y < -.14 || y > 1.14) continue;
    float id = mod(n, 97.), Lw = Ln / wide, drawn = smoothstep(0., 1., age / 2.6) * 1.25, gone = smoothstep(54., 47., age), hair = gn(vec2(y * 46. + id * 9., x * Lw * .32)) + .6 * gn(vec2(y * 110. + id, x * Lw * .55 + 3.)) + .35 * gn(vec2(y * 240., x * Lw * .9));
    float ragged = .955 + .085 * gn(vec2(y * 9. + id, 2.)) + .085 * gn(vec2(y * 34. + id, 5.)) + .05 * gn(vec2(y * 95., id)) - .25 * pow(abs(y - .5) * 1.7, 4.), begin = -.02 + .07 * gn(vec2(y * 24. + id, 9.)) + .18 * pow(abs(y - .5) * 1.8, 4.);
    float bp = 1.5 / (Ln * u_s), inx = smoothstep(ragged + bp, ragged - .006 - bp, x) * smoothstep(begin - bp, begin + .01 + bp, x), ey = .5 - abs(y - .5) + .030 * gn(vec2(x * 7., id)) + .010 * gn(vec2(x * 40., id + 3.)), iny = smoothstep(-1. / (wide * u_s), .006 + 1. / (wide * u_s), ey);
    float dry = smoothstep(.50, 1., x) * .62 + .55 * smoothstep(.24, .0, y) + .10, gap = smoothstep(-.02, .26, hair * .55 + .66 - dry * .66 - .07 * wv);          // where the brush runs dry the linen shows
    float al = inx * iny * gap * gone * step(x, drawn + .05 * hair); 
    float e = .012, load = .55 + .6 * fract(id * .37), h0 = paintAt(vec2(x, y), id, Lw, load); vec2 dh = vec2(paintAt(vec2(x + e, y), id, Lw, load) - h0, (paintAt(vec2(x, y + e), id, Lw, load) - h0)); vec2 nrm = rot(-tilt) * vec2(dh.x / (e * Ln), dh.y / (e * wide)) * m * .0085; if (!left) nrm.x = -nrm.x;
    float lit = dot(nrm, sun), pale = clamp(1.08 - y * 1.05 + .09 * hair - .30 * smoothstep(.35, 1., x) + .05 * sin(x * 4.), 0., 1.); vec3 deep = K(1 + pair * 2), lightC = K(2 + pair * 2); bool dark = pair == 2; if (dark) pale = clamp(.62 * (y - .55) * 2. * smoothstep(.3, 1., x) + .10 - .22 * hair, 0., 1.);
    vec3 k = rgb(mix(deep, lightC, pale)); k *= 1. + clamp(lit, -.5, .5) * .62; k += .16 * pow(clamp(lit * 1.2, 0., 1.), 2.) + .02 * wv * (1. - .6 * load);
    float under = smoothstep(.93, .84, y) * smoothstep(.70, .84, y) * smoothstep(.25, .6, x) * smoothstep(1., .85, x) * load; k *= 1. - .34 * under;                 // the shade beneath the lip
    vec2 s2 = (rot(tilt) * (vec2(left ? 1. : -1., 1.) * sun)) * 4. * U; float sy = (q.y + s2.y - arc) / (wide * swell) + .5, sx = x + s2.x / Ln; float sh = smoothstep(-.01, .03, .5 - abs(sy - .5)) * smoothstep(ragged + .006, ragged - .012, sx) * smoothstep(begin, begin + .02, sx) * step(x, drawn) * gone; c *= 1. - (DAY ? .20 : .40) * sh * (1. - al);
    c = mix(c, k, al);
  }
  c += fine() * .012; done(warm(c));
}` },

    /* Petals of clear colour around a centre that glows; a veil of shade lies over one side */
    corolla: { fs: PRINT + tints(46, [
      '#C2C6DA #E2E4EE #3FB8D0 #A83E8E #E85468 #E8823A #FBE0E2', '#D6DCCB #EEF1E4 #A9C23C #E8C23A #E8963A #D8603A #FFF3D0', '#CFCBDE #ECE8F4 #7C5CD0 #E0468E #FF6A5A #FFA845 #FFE6D2', '#C6D4DE #E6EEF3 #2D8CDA #5FD4D8 #86C8D8 #A8D8B8 #E8F6F4',
    ], [
      '#3A3A3D #6E6E72 #8A5CD0 #E83A86 #FF5A54 #FF9A3C #06141E', '#333437 #66676A #A2BE3C #D8B42C #DE9430 #E0A63C #061620', '#37363A #6F6C70 #7CE2E0 #A4D2C4 #98BCD4 #3E78DC #0C1E2A', '#2F3440 #5E6678 #3FB8D0 #A83E8E #E85468 #F09040 #0A0E22',
    ]) + `
float petal(vec2 q, float R, float w, float ph, float n) {                               // a wavy ring: distance to its edge
  float a = atan(q.y, q.x), T1 = u_t * .05, r = 1. + w * (.60 * sin(a * n + ph + T1) + .42 * sin(a * (n - 1.) - ph * 1.7 - T1 * .7) + .22 * sin(a * (n + 2.) + ph * 2.3 + T1 * 1.3)), dr = w * (.60 * n * cos(a * n + ph + T1) + .42 * (n - 1.) * cos(a * (n - 1.) - ph * 1.7 - T1 * .7) + .22 * (n + 2.) * cos(a * (n + 2.) + ph * 2.3 + T1 * 1.3));
  return (length(q) - R * r) / sqrt(1. + dr * dr / (r * r));
}
void main() {
  vec2 p = here() + u_orb * .4, V = VIEW; float m = sqrt(V.x * V.y) * .94; vec2 at = V * (.5 + vec2(.46 * sin(u_t * .0107 + u_seed), .30 * sin(u_t * .0083 + u_seed * 2.))), q = p - at; float turn = u_t * .010 + u_seed; q = rot(turn) * q;
  vec2 g = q / m; float sweep = .5 + .5 * dot(normalize(vec2(.7, -.7)), g) * 1.4; vec3 ground = K(0); vec3 c = rgb(ground * vec3(mix(.80, 1.12, clamp(sweep, 0., 1.)), 1., 1.));
  float ph = u_seed * 3.;
  #define LAY(R, w, n, o, col, al) { float d = petal(q, m * R, w, ph + o, n); c = mix(c, col, edge(d) * (al)); }
  #define RUN(a, b, x) rgb(mix(K(a), K(b), clamp(x, 0., 1.)))
  float u = .5 + g.y * .85 + .25 * g.x, v = .5 - g.x * .8 + .2 * g.y;
  LAY(.63, .085, 3., .0, T(1), .30 + .35 * clamp(v, 0., 1.))
  LAY(.60, .10, 4., 1.9, T(1), .22 + .30 * clamp(u, 0., 1.))
  LAY(.555, .105, 4., .6, RUN(2, 3, .30 - .5 * g.y), .93)
  LAY(.475, .095, 4., .9, RUN(3, 4, .5 - g.y * 1.1), .90)
  LAY(.452, .090, 4., 1.25, RUN(4, 5, .45 - g.y * 1.2 - g.x * .5), .92)
  // the veil: over everything on one side, and the glow that comes through it from the middle
  { float d = petal(q - vec2(.03, .05) * m, m * .44, .10, ph + 1.05, 4.), gl = exp(-dot(g - vec2(-.20, .13), g - vec2(-.20, .13)) * 5.2); vec3 veil = DAY ? RUN(4, 6, .55 + .9 * dot(g, normalize(vec2(.5, -.8))) * 1.3 + .1) : rgb(mix(K(6), K(5), gl * .62)); c = mix(c, veil, edge(d) * (DAY ? .94 : .955)); }
  { float d = petal(q + vec2(.055, -.02) * m, m * .335, .085, ph + 1.3, 4.); vec3 k = DAY ? c * .93 + .07 : c; float a = edge(d); vec3 in2 = DAY ? mix(c, T(6), .26 + .3 * clamp(.5 - g.y, 0., 1.)) : mix(c, T(5), .13 + .20 * exp(-dot(g - vec2(-.2, .1), g - vec2(-.2, .1)) * 7.)); c = mix(c, in2, a); }
  { float d = petal(q + vec2(.11, -.05) * m, m * .215, .08, ph + 1.7, 4.); vec3 in2 = DAY ? mix(c, T(6), .28) : mix(c, T(5), .12 + .18 * exp(-dot(g - vec2(-.2, .1), g - vec2(-.2, .1)) * 9.)); c = mix(c, in2, edge(d)); }
  c += fine() * .016; done(warm(c));
}` },

    /* Three dolls: each a rounded square with two more inside, turning slowly, never quite touching */
    matryoshka: { fs: PRINT + tints(52, [
      '#F4F3EE #0E5A4A #5F9C74 #9CCB78 #A3542F #F2A03C #FFC44E #28418C #6D8CE0 #B6C8F8', '#F3F0EC #6A1F4E #C04A78 #F39AA8 #1F4E6B #4E9DB6 #A8DCDC #7A4A12 #D9962E #F9D27A', '#EFF1F2 #2B2F6E #5D63C4 #A9A8F2 #7C2230 #DE5A50 #FFA98E #14534E #3FA08C #A6DFC0',
    ], [
      '#000000 #0A4A3E #5E986C #86C06E #96502F #F0A03C #FFBC42 #1C2F6E #4E6EC8 #8FA8EE', '#020103 #4E1338 #A83A68 #E8849A #123A54 #3C8AA6 #8ACACC #6A3C0C #CC8824 #F4C460', '#010203 #1E2258 #4C52B4 #9694E8 #661824 #CC4C44 #F89478 #0C403C #2F8C7A #8ACCAA',
    ]) + `
void main() {
  vec2 p = here() + u_orb * .4, V = VIEW; float m = sqrt(V.x * V.y); vec3 c = T(0); 
  for (int i = 0; i < 3; i++) {
    float fi = float(i), T1 = u_t * (.010 + .003 * fi) + fi * 2.3 + u_seed; vec2 at = V * (.5 + vec2(.47 * cos(fi * 2.094 + u_t * .0071 + u_seed), .47 * sin(fi * 2.094 + u_t * .0071 + u_seed + .3 * sin(u_t * .006))));
    float S = m * (i == 0 ? .44 : i == 1 ? .33 : .30) * (1. + .04 * sin(T1 * 3.)), an = .45 + .5 * sin(T1) + u_t * .008 * (fi - 1.);
    for (int k = 0; k < 3; k++) {
      float fk = float(k), s = S * (1. - .285 * fk) * (1. + .018 * sin(u_t * .11 - fk * 1.1 + fi)), a = an + .10 * sin(u_t * .05 - fk * .9 + fi); vec2 q = rot(a) * (p - at - vec2(.03, .02) * S * fk * vec2(cos(T1 * 2.), sin(T1 * 2.))); q += s * .035 * vec2(sin(q.y / s * 2.4 + T1), sin(q.x / s * 2.1 - T1));
      float d = rbox(q, vec2(s), s * .60), d2 = rbox(q + rot(a) * vec2(-.3, 1.) * 9. * U, vec2(s), s * .60); c *= 1. - (k == 0 ? (DAY ? .10 : 0.) : .16) * smoothstep(18. * U, -10. * U, d2) * (1. - edge(d));
      vec3 lab = K(1 + i * 3 + k), next = K(1 + i * 3 + min(k + 1, 2)); float gr = clamp(.5 - dot(q, normalize(vec2(.6, .8))) / s * .5, 0., 1.); vec3 col = rgb(mix(lab, next, gr * .38) * vec3(1.05 - .13 * gr, 1., 1.)); col *= 1. + .05 * smoothstep(3. * U, 0., abs(d + 1.5 * U)); c = mix(c, col, edge(d));
    }
  }
  c += fine() * .014; done(warm(c));
}` },

    /* Glass stones, one on the other: clear where the light gets in, black where it does not, and a
       thin bright line wherever the edge of one shows through the next */
    cairn: { fs: PRINT + tints(50, [
      '#D6DBE5 #02040A #4A7AC4 #8DB4F0', '#E2DED8 #0A0403 #C4643A #F4B48C', '#D9E3DE #010807 #2F8F7C #98DCC8', '#E0DBE6 #06030C #7A56C0 #C8B0F4',
    ], [
      '#05070C #000105 #3A6CC0 #9CC2FF', '#0A0605 #040100 #B85428 #FFB484', '#040908 #000303 #1F8672 #8CE6CC', '#08060C #020006 #6C46BC #CDB2FF',
    ]) + `
float stone(vec2 q, vec2 b, float k, float T1) { vec2 n = q / b; n.y += .16 * sin(n.x * 1.9 + k * 3. + T1) + .05 * sin(n.x * 4.1 - T1); n.x += .10 * sin(n.y * 2.2 + k * 5. - T1 * .8); float e = 2.9 + .7 * sin(k * 7.); float r = pow(pow(abs(n.x), e) + pow(abs(n.y), e), 1. / e); return (r - 1.) * min(b.x, b.y) * .92; }
void main() {
  vec2 p = here() + u_orb * .4, V = VIEW; bool tall = V.y > V.x; float m = M, L = max(V.x, V.y); vec2 q = p - V * .5; if (!tall) q = vec2(q.y, -q.x); q = rot(.10 * sin(u_t * .009 + u_seed)) * q; q.y += .05 * L * sin(u_t * .0073);      // the stack lies along the screen
  vec3 c = T(0) * (1.03 - .10 * dot(p / V - .5, p / V - .5) * 2.), ink = T(1), glass = T(2), glow = T(3); int n = 6; float under[7]; 
  float step1 = L / 5.1;
  for (int i = 0; i < 7; i++) {
    float fi = float(i), T1 = u_t * .040 + fi * 1.3 + u_seed, k = fract(fi * .618 + floor(u_seed) * .37); vec2 b = m * vec2(.385 + .05 * sin(k * 9. + T1 * .5), (.205 + .050 * sin(k * 17. + T1 * .7))) * vec2(1., L / m * .72); vec2 at = vec2(m * .075 * sin(fi * 2.4 + T1 * .6), (3. - fi) * step1 * .86 + m * .03 * sin(T1));
    vec2 z = rot(.20 * sin(fi * 1.9 + T1 * .45)) * (q - at); float d = stone(z, b, k, T1); under[i] = d; float a = edge(d); if (d > 26. * U) continue;
    c *= 1. - (DAY ? .10 : 0.) * smoothstep(24. * U, 0., d) * (1. - a); if (a <= 0.) continue;
    vec2 w = z / b; float side = k > .5 ? 1. : -1., clear = mod(fi, 3.) < 1. ? 1. : mod(fi, 3.) < 2. ? .16 : .45;                        // some are clear, some nearly black
    float fold = w.y - .55 * side * w.x - .30 * sin(w.x * 2. + T1) - .1, lit = smoothstep(-1.1, 1.0, side * w.x * .8 + .55 * w.y + .25 * sin(T1)); float rimD = -d / m;
    float body = clear * (.25 + .85 * lit) * smoothstep(-.02, .22, rimD + .10 * lit + .10 * clear); body = mix(body, clear * .35 + .30 * smoothstep(.0, .9, -fold), smoothstep(.35, -.35, fold) * .55);
    vec3 k3 = mix(ink, glass, clamp(body, 0., 1.)); k3 += glow * .10 * clear * exp(-dot(w - vec2(.3 * side, .25), w - vec2(.3 * side, .25)) * 3.);
    k3 = mix(k3, glow, .85 * exp(-abs(fold) * b.y / (1.1 * U)) * smoothstep(.95, .2, abs(w.x + .1)) * smoothstep(.1, -.6, d / b.y) * (.3 + .7 * clear) * smoothstep(.0, .5, side * w.x + .55) * .55); k3 *= 1. - .30 * smoothstep(.10, .0, fold) * smoothstep(-.35, 0., fold);          // one fold inside
    float through = .16 + .20 * clear; vec3 seen = c; c = mix(c, mix(k3, seen * glass * 1.5, through * (i > 0 && under[max(i - 1, 0)] < 0. ? 1. : .0)), a);
    if (i > 0) { float u2 = under[i - 1]; float arc = exp(-abs(u2) / (1.15 * U)) + .22 * exp(-max(-u2, 0.) / (17. * U)) * step(u2, 0.); c += a * glow * arc * smoothstep(-.6, .7, -side * w.x + .4) * .75 * smoothstep(0., 10. * U, -d); c *= 1. - .35 * a * smoothstep(0., -26. * U, u2) * (1. - clear); }
    c += a * glow * .50 * exp(d / (3.2 * U)) * smoothstep(.1, 1., dot(normalize(w + 1e-3), vec2(-side, -.45))) * (.35 + .65 * clear);
  }
  c += fine() * .014; done(warm(c));
}` },

    /* Two moons, two drops and two dunes of clear colour that brighten where they cross */
    lagoon: { fs: PRINT + tints(50, [
      '#EAF1FA #2F8CF0 #6FE4F8 #4F7BEA #B3A4F0 #8E86E8 #C79AD8', '#FBF0EA #F0704A #FFC48A #E8507A #F8A8BC #B45CC0 #F2C6D8', '#EDF6F0 #1F9C84 #A8F0CC #2F7CB8 #9CCBEE #57A860 #D8EAA0',
    ], [
      '#010C2C #0670D2 #2CE0FB #0050CC #8E7CDC #2F34CE #8A62B4', '#1A0712 #E0482C #FFB25A #B41F5C #F08CA0 #6A1E8C #D878A0', '#02150F #068468 #5CF0B8 #0E5C98 #6CB6E4 #1E7A3E #A8D06A',
    ]) + `
void main() {
  vec2 p = here() + u_orb * .4, V = VIEW; float m = sqrt(V.x * V.y), T1 = u_t * .02 + u_seed; vec3 c = rgb(K(0) * vec3(1. + (DAY ? .0 : .25) * (p.y / V.y - .5), 1., 1.));
  #define CLEAR(d, a3, b3, x, al) { float e = edge(d); vec3 k = rgb(mix(K(a3), K(b3), clamp(x, 0., 1.))); c = mix(c, DAY ? mix(k, k * c * 1.15, .30) : k + c * .22, e * (al)); }
  { vec2 q = rot(.5 + .3 * sin(T1 * .7)) * (p - V * vec2(.30 + .16 * sin(T1 * .8 + 1.), .62 + .10 * sin(T1))); float a = atan(q.y, q.x), R = m * .30 * (1. + .16 * sin(a * 2. + T1) + .09 * sin(a * 3. - T1 * 1.3)); CLEAR((length(q) - R) * .9, 3, 0, .10 - q.y / R * .5 + .2 * q.x / R, .96) }
  { vec2 q = p - V * vec2(.66 + .15 * sin(T1 * .9 + 2.), .44 + .12 * sin(T1 * .7 + 3.)); float R = m * .30; CLEAR(length(q) - R, 4, 0, .36 + dot(q, vec2(.62, -.78)) / R * .72, .90) }
  { vec2 q = p - V * vec2(.72 + .18 * sin(T1 * .6 + 4.), .86 + .10 * sin(T1 * .8 + 5.)); float R = m * .265; CLEAR(length(q) - R, 1, 2, .22 - dot(q, vec2(.55, .83)) / R * .72, .93) }
  { vec2 q = p - V * vec2(.14 + .10 * sin(T1 * .9 + .5), .20 + .05 * sin(T1)); float R = m * .17; CLEAR(length(q) - R, 2, 1, .35 + dot(q, vec2(.7, .7)) / R * .6, .80) }
  float x = p.x / m;
  { float h = V.y * (.235 + .03 * sin(T1 * .9)) + m * (.095 * sin(x * 2.1 + T1 * 1.2 + 1.) + .035 * sin(x * 4.3 - T1)); CLEAR((p.y - h) * .93, 5, 0, .5 + (h - p.y) / m * 1.6 - .5 * sin(x * 2.1 + T1), .90) }
  { float h = V.y * (.135 + .02 * sin(T1 * 1.1 + 2.)) + m * (.085 * sin(x * 2.5 - T1 * .9 + 4.) + .03 * sin(x * 5. + T1 * .7)); CLEAR((p.y - h) * .93, 6, 5, (h - p.y) / m * 3.1, .93) }
  c += fine() * .016; done(warm(c));
}` },

    /* The window of a train at speed. What is near the line is a streak, what is far keeps still; the
       light runs along the rail of the frame as the trees go by */
    train: { fs: PRINT + `
vec3 sky0, leafL, leafD, lamp;
float along;                                                                             // how far the train has come, in metres
// the wood at distance D: q is along and up in metres, smear how far it moves while the shutter is open
float mass(vec2 q, float k, float smear) { float a = 0., g = 1.; vec2 f = vec2(1. / (1. + smear), 1.); for (int i = 0; i < 5; i++) { a += g * gn(q * f + k); q = rot(.5 * (1. - smoothstep(0., 1.5, smear))) * q * 2.1 + 3.; g *= .56; f.x = 1. / (1. + smear * pow(2.1, float(i) + 1.)); } return a; }
vec3 outside(vec2 w) {                                                                   // w: a place on the glass, 1 m away
  float day = DAY ? 1. : 0.; vec3 c = mix(sky0 * .95, sky0 * 1.12, smoothstep(-.1, .5, w.y)); float open = smoothstep(.16, .44, gn(vec2(along / 520., 3.)));      // now and then the wood opens
  { float D = 260.; vec2 q = vec2(w.x * D + along, w.y * D); float h = 20. + 34. * gn(vec2(q.x / 210., 1.)) + 9. * gn(vec2(q.x / 50., 2.)); c = mix(c, mix(leafD, sky0, .55) * (1. + .2 * gn(q / 14.)), smoothstep(1.5, -1.5, q.y - h)); }
  for (int i = 0; i < 4; i++) {
    float fi = float(i), D = i == 0 ? 46. : i == 1 ? 25. : i == 2 ? 11. : 4.6, smear = i == 0 ? .03 : i == 1 ? .10 : i == 2 ? .75 : 2.6; vec2 q = vec2(w.x * D + along, w.y * D + 2.); float S = i == 0 ? 5.5 : i == 1 ? 3.6 : i == 2 ? 2.2 : 1.35;
    float f = mass(q / S, fi * 9. + u_seed, smear), f2 = mass(q / S + vec2(-.05, .11), fi * 9. + u_seed, smear), top = i == 0 ? 33. : i == 1 ? 21. : i == 2 ? 4.6 : 2.5, gapY = i < 2 ? smoothstep(top, top * .62, q.y + 7. * gn(vec2(q.x / 7., fi)) + 5. * f) * (.80 + .20 * smoothstep(2., 9., q.y)) : smoothstep(top, top * .30, q.y + 2.6 * gn(vec2(q.x / (7. + 6. * smear), fi)) + .9 * f);
    float thin = i < 2 ? smoothstep(.55, .10, open * (i == 0 ? 1. : 1.3)) : smoothstep(.0, .35, gn(vec2(q.x / (i == 2 ? 26. : 17.), fi + 3.)) + .22);
    float a = smoothstep(-.12 - .10 * fi, .16 + .05 * fi, f + gapY * 1.25 - .78) * thin; if (i < 2) a = max(a, smoothstep(.1, .9, gapY) * smoothstep(8., 1., q.y + 3. * f) * thin);
    float l = clamp(.42 + (f - f2) * (i < 2 ? 2.6 : 1.5) + .55 * f, 0., 1.), sun = smoothstep(-.05, .6, gn(q / vec2(9. + 14. * smear, 6.) + fi * 5.) + .3 * f); vec3 k = mix(leafD * (i == 3 ? 1.5 : 1.15), leafL * (i < 2 ? vec3(1.0, 1., .72) : vec3(.74, 1., .86)), l * l * (.28 + .78 * sun) * (i < 2 ? .72 + .5 * f : 1.)); k *= 1. + .55 * (i < 2 ? gn(q * 3.1) + .6 * gn(q * 7.3) : 0.); if (i == 0) k = mix(k, sky0, .16 + .10 * day);
    if (i < 2) { float cell = i == 0 ? 3.9 : 6.1, id = floor(q.x / cell); for (int j = 0; j < 2; j++) { float n = id + float(j), h = h11(n * 3.3 + fi * 20.), x = q.x - (n + .2 * h) * cell - .05 * q.y * (h - .5), wd = (.11 + .22 * h) * (1. - q.y * .018); float t = smoothstep(wd + .05 + smear * .4, wd - .02, abs(x)) * smoothstep(top * .70, top * .45, q.y + 3. * f) * step(.30, h); c = mix(c, mix(vec3(.13, .11, .08), vec3(.62, .58, .48), step(.86, h) * .9) * (day > .5 ? 1. : .42) * (.7 + .5 * gn(vec2(x * 9., q.y * 1.6))), t * thin * .92 * (1. - .55 * smoothstep(-.1, .3, f))); } }
    c = mix(c, k, a);
  }
  float pole = fract(along / 240.), px = (pole - .5) * 240. ; { float x = w.x * 3.6 - px; c *= 1. - .78 * smoothstep(1.1, .25, abs(x)) * step(-.5, w.y); }             // a post by the line, gone before it is seen
  return c;
}
void main() {
  vec2 V = VIEW, p = here() + u_orb * .8; float T1 = u_t, m = M, wide = clamp(V.x / V.y, .6, 2.); along = T1 * 21. + u_seed * 90.;
  float dusk = .5 + .5 * sin(u_hue); sky0 = DAY ? mix(vec3(.80, .90, .96), vec3(1., .88, .74), dusk) : mix(vec3(.15, .21, .24), vec3(.28, .20, .17), dusk); leafL = DAY ? mix(vec3(.58, .70, .34), vec3(.80, .68, .34), dusk) : mix(vec3(.30, .52, .34), vec3(.40, .46, .27), dusk); leafD = DAY ? vec3(.07, .14, .06) : vec3(.006, .024, .020); lamp = DAY ? vec3(.86, .88, .86) : vec3(.34, .52, .48);
  float sway = .012 * sin(T1 * .9) + .006 * sin(T1 * 2.3 + 1.), yaw = .50 + .07 * sin(T1 * .019 + u_seed); vec2 s = (p - V * vec2(.5, .53 + .035 * sin(T1 * .023 + u_seed))) / (m * (V.x > V.y ? 1.02 : 1.25)); s = rot(.018 * sin(T1 * .31) + .01) * s; s.y += sway * .5; s.x += V.x > V.y ? .10 + .09 * sin(T1 * .017) : .30;
  float cs = cos(yaw), sn = sin(yaw); vec3 ray = vec3(s.x * cs - sn, s.y, s.x * sn + cs); vec2 w = ray.xy / max(ray.z, .05); float near = 1. / max(ray.z, .05);                                     // where the eye meets the wall with the window in it
  vec2 mid = vec2(.62, .03), half0 = vec2(1.42, .47); float d = rbox(w - mid, half0, .15), pxw = near / (m * u_s) * 1.1; vec3 c;
  float flick = .55 + .9 * n01(vec2(along / 9., 2.)) * n01(vec2(along / 33., 7.)) * 1.6;                          // trees passing in front of the sun
  vec3 wall = DAY ? vec3(.58, .59, .57) : vec3(.020, .030, .032); float below = smoothstep(.2, -1.1, w.y); wall *= (1. - .35 * below) * (.75 + .25 * flick) + .25 * exp(-max(d, 0.) * 3.) * flick; wall *= 1. + .03 * gn(w * 60.) + .05 * gn(w * vec2(3., 90.)) * step(w.y, -.95);
  c = wall; if (w.y < -.86) { float sm = smoothstep(-.86, -.865, w.y); c = mix(c, wall * (DAY ? .72 : .60), sm); }
  if (d < .0) c = outside(w);
  if (d < .0) { float in0 = -d; c *= mix(.55, 1., smoothstep(.0, .05, in0)); float refl = exp(-pow((w.y - .36 - .02 * w.x) * 30., 2.)) * smoothstep(.1, .5, in0); c += lamp * refl * (DAY ? .05 : .16); c += lamp * .018 * smoothstep(.4, -.4, w.x - .2); }                            // the lamps of the carriage in the glass
  // the frame: black rubber, a groove, then a broad rounded rail that holds the light
  float rub = smoothstep(-pxw, pxw, d) * smoothstep(.040 + pxw, .040 - pxw, d); c = mix(c, vec3(.012, .016, .017) * (DAY ? 3. : 1.) + lamp * .22 * flick * exp(-pow((d - .012) / .004, 2.)), rub);
  float rail = smoothstep(.040 - pxw, .040 + pxw, d) * smoothstep(.135 + pxw, .135 - pxw, d), x = (d - .0875) / .0475; vec2 nrm = normalize(vec2(rbox(w - mid + vec2(.01, 0.), half0, .15) - d, rbox(w - mid + vec2(0., .01), half0, .15) - d) + 1e-5); float up = clamp(-nrm.y, 0., 1.), leftS = clamp(-nrm.x, 0., 1.);
  float spec = exp(-pow((x + .30) * 2.6, 2.)) * (.20 + .95 * up + .38 * leftS) + .5 * exp(-pow((x + .36) * 9., 2.)) * up; float run0 = .55 + .75 * n01(vec2((w.x + along * .020) * 1.9, 4.)) * flick; vec3 rc = mix(DAY ? vec3(.50, .52, .50) : vec3(.030, .050, .050), mix(lamp, leafL * lamp * 1.9, .35), clamp(spec * run0 * (DAY ? .9 : .95), 0., 1.)); rc *= 1. - .5 * smoothstep(.5, 1., x); c = mix(c, rc, rail);
  float lip = smoothstep(.135, .150, d) * smoothstep(.185, .15, d); c *= 1. - .55 * lip; 
  c *= DAY ? 1. - .10 * dot(s, s) * .5 : mix(1., .30, smoothstep(.25, 1.15, length(s * vec2(.55, 1.) - vec2(.18, -.02)))); c += fine() * .018; done(finish(c));
}` },

    /* Firs in flat colour: a ridge against scalloped clouds, a hillside full of them, and dark ones in front */
    evergreen: { fs: PRINT + tints(56, [
      '#DFE6DF #EEF1ED #14605C #175458 #0F4742 #0A3330 #062422', '#F6E3CC #FDF3E4 #C9713A #A9532F #7E3A2A #552725 #331A1E', '#D9E4F0 #F1F6FB #4E7FA6 #35638C #274B70 #1A3453 #0F2138', '#F3D9DC #FCEFEE #9C6A94 #7A4F80 #5A3A69 #3C284E #241833',
    ], [
      '#06171A #0E2A2D #0F4645 #0E3A3E #0A2C2B #061D1C #030F0F', '#140D16 #2A1A26 #6A3A28 #4E2A24 #38201F #241516 #130B0D', '#060C18 #10203A #1E4468 #173552 #11273E #0A192A #050D18', '#0E0A1A #221736 #4C3460 #3A284E #2A1D3B #1B1329 #0E0917',
    ]) + `
// one fir, q from its foot, H high: drooping tiers, each with a ragged hem. Distance to its outline
float fir(vec2 q, float H, float k) {
  float y = q.y / H, x = abs(q.x) / H; if (y > 1.04 || x > .34 || y < -.3) return 9. * U; y = max(y, 0.);
  float rows = 9. + floor(5. * k), droop = y + x * .55, e = droop * rows + (q.x > 0. ? .38 : 0.), at = fract(e), row = floor(e), h = h11(row * 1.7 + k * 60. + (q.x > 0. ? 7. : 0.));
  float w = .205 * pow(max(0., 1.01 - y), .80) * (.56 + .50 * (1. - at) * (1. - .25 * at)) * (.84 + .30 * h) + .004; w += .010 * sin(x * 190. + row * 3.) * smoothstep(.3, 0., at) * (1. - y);
  return max((x - w) * H * .80, (y - 1.) * H);
}
float line(vec2 p, float gap, float H, float k, float rise, out float id0) {             // a row of firs on rising ground; each one overlaps its neighbours
  float d = 1e4; float ci = floor(p.x / gap); id0 = 0.;
  for (int j = -2; j <= 2; j++) { float id = ci + float(j), h = h11(id * 3.7 + k * 41. + u_seed), g = h11(id * 1.9 + k * 13. + 5.), x0 = (id + .2 + .6 * g) * gap, tall = H * (.58 + .62 * h) ; float e = fir(vec2(p.x - x0 - .006 * tall * sin(u_t * .5 + id) * clamp((p.y) / tall, 0., 1.), p.y - rise * (gn(vec2(x0 / (gap * 9.), k)) ) + tall * .10), tall, g); if (e < d) { d = e; id0 = id; } }
  return d;
}
void main() {
  vec2 V = VIEW, p = here() + u_orb * .35; float m = sqrt(V.x * V.y), go = u_t * 5.2 * U, hz = V.y * (.53 + .03 * sin(u_t * .017 + u_seed)); vec3 c = T(0); if (!DAY) c += stars(p, .3) * smoothstep(hz, V.y, p.y) * .7;
  { vec2 q = p - V * vec2(.5 + .34 * sin(u_t * .009 + u_seed), .82 + .05 * sin(u_t * .011)); c = mix(c, mix(T(1), vec3(1.), DAY ? .55 : .35), edge(length(q) - 46. * U) * (DAY ? .8 : .85)); }
  for (int l = 0; l < 2; l++) {                                                          // clouds cut with a compass
    float fl = float(l), S = (150. - 30. * fl) * U, x = p.x + go * (.12 + .12 * fl) + fl * 700., base = hz + (.150 - .062 * fl) * V.y + .03 * V.y * sin(x / (900. * U)), d = p.y - base, ci = floor(x / S);
    for (int j = -2; j <= 2; j++) { float id = ci + float(j), h = h11(id * 2.3 + fl * 9. + u_seed), r = S * (.42 + .52 * h); d = min(d, length(vec2(x - (id + .5) * S, p.y - base + r * .38)) - r); }
    c = mix(c, rgb(mix(K(0), K(1), .45 + .55 * fl)), edge(d));
  }
  { float lap = u_t * .010 + u_seed; vec2 b = vec2(mix(-.2, 1.2, fract(lap)) * V.x, hz + V.y * (.14 + .10 * h11(floor(lap)))); c = mix(c, T(3), flock(p, b, 15. * U, 1., floor(lap))); }
  float id; 
  { vec2 q = vec2(p.x + go * .32, p.y - hz + 20. * U); float rise = 190. * U * .7, d = line(q, 46. * U, 128. * U, 1., rise, id); float body = q.y - rise * gn(vec2(q.x / (46. * U * 9.), 1.)) - 20. * U; float a = max(edge(d), edge(body));
    vec3 k = K(2); k = mix(k, K(3), smoothstep(40. * U, -190. * U, body + 30. * U * gn(q / (90. * U)))); k.x *= 1. + .05 * (h11(id) - .5) * smoothstep(-60. * U, 30. * U, body);
    vec3 col = rgb(k); for (int l = 0; l < 2; l++) { float S = (82. + 30. * float(l)) * U; vec2 g = q / vec2(S, S * 1.15) + float(l) * 3.7; g.x += .5 * mod(floor(g.y), 2.); vec2 i = floor(g), h = h22(i + 9. * float(l)); vec2 f = (fract(g) - vec2(.5 + .3 * (h.x - .5), .10)) * vec2(S, S * 1.15); float e = fir(f, S * (.72 + .2 * h.y), h.x); col = mix(col, rgb(mix(k, h.y > .5 ? K(2) * vec3(1.10, 1.1, 1.1) : K(4), .55)), smoothstep(5. * U, -7. * U, e) * smoothstep(.0, .34, f.y / S) * (.20 + .50 * h.x)); }        // the hillside behind the ridge is full of them
    c = mix(c, col, a); }
  for (int i = 0; i < 3; i++) {                                                           // and the near ones, row in front of row, darker each time
    float fi = float(i), H = (190. + 62. * fi) * U, gap = (66. + 20. * fi) * U, base = V.y * (.235 - .125 * fi) + .02 * V.y * sin(u_t * .013 + fi), rise = 130. * U * (1. + .3 * fi); vec2 q = vec2(p.x + go * (.6 + .5 * fi) + fi * 900. * U, p.y - base); float d = line(q, gap, H, 3. + fi, rise, id), body = q.y - rise * gn(vec2(q.x / (gap * 9.), 3. + fi)) - 6. * U;
    c = mix(c, rgb(mix(K(3), K(1), .10)), .30 * smoothstep(210. * U, -20. * U, body) * (1. - .2 * fi) * (DAY ? 1. : .5)); vec3 k = mix(K(4 + i), K(3), (i == 0 ? .30 : .12) + .22 * h11(id * 3.3 + fi) * smoothstep(0., H, q.y)); k = mix(k, K(min(5 + i, 6)), smoothstep(H * .6, -H * .2, body) * .8); c = mix(c, rgb(k), max(edge(d), edge(body)));
  }
  c += fine() * .012; done(warm(c));
}` },

    /* Every field is combed in its own direction; the sky is wound around two slow spirals */
    pastoral: { fs: PRINT + tints(60, [
      '#3F7FE0 #86C2F6 #EFE7CF #2F74C4 #B4D45A #3F8E6A #14207E #0F1A66', '#E8743A #FBC070 #FFF0D4 #B0506E #E9C24A #8C8A3A #5A1E4A #3E1238', '#2E8C8C #94DACB #F4EBD3 #3B7F92 #C9D86A #5A9A56 #123E4E #0B2A3A', '#7A62C8 #C8B2F0 #FBE6DA #5E66B8 #A9CF8E #4D8F84 #2A2468 #1A164A',
    ], [
      '#0C2A66 #2A62AE #3A4468 #123A74 #3E6E3A #17493E #070D3A #04082A', '#2C1238 #7A2E58 #5A3A48 #3E1E44 #6E5A28 #3E3C22 #1C0A22 #100516', '#06302F #1E6E6C #34504E #0E3E48 #4A6A30 #1E4A30 #041A22 #021016', '#1E1650 #4E3E98 #4A4262 #221E5C #3A5E48 #1C443E #0C0A2C #06051C',
    ]) + `
// paint combed along the lines where psi is constant; f how fine the teeth are. x: light and dark, y: relief
vec2 comb(float psi, float run1, float f) { float a = gn(vec2(psi * f, run1)), b = gn(vec2(psi * f * 2.7 + 5., run1 * 1.7)), c = gn(vec2(psi * f * 6.5, run1 * 2.3 + 3.)), e = .07; float a2 = gn(vec2((psi * f + e), run1)) + .6 * gn(vec2((psi * f + e) * 2.7 + 5., run1 * 1.7)) + .5 * gn(vec2((psi * f + e) * 6.5, run1 * 2.3 + 3.)); float h = a + .6 * b + .5 * c; return vec2(h, (a2 - h) / e); }
vec3 W(vec3 a, vec3 b, vec2 k, float amt) { return rgb(mix(a, b, clamp(.5 + amt * k.x, 0., 1.))) * (1. + .050 * clamp(k.y, -2., 2.)); }
float hump(float x, float k) { return 1.45 * (.55 * sin(x * 2.1 + k * 2.3) + .30 * sin(x * 3.7 - k * 1.7) + .15 * sin(x * 6.1 + k)); }
void main() {
  vec2 V = VIEW, p = (here() + u_orb * .4) / V.y; float a = V.x / V.y, T1 = u_t, go = T1 * .0042 + u_seed, x = p.x + go; 
  // the sky
  vec2 c1 = vec2(a * (.26 + .05 * sin(T1 * .011)), .84 + .03 * sin(T1 * .013 + 1.)), c2 = vec2(a * (.68 + .05 * sin(T1 * .009 + 2.)), .78 + .03 * sin(T1 * .012)); float s1 = min(1., .55 + .3 * a); vec2 d1 = p - c1, d2 = p - c2; float r1 = length(d1) / (.72 * s1), r2 = length(d2) / (1. * s1), flow = .80 + .9 * (p.y - .80) + .10 * sin(p.x * 3. + T1 * .02) ;
  float w1 = exp(-r1 * r1 * 17.), w2 = exp(-r2 * r2 * 11.), t1 = atan(d1.y, d1.x) / TAU, t2 = atan(d2.y, d2.x) / TAU; float far = 1.05 * sqrt(min(r1 * r1 * 1.1, r2 * r2)) ; float psi = far + .10 * sin(p.x * 4. + p.y * 3. + T1 * .02) * (1. - max(w1, w2)) ;
  float pitch = .052, sp = r1 < r2 ? r1 + .010 * sin(t1 * TAU * 2. + r1 * 20.) * smoothstep(0., .14, r1) : r2 + .010 * sin(t2 * TAU * 3. - r2 * 16.) * smoothstep(0., .16, r2); float seam = smoothstep(.0, .09, abs(r1 - r2)); float q0 = mix(psi, sp, seam * smoothstep(.62, .30, min(r1, r2))); q0 -= T1 * .0016; 
  vec2 k = comb(q0, 1.3 * smoothstep(0., .2, min(r1, r2)) * sin((r1 < r2 ? t1 : t2) * TAU + q0 * 9.) + p.x * .8, 21.); float ring = .5 + .5 * sin(q0 / pitch * TAU * .5 + (r1 < r2 ? t1 : -t2) * TAU); vec3 c = W(K(0), K(1), k + vec2((ring - .5) * .80, 0.), .80); c *= 1. + .10 * smoothstep(.35, 0., min(r1, r2)) - .06;
  // a band of bare evening light
  float e1 = .600 + .050 * hump(x * .9, 1.) + .02 * sin(T1 * .017); { vec2 z = comb((p.y - e1) * .8 + .03 * sin(x * 5.), x * 1.6, 13.); c = mix(c, W(K(2), K(2) * vec3(.95, 1.15, 1.15), z, .55), edge((p.y - e1) * V.y * .97)); }
  // hills, far to near; each field is a shape with its own grain
  #define FIELD(h, A, B, psi1, run1, f, amt) { float hh = h, dd = (p.y - hh) * V.y; if (dd < 2.) { vec2 z = comb(psi1, run1, f); c = mix(c, W(K(A), K(B), z, amt) * (1. - .10 * smoothstep(-16. * U, 0., dd)), edge(dd * .94)); } }
  float h1 = .505 + .050 * hump(x * 1.15, 2.) ; FIELD(h1, 3, 0, (p.y - h1) * .9 + .05 * hump(x * 2., 4.), x * 1.4, 26., .45)
  float h2 = .425 + .038 * hump(x * 1.5 + .6, 5.) ; FIELD(h2, 3, 6, (p.y - h2) * 1.1, x * 1.8, 24., .5)
  float h3 = .395 + .050 * hump(x * 1.25 + 2., 3.) ; FIELD(h3, 4, 5, (p.y - h3) * .75 + .05 * sin(x * 4.), x * 1.7, 22., .42)
  for (int i = 0; i < 2; i++) {                                                            // two avenues of cypresses, climbing out of the valley
    float fi = float(i), xx = x * (1.06 + .10 * fi) + fi * 1.9, g = .0235 + .004 * fi, ci = floor(xx / g), foot = .322 - .03 * fi + .055 * hump(xx * 1.1, 7. + fi), there = smoothstep(-.10, .22, sin(xx * 1.9 + fi * 2.)); if (p.y > foot + .22 || p.y < foot - .03 || there <= 0.) continue;
    for (int j = -1; j <= 1; j++) { float id = ci + float(j), h = h11(id * 3.1 + fi * 20.), x0 = (id + .5 + .3 * (h - .5)) * g, tall = (.085 + .050 * h) * smoothstep(-.10, .5, sin(x0 * 1.9 + fi * 2.)) * (1. + .25 * fi), y = (p.y - foot + .016) / max(tall, .001); if (tall < .012 || y < 0. || y > 1.) continue; float w = g * .62 * pow(1. - y, .42) * smoothstep(-.06, .12, y); float dd = (abs(xx - x0 - .002 * sin(y * 9. + id + T1 * .4)) - w) * V.y; vec2 z = comb((xx - x0) * 2.2, y * 1.5 + id, 46.); c = mix(c, W(K(6), K(3), z + vec2(.5 * (xx - x0) / g - .25, 0.), .42), edge(dd)); } }
  float h4 = .300 + .060 * hump(x * 1.35 + 4., 6.) ; FIELD(h4, 4, 2, (p.y - h4) * .62 + .10 * sin(x * 3.2 + p.y * 3.) * (h4 - p.y) * 3., x * 1.5, 21., .30)
  float h5 = .255 + .095 * hump(x * 1.25 + 1.1, 9.) ; FIELD(h5, 5, 4, (p.y - h5) * .55 + .22 * (h5 - p.y) * sin(x * 2.6 + 1.), x * 1.3 + p.y * 2., 23., .62)
  float h6 = .135 + .060 * hump(x * 1.4 + 3., 11.) + .012 * sin(T1 * .02) ; FIELD(h6, 7, 3, (p.y - h6) * .70 + .10 * sin(x * 3.1 + 2.) * (h6 - p.y) * 4., x * 1.4 - p.y * 2., 17., .34)
  float wv = gn(here() / (2.1 * U) * vec2(1., .25)) + gn(here() / (2.1 * U) * vec2(.25, 1.) + 5.); c *= 1. + .020 * wv; done(warm(c + fine() * .012));
}` },

    /* A willow by the only lamp in the park. The wind never lets go of it */
    willow: {
      fs: PRINT + WILLOW + `
void main() {
  vec2 V = VIEW, p = here(); float g = ground(p.x), m = M; vec2 L = lampAt(); vec2 q = p - L; float near = length(q * vec2(1., 1.25)) / m; vec3 c;
  if (DAY) { float up = (p.y - g) / V.y; c = mix(mix(vec3(.96, .90, .78), vec3(.90, .93, .92), .5 + .5 * sin(u_hue)), vec3(.56, .74, .88), pow(clamp(up * 1.3, 0., 1.), .7)); c += vec3(.30, .22, .10) * exp(-near * 1.8);
    float cl = smoothstep(.05, .8, fbm(vec2(p.x / (520. * U) + u_t * .006, up * 4.)) + .15); c = mix(c, vec3(1., .98, .94), cl * .5); for (int i = 0; i < 2; i++) { float fi = float(i), x = p.x / m * (1.3 + fi) + u_t * .0012 * (1. + fi) + fi * 5., h = g + m * (.085 - .035 * fi + .05 * gn(vec2(x * 2.2, fi)) + .014 * gn(vec2(x * 13., fi)) + .008 * gn(vec2(x * 41., fi))); c = mix(c, mix(vec3(.50, .62, .56), c, .55 - .25 * fi) * (1. + .1 * gn(p / (9. * U))), smoothstep(5. * U, -5. * U, p.y - h)); } }
  else { c = vec3(.004, .005, .009) + vec3(.060, .045, .018) * exp(-near * 2.6) + stars(p + u_orb, .18) * .35 * smoothstep(.45, .9, p.y / V.y); float x = p.x / m + u_t * .0012, h = g + m * (.030 + .018 * gn(vec2(x * 5., 2.))); c = mix(c, vec3(.002, .003, .004), smoothstep(3. * U, -3. * U, p.y - h)); vec2 w = vec2(x * 26., (p.y - g) / m * 60.), id = floor(w); if (p.y > g && h11(id.x * 3.1 + id.y * 7.) > .965 && p.y < h) { vec2 f = fract(w) - .5; c += vec3(1., .72, .36) * .5 * exp(-dot(f, f) * 60.); } }
  // the trunk, leaning, and its great limbs
  vec2 t = trunk(0.); float H = tree(); for (int i = 0; i < 6; i++) { float fi = float(i); vec2 a = i == 0 ? t : trunk(i < 3 ? .62 : .95), b = i == 0 ? trunk(1.) : limb(i - 1); vec2 d = b - a, bow = vec2(-d.y, d.x) * .16 * (i == 0 ? -.35 : mod(fi, 2.) < 1. ? 1. : -1.); float s = clamp(dot(p - a, d) / dot(d, d), 0., 1.); vec2 on = a + d * s + bow * 4. * s * (1. - s); float w = i == 0 ? H * mix(.062, .040, s) + H * .050 * exp(-s * 14.) : H * mix(.026, .006, s), e = length(p - on) - w; if (e > 2. * U) continue;
    float across = dot(p - on, normalize(vec2(-d.y, d.x))) / w, bark = gn(vec2(across * 5. + fi * 9., s * 21.)) + .6 * gn(vec2(across * 11., s * 47.)) + .4 * gn(vec2(across * 23., s * 110.)); float side = clamp(.42 - sign(p.x - L.x) * (p.x - on.x) / w * .55, 0., 1.), lit = lampOn(p) * side; vec3 k = DAY ? mix(vec3(.15, .13, .10), vec3(.56, .50, .40), side * .75 + .2 * bark) * (.8 + .3 * bark) : vec3(.50, .48, .43) * lit * 2.3 * (.55 + .8 * smoothstep(-.5, .5, bark)) + vec3(.008); c = mix(c, k, edge(e)); }
  // grass, and a path that catches the light
  float d = g - p.y; if (d > -5. * U) { float z = H * .9 / max(d + H * .05, 1.), lampG = DAY ? 1. : exp(-pow((p.x - L.x) / (m * .78), 2.)) * exp(-max(d, 0.) / (H * .15)) * 1.25 + .030 * exp(-d / (H * .5)); vec2 w = vec2((p.x - V.x * .5) * z / H * 6. + u_t * .012, z * 3.); float tuft = gn(vec2(p.x / (2.6 * U), d / (7. * U))) + .7 * gn(vec2(p.x / (6.5 * U) + 4., d / (15. * U))) + .5 * gn(w * 2.); vec3 k = (DAY ? mix(vec3(.17, .26, .08), vec3(.46, .56, .20), clamp(.5 + .6 * tuft, 0., 1.)) : mix(vec3(.10, .12, .03), vec3(.42, .44, .15), clamp(.45 + .6 * tuft, 0., 1.))) * lampG;
    if (DAY) { float sh = exp(-pow((p.x - t.x + d * .9) / (H * .85), 2.)) * smoothstep(0., 12. * U, d); k *= 1. - .50 * sh * smoothstep(-.35, .25, gn(vec2(p.x / (28. * U) + u_t * .25, d / (9. * U))) + .25); } float pth = smoothstep(.010, .016, d / H) * smoothstep(.062, .050, d / H); k = mix(k, (DAY ? vec3(.66, .62, .56) : vec3(.34, .33, .33) * lampG * .8) * (1. + .12 * gn(p / (2. * U))), pth * .9);
    vec2 cell = vec2(p.x / (30. * U), d / (13. * U)), id = floor(cell), h = h22(id); vec2 f = (fract(cell) - .2 - .6 * h) * vec2(30., 13.); if (h.x > .74) k = mix(k, (DAY ? vec3(.80, .68, .22) : vec3(.52, .42, .12) * (lampG + .02)) * (.6 + .6 * h.y), smoothstep(1., .2, length(rot(h.y * 9.) * f * vec2(.42, 1.1)) ));
    float blade = 5. * U * gn(vec2(p.x / (2.2 * U), 1.)); c = mix(c, k, smoothstep(-1. * U, 1. * U, d + blade)); }
  done(finish(c));
}`,
      grid: (w, h, px) => [1, px < 1e5 ? 500 : 2600],
      over: [{ verts: 24, vs: KIT + WILLOW + `
uniform float u_cols, u_rows; uniform int u_base;
out float v_x, v_s, v_w, v_l, v_i; out vec3 v_c;
void main() {
  float i = float(gl_InstanceID + u_base), n = i / u_rows; vec2 h = h22(vec2(i, 3.)), g = h22(vec2(i, 11.)); float H = tree(), s = float(gl_VertexID / 2) / 11., side = float(gl_VertexID & 1) * 2. - 1.; vec2 t = trunk(1.);
  // each strand hangs from somewhere in the crown, a dome wider than it is high
  float lobe = floor(h21(vec2(i, 5.)) * 11.), lh = h11(lobe * 3.7 + 2.), cx = (lobe + .5) / 11. * 2. - 1.; vec2 in0 = (h - .5) * vec2(.50, .30) * (.8 + .5 * lh); in0.x += .5 * (g.x - .5) * .22;      // eleven tufts, with air between them
  float u = cx * .92 + in0.x, dome = sqrt(max(0., 1. - u * u * .80)); vec2 a = vec2(t.x - H * .05 + u * H * .98, ground(t.x) + H * (.40 + .60 * dome * mix(.62, 1.02, fract(lh * 7.)) + in0.y * (1. - .6 * abs(u)) - .06 * u * u)); float end = ground(a.x) + H * (.11 + .30 * g.y * g.y + .12 * (1. - abs(u)) + .12 * fract(lh * 13.)), len = clamp(a.y - end, H * .14, H * mix(.26, .62, g.y * g.y));
  float gust = gn(vec2(a.x / (H * 1.1) - u_t * .33, u_t * .10)) + .5 * gn(vec2(a.x / (H * .4) - u_t * .7, a.y / H * 2. + 4.)), lean = .30 + .62 * gust, flut = .05 * sin(u_t * (2.1 + h.y) - s * 4. + h.x * 40.);
  float ang = lean * s + (lean * .55 + flut) * s * s, ds = len * s; vec2 p = a + vec2(-sin(ang * .72) * ds, -cos(ang * .72) * ds); float an2 = ang * 1.25; vec2 dir = vec2(-sin(an2), -cos(an2)), nrm = vec2(-dir.y, dir.x);
  p += H * vec2(u * .13 * (1. - exp(-s * 5.)), .055 * sin(min(s * 6., 3.1416)));           // it leaves its branch outwards, and only then falls
  float wide = H * mix(.0085, .0140, h.y) * (1. - .45 * s) + .6; v_x = side; v_s = s; v_w = wide; v_l = len; v_i = h.x * 91. + i;
  float deep = .35 + .65 * n, lit = lampOn(p) * (.40 + .9 * n) ; vec3 gold = mix(vec3(.66, .64, .27), vec3(.80, .62, .26), g.x); float tuft = .45 + 1.0 * smoothstep(-.35, .45, gn(a / (H * .075)) + .5 * (s - .35)) * (.55 + .45 * s);
  if (DAY) v_c = mix(vec3(.20, .30, .09), mix(vec3(.55, .62, .25), vec3(.74, .66, .28), .5 + .5 * sin(u_hue)), (.20 + .50 * n + .28 * s) * (.55 + .5 * h.y)) * tuft + vec3(.13, .11, .03) * exp(-length(p - lampAt()) / H * 1.3);
  else v_c = gold * lit * tuft * (.50 + .6 * h.y) + vec3(.034, .023, .010) * tuft * deep * (.5 + .5 * dome);
  gl_Position = place(p + nrm * side * wide);
}`, fs: PRINT + `
in float v_x, v_s, v_w, v_l, v_i; in vec3 v_c;
void main() {                                                                            // a thin stem with narrow leaves on both sides
  float y = v_s * v_l, step0 = v_w * .62, off = v_x > 0. ? 0. : .5, k = y / step0 + off - abs(v_x) * .95, id = floor(k), f = fract(k) - .5, h = h11(id * 1.7 + v_i + (v_x > 0. ? 40. : 0.)); float x = abs(v_x), aa = 1. / max(v_w * u_s, .5);
  float leaf = .36 * sqrt(max(0., x * (1.05 * (.7 + .3 * h) - x))) * 2.0 - abs(f) * .9, a = smoothstep(-aa * .9, aa * .9, leaf), stem = smoothstep(.05 + aa, .05 - aa * .3, x) * .8; a = max(a * step(.10, h), stem); a = mix(a, .42, smoothstep(5., 1.6, v_w * u_s)); a *= smoothstep(1., .93, v_s) * smoothstep(0., .035, v_s + .02 * (h - .5));
  vec3 c = v_c * (.66 + .62 * h) * (1. + .30 * f); paint(c, a * .93);
}` }] },

    /* Polished slabs, slowly drawn past. A window somewhere in the room slides over the polish */
    carrara: { fs: PRINT + STONE + `
// a vein: thin where the noise crosses nought, thicker here and there, broken elsewhere
float vein(vec2 q, float w, float k) { vec2 z = q + .55 * vec2(gn(q * .9 + k), gn(q * .9 + k + 7.)) + .20 * vec2(gn(q * 2.7 + k), gn(q * 2.7 + k + 5.)) + .06 * vec2(gn(q * 8.1), gn(q * 8.1 + 3.)); float n = gn(z * vec2(.8, 1.25) + k * 3.), wd = w * (.25 + 1.5 * pow(n01(q * 1.3 + k * 5.), 2.)); return exp(-pow(abs(n) / wd, 1.7)) * smoothstep(.18, .62, n01(q * .7 + k * 9. + 2.)); }
void main() {
  vec2 p = here(), q = slab(p) * .92; q = rot(.62) * q; vec2 w = q + .35 * vec2(fbm(q * .8), fbm(q * .8 + 9.)); float cloud = fbm(w * vec2(.9, 1.5) + 3.), cloud2 = fbm(w * vec2(2.3, 3.4) + 20.);
  float big = vein(q * vec2(.85, 1.25), .020, 1.), mid = vein(q * vec2(1.7, 2.3) + 4., .016, 2.), small = vein(q * vec2(3.9, 5.) + 9., .014, 3.), hair = vein(q * vec2(8., 9.) + 1., .014, 4.), halo = vein(q * vec2(.85, 1.25), .17, 1.), halo2 = vein(q * vec2(1.7, 2.3) + 4., .13, 2.); float gold = vein(q * vec2(1.1, 1.5) + 13., .0085, 6.);
  float sugar = gn(q * 90.) + .6 * gn(q * 190.); vec3 c;
  if (DAY) {
    c = mix(vec3(.945, .942, .935), vec3(.80, .81, .83), smoothstep(-.15, .85, cloud + .35 * cloud2) * .75); c = mix(c, vec3(.60, .62, .66), clamp(halo * .55 + halo2 * .28, 0., 1.) * (.55 + .5 * cloud2)); c = mix(c, vec3(.27, .29, .33), clamp(big * .88 + mid * .50 + small * .22 + hair * .10, 0., 1.)); c = mix(c, vec3(.74, .58, .34), gold * .70 * smoothstep(.1, .6, n01(q * 1.1 + 30.))); c *= 1. + .012 * sugar;
  } else {
    c = mix(vec3(.018, .019, .022), vec3(.050, .052, .060), smoothstep(-.2, .9, cloud + .4 * cloud2)); c += vec3(.060, .062, .070) * clamp(halo * .30 + halo2 * .15, 0., 1.); c = mix(c, vec3(.86, .85, .82), clamp(big * .90 + mid * .46 + small * .20 + hair * .07, 0., 1.) * (.75 + .3 * cloud2)); c = mix(c, vec3(.80, .58, .24), gold * .95 * smoothstep(.1, .5, n01(q * 1.1 + 30.))); c *= 1. + .05 * sugar;
  }
  done(finish(polish(c, p, DAY ? .060 : .075)));
}` },

    malachite: { fs: PRINT + STONE + `
// growth: every ring follows the one before it, outwards from a few centres that have run together
void main() {
  vec2 p = here(), q = slab(p) * 1.15; vec2 w = q + .16 * vec2(gn(q * 1.3), gn(q * 1.3 + 7.)) + .035 * vec2(gn(q * 5.), gn(q * 5. + 3.)); vec2 id = floor(w), best = vec2(0); float a1 = 9., a2 = 9., hb = 0.;
  for (int j = 0; j < 25; j++) { vec2 i = id + vec2(j % 5, j / 5) - 2., h = h22(i + 3.); vec2 d = w - i - .5 - (h - .5) * .95 + .05 * sin(u_t * .03 + h.x * 9.); float r = length(d * (.80 + .45 * h.yx)) * (.70 + .75 * h.x) + .05 * gn(vec2(atan(d.y, d.x) * 1.6, h.y * 20.)); if (r < a1) { a2 = a1; a1 = r; best = d; hb = h.x; } else a2 = min(a2, r); }
  float f = smin(a1, a2, .16), rings = f * 15. + .30 * gn(w * 3.) - u_t * .012; float wide1 = gn(vec2(rings * .55, hb * 9.)) * .9 + .55 * gn(vec2(rings * 1.9, 3.)) + .38 * gn(vec2(rings * 5.3, 7.)) + .22 * gn(vec2(rings * 13., 1.)), tone1 = clamp(.50 + .95 * wide1, 0., 1.);
  float silk = gn(vec2(atan(best.y, best.x) * 42., f * 5.)) + .6 * gn(vec2(atan(best.y, best.x) * 110., f * 9.)), seam = smoothstep(.05, .0, a2 - a1);
  vec3 dk = DAY ? vec3(.010, .19, .135) : vec3(.003, .060, .045), md = DAY ? vec3(.045, .50, .36) : vec3(.010, .235, .165), lt = DAY ? vec3(.55, .87, .70) : vec3(.18, .62, .44); vec3 c = tone1 < .5 ? mix(dk, md, tone1 * 2.) : mix(md, lt, (tone1 - .5) * 2.);
  float thin = exp(-pow((fract(rings * .5) - .5) * 15., 2.)); c = mix(c, dk * .7, thin * .55); c *= 1. + .13 * silk * (.4 + .6 * tone1) + .05 * gn(w * 60.); c *= 1. - .35 * seam; float fl = dot(normalize(best + 1e-4), vec2(cos(u_t * .05), sin(u_t * .05))); c *= 1. + .22 * fl * (.5 + .5 * silk);             // the fibres shimmer as the light goes round
  done(finish(polish(c, p, DAY ? .055 : .060)));
}` },

    agate: { fs: PRINT + STONE + tints(70, [
      '#F2EEE8 #6E97B8 #C9DCE8 #2F5578 #E9F3F8 #B9A68E', '#F4ECE4 #D2622C #F6C79A #8C2B18 #FBE9D4 #A88468', '#F1EDF2 #8A62B4 #D9C3EC #4C2B78 #F6ECFA #A99AA8', '#EEF2EC #3E9A86 #B8E4D2 #175A52 #EAF8F0 #A8A48C',
    ], [
      '#0B0C0F #34607F #8FB4CC #122A40 #C8E0EC #4A4238', '#0E0A08 #A8431A #E09A5C #4A130A #F6CFA0 #4C382A', '#0C0A10 #61409A #AE8CD6 #271245 #DCC4F2 #433A48', '#090D0C #1F7466 #74BEA6 #08332E #BFEAD8 #3E3E30',
    ]) + `
float field(vec2 q) { vec2 w = q + .30 * vec2(gn(q * 1.0), gn(q * 1.0 + 5.)) + .09 * vec2(gn(q * 3.1), gn(q * 3.1 + 2.)); float a = gn(w * .80 + 1.) + .40 * gn(w * 1.7 + 8.) ; return a + .035 * gn(w * 7.); }
void main() {
  vec2 p = here(), q = slab(p) * .82; float f = field(q) + .02 * sin(u_t * .03), e = 1.2 / (M * u_s) * 2.; vec2 g = vec2(field(q + vec2(.01, 0.)) - f, field(q + vec2(0., .01)) - f) / .01; float steep = clamp(length(g), .25, 2.5);
  float x = (f + .55) / 1.02, n = x * 34.; float b1 = gn(vec2(n * .33, 2.)), b2 = gn(vec2(n * .95, 5.)), b3 = gn(vec2(n * 2.6, 9.)) * smoothstep(.55, .2, fwidth(n) * 2.6), b4 = gn(vec2(n * 6.5, 3.)) * smoothstep(.5, .15, fwidth(n) * 6.5), t = b1 + .6 * b2; 
  vec3 k = mix(K(1), K(3), smoothstep(-.10, .42, t)); k = mix(k, K(2), smoothstep(-.05, -.42, t)); k = mix(k, K(4), smoothstep(.16, .30, b2 + .5 * b3)); k.x *= 1. + .20 * b3 + .16 * b4; vec3 c = rgb(k); c *= 1. + .05 * gn(q * 40.);
  // the heart of it: where the bands ran out of room, crystals grew
  float heart = smoothstep(.845, .875, x); if (heart > 0.) { float d1 = 9.; vec2 w = q * 13., id = floor(w), h0 = vec2(0), v = vec2(0); for (int j = 0; j < 9; j++) { vec2 i = id + vec2(j % 3, j / 3) - 1., h = h22(i + 7.); vec2 d = w - i - h; float l = length(d); if (l < d1) { d1 = l; h0 = h; v = d; } } float an = floor(atan(v.y, v.x) / TAU * 6. + h0.x * 6.), facet = h11(an * 3.1 + h0.y * 90.), gl = pow(.5 + .5 * sin(u_t * .5 + facet * 40.), 14.); vec3 cr = rgb(mix(K(1), K(4), .25 + .75 * facet)) * (.55 + .7 * facet) + gl * .55; c = mix(c, cr * (1. - .45 * smoothstep(.2, .8, d1)), heart * .92); c *= 1. - .5 * exp(-pow((x - .855) / .012, 2.)); }
  float rind = smoothstep(.135, .105, x + .015 * gn(q * 9.)); if (rind > 0.) { float r1 = fbm(q * 7.) + .6 * gn(q * 31.) + .4 * gn(q * 70.); c = mix(c, rgb(K(5)) * (.72 + .42 * r1), rind); c *= 1. - .35 * exp(-pow((x - .125) / .012, 2.)); }
  done(finish(polish(c, p, DAY ? .060 : .065)));
}` },

    lapis: { fs: PRINT + STONE + `
void main() {
  vec2 p = here(), q = slab(p) * 1.05, w = q + .22 * vec2(fbm(q * 1.4), fbm(q * 1.4 + 7.)); float a = fbm(w * 1.5), b = fbm(w * 4.3 + 9.), d = fbm(w * 13. + 2.), grit = gn(q * 75.) + .6 * gn(q * 160.); vec3 c; float glint = .5 + .5 * sin(u_t * .23);
  if (!DAY) {                                                                            // ultramarine, clouds of white calcite, gold
    c = mix(vec3(.008, .022, .115), vec3(.030, .105, .48), smoothstep(-.7, .75, a + .6 * b + .25 * d)); c = mix(c, vec3(.050, .18, .66), smoothstep(.15, .9, b + .6 * d) * .6); float white = smoothstep(.30, .95, a * .9 + .55 * fbm(w * vec2(2., 5.) + 30.) + .30 * d); c = mix(c, vec3(.52, .60, .74), white * .52);
  } else {                                                                               // turquoise in its net of brown
    c = mix(vec3(.16, .60, .62), vec3(.46, .85, .80), smoothstep(-.7, .8, a + .5 * b + .3 * d)); c = mix(c, vec3(.70, .93, .86), smoothstep(.35, 1., b + .5 * d) * .5);
    float d1 = 9., d2 = 9.; vec2 z = w * 2.5 + .30 * vec2(gn(w * 5.), gn(w * 5. + 3.)) + .09 * vec2(gn(w * 17.), gn(w * 17. + 3.)), id = floor(z); for (int j = 0; j < 9; j++) { vec2 i = id + vec2(j % 3, j / 3) - 1.; float l = length(z - i - h22(i + 5.)); if (l < d1) { d2 = d1; d1 = l; } else d2 = min(d2, l); }
    float gap = d2 - d1, wd = .020 + .10 * pow(n01(w * 1.7 + 3.), 3.), web = smoothstep(wd + .018, wd * .35, gap) * smoothstep(.20, .46, n01(w * 1.2 + 14.)); c *= 1. - .22 * exp(-gap * 9.) ; c = mix(c, mix(vec3(.20, .12, .07), vec3(.42, .28, .15), sat(.5 + d)), web * .93);
  }
  c *= 1. + .07 * grit;
  // pyrite: little crystals in swarms and seams; each catches the lamp at its own moment
  float seam = exp(-abs(gn(w * vec2(1.1, 2.3) + 5.)) * 15.) * .75 + smoothstep(.25, .8, fbm(w * 2.1 + 50.)); vec3 au = vec3(0); float cover1 = 0.;
  for (int i = 0; i < 3; i++) { float fi = float(i), S = 24. + 30. * fi; vec2 g = q * S + fi * 17., id = floor(g), h = h22(id + fi * 31.), h2 = h22(id.yx + 90. + fi); float much = (DAY ? .10 : .34) * seam; if (h2.x > much) continue; vec2 f = rot(h.x * 6.) * (fract(g) - .28 - .44 * h); float s = .07 + .19 * h2.y * h2.y, e = max(abs(f.x) * (1. + h.y), abs(f.y)) - s, px = S / (M * u_s) * 1.1, on = smoothstep(px, -px, e); float fl = pow(.5 + .5 * sin(u_t * (.16 + .2 * h.y) + h.x * 30.), 5.); vec3 k = mix(vec3(.46, .32, .10), vec3(.93, .73, .32), .30 + .5 * h.y + .3 * gn(f * 20.)) + vec3(1., .86, .5) * fl * .65; c = mix(c, k, on); }
  done(finish(polish(c, p, DAY ? .055 : .065)));
}` },

    labradorite: { fs: PRINT + STONE + `
void main() {
  vec2 p = here(), q = slab(p) * .95, w = q + .14 * vec2(gn(q * 1.7), gn(q * 1.7 + 7.)); float T1 = u_t; 
  // plates, each tilted a little differently, so that each one lights up at another moment
  float d1 = 9., d2 = 9.; vec2 z = w * vec2(2.0, 1.5), id = floor(z), h0 = vec2(0); for (int j = 0; j < 9; j++) { vec2 i = id + vec2(j % 3, j / 3) - 1., h = h22(i + 11.); vec2 d = z - i - h; d = rot(.5) * d * vec2(1., 1.5); float l = max(abs(d.x) + .35 * abs(d.y), abs(d.y)); if (l < d1) { d2 = d1; d1 = l; h0 = h; } else d2 = min(d2, l); }
  vec2 tilt = (h0 - .5) * .9 + .50 * vec2(gn(w * .8 + 20.), gn(w * .8 + 33.)) + .10 * vec2(gn(w * 3.1), gn(w * 3.1 + 3.)), lamp1 = .62 * vec2(sin(T1 * .060 + u_seed), cos(T1 * .047 + u_seed)) + (p / VIEW - .5) * .55; float off = length(tilt - lamp1), fire = exp(-off * off * 3.4);
  vec2 f = rot(.5 + .25 * (h0.x - .5)) * q; float lam = gn(vec2(f.x * 3., f.y * 130.)) + .7 * gn(vec2(f.x * 6., f.y * 290.)), crack = exp(-abs(gn(vec2(f.x * 1.1, f.y * 6.5) + 3.)) * 60.) * smoothstep(.3, .6, n01(w * 2. + 9.)) + exp(-abs(gn(vec2(f.y * 2.1, f.x * 5.) + 13.)) * 80.) * .6 * smoothstep(.4, .7, n01(w * 2. + 29.)), mott = fbm(w * 3.) + .5 * fbm(w * 11.), film1 = .9 * off + .55 * fbm(w * .9 + 50.) + .10 * mott + .28 * h0.y + .05 * lam;
  vec3 hue1 = DAY ? lch(.75, .150, 4.35 + film1 * 4.2) : lch(.62 + .12 * fire, .165, 4.55 - film1 * 3.9); vec3 c = DAY ? mix(vec3(.72, .735, .76), vec3(.92, .915, .90), sat(.5 + mott)) : mix(vec3(.030, .038, .040), vec3(.10, .115, .11), sat(.45 + .7 * mott)); c *= 1. + (DAY ? .03 : .16) * lam;
  float sheen = fire * (.62 + .30 * lam + .35 * mott) * smoothstep(.0, .06, d2 - d1 + .02); c = DAY ? mix(c, hue1, clamp(sheen * 1.7, 0., .92)) + .06 * fire * fire : c + hue1 * max(sheen, 0.) * 1.10; c *= 1. - (DAY ? .16 : .55) * crack; c *= 1. - (DAY ? .06 : .30) * smoothstep(.035, 0., d2 - d1); c += (DAY ? .08 : .05) * step(.985, h21(floor(q * 150.))) * pow(.5 + .5 * sin(T1 * .7 + h21(floor(q * 150.) + 3.) * 90.), 6.);
  done(finish(polish(c, p, DAY ? .060 : .060)));
}` },
  };

  N.add(LIST, SRC);
}());
