/* ═══════════════════════════════════════════════════════════════════════
   SILK — the needlework.

   Phulkari, "flower work", is the embroidery of Punjab: soft silk floss
   darned over cotton cloth by counting threads. Its trick is that one
   colour looks like two. Silk laid across shines, silk laid down does not,
   and when the cloth turns the two change places. So everything here is
   sewn, not filled: a shape is cut into facets, every facet is filled with
   parallel stitches, and the stitches that run across go on one canvas and
   those that run down on another. Turning the light is two CSS filters.

     SILK.flower(kind, r0, R, pal, x, y)   the facets of one flower
     SILK.word(text, font, size, x, y, c)  the runs of thread that spell a word
     SILK.pair(box, w, h)                  two empty canvases in a box
     SILK.stitch(pair, facets, opts)       sews facets on them, in order
     SILK.sew(box, w, h, facets, opts)     both at once
   A facet is { p: [[x,y]…], c: colour, d: 0 across | 1 down, g: layer }.
   A layer covers what was sewn under it.
   ═══════════════════════════════════════════════════════════════════════ */
window.SILK = (() => {
'use strict';
const TAU = Math.PI * 2;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* ── colour ── */
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

/* ── the thread ──
   runs: { d, k, a, b, c } a stitch lane k from a to b, already on the grid */
function lanes(p, d, gap) {
  const u = d ? 0 : 1, v = d ? 1 : 0;                       /* u: across the lanes, v: along the thread */
  let lo = Infinity, hi = -Infinity;
  for (const q of p) { if (q[u] < lo) lo = q[u]; if (q[u] > hi) hi = q[u]; }
  const out = [];
  for (let k = Math.ceil(lo / gap - .5); (k + .5) * gap < hi; k++) {
    const t = (k + .5) * gap, xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const A = p[j], B = p[i];
      if ((A[u] <= t) !== (B[u] <= t)) xs.push(A[v] + (t - A[u]) / (B[u] - A[u]) * (B[v] - A[v]));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > gap * .55) out.push([k, xs[i], xs[i + 1]]);
  }
  return out;
}

/* a pair of canvases in `box`: .across and .down */
function pair(box, w, h) {
  const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  return ['across', 'down'].map(n => {
    let c = box.querySelector('canvas.' + n);
    if (!c) { c = document.createElement('canvas'); c.className = 'silk ' + n; c.setAttribute('aria-hidden', 'true'); box.appendChild(c); }
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round';
    return x;
  });
}

/* put stitches on the canvases: long runs are broken into stitches that are staggered from lane to lane */
function lay(ctx, runs, d, gap, rand, len) {
  const by = new Map();
  for (const [k, a, b, c] of runs) {
    const n = Math.max(1, Math.round((b - a) / len)), step = (b - a) / n, off = n > 1 ? ((k & 1) ? .22 : -.22) * step : 0;
    for (let i = 0; i < n; i++) {
      const s = a + step * i + (i ? off + gap * .12 : 0) + rand() * gap * .24, e = a + step * (i + 1) + (i < n - 1 ? off - gap * .12 : 0) - rand() * gap * .24;
      const key = c + (rand() * 3 | 0);
      let P = by.get(key); if (!P) by.set(key, P = { c, tone: +key.slice(-1), base: new Path2D(), lit: new Path2D() });
      const t = (k + .5) * gap, q = t - gap * .2, r = gap * .42;
      if (e - s < r * 2) { const m = (s + e) / 2; d ? (P.base.moveTo(t, m), P.base.lineTo(t, m + .01)) : (P.base.moveTo(m, t), P.base.lineTo(m + .01, t)); continue; }
      if (d) { P.base.moveTo(t, s + r); P.base.lineTo(t, e - r); P.lit.moveTo(q, s + r * 1.6); P.lit.lineTo(q, e - r * 1.6); }
      else { P.base.moveTo(s + r, t); P.base.lineTo(e - r, t); P.lit.moveTo(s + r * 1.6, q); P.lit.lineTo(e - r * 1.6, q); }
    }
  }
  for (const P of by.values()) {
    const base = mix(P.c, d ? '#000000' : '#ffffff', (d ? .10 : .02) + P.tone * .035);
    ctx.lineWidth = gap * .9; ctx.strokeStyle = base; ctx.stroke(P.base);
    ctx.lineWidth = gap * .26; ctx.strokeStyle = mix(base, '#ffffff', d ? .2 : .42); ctx.stroke(P.lit);
  }
}

function stitch(pr, facets, o = {}) {
  const gap = o.gap || 2.6, len = o.len || 13, rand = o.rand || rng(o.seed || 7);
  for (let i = 0; i < facets.length;) {
    const g = facets[i].g, run = [[], []], under = new Path2D(); let n = 0;
    for (; i < facets.length && facets[i].g === g; i++) {
      const f = facets[i], d = f.d ? 1 : 0;
      if (f.runs) { for (const r of f.runs) run[d].push([r[0], r[1], r[2], f.c]); continue; }
      f.p.forEach((q, k) => k ? under.lineTo(q[0], q[1]) : under.moveTo(q[0], q[1])); under.closePath(); n++;
      for (const l of lanes(f.p, d, gap)) run[d].push([l[0], l[1], l[2], f.c]);
    }
    if (n && g) for (const x of pr) { x.globalCompositeOperation = 'destination-out'; x.lineWidth = gap * .7; x.strokeStyle = x.fillStyle = '#000'; x.fill(under); x.stroke(under); x.globalCompositeOperation = 'source-over'; }
    lay(pr[0], run[0], 0, gap, rand, len); lay(pr[1], run[1], 1, gap, rand, len);
  }
}
const sew = (box, w, h, facets, o) => { const pr = pair(box, w, h); stitch(pr, facets, o); return pr; };

/* ── flowers ──
   A petal is two facets, cut down the middle: one half sewn across, the
   other down. `flat` is how blunt it ends, `nick` how deep the end is
   notched, `lean` how far the tip leans over, `foot` how wide it starts;
   with `each` every petal lies over the one before it. */
let layer = 0;
function ring(n, r1, rm, r2, half, c, o = {}) {
  const out = [], g0 = ++layer, turn = o.turn || 0, lean = o.lean || 0, flat = o.flat || 0, nick = o.nick || 0;
  const at = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
  for (let i = 0; i < n; i++) {
    const a = (i + turn) / n * TAU, h = half, foot = (o.foot || 0) * h, cc = Array.isArray(c) ? c[i % c.length] : c;
    const root = at(r1, a), tip = at(r2 * (1 - nick), a + lean);
    const L = [at(r1, a - foot), at(rm, a - h), ...(flat ? [at(r2, a + lean - h * flat)] : []), tip, root];
    const R = [at(r1, a + foot), at(rm, a + h), ...(flat ? [at(r2, a + lean + h * flat)] : []), tip, root];
    /* which half shines follows the quarter the petal is in, so that opposite petals agree */
    const s = Math.sin(a) * Math.cos(a) >= 0 ? 0 : 1;
    const g = o.each ? ++layer : g0;
    out.push({ p: L, c: cc, d: s, g }, { p: R, c: o.two || cc, d: 1 - s, g });
  }
  return out;
}
const T = (n, k = 1) => Math.PI / n * k;                    /* half the angle one of n petals may take */

const KINDS = {
  /* marigold: three rows of blunt petals */
  genda: (r, R, p) => [...ring(16, r + (R - r) * .42, R * .9, R, T(16, .92), p[0], { flat: .72 }), ...ring(16, r + (R - r) * .18, r + (R - r) * .62, r + (R - r) * .72, T(16, .94), p[1], { flat: .7, turn: .5 }), ...ring(16, r, r + (R - r) * .3, r + (R - r) * .4, T(16, .94), p[2], { flat: .7 })],
  /* lotus: eight wide pointed petals, eight more behind them */
  kanval: (r, R, p) => [...ring(8, r + (R - r) * .3, r + (R - r) * .66, R * .97, T(8, .62), p[1], { turn: .5 }), ...ring(8, r, r + (R - r) * .5, R, T(8, .6), p[0]), ...ring(8, r, r + (R - r) * .2, r + (R - r) * .36, T(8, .34), p[2], { turn: .5 })],
  /* wild rose: five heart-shaped petals */
  gulab: (r, R, p) => [...ring(5, r + (R - r) * .1, R * .78, R * .98, T(5, .28), p[2], { turn: .5 }), ...ring(5, r, r + (R - r) * .72, R, T(5, .8), p[0], { flat: .5, nick: .1, foot: .4 }), ...ring(5, r, r + (R - r) * .3, r + (R - r) * .48, T(5, .42), p[1], { nick: 0 })],
  /* jasmine: thin petals, a green sepal between each two */
  chameli: (r, R, p) => [...ring(9, r, r + (R - r) * .5, R * .82, T(9, .34), p[2], { turn: .5 }), ...ring(9, r, r + (R - r) * .55, R, T(9, .62), p[0], { flat: .3 }), ...ring(9, r, r + (R - r) * .16, r + (R - r) * .32, T(9, .4), p[1])],
  /* saffron crocus: three petals over three, and the three red threads */
  kesar: (r, R, p) => [...ring(3, r, r + (R - r) * .56, R, T(3, .6), p[1], { turn: .5, flat: .16, foot: .5 }), ...ring(3, r, r + (R - r) * .56, R, T(3, .66), p[0], { flat: .16, foot: .5 }), ...ring(3, r, r + (R - r) * .55, r + (R - r) * .72, .085, p[2], { flat: .9, foot: .6 })],
  /* mustard: four round petals, the yellow of a Punjab winter */
  sarson: (r, R, p) => [...ring(4, r, R * .88, R, T(4, .24), p[2], { turn: .5 }), ...ring(4, r, r + (R - r) * .62, R * .98, T(4, .84), p[0], { flat: .52, foot: .62 }), ...ring(4, r, r + (R - r) * .24, r + (R - r) * .46, T(4, .36), p[1], { flat: .4 })],
  /* sunflower */
  surajmukhi: (r, R, p) => [...ring(20, r + (R - r) * .16, r + (R - r) * .55, R, T(20, .82), p[0], { turn: .5 }), ...ring(20, r, r + (R - r) * .36, r + (R - r) * .74, T(20, .86), p[1])],
  /* cotton flower: five petals that overlap like a pinwheel, dark at the heart */
  kapah: (r, R, p) => [...ring(5, r, R * .74, R * .96, T(5, .2), p[2], { turn: .5 }), ...ring(5, r, r + (R - r) * .66, R, T(5, .84), p[0], { flat: .56, lean: .16, foot: .5, each: 1 }), ...ring(5, r, r + (R - r) * .22, r + (R - r) * .46, T(5, .56), p[1], { lean: .1 })],
  /* pomegranate */
  anar: (r, R, p) => [...ring(7, r, r + (R - r) * .7, R, T(7, .82), p[0], { flat: .62, nick: .13, foot: .4 }), ...ring(7, r, r + (R - r) * .4, r + (R - r) * .7, T(7, .42), p[1], { turn: .5 }), ...ring(7, r, r + (R - r) * .14, r + (R - r) * .28, T(7, .4), p[2])],
  /* champa */
  champa: (r, R, p) => [...ring(5, r, R * .7, R * .92, T(5, .16), p[2], { turn: .56 }), ...ring(5, r, r + (R - r) * .6, R, T(5, .86), p[0], { lean: .2, flat: .34, foot: .6, each: 1 }), ...ring(5, r, r + (R - r) * .2, r + (R - r) * .6, T(5, .34), p[1], { lean: .12 })],
  /* flame of the forest: claws that all lean one way */
  kesu: (r, R, p) => [...ring(8, r, r + (R - r) * .42, R * .8, T(8, .5), p[1], { turn: .5, lean: .3 }), ...ring(8, r, r + (R - r) * .5, R, T(8, .62), p[0], { lean: .42 }), ...ring(8, r, r + (R - r) * .16, r + (R - r) * .3, T(8, .4), p[2])],
  /* star of twelve: the flower of the shawl borders */
  tara: (r, R, p) => [...ring(12, r, r + (R - r) * .42, R * .86, T(12, .6), p[1], { turn: .5 }), ...ring(12, r, r + (R - r) * .58, R, T(12, .66), p[0]), ...ring(12, r, r + (R - r) * .14, r + (R - r) * .28, T(12, .6), p[2])]
};
const flower = (kind, r0, R, pal, x = 0, y = 0, turn = 0) => {
  const f = (KINDS[kind] || KINDS.genda)(r0, R, pal);
  const c = Math.cos(turn), s = Math.sin(turn);
  for (const q of f) q.p = q.p.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  return f;
};
const poly = (p, c, d, g) => ({ p, c, d, g });
/* a lozenge cut into four, the smallest unit of a bagh */
const lozenge = (x, y, w, h, c, c2) => [
  poly([[x, y - h], [x + w, y], [x, y]], c, 0), poly([[x + w, y], [x, y + h], [x, y]], c2 || c, 1),
  poly([[x, y + h], [x - w, y], [x, y]], c, 0), poly([[x - w, y], [x, y - h], [x, y]], c2 || c, 1)];
const disc = (x, y, r, c, d = 0, n = 28) => poly(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]), c, d);

