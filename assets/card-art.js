/* ═══════════════════════════════════════════════════════════════════════
   CARD ART — generative artwork for the Knowledge Base cards.

   Every live card gets its own piece, drawn by one fragment shader that
   knows thirty-two motifs. Each motif is a picture of its guide's subject:
   attention as warped silk, Vision as an iris, Chips as an iridescent
   wafer, Quantization as a smooth field crushed into steps, Hardware as a die
   floorplan on blueprint paper, Training as a sweep of loss curves, and so on.

   How it runs
     · One WebGL context, never attached to the page. Each card is rendered
       into it once, at the card's real pixel size, and the result is
       copied into a plain 2D canvas inside the card — the "poster". Twenty
       cards cost one GL context, not twenty (browsers cap them near 16).
     · Posters are baked lazily, as cards approach the viewport.
     · Motion artwork, Apple Music style: while the pointer is over a card
       (or, on touch screens, while the card sits mid-screen) the shader
       runs live and the piece plays. When it stops, the poster fades back
       in over the last frame, so the card always settles on the same
       image it was checked against for contrast.
     · Text stays legible on any art. After a bake, the pixels behind the
       title, description, badge and arrow are sampled. The script picks a
       dark or light ink per zone (top text and footer separately), and if
       neither clears WCAG AA it adds the faintest scrim that does: 4.5:1
       for body text, 3:1 for the large title and the arrow.
     · No WebGL, or a shader that will not compile: the cards keep their
       flat palette colours and nothing else changes.

   Adding a guide: give it a GALLERY entry (motif + five colours, ordered
   as each motif's comment describes). A guide without one still gets art —
   a motif picked from its id and the palette of a guide that shares its
   colour token.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const grid = document.getElementById('grid-live');
  if (!grid) return;

  const MOTIFS = ['silk', 'lens', 'chrome', 'trails', 'orbits', 'wafer', 'contour', 'stained',
                  'lattice', 'slabs', 'code', 'roc', 'dial', 'boxes', 'lanes', 'spiral',
                  'steps', 'halftone', 'terrain', 'stream', 'floorplan', 'runs', 'gridworld',
                  'loom', 'lift', 'guilloche', 'aperture', 'parcels', 'pounce', 'skyline', 'paperboat', 'well'];

  /* id → [motif, c0, c1, c2, c3, c4] */
  const GALLERY = {
    'lm':                 ['silk',     '#0B4F4A', '#1FAE8E', '#7EE0C0', '#E6F8EF', '#B9AEFF'],
    'vision':             ['lens',     '#071B4D', '#1747C9', '#4FA3FF', '#BFE3FF', '#F4FAFF'],
    'nvidia':             ['chrome',   '#040506', '#11161A', '#2A6B2F', '#86D42F', '#F1FFD9'],
    'inference':          ['trails',   '#2A0B2E', '#FF4D7E', '#F0806A', '#FFD9BC', '#FFF5E6'],
    'agents':             ['orbits',   '#F7B7A8', '#FF8C7A', '#FFD27A', '#5B1F3A', '#FFF1EA'],
    'chips':              ['wafer',    '#0D0B08', '#3A2C17', '#D9B979', '#F4DFAE', '#FFFFFF'],
    'software':           ['contour',  '#0B4A43', '#1C7F72', '#5CC9B5', '#BDEDE3', '#ECFBF7'],
    'design-patterns':    ['stained',  '#3B0E3A', '#C9469A', '#F28CC4', '#9F8CFF', '#FDE4F2'],
    'pytorch-essentials': ['lattice',  '#0B0A24', '#2B2477', '#7E78FF', '#FF7A2F', '#FFE0B8'],
    'models':             ['slabs',    '#CFF1DC', '#7FD9AE', '#2FAF85', '#0E4F3C', '#F4FFF8'],
    'code':               ['code',     '#100D06', '#2A210C', '#9C7A22', '#FFD35A', '#FFF6D6'],
    'metrics':            ['roc',      '#EAF7FF', '#B3E1F7', '#3E8FD6', '#183E86', '#FFFFFF'],
    'evals':              ['dial',     '#FFEBDA', '#FFC9A3', '#FF8A57', '#9C3320', '#FFFFFF'],
    'object-detection':   ['boxes',    '#1E0820', '#5A1450', '#FF5FAE', '#FFB8DF', '#7DF9FF'],
    'vectorization':      ['lanes',    '#C9C7FF', '#8E8AF5', '#4B45D6', '#FF7AC6', '#F3F2FF'],
    'programming':        ['spiral',   '#140E06', '#3B2A10', '#B8862E', '#FFCF73', '#FFF4DC'],
    'quantization':       ['steps',    '#03201A', '#0B4A3B', '#1E8F6C', '#62D6A8', '#D9FFF0'],
    'model-optimization': ['halftone', '#FFE5DD', '#F7A08E', '#E2533F', '#6E1E17', '#FFF6F2'],
    'hardware':           ['floorplan', '#06182E', '#0E3563', '#4C9AF0', '#CFE6FF', '#FFB27A'],
    'machine-learning':   ['terrain',  '#F6E39A', '#E8C24A', '#A27A12', '#3D2A05', '#FFF9E3'],
    'math':               ['stream',   '#BFEDE6', '#0F6F72', '#1E9C9A', '#7FE0D3', '#F1FFFC'],
    'training':           ['runs',     '#ECE8FF', '#C4BAFF', '#7464E6', '#1B1450', '#F26B1D'],
    'reinforcement-learning': ['gridworld', '#FCEBDC', '#F4CDAE', '#D9774A', '#4A1E10', '#FF6A1F'],
    'jax-essentials':     ['loom',     '#1D1250', '#3A23A6', '#6C52F0', '#FFD24D', '#F2EEFF'],
    'export':             ['lift',     '#06251D', '#0D4A3B', '#1C7D62', '#EDBE47', '#EAF7F0'],
    'security':           ['guilloche', '#FBE4EA', '#F3B8C8', '#A3204A', '#5E0F2B', '#FFF7F2'],
    'computational-photography': ['aperture', '#0C0C0E', '#26262A', '#5B5B62', '#F4B63F', '#F3F3F0'],
    'huggingface':        ['parcels',  '#FBE3A4', '#F2B52E', '#C98312', '#6A4210', '#FFF8E3'],
    'jepa':               ['pounce',   '#15130F', '#2C3315', '#9DB04A', '#FF8A4A', '#FFE9D2'],
    'beyond-language':    ['paperboat', '#0E0910', '#4A1218', '#8E1712', '#F0402E', '#FFB04A'],
    'rsi':                ['well',     '#0A2E36', '#0C7C86', '#C8452E', '#E9B44C', '#F6F1E4'],
    'components':         ['skyline',  '#05050F', '#17126B', '#4238F2', '#FF8A4F', '#FFEBD3'],
  };

  /* ───────────────────────────────────────────────────────── shaders ── */

  const VERT = 'attribute vec2 a;varying vec2 v_uv;void main(){v_uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';

  const FRAG = `
#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_t, u_seed, u_hover, u_dpr;
uniform vec2 u_mouse;
uniform int u_motif;
uniform vec3 u_c0, u_c1, u_c2, u_c3, u_c4;

#define PI 3.14159265
#define TAU 6.28318531

float zone;   /* 0 in the top-left text corner, 1 in the bottom-right */

float sat(float x){ return clamp(x, 0., 1.); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 screen(vec3 a, vec3 b){ return 1. - (1. - a)*(1. - clamp(b, 0., 1.)); }

float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
float hash1(float n){ return hash(vec2(n, n*1.618 + 4.7)); }
vec2 hash2(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz)*p3.zy); }

vec3 permute(vec3 x){ return mod(((x*34.) + 1.)*x, 289.); }
float snoise(vec2 v){
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.);
  vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
  m = m*m; m = m*m;
  vec3 x = 2.*fract(p*C.www) - 1.;
  vec3 h = abs(x) - .5;
  vec3 ox = floor(x + .5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - .85373472095314*(a0*a0 + h*h);
  vec3 g;
  g.x = a0.x*x0.x + h.x*x0.y;
  g.yz = a0.yz*x12.xz + h.yz*x12.yw;
  return 130.*dot(m, g);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++){ v += a*snoise(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 3.1; a *= .5; }
  return .5 + .5*v;
}
float fbm3(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 3; i++){ v += a*snoise(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 3.1; a *= .5; }
  return .5 + .5*v/.875;
}
vec3 pal(float t){
  t = sat(t)*4.;
  vec3 c = mix(u_c0, u_c1, sat(t));
  c = mix(c, u_c2, sat(t - 1.));
  c = mix(c, u_c3, sat(t - 2.));
  return mix(c, u_c4, sat(t - 3.));
}
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = sat(dot(pa, ba)/max(dot(ba, ba), 1e-6)); return length(pa - ba*h); }
/* anti-aliased iso-line of v at every integer, about px pixels wide */
float isoLine(float v, float px){ float w = fwidth(v); return 1. - smoothstep(w*px*.5, w*(px*.5 + 1.), abs(fract(v + .5) - .5)); }
float fill(float d){ float w = fwidth(d); return 1. - smoothstep(-w, w, d); }
float stroke(float d, float px){ float w = fwidth(d); return 1. - smoothstep(w*px*.5, w*(px*.5 + 1.), abs(d)); }
float bayer2(vec2 a){ a = floor(a); return fract(a.x/2. + a.y*a.y*.75); }
float bayer4(vec2 a){ return bayer2(.5*a)*.25 + bayer2(a); }

/* ── 0 silk · Language Modelling ── attention as warped silk
   c0 shadow · c1 body · c2 main · c3 ground · c4 highlight */
vec3 m_silk(vec2 p, vec2 uv, float t){
  vec2 s = p*.8 + u_seed*vec2(7.1, 3.3);
  vec2 q = vec2(fbm3(s + vec2(0., t*.12)), fbm3(s + vec2(5.2, 1.3) - t*.09));
  vec2 r = vec2(fbm3(s + 2.4*q + vec2(1.7, 9.2) + t*.18), fbm3(s + 2.4*q + vec2(8.3, 2.8) - t*.14));
  float f = fbm3(s + 2.6*r);
  vec3 col = mix(u_c3, u_c2, smoothstep(.28, .78, f));
  col = mix(col, u_c1, smoothstep(.5, .9, q.x)*.75*mix(.5, 1., zone));
  col = mix(col, u_c4, smoothstep(.45, .8, r.x)*.7);
  col = mix(col, u_c0, smoothstep(.58, .9, r.y)*.5*zone);
  float fold = pow(1. - abs(fract(f*1.6 + r.x*.8) - .5)*2., 5.);
  return screen(col, vec3(fold*.14));
}

/* ── 1 lens · Vision ── an iris, refraction rings, bokeh
   c0 pupil · c1 iris deep · c2 iris bright · c3 field · c4 light */
vec3 m_lens(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c4, u_c3, sat(uv.x*.5 + (1. - uv.y)*.75 - .1));
  vec2 c = vec2(.25, -.31);
  vec2 d = p - c; float r = length(d); float a = atan(d.y, d.x);
  col = mix(col, u_c2, exp(-r*r*8.)*.5);
  float pr = .075 + .025*sin(t*1.4);
  float R = .26;
  float fib = .5 + .5*sin(a*46. + 7.*fbm(d*5. + u_seed*9.) + t*.5);
  vec3 ic = mix(u_c1, u_c2, fib*.65 + .35*smoothstep(pr, R, r));
  ic = mix(ic, u_c0, smoothstep(R*.6, R, r)*.5);
  col = mix(col, ic, smoothstep(R + .004, R - .004, r));
  col = mix(col, u_c0, smoothstep(pr + .006, pr - .006, r));
  col = mix(col, vec3(1.), smoothstep(.03, .018, length((d - vec2(-.045, .05))*vec2(1., 1.25)))*.9);
  for (int k = 0; k < 3; k++){
    float rr = R + .06 + float(k)*.07;
    vec3 ring = exp(-pow((vec3(r) - vec3(rr - .006, rr, rr + .006))*120., vec3(2.)));
    col = screen(col, ring*vec3(.9, .95, 1.)*(.4 - float(k)*.1));
  }
  for (int i = 0; i < 8; i++){
    float fi = float(i);
    vec2 h = hash2(vec2(fi, u_seed*13.));
    vec2 bc = vec2(mix(-.48, .48, h.x), mix(-.5, .2, h.y)) + .03*vec2(sin(t*.6 + fi), cos(t*.5 + fi*2.));
    float br = .03 + .07*hash1(fi + u_seed*5.);
    col = screen(col, u_c4*smoothstep(br, br - .012, length(p - bc))*.2*(.4 + .6*h.y)*zone);
  }
  return col;
}

/* ── 2 chrome · NVIDIA ── brushed metal under a moving light
   c0 base · c1 base lift · c2 low sheen · c3 sheen · c4 specular */
vec3 m_chrome(vec2 p, vec2 uv, float t){
  vec2 q = rot(.55)*p;
  float brush = .5 + .5*(snoise(vec2(q.x*3., q.y*140.) + u_seed)*.5 + snoise(vec2(q.x*9., q.y*420.))*.3 + snoise(vec2(q.x*1.2, q.y*30.))*.2);
  float band = q.x - .40 + .12*sin(q.y*3. + 1.2) - .3*sin(t*.55);
  float lift = mix(.18, 1., zone);
  float sheen = exp(-band*band*16.)*lift;
  float sheen2 = exp(-pow(band + .5, 2.)*30.)*.4*lift;
  vec3 col = mix(u_c0, u_c1, sat(uv.y*.7 + .1));
  col += (u_c3*sheen + u_c2*sheen2)*(.45 + .75*brush);
  col += u_c4*pow(sheen, 5.)*.5*brush;
  return col*(.92 + .16*brush);
}

/* ── 3 trails · Inference ── long-exposure light trails at dusk
   c0 night · c1 trail · c2 dusk · c3 sky · c4 white-hot */
vec3 m_trails(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c3, u_c2, smoothstep(.85, .3, uv.y));
  col = mix(col, u_c0, smoothstep(.5, .0, uv.y)*.9);
  col = screen(col, u_c4*exp(-pow((uv.y - .46)*7., 2.))*.3);
  for (int i = 0; i < 16; i++){
    float fi = float(i);
    float h1 = hash1(fi*1.31 + u_seed), h2 = hash1(fi*2.77 + u_seed), h3 = hash1(fi*4.19 + u_seed);
    float y = mix(-.47, -.04, h1);
    float dy = p.y - y - .05*sin(p.x*2.2 + h2*6.);
    float w = mix(.0025, .008, h3)*(1. + (-.04 - y)*2.);
    float prof = exp(-dy*dy/(w*w));
    float head = fract(h3 + t*mix(.12, .3, h2))*2.8 - 1.4;
    float dx = head - p.x;
    float k = step(0., dx)*sat(1. - dx/mix(.5, 1.4, h1));
    vec3 tc = mix(u_c1, u_c4, step(.55, h2));
    col = screen(col, tc*prof*k*1.2);
    col = screen(col, u_c4*exp(-(dx*dx*900. + dy*dy*9000.))*.9);
  }
  return col;
}

/* ── 4 orbits · Agents ── bodies on tilted orbits round a soft sun
   c0 ground B · c1 halo · c2 sun · c3 ink · c4 ground A */
vec3 m_orbits(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c4, u_c0, sat(uv.x*.45 + (1. - uv.y)*.65 - .1));
  vec2 c = vec2(.22, -.30);
  float sd = length(p - c);
  col = mix(col, u_c1, exp(-sd*sd*6.)*.8);
  col = mix(col, u_c2, exp(-sd*sd*30.)*.9);
  col = screen(col, vec3(exp(-sd*sd*260.)*.8));
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float A = .16 + fi*.1;
    float tilt = -.45 + fi*.22;
    vec2 q = rot(tilt)*(p - c);
    q.y /= .42;
    col = mix(col, u_c3, stroke(length(q) - A, 1.2)*.45);
    float ang = fi*2.4 + u_seed*6. + t*(.9 - fi*.15);
    vec2 bp = rot(-tilt)*(vec2(cos(ang), sin(ang)*.42)*A) + c;
    float bd = length(p - bp);
    float bs = .014 + .006*fi;
    col = mix(col, u_c3, fill(bd - bs));
    col = screen(col, u_c2*exp(-bd*bd*1200.)*.5);
  }
  return col;
}

/* ── 5 wafer · Chips ── an iridescent wafer, die grid and flat
   c0 dark · c1 glow · c2 tint · c3 rim · c4 white */
vec3 m_wafer(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.y*.4 + uv.x*.2)*.6);
  /* a round wafer tucked into the lower right corner: no flat cut and only
     a faint rim, so no straight edge runs across the footer as a bar */
  vec2 c = vec2(.62, -.52);
  float R = .58;
  vec2 d = p - c; float r = length(d);
  float edge = r - R;
  float disk = fill(edge);
  float th = r*2.2 + .4*fbm(d*2.2 + u_seed*4.) + .15*sin(atan(d.y, d.x)*2. + 1.) + t*.22;
  vec3 irid = mix(.5 + .5*cos(TAU*(th + vec3(0., .33, .67))), u_c2, .3);
  vec2 g = rot(.8)*d*15.;
  vec2 gf = abs(fract(g) - .5);
  float gw = fwidth(g.x)*1.2;
  float lines = smoothstep(.5 - gw, .5, max(gf.x, gf.y));
  vec3 w = irid*(.78 + .22*fbm(floor(g)*.37))*(1. - lines*.35);
  w = screen(w, vec3(exp(-pow(dot(d, normalize(vec2(1., .7))) + .1 - .3*sin(t*.5), 2.)*18.)*.45));
  col = mix(col, w, disk);
  col = screen(col, u_c3*exp(-edge*edge*2000.)*.25);
  return screen(col, u_c1*exp(-r*r*2.)*.25*(1. - disk));
}

/* ── 6 contour · Software Engineering ── a topographic survey
   c0 line · c1 deep · c2 mid · c3 high · c4 paper */
vec3 m_contour(vec2 p, vec2 uv, float t){
  vec2 s = p*1.4 + u_seed*5.;
  float h = fbm(s + vec2(t*.06, 0.)) + .45*fbm(s*2.3 - t*.05) + .35*zone;
  vec3 col = mix(u_c4, u_c3, smoothstep(.45, 1.05, h));
  col = mix(col, u_c2, smoothstep(.95, 1.25, h)*.6);
  float v = h*14.;
  float major = step(abs(mod(floor(v + .5), 5.)), .5);
  float k = mix(.3, 1., zone);
  col = mix(col, u_c1, isoLine(v, 1.)*.45*k);
  return mix(col, u_c0, isoLine(v, 2.2)*major*.55*k);
}

/* ── 7 stained · Design Patterns ── a stained-glass tessellation
   c0 lead · c1-c3 glass · c4 pale glass */
vec3 voronoi(vec2 x, float t){
  vec2 n = floor(x), f = fract(x);
  vec2 mg = vec2(0.), mr = vec2(0.); float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
    vec2 g = vec2(float(i), float(j));
    vec2 o = .5 + .42*sin(t*.6 + TAU*hash2(n + g));
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < md){ md = d; mr = r; mg = g; }
  }
  float ed = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++){
    vec2 g = mg + vec2(float(i), float(j));
    vec2 o = .5 + .42*sin(t*.6 + TAU*hash2(n + g));
    vec2 r = g + o - f;
    if (dot(mr - r, mr - r) > .00001) ed = min(ed, dot(.5*(mr + r), normalize(r - mr)));
  }
  return vec3(ed, hash(n + mg), sqrt(md));
}
vec3 m_stained(vec2 p, vec2 uv, float t){
  vec2 x = p*4.2 + u_seed*3.;
  vec3 v = voronoi(x, t);
  vec3 gc = v.y < .3 ? u_c1 : v.y < .55 ? u_c2 : v.y < .75 ? u_c3 : u_c4;
  gc = mix(gc, vec3(1.), (1. - smoothstep(0., .55, v.z))*.18);
  gc *= .9 + .2*fbm(x*2. + v.y*10.);
  gc = mix(gc, u_c4, (1. - zone)*.5);
  return mix(gc, u_c0, (1. - smoothstep(.03, .03 + fwidth(v.x)*1.5, v.x))*mix(.3, .9, zone));
}

/* ── 8 lattice · PyTorch Essentials ── flying over a tensor lattice
   c0 sky · c1 horizon · c2 grid · c3 ember · c4 ember core */
vec3 m_lattice(vec2 p, vec2 uv, float t){
  float hz = -.2;
  vec3 col = mix(u_c1, u_c0, smoothstep(hz, .5, p.y));
  vec2 sc = vec2(.26, hz + .01);
  vec2 sd = (p - sc)*vec2(1., 1.5);
  float s2 = dot(sd, sd);
  col = screen(col, u_c3*exp(-s2*10.)*.85);
  col = screen(col, u_c4*exp(-s2*140.)*.9);
  if (p.y < hz){
    float depth = .32/(hz - p.y);
    vec2 g = vec2((p.x - sc.x)*depth*1.6, depth + t*.8);
    vec2 gf = abs(fract(g) - .5);
    vec2 w = fwidth(g);
    float grid = max(smoothstep(.5 - w.x*1.6, .5 - w.x*.2, gf.x), smoothstep(.5 - w.y*1.6, .5 - w.y*.2, gf.y));
    float fade = exp(-depth*.09)*smoothstep(0., .04, hz - p.y);
    vec2 nd = .5 - gf;
    col = mix(col, u_c2, grid*fade*.75);
    col = screen(col, u_c3*exp(-dot(nd, nd)*120.)*fade*.6);
    col = screen(col, u_c3*exp(-pow((p.x - sc.x)*5., 2.))*exp(-(hz - p.y)*6.)*.35);
  }
  return col;
}

/* ── 9 slabs · Models ── a stack of glass layers
   c0 ground top · c1 glass A · c2 glass B · c3 edge · c4 ground */
vec3 m_slabs(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c4, u_c0, sat(uv.y*.9));
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    vec2 q = p - vec2(.24, -.44 + fi*.085 + .014*sin(t*1.1 + fi*.9));
    q.y *= 1.9;
    q = rot(PI*.25)*q;
    float d = sdBox(q, vec2(.21), .05);
    float sh = 1. - smoothstep(-.03, .07, sdBox(q + vec2(.05, .05), vec2(.21), .05));
    col = mix(col, col*.86, sh*.35);
    float body = fill(d);
    vec3 glass = mix(u_c1, u_c2, fi/4.);
    glass = mix(glass, vec3(1.), smoothstep(-.1, .25, q.x + q.y)*.25);
    col = mix(col, mix(col, glass, .62), body);
    col = mix(col, u_c3, stroke(d, 1.2)*.55);
    col = screen(col, vec3(stroke(d + .012, 1.)*.35*step(0., q.y - q.x)));
  }
  return col;
}

/* ── 10 code · Code ── a phosphor minimap of source
   c0 screen · c1 screen lift · c2 token · c3 keyword · c4 cursor */
vec3 m_code(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.5 + (1. - uv.y)*.4 - .1));
  float a = u_res.x/u_res.y;
  float rows = 23.;
  float ry = uv.y*rows + t*1.6;
  float row = floor(ry);
  float fy = (fract(ry) - .5)/rows;
  float rh = hash(vec2(row, u_seed*7.));
  float x = uv.x*a - (.42*a + floor(hash(vec2(row*1.7, u_seed*3. + 1.))*4.)*.05);
  float lineLen = mix(.12, .5, rh)*a;
  float tok = 0., hot = 0., glow = 0., cx = 0.;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float w = mix(.03, .12, hash(vec2(row*6. + fi, u_seed)))*a;
    if (cx + w > lineLen) break;
    float d = sdBox(vec2(x - cx - w*.5, fy), vec2(w*.5, .3/rows), .3/rows);
    float f = fill(d);
    float k = step(.72, hash(vec2(row*9. + fi, u_seed + 2.)));
    tok = max(tok, f*(1. - k)); hot = max(hot, f*k);
    glow = max(glow, exp(-max(d, 0.)*70.));
    cx += w + .022*a;
  }
  float on = step(.14, rh)*mix(.45, 1., zone);
  col = mix(col, u_c2, tok*on*.8);
  col = mix(col, u_c3, hot*on);
  col = screen(col, u_c2*glow*on*.12);
  float cur = fill(sdBox(vec2(uv.x*a - .52*a, uv.y - .215), vec2(.012*a, .45/rows), .002))*step(.5, fract(t*.9 + .25));
  col = mix(col, u_c4, cur);
  return col*(.94 + .06*sin(uv.y*u_res.y*1.3));
}

/* ── 11 roc · Metrics ── ROC curves, the area under one, an operating point
   c0 ground · c1 ground deep · c2 curve · c3 ink · c4 light */
float rocY(float x, float k){ return 1. - pow(1. - sat(x), k); }
vec3 m_roc(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat((1. - uv.y)*.8 + uv.x*.3 - .25));
  vec2 o = vec2(-.06, -.44);
  float S = .52;
  vec2 l = (p - o)/S;
  float inside = step(0., l.x)*step(l.x, 1.)*step(0., l.y)*step(l.y, 1.);
  vec2 gl = abs(fract(l*5. + .5) - .5);
  float grid = max(1. - smoothstep(0., fwidth(l.x*5.)*1.2, gl.x), 1. - smoothstep(0., fwidth(l.y*5.)*1.2, gl.y));
  col = mix(col, u_c2, grid*inside*.14);
  float kMain = 4.2 + .8*sin(t*1.1);
  float fMain = rocY(l.x, kMain);
  float under = inside*step(l.y, fMain);
  col = mix(col, mix(u_c2, u_c4, l.y*.6), under*(.18 + .22*l.y));
  float diag = stroke(l.y - l.x, 1.2)*step(.5, fract((l.x + l.y)*9.))*inside;
  col = mix(col, u_c3, diag*.35);
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float k = i == 0 ? kMain : i == 1 ? 2.4 + .4*sin(t*.8 + 1.) : 1.55;
    float d = l.y - rocY(l.x, k);
    float on = step(0., l.x)*step(l.x, 1.);
    col = mix(col, i == 0 ? u_c3 : u_c2, stroke(d, i == 0 ? 2.4 : 1.4)*on*(i == 0 ? .9 : .55));
  }
  float ox = .22 + .12*sin(t*.9);
  vec2 op = o + S*vec2(ox, rocY(ox, kMain));
  float od = length(p - op);
  col = screen(col, u_c4*exp(-od*od*900.)*.9);
  col = mix(col, u_c3, stroke(od - .016, 1.6));
  col = mix(col, u_c3, stroke(sdBox(l - .5, vec2(.5), 0.)*S, 1.)*.5);
  return col;
}

/* ── 12 dial · Evals ── a gauge mid-sweep
   c0 ground · c1 rays · c2 arc start · c3 ink · c4 light */
vec3 m_dial(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.5 + (1. - uv.y)*.6 - .25));
  vec2 c = vec2(.29, -.46);
  vec2 d = p - c; float r = length(d); float a = atan(d.y, d.x);
  col = mix(col, u_c1, (.5 + .5*cos(a*28.))*.3*smoothstep(1.1, .15, r));
  float g = mod(3.49 - mod(a + TAU, TAU) + TAU, TAU);
  float span = 3.84;
  float fr = g/span;
  float inG = step(g, span);
  float score = .74 + .14*sin(t*1.1);
  float tp = fr*20.;
  float tk = 1. - smoothstep(.05, .05 + fwidth(tp)*1.5, abs(fract(tp + .5) - .5));
  float majr = step(abs(mod(floor(tp + .5), 5.)), .5);
  col = mix(col, u_c3, tk*inG*step(mix(.40, .36, majr), r)*step(r, .43)*.8);
  float band = step(.27, r)*step(r, .32)*inG;
  col = mix(col, mix(col, u_c1, .6), band*step(score, fr));
  col = mix(col, mix(u_c2, u_c3, fr/score), band*step(fr, score));
  float na = 3.49 - score*span;
  float nd = sdSeg(p, c, c + .36*vec2(cos(na), sin(na)));
  col = mix(col, u_c3, fill(nd - .006));
  col = mix(col, u_c3, fill(r - .035));
  return screen(col, u_c4*fill(r - .014)*.9);
}

/* ── 13 boxes · Object Detection ── bokeh, and the boxes found in it
   c0 dark · c1 dark lift · c2 bokeh · c3 bokeh light · c4 box */
vec3 m_boxes(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.5 + (1. - uv.y)*.4));
  for (int i = 0; i < 14; i++){
    float fi = float(i);
    vec2 h = hash2(vec2(fi, u_seed));
    vec2 bc = vec2((h.x - .35)*1.3, (h.y - .7)*1.1) + .02*vec2(sin(t + fi), cos(t*.8 + fi));
    float br = .04 + .11*hash1(fi*3.3 + u_seed);
    float bd = length(p - bc);
    float disc = smoothstep(br, br - .012, bd);
    float ring = disc - smoothstep(br - .006, br - .03, bd);
    col = screen(col, mix(u_c2, u_c3, hash1(fi*7.1))*(disc*.18 + ring*.12)*(.4 + .6*hash1(fi*1.9)));
  }
  for (int i = 0; i < 3; i++){
    vec2 c = i == 0 ? vec2(.19, -.26) : i == 1 ? vec2(-.14, -.27) : vec2(.38, .16);
    vec2 b = i == 0 ? vec2(.16, .14) : i == 1 ? vec2(.07, .055) : vec2(.045, .06);
    c += .012*vec2(sin(t*1.3 + float(i)*2.), cos(t + float(i)));
    vec2 q = p - c;
    float d = sdBox(q, b, .012);
    float L = .055;
    float keep = abs(q.x) < b.x - .02 ? step(b.x - L, abs(q.x)) : step(b.y - L, abs(q.y));
    col = mix(col, u_c4, stroke(d, 2.)*keep);
    col = screen(col, u_c4*exp(-abs(d)*50.)*.16);
    col = mix(col, u_c4, fill(sdBox(q - vec2(-b.x + .04, b.y + .022), vec2(.04, .016), .005))*.9);
  }
  return col;
}

/* ── 14 lanes · Vectorization ── one instruction, many lanes
   c0 ground deep · c1 lane · c2 packet · c3 hot packet · c4 ground */
vec3 m_lanes(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c4, u_c0, sat((1. - uv.y)*.7 + uv.x*.2));
  vec2 q = rot(-.38)*p;
  float ly = q.y*15.;
  float lane = floor(ly), fy = fract(ly);
  float wy = fwidth(ly);
  float body = smoothstep(.12, .12 + wy*1.5, fy)*(1. - smoothstep(.58 - wy*1.5, .58, fy));
  float px = q.x*4.5 - t*1.2;
  float cell = floor(px), fx = fract(px);
  float wx = fwidth(px);
  float on = step(.3, hash(vec2(cell, lane + u_seed)));
  float packet = smoothstep(.06, .06 + wx*1.5, fx)*(1. - smoothstep(.62 - wx*1.5, .62, fx))*on;
  float z = smoothstep(-.1, .75, uv.x*.7 + (1. - uv.y)*.6);
  col = mix(col, u_c1, body*.3*z);
  col = mix(col, u_c2, body*packet*z*.85);
  return mix(col, u_c3, body*packet*z*step(.86, hash(vec2(cell*3.1, lane))));
}

/* ── 15 spiral · Programming ── recursion as a golden spiral
   c0 dark · c1 glow · c2 squares · c3 spiral · c4 core */
vec3 m_spiral(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.4 + (1. - uv.y)*.5 - .2)*.7);
  vec2 d = rot(t*.25)*(p - vec2(.24, -.26));
  float r = length(d) + 1e-4;
  float sq = 0.;
  for (int k = 0; k < 10; k++){
    float fk = float(k);
    float s = .5*pow(.618, fk*.5);
    float dd = sdBox(rot(fk*.32)*d, vec2(s), s*.08);
    sq = max(sq, stroke(dd, 1.2)*(1. - fk*.07));
  }
  float sp = (log(r)/.3063 - atan(d.y, d.x))/TAU;
  col = mix(col, u_c2, sq*.5);
  col = mix(col, u_c3, isoLine(sp, 1.6)*.9*smoothstep(.0, .05, r));
  col = screen(col, u_c4*exp(-r*r*120.)*.8);
  return screen(col, u_c2*exp(-r*r*5.)*.25);
}

/* ── 16 steps · Quantization ── a smooth field, quantized
   c0 → c4 a dark-to-light ramp */
vec3 m_steps(vec2 p, vec2 uv, float t){
  float f = .7*fbm(p*1.1 + u_seed*3. + vec2(t*.12, -t*.05)) + .62*zone - .12;
  float levels = floor(mix(14., 4., smoothstep(.1, .9, zone)));
  float bay = bayer4(floor(gl_FragCoord.xy/(3.*u_dpr))) - .5;
  float qf = floor(f*levels + .5 + bay*smoothstep(.2, .7, zone))/levels;
  return pal(sat(qf)) + (f - qf)*.25*smoothstep(.4, .9, zone);
}

/* ── 17 halftone · Model Optimization ── dots pruned and shrunk
   c0 ground · c1 dot light · c2 dot · c3 dot dark · c4 ground light */
vec3 m_halftone(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c4, sat(uv.y*.8 + .1));
  float a = u_res.x/u_res.y;
  vec2 q = rot(.785)*p*24.;
  vec2 cell = floor(q);
  vec2 f = fract(q) - .5;
  vec2 cp = rot(-.785)*(cell + .5)/24.;
  vec2 cuv = vec2(cp.x/a, cp.y) + .5;
  float dens = sat(cuv.x*.6 + (1. - cuv.y)*.75 - .2 + .1*sin(t*1.4 + cell.x*.3 + cell.y*.2));
  float keep = step(hash(cell + u_seed*17.), .25 + .9*dens);
  float rad = .5*sqrt(dens)*keep;
  float dm = fill(length(f) - rad);
  vec3 dc = mix(u_c1, u_c2, smoothstep(.2, .7, dens));
  dc = mix(dc, u_c3, smoothstep(.75, 1., dens)*.6);
  return mix(col, dc, dm);
}

/* ── 18 terrain · Machine Learning ── a loss surface and a descent
   c0 ground · c1 basin · c2 contour · c3 path · c4 light */
float lossAt(vec2 q){ vec2 d = rot(.5)*(q - vec2(.24, -.30)); return d.x*d.x*1.4 + d.y*d.y*6. + .012*sin(q.x*9.)*cos(q.y*7.); }
vec3 m_terrain(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c4, sat(uv.y*.6 + .25));
  float v = sqrt(lossAt(p))*9.;
  col = mix(col, u_c1, sat(1. - floor(v)*.12)*.5);
  col = mix(col, u_c2, isoLine(v, 1.)*.5*mix(.25, 1., zone));
  vec2 x = vec2(.43, .10);
  float path = 0., dots = 0.;
  float s = mod(t*3.5, 20.);
  vec2 ball = x;
  for (int k = 0; k < 18; k++){
    vec2 e = vec2(.002, 0.);
    vec2 g = vec2(lossAt(x + e.xy) - lossAt(x - e.xy), lossAt(x + e.yx) - lossAt(x - e.yx))/.004;
    vec2 nx = x - .15*g;
    path = max(path, fill(sdSeg(p, x, nx) - .0035));
    dots = max(dots, fill(length(p - nx) - .009));
    if (abs(float(k) - floor(s)) < .5) ball = mix(x, nx, fract(s));
    x = nx;
  }
  col = mix(col, u_c3, path*.8);
  col = mix(col, u_c3, dots);
  col = screen(col, u_c4*exp(-dot(p - x, p - x)*500.)*.9);
  float bd = length(p - ball);
  col = mix(col, u_c4, fill(bd - .013));
  return mix(col, u_c3, stroke(bd - .013, 1.5));
}

/* ── 19 stream · Mathematics ── potential flow past a spinning cylinder
   c0 ground deep · c1 cylinder dark · c2 streamline · c3 cylinder light · c4 paper */
vec3 m_stream(vec2 p, vec2 uv, float t){
  vec2 d = (p - vec2(.22, -.27))*3.2;
  float r2 = max(dot(d, d), 1e-3);
  float R2 = .55;
  float psi = d.y*(1. - R2/r2) + .42*log(r2);
  float phi = d.x*(1. + R2/r2);
  float inside = 1. - smoothstep(R2 - .02, R2 + .02, r2);
  vec3 col = mix(u_c4, u_c0, sat((1. - uv.y)*.6 + uv.x*.3 - .2));
  float k = mix(.3, 1., zone)*(1. - inside);
  float dash = .6 + .4*sin(phi*9. - t*3.);
  col = mix(col, u_c2, isoLine(psi*3.2, 1.3)*.65*k*dash);
  vec3 cyl = mix(u_c1, u_c3, sat(.55 + dot(normalize(d), vec2(-.6, .8))*.45));
  col = mix(col, cyl, inside);
  return mix(col, u_c1, stroke(r2 - R2, 2.)*.6);
}

/* ── 20 floorplan · Hardware Engineering ── a die floorplan on blueprint paper
   c0 paper deep · c1 paper lift · c2 grid & wires · c3 block lines · c4 signal */
vec3 m_floorplan(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.55 + (1. - uv.y)*.3)*.6);
  /* drafting grid: fine every 1/18, bold every 1/3.6 */
  float fine = max(isoLine(p.x*18., 1.), isoLine(p.y*18., 1.));
  float bold = max(isoLine(p.x*3.6, 1.4), isoLine(p.y*3.6, 1.4));
  col = mix(col, u_c2, (fine*.10 + bold*.17)*mix(.55, 1., zone));
  /* the die, low and to the right so the text corner stays quiet */
  vec2 dc = vec2(.15, -.14), db = vec2(.35, .27);
  vec2 q = p - dc;
  col = mix(col, u_c1, fill(sdBox(q, db, .012))*.7);
  /* pins around the edge */
  vec2 pq = abs(q) - db;
  float px = fract(q.x*20.), py = fract(q.y*20.);
  float pinT = step(0., pq.y)*step(pq.y, .03)*step(abs(q.x), db.x - .02)*step(.3, px)*step(px, .7);
  float pinS = step(0., pq.x)*step(pq.x, .03)*step(abs(q.y), db.y - .02)*step(.3, py)*step(py, .7);
  col = mix(col, u_c3, max(pinT, pinS)*.8);
  /* a 4 x 3 floorplan: hatched memories, MAC-grid compute, plain logic */
  vec2 cs = (db*2. - .05)/vec2(4., 3.);
  for (int i = 0; i < 4; i++){
    for (int j = 0; j < 3; j++){
      vec2 id = vec2(float(i), float(j));
      vec2 h = hash2(id + u_seed*17.);
      vec2 cc = dc - db + .025 + cs*(id + .5);
      vec2 hs = cs*.5 - .006 - .008*h;
      vec2 r = p - cc;
      float d = sdBox(r, hs, .005);
      float kind = hash(id*3.7 + u_seed*5.);
      float breathe = .5 + .5*sin(t*1.6 + h.x*6.3 + h.y*3.1);
      vec3 base = mix(u_c1, u_c2, .22 + .25*breathe*step(.55, kind));
      col = mix(col, base, fill(d + .004)*.9);
      float region = step(d, -.012);
      float hatch = isoLine((r.x + r.y)*55., 1.);
      float macs = fill(sdBox(fract(r*34.) - .5, vec2(.30), .08));
      col = mix(col, u_c3, hatch*region*step(kind, .3)*.35);
      col = mix(col, u_c3, macs*region*step(.7, kind)*.55);
      col = mix(col, u_c3, stroke(d, 1.4)*.9);
    }
  }
  /* a bus across the die, with a signal travelling along it */
  vec2 P0 = vec2(-.10, .02), P1 = vec2(.05, .02), P2 = vec2(.05, -.20), P3 = vec2(.30, -.20);
  float w = min(sdSeg(p, P0, P1), min(sdSeg(p, P1, P2), sdSeg(p, P2, P3)));
  col = mix(col, u_c2, stroke(w, 1.6)*.85);
  float s = fract(t*.17)*.62;
  vec2 dp = s < .15 ? mix(P0, P1, s/.15) : s < .37 ? mix(P1, P2, (s - .15)/.22) : mix(P2, P3, (s - .37)/.25);
  col = screen(col, u_c4*exp(-dot(p - dp, p - dp)*1200.)*.9);
  col = mix(col, u_c4, fill(length(p - dp) - .011));
  /* an engineer's dimension line over the die */
  float dy = dc.y + db.y + .075;
  float dim = sdSeg(p, vec2(dc.x - db.x, dy), vec2(dc.x + db.x, dy));
  float ticks = min(sdSeg(p, vec2(dc.x - db.x, dy - .02), vec2(dc.x - db.x, dy + .02)),
                    sdSeg(p, vec2(dc.x + db.x, dy - .02), vec2(dc.x + db.x, dy + .02)));
  col = mix(col, u_c3, stroke(min(dim, ticks), 1.1)*.45*mix(.4, 1., zone));
  return col;
}

/* ── 21 runs · Training ── a hyperparameter sweep: loss curves falling under a schedule
   c0 paper · c1 paper deep · c2 sweep & ground · c3 the kept run · c4 the live step
   The ground under the kept run is its loss, deepening towards zero, so the falling curve
   survives as a silhouette under any blur. The faint runs above it are the sweep (one
   spikes and diverges); the kept run ends in the late drop of a warmup–stable–decay
   cooldown; the thin line along the foot is the learning-rate schedule. While the piece
   plays, the live step walks along the run. The ground never goes darker than c2, so
   dark ink holds its contrast over the whole card. */
float runLoss(float x, float k, float fl, float s){
  return fl + .44*exp(-(x + .05)*k) - .035*smoothstep(.78, .97, x) + .005*snoise(vec2(x*70., s));
}
vec3 m_runs(vec2 p, vec2 uv, float t){
  float a = u_res.x/u_res.y;
  float x = uv.x, y = uv.y;
  float k = mix(.35, 1., zone);
  vec3 col = mix(u_c0, u_c1, sat(x*.35 + (1. - y)*.45 - .10)*.55);
  /* a log-step grid */
  float g = max(isoLine(log2(1. + x*15.)*1.25, 1.), isoLine(y*7., 1.));
  col = mix(col, u_c2, g*.10*k);
  /* the kept run and the ground beneath it */
  float sd = 7.7 + u_seed*2.;
  float ym = runLoss(x, 4.2, .15, sd);
  float under = 1. - smoothstep(-.004, .004, y - ym);
  float depth = sat((ym - y)/max(ym, .06));
  vec3 ground = mix(mix(u_c1, u_c2, .35), u_c2, pow(depth, .8));
  ground = mix(ground, u_c2, .25*(1. - k));
  col = mix(col, ground, under);
  /* the sweep, above the kept run; one spikes and diverges */
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float kk = 2.6 + fi*.7 + hash1(fi + u_seed*9.)*.5;
    float yi = runLoss(x, kk, .20 + fi*.04, fi*3.1 + u_seed*4.);
    if (i == 1){
      float e = (x - .46)*26.;
      yi += .08*exp(-e*e) + .30*smoothstep(.50, 1.05, x)*smoothstep(.40, .55, x);
    }
    col = mix(col, u_c2, stroke(y - yi, 1.1)*.55*k*(1. - under));
  }
  /* the learning-rate schedule along the foot: warmup, plateau, cooldown */
  float lr = .05*smoothstep(0., .08, x)*(1. - .85*smoothstep(.80, 1., x));
  col = mix(col, mix(u_c0, u_c3, .5), stroke(y - .025 - lr, 1.1)*.35);
  /* the kept run, solid up to the live step and faint after it */
  float xs = .10 + .86*fract(t*.05 + .64);
  float done = step(x, xs);
  col = mix(col, u_c3, stroke(y - ym, 2.4)*mix(.40, .95, done));
  /* checkpoints along the trained part */
  vec2 P = vec2(x*a, y);
  for (int i = 1; i < 8; i++){
    float cx = float(i)*.125;
    vec2 cp = vec2(cx*a, runLoss(cx, 4.2, .15, sd));
    col = mix(col, u_c0, fill(length(P - cp) - .0075)*step(cx, xs)*.9);
    col = mix(col, u_c3, stroke(length(P - cp) - .0075, 1.2)*step(cx, xs));
  }
  /* the live step: a wide ember that survives blur, a sharp point that does not need to */
  float yl = runLoss(xs, 4.2, .15, sd);
  vec2 q = P - vec2(xs*a, yl);
  col = screen(col, u_c4*exp(-dot(q, q)*12.)*.75);
  col = screen(col, u_c4*exp(-dot(q, q)*900.)*.7);
  col = mix(col, u_c4, fill(length(q) - .012));
  return mix(col, u_c3, stroke(length(q) - .012, 1.4));
}

/* ── 22 gridworld · Reinforcement Learning ── values spreading back from a goal, and an agent walking there
   c0 paper · c1 paper deep · c2 value & cells · c3 the route & arrows · c4 the agent and the goal
   Every cell is tinted by its value, γ^(steps to the goal), so the colour deepens towards the
   goal at the foot of the card, between the chapter count and the arrow; the route fades in
   the text corner. Each cell carries the greedy policy's
   arrow; the route is what that policy does from a start up and to the left. While the piece
   plays, the agent walks the route, solid behind it and faint ahead. */
vec3 m_gridworld(vec2 p, vec2 uv, float t){
  float a = u_res.x/u_res.y;
  float k = mix(.3, 1., zone);
  float cs = 1./7.;
  vec3 col = mix(u_c0, u_c1, sat(uv.x*.4 + (1. - uv.y)*.4 - .15)*.6);
  vec2 ij = floor(p/cs), r = p - (ij + .5)*cs;
  vec2 G = floor(vec2(.5*a, -.5)/cs) + vec2(-3., 1.);   /* in the footer, between the count and the arrow */
  vec2 dv = G - ij;
  float steps = abs(dv.x) + abs(dv.y);
  float V = pow(.82, steps);
  float cell = sdBox(r, vec2(cs*.5 - .006), .012);
  col = mix(col, mix(u_c1, u_c2, .15 + .75*V*k), fill(cell)*(.35 + .55*k));
  col = mix(col, u_c2, stroke(cell, 1.)*.22*k);
  /* the greedy policy's arrow in every cell (ties go sideways) */
  vec2 dir = abs(dv.x) >= abs(dv.y) ? vec2(sign(dv.x), 0.) : vec2(0., sign(dv.y));
  float onGoal = step(steps, .5);
  float arr = sdSeg(r, -dir*cs*.16, dir*cs*.16);
  col = mix(col, u_c3, stroke(arr, 1.1)*.30*k*(1. - onGoal));
  col = mix(col, u_c3, fill(length(r - dir*cs*.16) - cs*.05)*.35*k*(1. - onGoal));
  /* the route that policy takes from the start, and the agent walking it */
  vec2 c = G + vec2(-3., 4.);   /* seven steps; the agent rests at the goal, then starts again */
  float s = fract(t*.06 + .55)*10.;
  vec2 agent = (c + .5)*cs;
  for (int i = 0; i < 10; i++){
    vec2 d2 = G - c;
    vec2 mv = abs(d2.x) >= abs(d2.y) ? vec2(sign(d2.x), 0.) : vec2(0., sign(d2.y));
    vec2 A = (c + .5)*cs, B = (c + mv + .5)*cs;
    float fi = float(i);
    float done = step(fi + 1., s);
    col = mix(col, u_c3, stroke(sdSeg(p, A, B), 2.4)*mix(.35, .9, done)*mix(.25, 1., zone));
    if (s >= fi && s < fi + 1.) agent = mix(A, B, smoothstep(0., 1., s - fi));
    c += mv;
  }
  /* the goal: a four-point star with a glow */
  vec2 g = p - (G + .5)*cs;
  vec2 ga = abs(g);
  float star = min(ga.x*.35 + ga.y, ga.x + ga.y*.35) - cs*.24;
  col = screen(col, u_c4*exp(-dot(g, g)*260.)*.55);
  col = mix(col, u_c4, fill(star));
  col = mix(col, u_c3, stroke(star, 1.2)*.8);
  /* the agent */
  vec2 q = p - agent;
  col = screen(col, u_c4*exp(-dot(q, q)*500.)*.7);
  col = mix(col, u_c4, fill(length(q) - cs*.13));
  return mix(col, u_c3, stroke(length(q) - cs*.13, 1.4));
}

/* ── 23 loom · JAX Essentials ── a Jacquard weave: over or under, by a punched pattern
   c0 gap · c1 warp · c2 warp light · c3 weft · c4 light */
vec3 m_loom(vec2 p, vec2 uv, float t){
  vec2 q = p*26.; vec2 cell = floor(q); vec2 f = fract(q) - .5;
  float wave = sin(cell.x*.42 + u_seed*6.) + cos(cell.y*.5 - cell.x*.17);
  float d = length((cell + .5)/26. - vec2(.2, -.24));
  float on = step(.35, sin(d*34. - t*1.1)*.5 + .5)*step(d, .46);
  float twill = step(mod(cell.x + cell.y, 4.), 1.5);
  float over = mix(twill, on, step(d, .5));
  over = mix(over, 0., smoothstep(.55, .1, zone));
  float warp = smoothstep(.5, .36, abs(f.x)), weft = smoothstep(.5, .36, abs(f.y));
  vec3 cw = mix(u_c1, u_c2, .5 + .5*cos(f.x*3.1) - .25 + .12*wave);
  vec3 cf = mix(u_c3*.82, u_c3, .5 + .5*cos(f.y*3.1));
  vec3 a = mix(mix(u_c0, cf, weft*.35), cw*(1. - .28*smoothstep(.3, .5, abs(f.y))), warp);
  vec3 b = mix(mix(u_c0, cw, warp*.6), cf*(1. - .28*smoothstep(.3, .5, abs(f.x))), weft);
  return mix(a, b, over);
}

/* ── 24 lift · Export ── floors of a building, and a lift on its way down
   c0 shaft · c1 wall · c2 wall light · c3 lit window · c4 light */
vec3 m_lift(vec2 p, vec2 uv, float t){
  float n = 7.; float y = uv.y*n; float fl = floor(y); float fy = fract(y);
  vec3 col = mix(u_c1, u_c2, .25 + .5*zone*(1. - uv.y*.6));
  col = mix(col, u_c0, smoothstep(.06, .03, abs(fy - .02)));
  vec2 w = vec2(p.x*13., fy); vec2 wc = vec2(floor(w.x), fl); vec2 wf = vec2(fract(w.x) - .5, fy - .52);
  float win = fill(sdBox(wf*vec2(1., 1.5), vec2(.3, .32), .04));
  float lit = step(.62, hash(wc + floor(t*.25 + hash(wc)*4.)*.37 + u_seed*9.));
  float shaftX = .24; float inS = fill(abs(p.x - shaftX) - .095);
  col = mix(col, mix(u_c0, u_c3, lit*.9), win*smoothstep(.12, .5, zone)*.85);
  col = mix(col, u_c0, inS);
  col = mix(col, u_c2, stroke(abs(p.x - shaftX) - .095, 1.5)*.8);
  float s = t*.32; float k = floor(s), e = smoothstep(0., .55, fract(s)); float pos = mod(k, 2.*n - 2.); float a = pos < n - 1. ? pos : 2.*n - 2. - pos; float nx = mod(k + 1., 2.*n - 2.); float b = nx < n - 1. ? nx : 2.*n - 2. - nx;
  float cy = (n - .5 - mix(a, b, e))/n - .5;
  vec2 c = p - vec2(shaftX, cy);
  col = mix(col, u_c2, inS*step(c.y, 2.)*step(0., c.y)*smoothstep(.006, .003, abs(abs(c.x) - .03)));
  col = screen(col, u_c3*exp(-dot(c, c)*50.)*.5);
  float cab = sdBox(c, vec2(.075, .058), .008);
  col = mix(col, u_c3, fill(cab)); col = mix(col, u_c4, fill(sdBox(c, vec2(.06, .043), .004))*.75);
  return mix(col, u_c0, smoothstep(.0045, .002, abs(c.x))*fill(cab));
}

/* ── 25 guilloche · Security ── the rosette of a banknote, drawn by turning envelopes
   c0 paper · c1 tint · c2 ink · c3 dark ink · c4 light */
vec3 m_guilloche(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c4, u_c0, sat(uv.x*.6 + (1. - uv.y)*.6));
  vec2 c = p - vec2(.22, -.26); float r = length(c), a = atan(c.y, c.x);
  float bg = 0.;
  for (int i = 0; i < 9; i++){ float fi = float(i); float y = .11*sin(p.x*9. + fi*.7 + t*.15 + u_seed*6.)*cos(p.x*3.1 - fi*.35) + (fi - 4.)*.012 + .3; bg += stroke(p.y - y, 1.)*.28; }
  col = mix(col, u_c1, sat(bg));
  float ink = 0.;
  for (int i = 0; i < 14; i++){
    float ph = float(i)/14.*TAU;
    float R = .26 + .075*sin(a*12. + ph + t*.16)*cos(a*4. - ph*2. - t*.1);
    float Q = .125 + .05*sin(a*18. - ph*2. - t*.2);
    ink += stroke(r - R, 1.1)*.55 + stroke(r - Q, 1.)*.5;
  }
  col = mix(col, u_c1, smoothstep(.36, .1, r)*.55);
  col = mix(col, mix(u_c2, u_c3, smoothstep(.3, .1, r)), sat(ink));
  float body = min(length(c - vec2(0., .012)) - .022, max(abs(c.x) - .011 - max(-c.y, 0.)*.16, max(-c.y - .05, c.y)));
  col = mix(col, u_c4, fill(r - .066)); col = mix(col, u_c3, stroke(r - .066, 2.));
  return mix(col, u_c3, fill(body));
}

/* ── 26 aperture · Computational Photography ── six blades, and light becoming a picture
   c0 dark · c1 blade · c2 blade edge · c3 flare · c4 light */
vec3 m_aperture(vec2 p, vec2 uv, float t){
  vec2 c = p - vec2(.21, -.25); float r = length(c), R = .33;
  vec3 col = mix(u_c1, u_c0, sat(r*1.4 + .1));
  vec2 g = floor(gl_FragCoord.xy/(5.*u_dpr)); float ph = hash(g + floor(t*5.)); 
  col += u_c4*step(1. - .12*smoothstep(.2, 1., zone), ph)*.16;
  float open = .11 + .055*sin(t*.55 + u_seed*6.);
  float inside = 1e3, edge = 0.; float shade = 0.;
  for (int i = 0; i < 6; i++){
    float an = float(i)/6.*TAU + open*2.6; vec2 n = vec2(cos(an), sin(an)); float d = dot(c, n) - open;
    inside = i == 0 ? d : max(inside, d);
    vec2 tn = vec2(-n.y, n.x); float side = dot(c, tn);
    if (d > 0. && side > -open*.58) { shade = .25 + .75*fract(float(i)*.37 + .2) ; edge = max(edge, stroke(d, 1.6)); }
  }
  float disc = fill(r - R);
  vec3 blade = mix(u_c1, u_c2, shade*.7*(1. - r*1.3) + .1);
  col = mix(col, blade, disc);
  float hole = fill(inside);
  vec3 spect = .5 + .5*cos(TAU*(vec3(0., .33, .67) + r*2.2 + atan(c.y, c.x)/TAU + t*.03));
  vec3 light = mix(u_c4, mix(u_c3, spect, .45), sat(r/open));
  col = mix(col, light, hole);
  col = mix(col, u_c4, edge*disc*.45*(1. - hole));
  col = mix(col, u_c2, stroke(r - R, 2.5)); col = mix(col, u_c0, stroke(r - R - .018, 5.)*.8);
  return screen(col, u_c3*exp(-r*r*16.)*.32);
}

/* ── 27 parcels · Hugging Face ── stacked parcels, and now and then one is lifted
   c0 ground · c1 lid · c2 side · c3 dark side · c4 tape */
vec3 m_parcels(vec2 p, vec2 uv, float t){
  float s = 5.2; vec2 q = (p + vec2(.03, .01))*s;
  vec3 col = mix(u_c4, u_c0, sat(uv.x*.5 + (1. - uv.y)*.7));
  for (int k = 0; k < 5; k++) for (int j = 0; j < 6; j++){
    float row = floor(q.y*1.333) + 2. - float(k); float off = mod(row, 2.)*.866;
    float cx = (floor((q.x - off)/1.732 + .5) + float(j == 0 ? 0 : j == 1 ? 1 : j == 2 ? -1 : 9))*1.732 + off; if (j > 2) continue;
    vec2 id = vec2(cx, row); float h = hash(id*1.7 + u_seed*11.);
    vec2 ctr = vec2(cx, row*.75); vec2 u = ctr/s; float z = smoothstep(0., 1., (u.x/(u_res.x/u_res.y) + .5)*.55 + (.5 - u.y)*.75 - .25);
    if (h > z*1.5 - .12) continue;
    float up = .2*pow(max(0., sin(t*.7 + h*40.)), 12.); vec2 d = q - ctr - vec2(0., up); d /= .47; 
    vec2 e = vec2(d.x/.866, d.y);
    float top = max(abs(e.x)*.5 + abs(e.y - .5) - .5, -9.);
    float left = max(max(-e.x - 1., e.x), max(e.y - .5 - (e.x + 1.)*-.5 - .0, -(e.y + .5 + e.x*.5 + .5) + 0.));
    left = max(max(-e.x - 1., e.x), max(e.y + e.x*.5, -(e.y + e.x*.5 + 1.)));
    float right = max(max(e.x - 1., -e.x), max(e.y - e.x*.5, -(e.y - e.x*.5 + 1.)));
    float w = fwidth(q.y)*3.; float a1 = smoothstep(w, -w*.2, top), a2 = smoothstep(w, -w*.2, left), a3 = smoothstep(w, -w*.2, right);
    vec3 tone = mix(u_c1, u_c2, h*.35);
    col = mix(col, tone*.86, a2); col = mix(col, mix(u_c2, u_c3, .25), a3); col = mix(col, tone, a1);
    float tp = abs((e.y - .5) - e.x*.5*-1. - 0.); tp = abs((e.y - .5) + e.x*.5);
    col = mix(col, u_c4, a1*step(tp, .13)*.9);
    col = mix(col, u_c4, a3*step(abs(e.x - .5), .13)*step(-.42 + e.x*.5, e.y)*.8);
  }
  return col;
}

/* ── 28 pounce · JEPA ── many imagined leaps over the grass, and the one that is taken
   c0 dusk · c1 deep grass · c2 lit grass · c3 the leap · c4 imagined leaps */
vec3 m_pounce(vec2 p, vec2 uv, float t){
  float a = u_res.x/u_res.y; vec2 o = vec2(-.30*a, -.35);
  vec3 col = mix(mix(u_c1, u_c0, .35), u_c0, sat(uv.y*1.7));
  col = screen(col, u_c3*exp(-pow(length((p - vec2(.30*a, -.36))*vec2(.8, 1.3))*2.6, 2.))*.30);
  for (int k = 0; k < 10; k++){
    float f = float(k), best = step(8.5, f), h = hash1(f*3.1 + u_seed*7.);
    float L = best > .5 ? .60*a : a*(.16 + .085*f + .02*sin(t*.4 + f)), H = best > .5 ? .50 : .16 + .34*h + .02*sin(t*.5 + f*2.);
    float u = (p.x - o.x)/L; if (u < 0. || u > 1.) continue;
    float y = o.y + 4.*H*u*(1. - u), sl = 4.*H*(1. - 2.*u)/L, d = abs(p.y - y)/sqrt(1. + sl*sl);
    if (best > .5) {
      float go = fract(t*.16 + .72), dm = length(p - vec2(o.x + L*go, o.y + 4.*H*go*(1. - go)));
      col = screen(col, u_c3*exp(-d*d*900.)*.5*smoothstep(go - .5, go, u)*step(u, go));
      col = mix(col, u_c3, (1. - smoothstep(.016, .024, d))*(.45 + .55*step(u, go)));
      col = screen(col, u_c3*exp(-dm*dm*90.)*.9); col = mix(col, u_c4, 1. - smoothstep(.040, .048, dm));
    } else col = mix(col, u_c4, (1. - smoothstep(.0025, .006, d))*.42*step(.42, fract(u*(14. + f*3.) - t*.25)));
  }
  for (int j = 0; j < 3; j++){
    float f = float(j), n = 26. + 12.*(2. - f), x = p.x*n + f*7.3, near = f*.5;
    for (int m = -2; m < 3; m++){
      float id = floor(x) + float(m), r = hash(vec2(id, f + 3.)), top = -.40 + .15*r - .045*f;
      float v = sat((p.y + .52)/(top + .52)), sway = (r - .5)*1.6 + .5*sin(t*.9 + id*.35 + f);
      float w = .34*(1. - v), dx = abs(x - id - .5 - sway*v*v); if (p.y > top) continue;
      col = mix(col, mix(u_c1, u_c2, (.18 + .55*near + .4*r)*(.35 + .65*v)), 1. - smoothstep(w - .06, w + .06, dx));
    }
  }
  return col;
}

/* Components: a chip as a city at night, seen from above, with one light that walks its streets
   and is the only lamp. c0 the night, c1 walls, c2 roofs, c3 a few warm towers, c4 the light */
vec3 m_skyline(vec2 p, vec2 uv, float t){
  vec3 col = mix(u_c0, u_c1, .22*sat(1. - uv.y));
  float walk = t*.9 + 3.4, leg = floor(walk), f = fract(walk), k = mod(leg, 4.);
  vec2 lamp = k < .5 ? vec2(mix(0., 5., f), 0.) : k < 1.5 ? vec2(5., mix(0., -5., f)) : k < 2.5 ? vec2(mix(5., 0., f), -5.) : vec2(0., mix(-5., 0., f));
  lamp += vec2(3., -2.);
  float last = 1.; vec2 d = p + vec2(.02, .20);
  for (int i = 0; i < 44; i++){
    float z = .36*(1. - float(i)/43.);
    vec2 g = vec2(d.x, (d.y - z*.80)*1.8); g = vec2(g.x - g.y, g.x + g.y)*.7071*10.;
    vec2 id = floor(g), c = g - id, plot = mod(id, 5.);
    if (max(abs(id.x - 1.), abs(id.y + 1.)) > 9.) continue;
    float road = step(plot.x, .5) + step(plot.y, .5), r = hash(id + u_seed*13.), q = hash(floor(id/5.)*1.7 + 3.1);
    float field = step(.62, q), h = road > .5 ? .004 : field > .5 ? .035 + .012*r : .03 + .27*r*r*r + .02*sin(t*.7 + r*30.)*step(.9, r);
    float in_ = road > .5 ? 1. : step(.07, c.x)*step(c.x, .93)*step(.07, c.y)*step(c.y, .93);
    if (z > h || in_ < .5) { last = z; continue; }
    float top = step(h, last + .0001)*step(h - .0095, z), side = step(.93 - c.x, c.y - .07), warm = step(.82, r)*(1. - field);
    float far = length(g - lamp), glow = exp(-far*far*.10), wide = exp(-far*.22);
    if (road > .5) { col = u_c0*1.5 + u_c3*glow*.9 + u_c1*wide*.5; }
    else {
      vec3 base = mix(mix(u_c1, u_c2, .35 + .65*r), u_c3, warm); if (field > .5) base = mix(u_c1, u_c2, .25 + .3*step(.5, fract(c.x*3.)));
      float win = (1. - top)*step(.55, fract((side > .5 ? c.y : c.x)*4.))*step(.5, fract(z*70.))*step(.45, hash(id + floor(z*70.)));
      col = base*(mix(side > .5 ? .30 : .17, .62, top) + 1.1*glow*(.35 + .65*top) + .32*wide) + u_c4*win*(.10 + .55*glow) + u_c4*glow*top*.22;
    }
    break;
  }
  vec2 s = vec2(lamp.x + lamp.y, lamp.y - lamp.x)*.7071/10.; s = vec2(s.x, s.y/1.8 + .045) - vec2(.02, .20);
  float dm = length((p - s)*vec2(1., 1.15));
  col = screen(col, u_c3*exp(-dm*dm*60.)*.55); return mix(col, u_c4, 1. - smoothstep(.010, .017, dm));
}

/* ── 30 paperboat · Beyond Language ── a paper boat on a wet street at night, among the lights of the lamps
   c0 night · c1 wet stone · c2 shaded paper · c3 lit paper · c4 lamps */
float hull(vec2 v){ float e = .035;
  float h = smoothstep(-.75 - e, -.75 + e, v.y)*(1. - smoothstep(.25 - e, .25 + e, v.y))*(1. - smoothstep(-e, e, abs(v.x) - (1. + .7*(v.y + .75))));
  float s = smoothstep(.25 - e, .25 + e, v.y)*(1. - smoothstep(-e, e, abs(v.x) - .62*(1.45 - v.y)/1.2));
  return max(h, s);
}
vec3 paper(vec2 v){
  float left = smoothstep(.03, -.03, v.x), fold = step(v.y, .25)*smoothstep(.03, -.03, abs(v.x) - .62*(v.y + .75));
  vec3 c = mix(mix(u_c3, u_c2, .55), u_c3, left);
  if (v.y > .25) c = mix(mix(u_c3, u_c2, .35), mix(u_c3, u_c4, .28), left);
  return mix(c, mix(mix(u_c3, u_c2, .2), mix(u_c3, u_c4, .16), left), fold);
}
vec3 m_paperboat(vec2 p, vec2 uv, float t){
  float a = u_res.x/u_res.y, z = .135; vec2 b = vec2(.17*a, -.13 + .006*sin(t*.9));
  vec3 col = mix(u_c1, u_c0, smoothstep(-.1, .85, uv.y));
  float depth = 1. - uv.y, wave = sin(p.y*mix(150., 60., depth) + 2.6*sin(p.x*7. + t*.5) + t*1.5)*.5 + .5;
  for (int k = 0; k < 5; k++){
    float f = float(k), lx = (-.52 + .27*f + .05*sin(f*4.1))*a, dx = p.x - lx + (.018 + .05*depth)*sin(p.y*34. + t*1.2 + f*2.3);
    float s = exp(-dx*dx*mix(700., 120., depth))*smoothstep(1.05, .55, uv.y)*(.16 + .84*wave*wave)*(.45 + .55*hash1(f + 3. + u_seed));
    col = screen(col, mix(u_c4, u_c3, step(.55, hash1(f*2.7 + 1.)))*s*.62*smoothstep(.05, .75, zone + .25));
  }
  vec2 q = (p - b - vec2(0., -.75*z))*vec2(1., 2.9); float r = length(q);
  float ring = pow(.5 + .5*sin(r*62. - t*2.6), 6.)*exp(-r*4.4)*smoothstep(.10, .2, r); col = screen(col, u_c4*ring*.55);
  float lean = .07*sin(t*.8); vec2 v = rot(lean)*(p - b)/z;
  vec2 m = vec2(v.x + .10*sin(p.y*120. + t*2.), -1.5 - v.y*1.02); col = mix(col, paper(m)*.55, hull(m)*.62*(.45 + .55*wave)*smoothstep(-3.1, -.75, v.y));
  col = screen(col, u_c3*exp(-dot(v, v)*.32)*.16);
  col = mix(col, paper(v), hull(v));
  vec2 g = vec2(p.x + p.y*.12, p.y + t*1.1)*vec2(46., 5.); vec2 id = floor(g), fr = fract(g); float h = hash(id + u_seed);
  col = screen(col, u_c4*step(.93, h)*smoothstep(.10, 0., abs(fr.x - .5))*smoothstep(0., .5, fr.y)*smoothstep(1., .6, fr.y)*.20);
  return col;
}

/* ── 31 well · Recursive Self-Improvement ── rings of tools inside rings of tools, falling without end
   c0 the dark and the stones · c1 the lathe · c2 the forge · c3 flint · c4 bone */
vec3 m_well(vec2 p, vec2 uv, float t){
  float asp = u_res.x/u_res.y, R = .60; vec2 d = p - vec2(.27*asp, -.24); float r = length(d), a = atan(d.y, d.x)/TAU;
  float v = log(R/max(r, .002))/log(2.05) + t*.16, id = floor(v), k = mod(id, 4.), q = pow(2.05, 1. - fract(v));   /* q runs from 2.05 at the outer edge of a ring to 1 at the inner one */
  float turn = a + (mod(id, 2.) < .5 ? 1. : -1.)*t*.012 + id*.137, w = 1.3*q/(r*u_res.y);
  float n = k < .5 ? 15. : k < 1.5 ? 12. : k < 2.5 ? 26. : 24.; vec2 s = vec2((fract(turn*n) - .5)*TAU/n*q, q - 1.52); vec3 col;
  if (k < .5) {
    float wd = .19*sqrt(sat((.40 - s.y)/.62))*smoothstep(-.34, -.20, s.y); col = mix(u_c3, u_c0, smoothstep(w, -w, abs(s.x) - wd)*step(abs(s.y), .40));
    col = mix(col, mix(u_c0, u_c4, .22), smoothstep(w, -w, abs(s.x + .05 - s.y*.08) - wd*.42)*step(abs(s.y), .33));
  } else if (k < 1.5) {
    float x = min(sdSeg(s, vec2(-.16, -.44), vec2(.06, .05)), sdSeg(s, vec2(.16, -.44), vec2(-.06, .05)));
    float ring = abs(length((s - vec2(0., .19))*vec2(1.25, 1.)) - .15); col = mix(u_c2, u_c4, smoothstep(w, -w, min(x, ring) - .035));
    col = mix(col, u_c3, smoothstep(w, -w, length(s - vec2(0., .36)) - .075)); col = mix(col, u_c0, smoothstep(w, -w, length(s - vec2(0., .035)) - .045));
  } else if (k < 2.5) {
    float tooth = 1.66 + .20*smoothstep(-.35, .35, sin(turn*n*TAU)); col = mix(u_c4, u_c1, smoothstep(w, -w, q - tooth));
    col = mix(col, u_c4, smoothstep(w, -w, abs(q - 1.54) - .014)); vec2 h = vec2((fract(turn*10.) - .5)*TAU/10.*q, q - 1.33); col = mix(col, u_c4, smoothstep(w, -w, length(h) - .09)); col = mix(col, u_c0, smoothstep(w, -w, length(h) - .042));
  } else {
    float e = mod(floor(turn*n), 2.) < .5 ? 1. : -1., rows = floor((q - 1.)/.35); vec2 g = vec2(s.x*e, mod(q - 1., .35) - .175);
    float arc = abs(length(g - vec2(-.10, 0.)) - .17); col = mix(mix(u_c0, u_c2, .16), rows < .5 ? u_c2 : rows < 1.5 ? u_c3 : u_c4, smoothstep(w, -w, arc - .022)*step(0., g.x)*step(abs(g.y), .13));
  }
  float edge = min(q - 1., 2.05 - q); col = mix(u_c0, col, smoothstep(0., .03 + w, edge + .012));
  return mix(u_c0, col, smoothstep(R + .003, R - .003, r));
}

void main(){
  vec2 uv = v_uv;
  float a = u_res.x/u_res.y;
  vec2 p = vec2((uv.x - .5)*a, uv.y - .5);
  float t = u_t;
  zone = smoothstep(0., 1., uv.x*.55 + (1. - uv.y)*.75 - .25);
  vec3 col;
  if      (u_motif ==  0) col = m_silk(p, uv, t);
  else if (u_motif ==  1) col = m_lens(p, uv, t);
  else if (u_motif ==  2) col = m_chrome(p, uv, t);
  else if (u_motif ==  3) col = m_trails(p, uv, t);
  else if (u_motif ==  4) col = m_orbits(p, uv, t);
  else if (u_motif ==  5) col = m_wafer(p, uv, t);
  else if (u_motif ==  6) col = m_contour(p, uv, t);
  else if (u_motif ==  7) col = m_stained(p, uv, t);
  else if (u_motif ==  8) col = m_lattice(p, uv, t);
  else if (u_motif ==  9) col = m_slabs(p, uv, t);
  else if (u_motif == 10) col = m_code(p, uv, t);
  else if (u_motif == 11) col = m_roc(p, uv, t);
  else if (u_motif == 12) col = m_dial(p, uv, t);
  else if (u_motif == 13) col = m_boxes(p, uv, t);
  else if (u_motif == 14) col = m_lanes(p, uv, t);
  else if (u_motif == 15) col = m_spiral(p, uv, t);
  else if (u_motif == 16) col = m_steps(p, uv, t);
  else if (u_motif == 17) col = m_halftone(p, uv, t);
  else if (u_motif == 18) col = m_terrain(p, uv, t);
  else if (u_motif == 19) col = m_stream(p, uv, t);
  else if (u_motif == 20) col = m_floorplan(p, uv, t);
  else if (u_motif == 21) col = m_runs(p, uv, t);
  else if (u_motif == 22) col = m_gridworld(p, uv, t);
  else if (u_motif == 23) col = m_loom(p, uv, t);
  else if (u_motif == 24) col = m_lift(p, uv, t);
  else if (u_motif == 25) col = m_guilloche(p, uv, t);
  else if (u_motif == 26) col = m_aperture(p, uv, t);
  else if (u_motif == 27) col = m_parcels(p, uv, t);
  else if (u_motif == 28) col = m_pounce(p, uv, t);
  else if (u_motif == 29) col = m_skyline(p, uv, t);
  else if (u_motif == 30) col = m_paperboat(p, uv, t);
  else                    col = m_well(p, uv, t);
  /* a soft light that follows the pointer while the piece plays */
  vec2 md = vec2((uv.x - u_mouse.x)*a, uv.y - u_mouse.y);
  col = screen(col, u_c4*exp(-dot(md, md)*7.)*.18*u_hover);
  col *= 1. - .10*pow(length(uv - .5)*1.25, 2.4);
  col += (hash(gl_FragCoord.xy*1.37 + 7.) - .5)*.03;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;

  /* ───────────────────────────────────────────────────────── GL setup ── */

  let gl = null, glCanvas = null, U = {};

  function setupGL() {
    try {
      glCanvas = document.createElement('canvas');
      gl = glCanvas.getContext('webgl', { alpha: false, antialias: false, depth: false,
                                          stencil: false, premultipliedAlpha: false,
                                          preserveDrawingBuffer: false,
                                          powerPreference: 'low-power' });
      if (!gl || !gl.getExtension('OES_standard_derivatives')) return false;
      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.bindAttribLocation(prog, 0, 'a');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      ['res', 't', 'seed', 'hover', 'dpr', 'mouse', 'motif', 'c0', 'c1', 'c2', 'c3', 'c4']
        .forEach(n => { U[n] = gl.getUniformLocation(prog, 'u_' + n); });
      glCanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; stopAll(); });
      return true;
    } catch (err) {
      if (window.console) console.warn('Card art disabled:', err && err.message);
      gl = null;
      return false;
    }
  }

  /* ───────────────────────────────────────────────────────── helpers ── */

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const seedOf = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 997 / 997; };
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const lum = rgb => .2126 * lin(rgb[0]) + .7152 * lin(rgb[1]) + .0722 * lin(rgb[2]);
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const mixRgb = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const css = (rgb, alpha) => alpha == null
    ? 'rgb(' + rgb.map(Math.round).join(',') + ')'
    : 'rgba(' + rgb.map(Math.round).join(',') + ',' + alpha.toFixed(3) + ')';

  /* A guide with no GALLERY entry borrows the palette of a guide that
     shares its colour token, and a motif picked from its id. */
  function specFor(id, token) {
    if (GALLERY[id]) return GALLERY[id];
    const kb = window.KB && window.KB.live || [];
    const twin = kb.find(r => r.color === token && GALLERY[r.id]);
    const pal = (twin ? GALLERY[twin.id] : GALLERY.lm).slice(1);
    return [MOTIFS[Math.floor(seedOf(id) * MOTIFS.length)]].concat(pal);
  }

  /* The appearance panel can switch the art off (data-cards="basic" on
     <html>) and blur it (--art-blur-px, --art-zoom, read from CSS). */
  const artOn = () => document.documentElement.dataset.cards !== 'basic';
  const blurNow = () => {
    const cs = getComputedStyle(document.documentElement);
    return { px: parseFloat(cs.getPropertyValue('--art-blur-px')) || 0,
             zoom: parseFloat(cs.getPropertyValue('--art-zoom')) || 1 };
  };

  /* ───────────────────────────────────────────────────────── entries ── */

  const entries = [];

  function mount(card) {
    const id = card.dataset.id;
    const kbRepo = (window.KB && window.KB.live || []).find(r => r.id === id);
    const spec = specFor(id, kbRepo && kbRepo.color);
    const pal = spec.slice(1).map(hexRgb);
    const media = document.createElement('div');
    media.className = 'card-media';
    media.setAttribute('aria-hidden', 'true');
    const poster = document.createElement('canvas');
    poster.className = 'card-art';
    const veil = document.createElement('div');
    veil.className = 'card-veil';
    media.append(poster, veil);
    card.prepend(media);

    const byLum = pal.slice().sort((a, b) => lum(a) - lum(b));
    const e = {
      card, media, poster, veil, live: null, liveCtx: null,
      ctx: poster.getContext('2d', { willReadFrequently: true }),
      motif: Math.max(0, MOTIFS.indexOf(spec[0])),
      pal, seed: seedOf(id),
      /* the two candidate inks, tinted from the palette's extremes */
      inkDark: mixRgb(byLum[0], [0, 0, 0], .55),
      inkLight: mixRgb(byLum[4], [255, 255, 255], .78),
      w: 0, h: 0, cssW: 0, cssH: 0, dpr: 1,
      baked: false, queued: false, visible: false,
      playing: false, t: 0, hover: 0, mouse: [.7, .3],
    };
    entries.push(e);
    return e;
  }

  function draw(e, t, hover, target) {
    if (!gl) return false;
    if (glCanvas.width !== e.w || glCanvas.height !== e.h) { glCanvas.width = e.w; glCanvas.height = e.h; }
    gl.viewport(0, 0, e.w, e.h);
    gl.uniform2f(U.res, e.w, e.h);
    gl.uniform1f(U.t, t);
    gl.uniform1f(U.seed, e.seed);
    gl.uniform1f(U.hover, hover);
    gl.uniform1f(U.dpr, e.dpr);
    gl.uniform2f(U.mouse, e.mouse[0], e.mouse[1]);
    gl.uniform1i(U.motif, e.motif);
    for (let i = 0; i < 5; i++) gl.uniform3f(U['c' + i], e.pal[i][0] / 255, e.pal[i][1] / 255, e.pal[i][2] / 255);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* Copy out in the same task, before the buffer is discarded. */
    target.drawImage(glCanvas, 0, 0);
    return true;
  }

  function bake(e) {
    e.queued = false;
    const cw = e.card.clientWidth, ch = e.card.clientHeight;
    if (!cw || !ch) return;
    e.dpr = Math.min(window.devicePixelRatio || 1, 2);
    e.cssW = cw; e.cssH = ch;
    e.w = Math.round(cw * e.dpr); e.h = Math.round(ch * e.dpr);
    e.poster.width = e.w; e.poster.height = e.h;
    if (e.live) { e.live.width = e.w; e.live.height = e.h; }
    if (!draw(e, 0, 0, e.ctx)) return;
    e.baked = true;
    if (artOn()) e.card.classList.add('has-art');
    ink(e);
  }

  /* ── lazy, frame-budgeted baking ── */
  let queue = [], pumping = false;
  function enqueue(e) {
    if (e.queued) return;
    e.queued = true;
    queue.push(e);
    if (!pumping) { pumping = true; requestAnimationFrame(pump); }
  }
  function pump() {
    const start = performance.now();
    /* nearest-to-viewport first */
    queue.sort((a, b) => Math.abs(a.card.getBoundingClientRect().top) - Math.abs(b.card.getBoundingClientRect().top));
    while (queue.length && performance.now() - start < 14) bake(queue.shift());
    if (queue.length) requestAnimationFrame(pump); else pumping = false;
  }

  /* ───────────────────────────────────────────────────────── ink ── */

  /* The poster as it appears on screen: blurred and zoomed by the same
     amounts as the CSS. Browsers without canvas filters get the sharp
     poster, which is the stricter test anyway. */
  let shownCanvas = null;
  function shown(e) {
    const b = blurNow();
    if (!b.px && b.zoom === 1) return e.ctx;
    shownCanvas = shownCanvas || document.createElement('canvas');
    if (shownCanvas.width !== e.w || shownCanvas.height !== e.h) { shownCanvas.width = e.w; shownCanvas.height = e.h; }
    const c = shownCanvas.getContext('2d', { willReadFrequently: true });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.filter = 'none';
    c.clearRect(0, 0, e.w, e.h);
    c.setTransform(b.zoom, 0, 0, b.zoom, e.w * (1 - b.zoom) / 2, e.h * (1 - b.zoom) / 2);
    if ('filter' in c && b.px) c.filter = 'blur(' + (b.px * e.dpr).toFixed(1) + 'px)';
    c.drawImage(e.poster, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.filter = 'none';
    return c;
  }

  /* Pixels behind a DOM box, as [r,g,b] samples (about 500 per box). */
  function sampleBox(e, src, el, pad) {
    if (!el) return null;
    const cr = e.card.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const s = e.w / cr.width;
    const x = Math.max(0, Math.floor((r.left - cr.left - pad) * s));
    const y = Math.max(0, Math.floor((r.top - cr.top - pad) * s));
    const w = Math.min(e.w - x, Math.ceil((r.width + pad * 2) * s));
    const h = Math.min(e.h - y, Math.ceil((r.height + pad * 2) * s));
    if (w < 1 || h < 1) return null;
    const data = src.getImageData(x, y, w, h).data;
    const step = Math.max(1, Math.floor(Math.sqrt(w * h / 500)));
    const out = [];
    for (let yy = 0; yy < h; yy += step) for (let xx = 0; xx < w; xx += step) {
      const i = (yy * w + xx) * 4;
      out.push([data[i], data[i + 1], data[i + 2]]);
    }
    return { top: (r.top - cr.top) / cr.height, bottom: (r.bottom - cr.top) / cr.height, px: out };
  }

  /* The 5th-percentile contrast of `ink` over a sample set, under a veil. */
  function worstContrast(px, ink, veil, alpha) {
    const li = lum(ink);
    const cs = px.map(c => ratio(li, lum(alpha ? mixRgb(c, veil, alpha) : c))).sort((a, b) => a - b);
    return cs[Math.floor(cs.length * .05)];
  }

  /* For a zone (a list of [samples, required ratio]), choose the ink and the
     lightest veil that meet every requirement. */
  function solveZone(e, boxes) {
    boxes = boxes.filter(b => b[0] && b[0].px.length);
    if (!boxes.length) return { ink: e.inkDark, veil: e.inkLight, alpha: 0 };
    const score = (ink, veil, a) => Math.min(...boxes.map(([b, need]) => worstContrast(b.px, ink, veil, a) / need));
    /* the lightest veil that lets `ink` pass, with 6% headroom for the
       frames that play on hover */
    const need = (ink, veil) => { let a = 0; while (score(ink, veil, a) < 1.06 && a < .86) a += .04; return a; };
    const darkVeil = mixRgb(e.inkDark, [0, 0, 0], .2), lightVeil = mixRgb(e.inkLight, [255, 255, 255], .3);
    const aDark = need(e.inkDark, lightVeil), aLight = need(e.inkLight, darkVeil);
    const useLight = aLight < aDark || (aLight === aDark && score(e.inkLight, null, 0) > score(e.inkDark, null, 0));
    return useLight ? { ink: e.inkLight, veil: darkVeil, alpha: aLight }
                    : { ink: e.inkDark, veil: lightVeil, alpha: aDark };
  }

  function ink(e) {
    if (!e.baked) return;
    const q = s => e.card.querySelector(s);
    const src = shown(e);
    const title = sampleBox(e, src, q('.card-title'), 2);
    const desc = sampleBox(e, src, q('.card-desc'), 2);
    const sign = sampleBox(e, src, q('.card-tools'), 2);
    const badge = sampleBox(e, src, q('.card-badge'), 2);
    const drawing = q('.card-drawing');
    const arrow = sampleBox(e, src, q('.card-arrow'), drawing ? 0 : -8);
    const top = solveZone(e, [[title, 3], [desc, 4.5], [sign, 3]]);
    /* The veil is one even tint over the whole card. A veil that stopped
       below the text left the art beneath it as a bright band behind the
       chapter count. The footer ink is chosen against the same tint. */
    const under = b => b && top.alpha ? { ...b, px: b.px.map(c => mixRgb(c, top.veil, top.alpha)) } : b;
    const fb = under(badge), fa = under(arrow);
    const foot = solveZone(e, [[fb, 4.5], [fa, 3]]);
    const footOk = ink => Math.min(...[[fb, 4.5], [fa, 3]].filter(x => x[0] && x[0].px.length)
      .map(([b, n]) => worstContrast(b.px, ink, null, 0) / n)) >= 1;
    /* keep the footer in the top ink when that already reads */
    const footInk = footOk(top.ink) ? top.ink : foot.ink;
    /* The drawing in the corner may stand on quite different art than the words
       beside it. It takes the other ink when that is clearly easier to see there. */
    const typical = ink => { const c = fa.px.map(p => ratio(lum(ink), lum(p))).sort((a, b) => a - b); return c[c.length >> 1]; };
    const other = footInk === e.inkLight ? e.inkDark : e.inkLight;
    const drawInk = fa && fa.px.length && typical(other) > 1.15 * typical(footInk) ? other : footInk;
    const st = e.card.style;
    st.setProperty('--art-fg-draw', css(drawInk));
    st.setProperty('--art-fg', css(top.ink));
    st.setProperty('--art-fg-foot', css(footInk));
    e.veil.style.background = top.alpha ? css(top.veil, top.alpha) : 'none';
    e.card.classList.toggle('ink-light', top.ink === e.inkLight);
  }

  /* ───────────────────────────────────────────────────────── motion ── */

  let raf = 0, last = 0;

  function ensureLive(e) {
    if (e.live) return;
    e.live = document.createElement('canvas');
    e.live.className = 'card-art card-art-live';
    e.live.width = e.w; e.live.height = e.h;
    e.liveCtx = e.live.getContext('2d');
    e.media.insertBefore(e.live, e.veil);
  }

  function play(e) {
    if (!gl || !e.baked || e.playing || reduceMotion.matches || !artOn()) return;
    ensureLive(e);
    if (e.live.width !== e.w || e.live.height !== e.h) { e.live.width = e.w; e.live.height = e.h; }
    e.playing = true;
    e.t = 0;
    e.hover = 0;
    /* frame 0 is the poster, so showing the live canvas is seamless */
    draw(e, 0, 0, e.liveCtx);
    e.card.classList.add('is-playing');
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function stop(e) {
    if (!e.playing) return;
    e.playing = false;
    /* The live canvas holds the last frame; CSS fades it out over the poster. */
    e.card.classList.remove('is-playing');
  }

  function stopAll() { entries.forEach(stop); }

  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    let any = false;
    for (const e of entries) {
      if (!e.playing) continue;
      any = true;
      e.t += dt;
      e.hover += (1 - e.hover) * (1 - Math.exp(-dt * 5));
      draw(e, e.t, e.hover, e.liveCtx);
    }
    raf = any && !document.hidden ? requestAnimationFrame(tick) : 0;
  }

  /* ── pointer: play on hover, a light and a slight tilt follow the cursor ── */
  function bindPointer(e) {
    const c = e.card;
    c.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') play(e); });
    c.addEventListener('pointerleave', ev => {
      if (ev.pointerType !== 'mouse') return;
      stop(e);
      c.style.removeProperty('--rx');
      c.style.removeProperty('--ry');
    });
    c.addEventListener('pointermove', ev => {
      if (ev.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      e.mouse = [x, 1 - y];
      if (!reduceMotion.matches) {
        c.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg');
      }
    }, { passive: true });
    /* keyboard users get the same motion while a card's toggle has focus */
    c.addEventListener('focusin', () => { if (c.matches(':focus-within')) play(e); });
    c.addEventListener('focusout', ev => { if (!c.contains(ev.relatedTarget)) stop(e); });
  }

  /* ── touch screens: the card crossing the middle of the screen plays ── */
  let centerIO = null;
  function bindCenter() {
    if (finePointer.matches || !('IntersectionObserver' in window)) return;
    centerIO = new IntersectionObserver(list => {
      list.forEach(it => {
        const e = entries.find(x => x.card === it.target);
        if (!e) return;
        if (it.isIntersecting) play(e); else stop(e);
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    entries.forEach(e => centerIO.observe(e.card));
  }

  /* ───────────────────────────────────────────────────────── boot ── */

  function boot() {
    const cards = Array.from(grid.querySelectorAll('.card[data-id]'));
    if (!cards.length || !setupGL()) return;
    cards.forEach(c => bindPointer(mount(c)));

    /* bake as cards come within a screen of the viewport */
    const near = new IntersectionObserver(list => {
      list.forEach(it => {
        const e = entries.find(x => x.card === it.target);
        if (!e) return;
        e.near = it.isIntersecting;
        if (e.near && !e.baked && artOn()) enqueue(e);
      });
    }, { rootMargin: '100% 0px 100% 0px' });
    entries.forEach(e => near.observe(e.card));

    /* re-bake when a card's size really changes (column count, rotation) */
    const ro = new ResizeObserver(list => {
      list.forEach(it => {
        const e = entries.find(x => x.card === it.target);
        if (!e || !e.baked) return;
        const w = e.card.clientWidth, h = e.card.clientHeight;
        /* art switched off: just re-bake when it comes back */
        if (!artOn()) { if (Math.abs(w - e.cssW) > 1 || Math.abs(h - e.cssH) > 1) e.baked = false; return; }
        if (Math.abs(w - e.cssW) > 1 || Math.abs(h - e.cssH) > 1) { stop(e); enqueue(e); }
      });
    });
    entries.forEach(e => ro.observe(e.card));

    bindCenter();

    /* text moves when titles are refitted or fonts arrive — re-check contrast */
    document.addEventListener('kb:layout', () => entries.forEach(ink));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => entries.forEach(ink));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && entries.some(e => e.playing) && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    reduceMotion.addEventListener && reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) stopAll(); });
  }

  /* Switching the art on bakes whatever is near the viewport (the rest
     follows as it scrolls in); switching it off stops playback and hands
     the cards back to their flat styles. */
  function setMode(mode) {
    if (mode === 'basic') {
      stopAll();
      entries.forEach(e => e.card.classList.remove('has-art', 'is-playing'));
      return;
    }
    entries.forEach(e => {
      if (e.baked) { e.card.classList.add('has-art'); ink(e); }
      else if (e.near) enqueue(e);
    });
  }

  window.CardArt = { reink: () => entries.forEach(ink), setMode };
  boot();
}());
