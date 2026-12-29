/* The rovers, built from boxes, tubes and plates at their real size in metres.
   +x is forward, +y up, z sideways. Each entry gives its mesh, its size, and the
   places the light visits: `parts` maps a name to [where to look, where to hover]. */
(function () {
  'use strict';
  const MAT = { PAINT: 0, METAL: 1, SOLAR: 2, LENS: 3, LAMP: 4, WHEEL: 5, FOIL: 6 };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  class Mesh {
    constructor() { this.v = []; }
    tri(a, b, c, col, mat, na, nb, nc) {
      const n = norm(cross(sub(b, a), sub(c, a)));
      [[a, na], [b, nb], [c, nc]].forEach(([p, m]) => { const k = m || n; this.v.push(p[0], p[1], p[2], k[0], k[1], k[2], col[0], col[1], col[2], mat); });
    }
    quad(a, b, c, d, col, mat) { this.tri(a, b, c, col, mat); this.tri(a, c, d, col, mat); }
    /* a box with its corners turned by `turn` around its own centre */
    box(c, s, col, mat = 0, turn) {
      const h = mul(s, .5), P = [];
      for (let i = 0; i < 8; i++) { let p = [(i & 1 ? 1 : -1) * h[0], (i & 2 ? 1 : -1) * h[1], (i & 4 ? 1 : -1) * h[2]]; if (turn) p = turn(p); P.push(add(p, c)); }
      [[1, 3, 7, 5], [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6], [0, 2, 3, 1]].forEach(f => this.quad(P[f[0]], P[f[1]], P[f[2]], P[f[3]], col, mat));
      return this;
    }
    /* a tube from a to b; r2 tapers it, `open` leaves the ends off */
    tube(a, b, r, col, mat = 1, seg = 10, r2 = r, open) {
      const w = norm(sub(b, a)), u = norm(cross(Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0], w)), v = cross(w, u), R = i => { const t = i / seg * Math.PI * 2; return add(mul(u, Math.cos(t)), mul(v, Math.sin(t))); };
      for (let i = 0; i < seg; i++) {
        const n0 = R(i), n1 = R(i + 1), a0 = add(a, mul(n0, r)), a1 = add(a, mul(n1, r)), b0 = add(b, mul(n0, r2)), b1 = add(b, mul(n1, r2));
        this.tri(a0, a1, b1, col, mat, n0, n1, n1); this.tri(a0, b1, b0, col, mat, n0, n1, n0);
        if (!open) { this.tri(b, b0, b1, col, mat); this.tri(a, a1, a0, col, mat); }
      }
      return this;
    }
    path(pts, r, col, mat = 1, seg = 7) { for (let i = 1; i < pts.length; i++) this.tube(pts[i - 1], pts[i], r, col, mat, seg); return this; }
    /* a flat plate: a polygon in x,z at height y, lifted by `up(x,z)` where it is tilted */
    plate(poly, y, th, top, under, mat, up = () => 0) {
      const T = poly.map(p => [p[0], y + up(p[0], p[1]), p[1]]), B = T.map(p => [p[0], p[1] - th, p[2]]);
      let area = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const cw = area > 0; if (cw) { T.reverse(); B.reverse(); }
      for (let i = 1; i < T.length - 1; i++) { this.tri(T[0], T[i], T[i + 1], top, mat); this.tri(B[0], B[i + 1], B[i], under, 1); }
      for (let i = 0; i < T.length; i++) { const j = (i + 1) % T.length; this.quad(T[i], B[i], B[j], T[j], under, 1); }
      return this;
    }
    wheel(x, y, z, r, w, col, cleats) {
      const a = [x, y, z - w / 2], b = [x, y, z + w / 2], N = 22, dark = mul(col, .35);
      this.tube(a, b, r, col, MAT.WHEEL, N, r, true); this.tube(b, a, r * .93, dark, MAT.WHEEL, N, r * .93, true);
      for (let i = 0; i < cleats; i++) {
        const t = i / cleats * Math.PI * 2, c = [x + Math.cos(t) * r, y + Math.sin(t) * r, z];
        this.box(c, [r * .1, r * .05, w * 1.02], mul(col, 1.15), MAT.WHEEL, p => [p[0] * Math.cos(t) - p[1] * Math.sin(t), p[0] * Math.sin(t) + p[1] * Math.cos(t), p[2]]);
      }
      this.tube([x, y, z - w * .22], [x, y, z + w * .22], r * .3, mul(col, .8), 1, 12);
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2, t2 = t + .5; this.tube([x + Math.cos(t) * r * .28, y + Math.sin(t) * r * .28, z], [x + Math.cos(t2) * r * .93, y + Math.sin(t2) * r * .93, z + w * .2], r * .045, mul(col, .9), 1, 5); }
      return this;
    }
    /* rocker and bogie on one side: three wheels hang from two arms */
    legs(z, zb, pivot, bogie, X, r, t, col) {
      const hub = i => [X[i], r + .01, z], over = i => [X[i], r * 2.35, z];
      this.path([hub(0), over(0), [pivot[0], pivot[1], z * .97]], t, col).path([hub(1), over(1), [bogie[0], bogie[1], z]], t, col).path([hub(2), over(2), [bogie[0], bogie[1], z]], t, col);
      this.tube([bogie[0], bogie[1], z], [pivot[0], pivot[1], z * .97], t, col, 1, 7).tube([pivot[0], pivot[1], z], [pivot[0], pivot[1], zb], t * 1.3, col, 1, 8);
      return this;
    }
    lens(c, dir, r, rim) { const d = norm(dir); this.tube(c, add(c, mul(d, r * .7)), r, rim, 1, 14); this.tube(add(c, mul(d, r * .55)), add(c, mul(d, r * .82)), r * .78, [.05, .07, .1], MAT.LENS, 14); return this; }
    data() { return new Float32Array(this.v); }
  }
  const rz = a => p => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
  const ry = a => p => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
  const rx = a => p => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

  const WHITE = [.86, .85, .82], GREY = [.52, .53, .55], DARK = [.16, .16, .18], ALU = [.72, .72, .74], GOLD = [.86, .6, .22], CELL = [.07, .09, .2], BLACK = [.07, .07, .08], TAN = [.62, .55, .45];

  /* 1971: a box on two skis, on a lead */
  function propm() {
    const m = new Mesh();
    m.box([0, .1, 0], [.25, .055, .22], [.6, .62, .6], 1).box([0, .145, 0], [.12, .045, .1], GREY, 1).box([0, .13, .0], [.2, .012, .17], [.72, .72, .7], 1);
    [-1, 1].forEach(s => { m.box([0, .016, s * .15], [.3, .012, .07], ALU, 1).tube([.05, .02, s * .15], [.03, .1, s * .11], .009, ALU).tube([-.05, .02, s * .15], [-.03, .1, s * .11], .009, ALU); m.tube([.12, .1, s * .07], [.2, .07, s * .08], .004, WHITE); });
    m.tube([.2, .07, -.09], [.2, .07, .09], .004, WHITE);
    const lead = []; for (let i = 0; i <= 26; i++) { const t = i / 26; lead.push([-.12 - t * 1.5, .1 * (1 - t) * (1 - t) + .012 + t * t * .22, Math.sin(t * 7) * .11 * (1 - t * .5)]); } m.path(lead, .006, [.8, .78, .72], 0, 5);
    /* the lander behind it, petals open */
    const c = [-2.15, 0, -.1];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .55, p = (r, h, t) => [c[0] + Math.cos(a + t) * r, h, c[2] + Math.sin(a + t) * r]; m.quad(p(.42, .1, -.6), p(.95, .03, -.32), p(.95, .03, .32), p(.42, .1, .6), GREY, 1); m.quad(p(.42, .12, .6), p(.95, .05, .32), p(.95, .05, -.32), p(.42, .12, -.6), ALU, 1); }
    const ring = (h0, r0, h1, r1, col) => m.tube([c[0], h0, c[2]], [c[0], h1, c[2]], r0, col, 1, 20, r1);
    ring(.06, .46, .3, .5, GREY); ring(.3, .5, .52, .38, ALU); ring(.52, .38, .64, .16, ALU); ring(.64, .1, .8, .1, WHITE); [0, 1, 2, 3].forEach(i => { const a = i * 1.57; m.tube([c[0], .62, c[2]], [c[0] + Math.cos(a) * .3, 1.02, c[2] + Math.sin(a) * .3], .008, WHITE); });
    return m;
  }

  function sojourner() {
    const m = new Mesh();
    m.box([0, .19, 0], [.4, .1, .28], GOLD, MAT.FOIL).box([0, .25, 0], [.44, .02, .32], WHITE);
    m.box([0, .283, 0], [.63, .014, .45], CELL, MAT.SOLAR).box([0, .272, 0], [.64, .01, .46], ALU, 1);
    [-1, 1].forEach(s => { [-.235, 0, .235].forEach(x => m.wheel(x, .066, s * .2, .065, .079, ALU, 12)); m.path([[-.235, .066, s * .15], [-.235, .15, s * .16], [-.05, .17, s * .16], [.235, .15, s * .16], [.235, .066, s * .15]], .009, ALU).path([[0, .066, s * .15], [0, .14, s * .16], [.1, .17, s * .16]], .009, ALU); });
    m.tube([-.24, .28, .17], [-.24, .83, .17], .007, WHITE).tube([-.24, .28, .17], [-.24, .36, .17], .014, DARK);
    m.lens([.21, .21, .09], [1, -.1, 0], .02, DARK).lens([.21, .21, -.09], [1, -.1, 0], .02, DARK); m.box([.22, .17, 0], [.03, .03, .2], DARK);
    m.tube([-.2, .14, 0], [-.36, .12, 0], .034, ALU, 1, 12).tube([-.2, .2, 0], [-.3, .13, 0], .01, GREY);
    return m;
  }

  /* Spirit and Opportunity are twins */
  function mer() {
    const m = new Mesh();
    m.box([-.02, .56, 0], [.95, .3, .6], GOLD, MAT.FOIL).box([-.02, .72, 0], [1.05, .03, .72], DARK);
    const tilt = (x, z) => Math.max(0, Math.abs(z) - .42) * .1, P = (poly, up) => m.plate(poly, .775, .018, CELL, GREY, MAT.SOLAR, up);
    P([[.55, -.4], [.55, .4], [-.62, .4], [-.62, -.4]]);
    [-1, 1].forEach(s => { P([[.42, .42 * s], [.12, 1.13 * s], [-.38, 1.13 * s], [-.55, .42 * s]], tilt); P([[-.42, .95 * s], [-.98, .62 * s], [-.64, .42 * s], [-.58, .42 * s]], tilt); });
    P([[-.64, -.38], [-.64, .38], [-1.02, .3], [-1.02, -.3]]);
    [-1, 1].forEach(s => { [.68, -.12, -.7].forEach(x => m.wheel(x, .13, s * .52, .13, .17, [.3, .3, .33], 16)); m.legs(s * .5, s * .3, [.05, .5], [-.42, .34], [.68, -.12, -.7], .13, .022, ALU); });
    m.tube([.42, .76, 0], [.42, 1.36, 0], .045, WHITE, 0, 14).tube([.42, 1.3, 0], [.42, 1.4, 0], .07, WHITE, 0, 14).box([.43, 1.46, 0], [.09, .08, .38], WHITE);
    [-1, 1].forEach(s => m.lens([.47, 1.47, s * .15], [1, -.05, 0], .034, DARK).lens([.47, 1.45, s * .075], [1, -.05, 0], .02, DARK));
    m.tube([-.42, .78, -.24], [-.42, 1.02, -.24], .02, ALU).tube([-.42, 1.03, -.24], [-.36, 1.09, -.2], .15, WHITE, 0, 20, .15); m.tube([-.5, .78, .22], [-.5, 1.32, .22], .013, WHITE, 0);
    m.path([[.5, .55, -.14], [.78, .66, -.14], [.9, .4, 0]], .028, ALU); m.tube([.86, .4, 0], [1, .38, 0], .05, GREY, 1, 12).tube([.9, .4, -.09], [.9, .4, .09], .034, GOLD, 1, 12).tube([.93, .4, 0], [.93, .26, 0], .035, DARK, 1, 12);
    return m;
  }

  /* Curiosity and Perseverance share a chassis; `P` marks the second one */
  function big(P) {
    const m = new Mesh(), W = P ? [.8, .79, .77] : [.62, .62, .64], r = P ? .263 : .25, w = P ? .33 : .4;
    m.box([-.08, .92, 0], [1.75, .42, 1.12], WHITE).box([-.08, 1.15, 0], [1.85, .05, 1.2], P ? [.8, .8, .78] : [.76, .75, .72]);
    m.box([-.08, .7, 0], [1.6, .05, 1.0], GOLD, MAT.FOIL).box([.8, .92, 0], [.03, .36, 1.0], TAN);
    [-1, 1].forEach(s => {
      [1.08, 0, -1.02].forEach(x => m.wheel(x, r, s * 1.12, r, w, W, P ? 48 : 24));
      m.legs(s * 1.0, s * .56, [.12, .92], [-.55, .62], [1.08, 0, -1.02], r, .045, P ? DARK : ALU);
      m.box([-.1, .95, s * .565], [1.1, .24, .02], TAN);
    });
    m.path([[.12, 1.2, -.62], [.12, 1.22, .62]], .03, ALU);
    /* nuclear battery, fins and all */
    const a = [-1.0, 1.0, 0], b = [-1.52, 1.24, 0]; m.tube(a, b, .13, DARK, 1, 14).tube(b, [-1.56, 1.26, 0], .1, GREY, 1, 14);
    const ax = norm(sub(b, a)), q = [-ax[1], ax[0], 0]; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, d = add(mul(q, Math.cos(t)), [0, 0, Math.sin(t)]), p0 = add(add(a, mul(ax, .05)), mul(d, .12)), p1 = add(add(b, mul(ax, -.04)), mul(d, .12)), o0 = add(p0, mul(d, .15)), o1 = add(p1, mul(d, .15)); m.quad(p0, p1, o1, o0, DARK, 1); m.quad(p0, o0, o1, p1, DARK, 1); }
    [-1, 1].forEach(s => m.box([-1.18, 1.0, s * .42], [.5, .5, .03], WHITE, 0, p => ry(s * .28)(p)));
    /* mast and head */
    const mx = .72, mz = .4; m.tube([mx, 1.16, mz], [mx, 1.86, mz], .06, WHITE, 0, 14).tube([mx, 1.14, mz], [mx, 1.26, mz], .1, ALU, 1, 14).tube([mx, 1.8, mz], [mx, 1.92, mz], .1, GREY, 1, 14);
    m.box([mx + .02, 2.07, mz], [.3, P ? .3 : .27, .42], WHITE).lens([mx + .16, 2.1, mz], [1, -.05, 0], P ? .115 : .1, WHITE);
    m.box([mx + .1, 1.88, mz], [.16, .1, .52], WHITE); [-1, 1].forEach(s => m.lens([mx + .18, 1.88, mz + s * .14], [1, -.05, 0], P ? .05 : .042, DARK).lens([mx + .18, 1.88, mz + s * .225], [1, -.05, 0], .026, DARK));
    /* the arm, and the tools in its hand */
    const A = P ? [[.86, .92, -.38], [1.2, 1.24, -.42], [1.85, .9, -.3], [1.9, .72, -.22]] : [[.86, .92, -.38], [1.3, 1.3, -.42], [1.86, .76, -.26], [1.9, .58, -.2]];
    m.path(A, .062, P ? WHITE : ALU, P ? 0 : 1, 10); A.forEach(p => m.tube([p[0], p[1], p[2] - .1], [p[0], p[1], p[2] + .1], .09, DARK, 1, 12));
    const h = A[3]; m.tube([h[0], h[1], h[2] - .22], [h[0], h[1], h[2] + .22], P ? .13 : .105, GREY, 1, 14).box([h[0] + .1, h[1] + .02, h[2]], [.22, .22, .24], P ? WHITE : TAN).tube([h[0] + .04, h[1], h[2]], [h[0] + .04, h[1] - (P ? .34 : .5), h[2]], .042, GOLD, 1, 12, .018).tube([h[0] - .08, h[1], h[2] + .16], [h[0] - .08, h[1] - .22, h[2] + .2], .05, DARK, 1, 12);
    /* antennas and deck clutter */
    m.tube([-.45, 1.18, -.44], [-.45, 1.42, -.44], .03, ALU).tube([-.45, 1.45, -.46], [-.42, 1.48, -.4], .17, WHITE, 0, 6); m.tube([-.75, 1.18, .42], [-.75, 1.46, .42], .055, WHITE, 0, 12);
    m.box([.15, 1.21, -.15], [.32, .07, .28], ALU, 1).box([-.3, 1.2, .15], [.24, .05, .3], TAN).box([.36, 1.2, .1], [.16, .06, .16], GOLD, MAT.FOIL).tube([.15, 1.18, .4], [.15, 1.27, .4], .06, DARK, 1, 12);
    if (P) m.box([.5, 1.2, -.3], [.3, .05, .24], GOLD, MAT.FOIL);
    return m;
  }
  /* Ingenuity, parked a few metres ahead of Perseverance */
  function heli(m, x, y, z) {
    m.box([x, y + .24, z], [.14, .16, .19], GOLD, MAT.FOIL).tube([x, y + .3, z], [x, y + .49, z], .012, DARK).box([x, y + .5, z], [.16, .012, .42], CELL, MAT.SOLAR);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => m.tube([x + a * .06, y + .3, z + b * .07], [x + a * .22, y + .005, z + b * .22], .007, DARK));
    [[.38, .5], [.44, -.7]].forEach(([h, a]) => m.box([x, y + h, z], [1.2, .008, .075], [.2, .2, .22], 0, ry(a))); return m;
  }

  function zhurong() {
    const m = new Mesh();
    m.box([0, .66, 0], [1.15, .36, .86], GOLD, MAT.FOIL).box([0, .86, 0], [1.2, .04, .92], WHITE);
    [-1, 1].forEach(s => { m.tube([-.12, .87, s * .24], [-.12, .895, s * .24], .16, DARK, MAT.LENS, 22); });
    const blue = [.06, .1, .26];
    [-1, 1].forEach(s => {
      m.plate([[.5, .47 * s], [.42, 1.32 * s], [-.16, 1.42 * s], [-.42, .47 * s]], .9, .02, blue, ALU, MAT.SOLAR, (x, z) => (Math.abs(z) - .47) * .24);
      m.plate([[-.5, .3 * s], [-.62, 1.22 * s], [-1.22, 1.02 * s], [-1.34, .3 * s], [-1.2, .06 * s], [-.62, .06 * s]], .92, .02, blue, ALU, MAT.SOLAR, (x, z) => (-x - .5) * .2 + Math.max(0, Math.abs(z) - .3) * .14);
      [.78, 0, -.8].forEach(x => m.wheel(x, .15, s * .72, .15, .2, ALU, 20)); m.legs(s * .7, s * .43, [.1, .62], [-.42, .4], [.78, 0, -.8], .15, .026, ALU);
    });
    m.tube([.46, .88, 0], [.46, 1.62, 0], .045, WHITE, 0, 14).tube([.46, 1.58, 0], [.46, 1.68, 0], .07, GREY, 1, 14).box([.47, 1.76, 0], [.16, .15, .46], WHITE).box([.45, 1.88, 0], [.12, .08, .12], GOLD, MAT.FOIL);
    [-1, 1].forEach(s => m.lens([.55, 1.77, s * .16], [1, -.04, 0], .048, DARK)); m.lens([.55, 1.75, 0], [1, -.04, 0], .036, DARK);
    m.tube([.3, .88, -.33], [.3, 1.12, -.33], .02, ALU).tube([.3, 1.12, -.33], [.35, 1.2, -.3], .16, WHITE, 0, 20, .16);
    [-1, 1].forEach(s => m.tube([.58, .62, s * .3], [.98, .5, s * .34], .012, WHITE, 0)); return m;
  }

  window.ROVERS = {
    propm: { mesh: propm, size: .75, top: .62, parts: { all: [[-.3, .2, 0], [.1, .75, .5]], skis: [[0, .08, .1], [.3, .28, .42]], lead: [[-.9, .1, 0], [-.7, .42, .55]] } },
    sojourner: { mesh: sojourner, size: .72, top: .5, over: .88, parts: { all: [[0, .22, 0], [.35, .62, .5]], wheels: [[0, .08, .2], [.12, .12, .52]], nose: [[.25, .2, 0], [.55, .3, .28]], antenna: [[-.2, .6, .15], [-.34, .86, .3]] } },
    spirit: { mesh: mer, size: 1.9, top: 1.5, sunk: .07, parts: { all: [[0, .75, 0], [.6, 1.7, 1.1]], mast: [[.4, 1.4, 0], [.85, 1.62, .4]], wheels: [[.62, .2, .5], [1.05, .3, 1.0]], arm: [[.85, .45, 0], [1.25, .62, .4]], panels: [[-.3, .8, .5], [-.5, 1.2, .9]] } },
    opportunity: { mesh: mer, size: 1.9, top: 1.5, parts: { all: [[0, .75, 0], [.6, 1.7, 1.1]], mast: [[.4, 1.4, 0], [.85, 1.62, .4]], ground: [[1.1, .05, .4], [1.35, .24, .9]], wheels: [[0, .2, .5], [-.1, .3, 1.1]], panels: [[-.3, .8, .4], [-.35, 1.15, .75]] } },
    curiosity: { mesh: () => big(false), size: 3.1, top: 2.25, lamp: true, parts: { all: [[0, 1.1, 0], [1.1, 2.7, 1.7]], mast: [[.75, 2.0, .4], [1.35, 2.3, 1.0]], arm: [[1.85, .6, -.2], [2.35, .95, .5]], wheels: [[0, .25, 1.1], [.1, .5, 1.95]], power: [[-1.3, 1.15, 0], [-1.75, 1.7, .6]], tracks: [[-2.6, .05, 1.1], [-2.3, .55, 1.7]] } },
    perseverance: { mesh: () => heli(big(true), 3.4, 0, 1.1), size: 3.1, top: 2.25, lamp: true, parts: { all: [[.3, 1.1, 0], [1.1, 2.7, 1.7]], mast: [[.75, 2.0, .4], [1.35, 2.3, 1.0]], arm: [[1.85, .7, -.2], [2.35, 1.05, .5]], heli: [[3.4, .3, 1.1], [3.1, .85, 1.75]], wheels: [[0, .25, 1.1], [.1, .5, 1.95]], power: [[-1.3, 1.15, 0], [-1.75, 1.7, .6]] } },
    zhurong: { mesh: zhurong, size: 2.5, top: 1.9, parts: { all: [[0, .9, 0], [.8, 2.1, 1.3]], mast: [[.45, 1.7, 0], [1.0, 1.95, .5]], below: [[.6, .3, .4], [1.2, .32, 1.1]], panels: [[-.4, .95, .6], [-.55, 1.5, 1.1]] } }
  };
  window.ROVERS.MAT = MAT;
})();
