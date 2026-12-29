/* The journey. The page is a row of beats, one per section; each says where the camera, the light and the
   weather are at any point p (0 to 1) of its height. The scroll position picks the beat and p, nothing else does,
   so the whole trip runs backwards as well. */
(function () {
  'use strict';
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

  /* ── the menu and the text-only switch work without the scene ── */
  const jump = $('#jump'), nav = $('nav', jump), flat = $('#flat');
  $$('[data-name]').forEach(s => { const a = document.createElement('a'); a.href = '#' + s.id; a.textContent = s.dataset.name; nav.append(a); });
  /* a jump lands where the sentence there is about to be finished */
  const go = id => { const e = document.getElementById(id); if (!e) return; const y = e.getBoundingClientRect().top + scrollY; scrollTo(0, root.classList.contains('live') && e.dataset.beat === 'say' ? y + e.offsetHeight * .78 - innerHeight * .5 : y - (e.dataset.beat === 'talk' ? -innerHeight * .28 : 60)); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); history.pushState(null, '', a.hash); jump.open = false; go(a.hash.slice(1)); const t = document.getElementById(a.hash.slice(1)); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } });
  addEventListener('popstate', () => { if (location.hash) go(location.hash.slice(1)); });
  document.addEventListener('click', e => { if (jump.open && !jump.contains(e.target)) jump.open = false; });
  jump.addEventListener('keydown', e => { if (e.key === 'Escape') { jump.open = false; $('summary', jump).focus(); } });

  const V = window.Scene.V, M = window.Scene.M, ground = window.Scene.ground, D2R = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = t => { t = cl(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  const lines = window.MARS.rovers;

  /* ── places on the surface: where along the road, whose rover, what weather ── */
  const PLACE = { propm: { x: 0 }, sojourner: { x: 34 }, spirit: { x: 76 }, opportunity: { x: 124 }, curiosity: { x: 176 }, perseverance: { x: 230 }, zhurong: { x: 284 }, plain: { x: 322 }, night: { x: 338 }, night2: { x: 352 }, night3: { x: 366 }, family: { x: 392 } };
  for (const k in PLACE) { const p = PLACE[k]; p.y = ground(p.x, 0); p.rover = window.ROVERS[k]; }
  const TRACK = { sojourner: { gauge: .2, width: .08, length: 3, pitch: .034 }, spirit: { gauge: .52, width: .17, length: 9, pitch: .07 }, opportunity: { gauge: .52, width: .17, length: 14, pitch: .07 }, curiosity: { gauge: 1.12, width: .4, length: 20, pitch: .105, morse: true }, perseverance: { gauge: 1.12, width: .33, length: 20, pitch: .055 }, zhurong: { gauge: .72, width: .2, length: 9, pitch: .07 } };
  const FAMILY = [['curiosity', -2.5, -2.4], ['perseverance', 1.6, -2.9], ['zhurong', -.7, .4], ['spirit', -3.4, 1.0], ['opportunity', 2.3, .9], ['sojourner', .75, 2.5]];
  const COAT = { propm: .55, sojourner: .5, spirit: .5, opportunity: .45, curiosity: .4, perseverance: .3, zhurong: .95 };
  /* dusk to dawn: zenith, horizon, the Sun's blue halo, a warm rest; where the Sun is; how thick the air */
  const sky = (zen, hor, halo, warm, haloK, az, el, fog, dust, stars, amb) => ({ zen, hor, halo, warm, haloK, sun: [Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R)], fog, dust, stars, amb });
  const SKY = {
    space: { ...sky([0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 0, 0, 0, 0, .16, 1, 1) },
    propm: sky([0.0048, 0.0064, 0.016], [0.04, 0.036, 0.06], [0.096, 0.16, 0.288], [0.024, 0.012, 0.016], .5, 26, -5, .010, .5, .9, .8),
    sojourner: sky([0.0092, 0.0109, 0.021], [0.0714, 0.0525, 0.0546], [0.084, 0.1512, 0.2352], [0.042, 0.021, 0.0126], .9, 14, 3, .011, .45, .25, .55),
    spirit: sky([0.0375, 0.025, 0.02], [0.15, 0.0925, 0.055], [0.13, 0.16, 0.18], [0.09, 0.045, 0.02], .7, -22, 8, .012, .4, 0, .42),
    opportunity: sky([0.03, 0.018, 0.014], [0.13, 0.075, 0.0425], [0.1, 0.1, 0.1], [0.08, 0.04, 0.0175], .5, 18, 9, .016, .5, 0, .42),
    storm: sky([.012, .007, .005], [.05, .024, .012], [.0, .0, .0], [.02, .01, .004], 0, 18, 9, .11, 1.5, 0, .3),
    curiosity: sky([0.018, 0.016, 0.025], [0.12, 0.0725, 0.0575], [0.12, 0.17, 0.23], [0.085, 0.0375, 0.0175], .9, 24, 5, .010, .4, .05, .45),
    perseverance: sky([0.0077, 0.011, 0.0231], [0.0715, 0.0633, 0.077], [0.11, 0.231, 0.396], [0.0385, 0.0193, 0.0165], 1.5, 13, 1.6, .010, .45, .25, .55),
    zhurong: sky([0.007, 0.0077, 0.021], [0.0595, 0.042, 0.063], [0.07, 0.14, 0.266], [0.035, 0.014, 0.021], .6, -14, -3, .011, .5, .7, .75),
    plain: sky([0.0048, 0.0048, 0.0128], [0.036, 0.0256, 0.036], [0.04, 0.08, 0.16], [0.016, 0.008, 0.0096], .4, -20, -6, .012, .5, 1, .8),
    night: sky([0.0032, 0.0032, 0.0096], [0.0208, 0.016, 0.0256], [0.0, 0.0, 0.0], [0.0064, 0.004, 0.0048], 0, 0, -10, .012, .5, 1.5, .9),
    family: sky([0.0072, 0.0102, 0.0216], [0.072, 0.06, 0.072], [0.12, 0.252, 0.432], [0.036, 0.018, 0.018], 1.2, 8, .6, .010, .4, .5, .6)
  };
  SKY.night2 = SKY.night3 = SKY.night;
  const mixSky = (a, b, t) => { if (a === b || t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? V.mix(a[k], b[k], t) : lerp(a[k], b[k], t); o.sun = V.norm(o.sun); return o; };
  const globe = (lat, lon, r = 10) => [Math.cos(lat * D2R) * Math.sin(lon * D2R) * r, Math.sin(lat * D2R) * r, Math.cos(lat * D2R) * Math.cos(lon * D2R) * r];
  const slerp = (a, b, t) => { const w = Math.acos(cl(V.dot(a, b), -1, 1)); if (w < 1e-4) return a; const s = Math.sin(w); return V.add(V.mul(a, Math.sin((1 - t) * w) / s), V.mul(b, Math.sin(t * w) / s)); };

  /* ── handwriting: text to pen strokes ── */
  const PEN = window.PEN, adv = (c, prev) => ((PEN.g[c] || PEN.g[' '])[0] + (PEN.k[prev + c] || 0)) / 100;
  const measure = t => { let w = 0, p = ''; for (const c of t) { w += adv(c, p); p = c; } return w; };
  function wrap(text, max) {
    const words = text.trim().split(/\s+/), n = Math.max(1, Math.ceil(measure(text) / max)); let best = null;
    /* the narrowest measure that needs no more rows, so that the rows come out even */
    for (let m = max; m > max * .5; m -= .25) { const rows = []; let r = ''; words.forEach(w => { const t = r ? r + ' ' + w : w; if (r && measure(t) > m) { rows.push(r); r = w; } else r = t; }); rows.push(r); if (!best || (rows.length <= best.length && rows.every(q => measure(q) <= m + .01))) best = rows; }
    return best || [text];
  }
  /* strokes in the plane at `o` with unit vectors u, v; `at(s)` is where the pen is after s metres */
  function write(rows, em, o, u, v, lead = 1.2) {
    const segs = [], path = [], marks = []; let s = 0, last = null; const P = (x, y) => [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y, o[2] + u[2] * x + v[2] * y];
    rows.forEach((row, j) => {
      let x = 0, prev = ''; const y = (rows.length - 1 - j) * lead * em, s0 = s;
      for (const c of row) {
        const g = PEN.g[c] || PEN.g[' ']; x += (PEN.k[prev + c] || 0) / 100 * em; prev = c;
        g[1].forEach(k => { for (let i = 0; i < k.length; i += 2) { const q = [x + k[i] / 100 * em, y + k[i + 1] / 100 * em]; if (i) { const l = Math.hypot(q[0] - last[0], q[1] - last[1]); if (l < 1e-6) continue; segs.push(...P(...last), ...P(...q), s, s + l); s += l; } else if (last) s += Math.min(Math.hypot(q[0] - last[0], q[1] - last[1]) * .4, em * 1.4); path.push([s, ...P(...q)]); last = q; } });
        x += g[0] / 100 * em;
      }
      marks.push({ a: P(0, y + em * .3), b: P(x, y + em * .3), s0, s1: s });
    });
    const at = t => { let a = 0, b = path.length - 1; if (t <= path[0][0]) return path[0].slice(1); if (t >= path[b][0]) return path[b].slice(1); while (b - a > 1) { const m = (a + b) >> 1; if (path[m][0] <= t) a = m; else b = m; } const f = (t - path[a][0]) / Math.max(path[b][0] - path[a][0], 1e-6); return V.mix(path[a].slice(1), path[b].slice(1), f); };
    return { segs, total: s, at, marks, em };
  }
  const trail = pts => { const segs = [], path = [[0, ...pts[0]]]; let s = 0; for (let i = 1; i < pts.length; i++) { const l = V.len(V.sub(pts[i], pts[i - 1])); segs.push(...pts[i - 1], ...pts[i], s, s + l); s += l; path.push([s, ...pts[i]]); } return { segs, total: s, path }; };

  /* ── start ── */
  let S = null, beats = [], vw = 1, vh = 1, asp = 1, tall = false, fov = .6, ty = .3, quality = 1, painted = false;
  const canvas = $('#world'), labels = $('#labels');
  const tags = lines.map(r => { const d = document.createElement('div'); d.innerHTML = `${r.name}<small>${r.where}, ${r.year}</small>`; if (r.on) d.className = 'live'; labels.append(d); return d; });
  const ORB = ['Mars Express', 'Mars Reconnaissance Orbiter', 'Trace Gas Orbiter', 'Hope', 'Tianwen-1'], orbTags = ORB.map(n => { const d = document.createElement('div'); d.textContent = n; labels.append(d); return d; });

  function boot() {
    if (S) return true;
    const stations = lines.map(r => [PLACE[r.id].x, window.ROVERS[r.id].size * (r.id === 'perseverance' ? 1.5 : 1.05)]).concat([[0, 1.6], [PLACE.family.x, 6.5]]);
    try { S = window.Scene(canvas, { map: 'mars.webp', end: 425, stations, boulders: [[35.05, -.42, .3, 2.1], [33.1, -1.3, .34, .4], [36.3, -1.9, .5, 1.2], [79.5, -3.2, .6, 2], [72.4, -2.7, .42, .2], [181.2, -4.8, 1.2, 1.1], [171.5, -5.6, .9, 2.2], [178.2, .15, .16, .6], [232.4, -.25, .24, 1.9], [236.5, -5, 1.3, .3], [225, -6.2, 1, 1.4], [288, -4.4, .5, 2.6]] }); } catch (e) { console.error(e); S = null; }
    if (!S) { flatten(true); flat.hidden = true; return false; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S = null; flatten(true); });
    return true;
  }

  /* a point on the screen (-1..1), `d` in front of a camera pose, back in the world */
  const basis = c => M.look(c.cam, c.look);
  const unproject = (c, nx, ny, d) => { const b = basis(c); return V.add(V.add(V.add(c.cam, V.mul(b.z, -d)), V.mul(b.x, (nx - c.sx) * ty * asp * d)), V.mul(b.y, (ny - c.sy) * ty * d)); };

  /* ── lay everything out for this window ── */
  function layout() {
    if (!S || !root.classList.contains('live')) return;
    vw = innerWidth; vh = innerHeight; const lv = canvas.clientHeight || vh; asp = vw / lv; tall = asp < .85; fov = (tall ? 50 : 38) * D2R; ty = Math.tan(fov / 2);
    const dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6) * quality, cap = Math.sqrt(3.2e6 / (vw * lv * dpr * dpr)); const k = dpr * Math.min(1, cap); S.size(Math.max(2, Math.round(vw * k)), Math.max(2, Math.round(lv * k)));
    const says = $$('.say'); says.forEach(e => { const sec = e.closest('section'); if (!sec.classList.contains('hero')) sec.style.height = Math.round(105 + e.textContent.length * 3.3 + (sec.classList.contains('long') ? 50 : 0)) + 'vh'; });
    const Y = scrollY; beats = $$('[data-beat]').map((el, i) => { const r = el.getBoundingClientRect(); return { el, i, type: el.dataset.beat, place: el.dataset.place, space: el.dataset.sky === 'space', top: r.top + Y, h: r.height, id: 'b' + i }; });
    beats.forEach((b, i) => { if (b.type === 'say' || b.type === 'title') setSay(b); if (b.type === 'stop') b.stops = $$('.block', b.el).map(e => { const r = e.getBoundingClientRect(); return { y: r.top + Y + Math.min(r.height, vh * .9) / 2, h: r.height, part: e.dataset.part }; }); if (b.type === 'talk') { b.lamps = $$('[data-lamp]', b.el); b.wide = !!$('.wide', b.el); } if (b.type === 'drive') setDrive(b); if (b.type === 'tour') setTour(b); });
  }
  const WIDE = () => tall ? 'tall' : 'wide';
  const SPACECAM = { title: () => ({ cam: globe(6, tall ? -72 : -52, tall ? 56 : 42), look: [0, 0, 0], sx: tall ? .25 : .46, sy: tall ? -.3 : -.2 }), signal: () => ({ cam: globe(-12, 168, tall ? 54 : 40), look: [0, 0, 0], sx: tall ? .3 : .62, sy: tall ? -.62 : -.3 }) };
  function setSay(b) {
    const e = $('.say', b.el), rows = wrap(e.textContent.replace(/\s+/g, ' '), +e.dataset[WIDE()]), W = Math.max(...rows.map(measure)), n = rows.length; b.rows = rows;
    if (b.space) {
      const c = SPACECAM[b.type === 'title' ? 'title' : 'signal'](), d = 24, full = 2 * ty * d, em = Math.min(full * asp * (tall ? .84 : b.type === 'title' ? .6 : .74) / W, full * (tall ? .5 : .46) / (n * 1.2)), B = basis(c), at = unproject(c, tall ? -.84 : -.86, b.type === 'title' ? (tall ? .68 : .56) : (tall ? .55 : .42), d);
      b.cam0 = c; b.text = write(rows, em, V.add(at, V.mul(B.y, -em * (.75 + (n - 1) * 1.2))), B.x, B.y); b.scale = em * 1.5;
    } else {
      const p = PLACE[b.place], R = p.rover, sz = R ? R.size : b.place === 'family' ? 5 : 2.4, em = b.place === 'family' ? .84 : cl(sz * .4, .2, 1.02), top = b.place === 'family' ? 2.75 : R ? (R.over || R.top * 1.12) + em * .3 : 1.1, z = R ? -sz * .34 : b.place === 'family' ? -1.6 : -1;
      const w = W * em, h = n * 1.2 * em, o = [p.x - w / 2, p.y + top, z]; b.text = write(rows, em, o, [1, 0, 0], [0, 1, 0]); b.scale = b.place === 'family' ? 2.2 : Math.max(sz * .5, .3);
      const H = top + h, hw = ty * asp, d = Math.max(Math.max(w, sz * 1.15, b.place === 'family' ? (tall ? 7 : 8.6) : 0) * (tall ? 1.14 : 1.22) / (2 * hw), H * (tall ? 1.3 : 1.24) / (2 * ty)); b.frame = { x: p.x, y: p.y + H * .47, d, w };
    }
    S.write(b.id, b.text.segs);
  }
  function setDrive(b) {
    const A = PLACE[b.el.dataset.from], B = PLACE[b.el.dataset.to], a = A.x + (A.rover.size || 1) * .9, z = B.x - B.rover.size * 1.1, pts = []; for (let i = 0; i <= 240; i++) { const t = i / 240, x = lerp(a, z, t), q = 1.3 + Math.sin(t * Math.PI * 3) * 1.1 * Math.sin(t * Math.PI); pts.push([x, Math.max(ground(x, q), ground(x + .3, q), ground(x - .3, q)) + .07, q]); }
    b.trail = trail(pts); S.write(b.id, b.trail.segs); b.from = A; b.to = B;
  }
  function setTour(b) {
    const site = lines.map(r => V.norm(globe(...r.at, 1))), pts = [], stops = [0]; let s = 0;
    for (let i = 0; i < 5; i++) { const w = Math.acos(cl(V.dot(site[i], site[i + 1]), -1, 1)), n = 60; for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; pts.push(V.mul(slerp(site[i], site[i + 1], t), 10.12 + Math.sin(t * Math.PI) * w * 1.1)); if (pts.length > 1) s += V.len(V.sub(pts[pts.length - 1], pts[pts.length - 2])); } stops.push(s); }
    b.trail = trail(pts); b.stopsAt = stops; b.site = site; S.write(b.id, b.trail.segs);
  }

  /* ── what every kind of beat looks like at p ── */
  const NEUTRAL = { sx: 0, sy: 0, scrimX: 0, scrimY: 0, veil: 0, power: 1, scale: 1, gleam: 1 };
  const span = p => cl((p - .1) / .66);
  function bodyPoint(place, xyz) { const p = PLACE[place], s = p.rover && p.rover.sunk || 0; return [p.x + xyz[0], p.y + xyz[1] - s, xyz[2]]; }
  const pathAt = (T, s) => { const P = T.path; let a = 0, b = P.length - 1; if (s <= 0) return P[0].slice(1); if (s >= T.total) return P[b].slice(1); while (b - a > 1) { const m = (a + b) >> 1; if (P[m][0] <= s) a = m; else b = m; } return V.mix(P[a].slice(1), P[b].slice(1), (s - P[a][0]) / Math.max(P[b][0] - P[a][0], 1e-6)); };
  const KIND = {
    title(b, p) { return { ...NEUTRAL, ...b.cam0, cam: V.mul(b.cam0.cam, 1 - .06 * ez(p)), light: b.text.at(b.text.total * intro), scale: b.scale, power: .5, sky: 'space' }; },
    say(b, p) {
      const s = b.text.total * span(p), light = b.text.at(s);
      if (b.space) return { ...NEUTRAL, ...b.cam0, light, scale: b.scale, power: .5, sky: 'space' };
      const f = b.frame, az = lerp(-.2, .16, ez(p)), storm = 'storm' in b.el.dataset, d = f.d * lerp(1.06, .98, ez(p)); let cam = [f.x + Math.sin(az) * d, f.y * .62 + .12 * f.d * .3, Math.cos(az) * d]; cam[1] = Math.max(cam[1], ground(cam[0], cam[2]) + .15);
      return { ...NEUTRAL, cam, look: [f.x + (light[0] - f.x) * .07, f.y, 0], light: V.add(light, [0, 0, .04 * b.scale]), scale: b.scale, power: storm ? lerp(1, .16, ez((p - .3) / .5)) : 1, sky: storm ? 'storm' : b.place };
    },
    tour(b, p) {
      const N = 6, q = cl((p - .02) / .96) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, t = i < N - 1 ? ez((f - .42) / .58) : 0, s = lerp(b.stopsAt[i], b.stopsAt[Math.min(i + 1, 5)], t);
      const l = b.trail.path.length ? pathAt(b.trail, s) : [0, 0, 10], at = V.norm(l), side = V.norm(V.cross([0, 1, 0], at)); b.pen = s; b.reached = i + (t > .97 ? 1 : 0);
      const out = V.norm(V.add(V.add(at, V.mul(side, -.42)), [0, .1, 0]));
      return { ...NEUTRAL, cam: V.mul(out, tall ? 44 : 31), look: [0, 0, 0], sx: 0, sy: tall ? .05 : 0, light: V.mul(at, V.len(l) + .55), scale: 1.6, power: .55, sky: 'space' };
    },
    talk(b, p, live) {
      const side = !b.wide && !tall; let c;
      if (b.space) c = b.wide ? { cam: globe(14, 118 + p * 10, tall ? 50 : 36), look: [0, 0, 0], sx: tall ? 0 : .55, sy: tall ? -.8 : -.5 } : { ...SPACECAM.signal(), cam: globe(-12, 168 + p * 26, tall ? 54 : 38) };
      else if (b.place === 'family') c = { cam: [PLACE.family.x - 1.2 + p * 2.4, PLACE.family.y + 2.1, tall ? 19 : 13], look: [PLACE.family.x, PLACE.family.y + 2.4, 0], sx: tall ? 0 : .28, sy: tall ? .5 : -.25 };
      else { const x = PLACE[b.place].x + 1 + p * 5, up = b.place === 'plain' ? 0 : b.place === 'night' ? 4.8 : 3; c = { cam: [x, ground(x, 4.2) + 1.25, 4.2], look: [x + .5, ground(x, 0) + 1.35 + up, -6], sx: 0, sy: 0 }; }
      c = { ...NEUTRAL, ...c, scrimX: side ? 1 : 0, scrimY: side ? .25 : b.space || b.place !== 'plain' ? .88 : .72, sky: b.space ? 'space' : b.place };
      const m = live ? standing(b) : b.mark || [-.8, 0], d = b.space ? 14 : 2.6; b.mark = m; return { ...c, light: unproject(c, m[0], m[1], d), scale: b.space ? 1.1 : .55, power: b.place === 'family' ? .5 : .75, gleam: .62 };
    },
    stop(b, p, live, y) {
      const st = b.stops, R = window.ROVERS[b.place]; let i = 0; while (i < st.length - 1 && y > st[i + 1].y) i++; const j = Math.min(i + 1, st.length - 1), t = i === j ? 0 : ez(((y - st[i].y) / (st[j].y - st[i].y) - .22) / .56);
      const pose = k => { const q = R.parts[st[k].part], heli = st[k].part === 'heli', look = V.mix([0, R.top * .44, 0], q[0], heli ? .8 : .5), az = cl(q[1][0] / R.size, -.75, .85) * .95, d = R.size * (st[k].part === 'all' ? 1.95 : heli ? 1.15 : 1.42) * (tall ? 1.75 : 1); return { look, dir: V.norm([Math.sin(az), .3, Math.cos(az)]), d, hover: q[1] }; };
      const A = pose(i), B = pose(j), look = V.mix(A.look, B.look, t), dir = V.norm(V.mix(A.dir, B.dir, t)), d = lerp(A.d, B.d, t), sway = (p - .5) * .16; const W = bodyPoint(b.place, look); let cam = V.add(W, V.mul(V.norm([dir[0] + sway, dir[1], dir[2]]), d)); cam[1] = Math.max(cam[1], ground(cam[0], cam[2]) + .1 * R.size);
      const h = V.mix(A.hover, B.hover, t), arc = Math.sin(t * Math.PI) * R.size * .22; h[1] += arc * .7; h[2] += arc; const storm = 'storm' in b.el.dataset;
      return { ...NEUTRAL, cam, look: W, light: bodyPoint(b.place, h), sx: tall ? 0 : .36, sy: tall ? .38 : 0, scrimX: 1, scale: R.size * .42, power: storm ? .2 : .85, sky: storm ? 'storm' : b.place };
    },
    drive(b, p) {
      const s = b.trail.total * ez(p * 1.02 - .01), l = pathAt(b.trail, s), k = lerp(b.from.rover.size, b.to.rover.size, p), up = .3 + .12 * Math.sin(p * 40); b.pen = s;
      const cam = [l[0] - 2.5, 0, l[2] + (tall ? 5.4 : 3.6)]; cam[1] = Math.max(ground(cam[0], cam[2]), l[1]) + .95;
      return { ...NEUTRAL, cam, look: [l[0] + 1.3, l[1] + .42, l[2] - 1.2], light: [l[0], l[1] + up, l[2]], scale: .8, power: .95, sky: [b.el.dataset.from, b.el.dataset.to, ez(p)], k };
    },
    descent(b, p) {
      const site = V.norm(globe(-45, 202, 1)), a = V.norm(globe(...lines[5].at, 1));
      if (p < .5) { const t = ez(p / .46), at = slerp(a, site, ez(p / .34)), r = lerp(tall ? 44 : 31, 11.2, t * t); return { ...NEUTRAL, cam: V.mul(V.norm(V.add(at, V.mul([.3, .1, 0], 1 - t))), r), look: V.mul(at, 10 * t), light: V.mul(at, lerp(12.5, 10.12, t)), scale: lerp(1.8, .5, t), power: 1, veil: ez((p - .3) / .18), sky: 'space', space: true }; }
      const t = ez((p - .5) / .5), P = PLACE.propm; return { ...NEUTRAL, cam: [P.x - 1.5, P.y + .5, 3.4], look: [P.x + lerp(-2.4, 0, t), P.y + lerp(5.2, .6, t), lerp(-6, 0, t)], light: [lerp(-4, -.2, t), P.y + lerp(8.4, .85, t * t), lerp(-9, .5, t)], scale: lerp(2.2, .5, t), power: 1, veil: 1 - ez((p - .5) / .2), sky: 'propm', space: false };
    }
  };
  /* where the light stands beside running text: at the line being read, sliding from one item to the next */
  function standing(b) {
    const y0 = vh * .46, L = b.lamps.map(e => [e, e.getBoundingClientRect()]).filter(q => q[1].height > 0); if (!L.length) return [-.8, 0];
    let i = 0; const mid = r => r.top + Math.min(r.height / 2, 16); L.forEach((q, k) => { if (mid(q[1]) <= y0) i = k; }); const j = Math.min(i + 1, L.length - 1), a = mid(L[i][1]), c = mid(L[j][1]), t = i === j ? 0 : cl((y0 - a) / Math.max(c - a, 1));
    const spot = (q, k, u) => { const f = window.MARS.marks.get(q[0]); if (f) return f(k === i && i !== j ? 1 : 0); return [q[1].left - 18, mid(q[1])]; };
    let A = spot(L[i], i), C = spot(L[j], j); const fA = window.MARS.marks.get(L[i][0]); let x, y;
    if (fA) { const k = cl(t * 1.45), e = ez((t - .72) / .28); const h = fA(k); x = lerp(h[0], C[0], e); y = lerp(h[1], C[1], e); } else { const e = ez((t - .3) / .7); x = lerp(A[0], C[0], e); y = lerp(A[1], C[1], e); }
    L.forEach((q, k) => { if (q[0].draw) q[0].draw(k < i ? 1 : k > i ? 0 : cl(t * 1.45)); });
    return [x / vw * 2 - 1, 1 - y / (canvas.clientHeight || vh) * 2];
  }

  /* ── one moment ── */
  let q = null, intro = 0, started = 0, lastT = 0, idle = 0, sparks = [], head0 = null, slow = 0, fast = 0;
  const skyOf = s => Array.isArray(s) ? mixSky(SKY[s[0]], SKY[s[1]], s[2]) : SKY[s];
  function moment(y, t) {
    let i = 0; while (i < beats.length - 1 && beats[i + 1].top <= y) i++; const b = beats[i], p = cl((y - b.top) / b.h), cur = KIND[b.type](b, p, true, y); let sp = cur.space == null ? b.space : cur.space, K = skyOf(cur.sky), o = cur;
    const prev = beats[i - 1], room = Math.min(vh * (b.type === 'drive' ? .5 : .62), b.h * .4), e = prev ? ez((y - b.top) / room) : 1;
    if (prev && e < 1) {
      const z = KIND[prev.type](prev, 1, false, b.top), zs = z.space == null ? prev.space : z.space;
      if (zs === sp) { o = { ...cur }; ['cam', 'look', 'light'].forEach(k => { o[k] = V.mix(z[k], cur[k], e); }); ['sx', 'sy', 'scrimX', 'scrimY', 'power', 'veil', 'gleam'].forEach(k => { o[k] = lerp(z[k], cur[k], e); }); o.scale = Math.exp(lerp(Math.log(z.scale), Math.log(cur.scale), e));
        if (sp && V.len(o.cam) < 24) o.cam = V.mul(V.norm(o.cam), Math.max(V.len(o.cam), lerp(V.len(z.cam), V.len(cur.cam), e))); o.light[1] += Math.sin(e * Math.PI) * (sp ? 0 : o.scale * .5); if (sp) { const r = V.len(o.light); if (r < 10.6) o.light = V.mul(o.light, 10.6 / r); } K = mixSky(skyOf(z.sky), K, e); }
    }
    return { b, i, p, o, K, sp };
  }
  function frame(now) {
    requestAnimationFrame(frame); if (!S || !root.classList.contains('live') || !beats.length || document.hidden) return;
    const dt = Math.min(.1, (now - lastT) / 1000 || .016), still = calm.matches; const want = scrollY + vh * .5;
    if (q == null) q = want; const gap = want - q; if (still) q = want; else if (Math.abs(gap) > vh * 3.2) q = want - Math.sign(gap) * vh * .7; else q += gap * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(want - q) < .3) { q = want; idle++; } else idle = 0;
    if (!started) started = now; intro = still || scrollY > vh * .6 ? 1 : Math.max(intro, ez((now - started - 350) / 3600)); if (intro < 1) idle = 0;
    if (idle > 90 && (now | 0) % 2 && now - lastT < 30) return; if (still && idle > 3 && painted && now - lastT < 400) return;
    /* a slow machine gets fewer pixels */
    const ms = now - lastT; lastT = now; if (ms < 250) { slow = ms > 30 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && quality > .45) { quality *= .8; slow = 0; layout(); } }
    const time = still ? 0 : now / 1000, { b, i, o, K, sp } = moment(q, time);
    const pens = [], rows = [], dots = [], unit = o.scale;
    beats.forEach((c, k) => {
      if (Math.abs(k - i) > 4) return; const inS = c.type === 'tour' || c.type === 'title' || c.space; if (inS !== sp) return;
      if (c.text) {
        const f = k < i ? 1 : k > i ? 0 : c.type === 'title' ? intro : span(cl((q - c.top) / c.h)); if (f <= 0) return; const past = k < i ? cl((q - beats[k + 1].top) / (vh * .6)) : 0, redone = beats.some((d, m) => m > k && m <= i && d.text && d.place === c.place) ? cl(1 - (q - beats.find((d, m) => m > k && d.text && d.place === c.place).top) / (vh * .3)) : 1; const dim = (1 - past) * redone; if (dim <= .01) return;
        const s = c.text.total * f; pens.push({ id: c.id, pen: s, w: c.text.em * .03, cool: c.text.em * 26, ember: past * .9, dim }); c.text.marks.forEach(m => { const u = cl((s - m.s0) / Math.max(m.s1 - m.s0, 1e-4)); if (u > 0) rows.push({ a: m.a, b: V.mix(m.a, m.b, u), k: .055 * dim * (1 - past) * Math.min(1, u * 3) }); });
      }
      if (c.trail && c.type === 'drive') { const s = k < i ? c.trail.total : k === i ? c.pen || 0 : 0; const z = k < i ? 1 - cl((q - beats[k + 1].top) / (vh * .75)) : 1; if (s > 0 && z > 0) pens.push({ id: c.id, pen: s, w: .009, cool: 5, ember: .75, dim: .8 * z }); }
      if (c.trail && c.type === 'tour') { const s = k < i ? c.trail.total : c.pen || 0, z = k < i ? 1 - cl((q - beats[k + 1].top) / (vh * .7)) : 1; if (s > 0 && z > 0) pens.push({ id: c.id, pen: s, w: .022, cool: 9, ember: .35, dim: .85 * z }); }
    });
    /* rovers in sight, and the dust that has settled on them */
    const list = []; if (!sp) {
      Object.keys(PLACE).forEach(k => { const P = PLACE[k]; if (!P.rover || Math.abs(P.x - o.cam[0]) > 58) return; const l = lines.find(r => r.id === k); let coat = COAT[k]; if (k === 'opportunity') { const s = beats.find(c => 'storm' in c.el.dataset); coat = lerp(coat, 1, cl((q - s.top) / s.h)); } list.push({ kind: k, at: [P.x, P.y - (P.rover.sunk || 0), 0], coat, alive: l && l.on ? 1 : 0, shadow: Math.abs(P.x - o.light[0]) < P.rover.size * 4, tilt: k === 'spirit' ? -.03 : 0 }); });
      if (Math.abs(PLACE.family.x - o.cam[0]) < 60) FAMILY.forEach(([k, X, z]) => { const x = X * (tall ? .8 : 1); const l = lines.find(r => r.id === k); list.push({ kind: k, at: [PLACE.family.x + x, ground(PLACE.family.x + x, z), z], yaw: -.55 - x * .05, coat: l.on ? .25 : .85, alive: l.on ? 1.3 : 0, shadow: k === 'zhurong' }); });
    }
    const near = Object.keys(TRACK).sort((a, c) => Math.abs(PLACE[a].x - o.cam[0]) - Math.abs(PLACE[c].x - o.cam[0]))[0], track = { x: PLACE[near].x + window.ROVERS[near].size * .3, z: 0, ...TRACK[near] };
    /* the light itself, a little alive, and the sparks it sheds while it writes */
    const L = o.light.slice(); if (!still) { L[0] += Math.sin(time * 1.7) * unit * .012; L[1] += Math.sin(time * 2.3) * unit * .016; }
    const flick = still ? 1 : 1 + .05 * Math.sin(time * 11) * Math.sin(time * 7.3), g = o.gleam * (.55 + .45 * Math.min(1, o.power)); dots.push([...L, unit * (sp ? .62 : .5) * g, 2.4 * g, 2.0 * g, 1.65 * g, 1]);
    if (!still) {
      if (head0 && idle < 2) { const m = V.len(V.sub(L, head0)); if (m < unit * 3) { const n = Math.min(3, m / unit * 22) * (b.text ? 1 : .5); for (let k = 0; k < n && sparks.length < 130; k++) if (Math.random() < n - k) sparks.push({ p: V.mix(head0, L, Math.random()), v: [(Math.random() - .5) * unit * .9, (Math.random() - .2) * unit * .8, (Math.random() - .3) * unit * .9], a: 0, l: .5 + Math.random() * .9 }); } }
      sparks = sparks.filter(s => (s.a += dt) < s.l && V.len(V.sub(s.p, o.cam)) > unit * .5); sparks.forEach(s => { if (!sp) s.v[1] -= dt * 2.2 * unit; s.p = V.add(s.p, V.mul(s.v, dt)); const k = 1 - s.a / s.l; dots.push([...s.p, unit * .022 * (.6 + k), 3 * k, 1.7 * k * k, .7 * k * k * k, 0]); }); if (sparks.length && idle > 20) idle = 20;
    }
    head0 = L;
    const sites = new Float32Array(24), tour = beats.find(c => c.type === 'tour'); if (sp) lines.forEach((r, k) => { const d = tour.site[k], seen = i > tour.i ? 1 : i < tour.i ? 0 : k <= (tour.reached || 0) ? 1 : 0; sites.set([...d, seen * (r.on ? 1.1 + (still ? 0 : .25 * Math.sin(time * 2 + k)) : .22)], k * 4); });
    /* orbiters crossing the night */
    const orb = b.place === 'night' ? cl((q - b.top) / vh) * (b.type === 'talk' ? 1 - cl((q - b.top - b.h + vh * .6) / (vh * .5)) : 1) : 0, orbAt = [];
    if (orb > 0) ORB.forEach((_, k) => { const a = (k * .21 + time * (.006 + k * .0011) + .08) % 1, az = lerp(.2, .85, a), el = .2 + k * .085 + .1 * Math.sin(a * Math.PI), d = 90, at = [o.cam[0] + Math.sin(az) * Math.cos(el) * d, o.cam[1] + Math.sin(el) * d, o.cam[2] - Math.cos(az) * Math.cos(el) * d]; orbAt.push(at); dots.push([...at, 2.6, 1.6 * orb, 1.8 * orb, 2.2 * orb, 1]); });
    const earth = V.norm(sp ? unproject({ ...o, cam: o.cam }, tall ? -.6 : -.74, .8, 1).map((x, k) => x - o.cam[k]) : [-.52, .42, -.74]);
    const info = S.draw({ space: sp, cam: o.cam, look: o.look, fov, shift: [o.sx, o.sy], light: L, power: 2.7 * o.power * flick * (sp ? 1.5 : 1), scale: unit, sky: K, rows, pens, dots, rovers: list, track, sites, earth, earthK: sp ? (b.type === 'title' ? 1 : .7) : Math.min(1, K.stars) * .7, veil: o.veil, veilC: [.5, .25, .12], scrim: [o.scrimX, o.scrimY, 0, 0], time }); painted = true;
    /* names beside things */
    const lh = canvas.clientHeight || vh, put = (d, at, on, dx = 0) => { if (on) { const m = info.vp, w = m[3] * at[0] + m[7] * at[1] + m[11] * at[2] + m[15], x = (m[0] * at[0] + m[4] * at[1] + m[8] * at[2] + m[12]) / w, y = (m[1] * at[0] + m[5] * at[1] + m[9] * at[2] + m[13]) / w; d.py = (.5 - y * .5) * lh; const px = Math.min((x * .5 + .5) * vw + dx, vw - d.offsetWidth - 8); d.style.transform = `translate(${px.toFixed(1)}px,${((.5 - y * .5) * lh - 12).toFixed(1)}px)`; } if (on && d.py < 70) on = false; d.classList.toggle('on', !!on); };
    lines.forEach((r, k) => { const d = tour.site[k], at = V.mul(d, 10); put(tags[k], at, sp && b === tour && (tall ? k === (tour.reached || 0) : k <= (tour.reached || 0)) && V.dot(d, V.norm(o.cam)) > .42); });
    ORB.forEach((_, k) => put(orbTags[k], orbAt[k], orbAt.length && orb > .5 && !tall && b.type === 'talk'));
    if (navAt !== b) { navAt = b; let id = null; for (let k = i; k >= 0 && !id; k--) if (beats[k].el.dataset.name) id = beats[k].el.id; $$('a', nav).forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  }
  let navAt = null;

  /* ── switching between the journey and plain text ── */
  function flatten(on) { root.classList.toggle('live', !on); flat.setAttribute('aria-pressed', String(on)); $$('section').forEach(s => { s.style.height = ''; }); $$('.line').forEach(l => l.draw(on ? 1 : 0)); if (!on && boot()) layout(); }
  let keep = false; try { keep = localStorage.getItem('mars-text') === '1'; } catch (e) { /* private window */ }
  flat.addEventListener('click', () => { const on = root.classList.contains('live'); flatten(on); try { localStorage.setItem('mars-text', on ? '1' : '0'); } catch (e) { /* private window */ } scrollTo(0, 0); q = null; });
  let rs = 0, lw = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (innerWidth === lw && Math.abs(innerHeight - vh) < 130 && tall) return; lw = innerWidth; layout(); }, 120); });
  if (keep) flatten(true); else if (boot()) { $$('.line').forEach(l => l.draw(0)); layout(); if (document.fonts) document.fonts.ready.then(layout); addEventListener('load', layout); $('#sources').addEventListener('toggle', layout); if (location.hash) { const h = () => go(location.hash.slice(1)); h(); addEventListener('load', () => setTimeout(h, 60)); } }
  lw = innerWidth; requestAnimationFrame(frame);
})();