/* a word, read off a hidden canvas lane by lane */
function word(text, font, size, x, y, c, gap = 2.6, align = 'left') {
  const k = 2, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  g.font = font; const m = g.measureText(text), w = Math.ceil(m.width + size), h = Math.ceil(size * 2.1);
  cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0); g.font = font; g.textBaseline = 'alphabetic'; g.fillText(text, size * .5, size * 1.35);
  const D = g.getImageData(0, 0, cv.width, cv.height).data, ox = x - size * .5 - (align === 'center' ? m.width / 2 : align === 'right' ? m.width : 0), oy = y - size * 1.35;
  const runs = [], k0 = Math.ceil(oy / gap - .5);
  for (let i = k0; (i + .5) * gap < oy + h; i++) {
    const row = Math.round(((i + .5) * gap - oy) * k); if (row < 0 || row >= cv.height) continue;
    let s = -1;
    for (let X = 0; X <= cv.width; X++) {
      const on = X < cv.width && D[(row * cv.width + X) * 4 + 3] > 110;
      if (on && s < 0) s = X; else if (!on && s >= 0) { if ((X - s) / k > gap * .7) runs.push([i, ox + s / k, ox + X / k]); s = -1; }
    }
  }
  return { facet: { runs, c, d: 0 }, width: m.width };
}
return { rng, hash, mix, pair, stitch, sew, flower, ring, poly, lozenge, disc, word, KINDS };
})();
