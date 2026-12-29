/* The journey. There is one cursor on this page. It types every word, and it is the only lamp.
   The page is a row of beats, one per section; each says where the camera and the cursor are at any point
   p (0 to 1) of its height. The scroll position picks the beat and p, nothing else does, so the whole trip
   runs backwards as well. Running text is typed by the Typist, which knows where the cursor stands in it. */
(function () {
  'use strict';
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

  /* ── the menu and the text-only switch work without the scene ── */
  const jump = $('#jump'), nav = $('nav', jump), flat = $('#flat');
  $$('[data-name]').forEach(s => { const a = document.createElement('a'); a.href = '#' + s.id; a.textContent = s.dataset.name; nav.append(a); });
  /* a jump lands where the sentence there is about to be finished */
  const go = id => { const e = document.getElementById(id); if (!e) return; const y = e.getBoundingClientRect().top + scrollY; scrollTo(0, root.classList.contains('live') && e.dataset.beat === 'say' ? y + e.offsetHeight * .8 - innerHeight * .5 : y - (e.dataset.beat === 'talk' ? -innerHeight * .4 : 60)); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); history.pushState(null, '', a.hash); jump.open = false; go(a.hash.slice(1)); const t = document.getElementById(a.hash.slice(1)); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } });
  addEventListener('popstate', () => { if (location.hash) go(location.hash.slice(1)); });
  document.addEventListener('click', e => { if (jump.open && !jump.contains(e.target)) jump.open = false; });
  jump.addEventListener('keydown', e => { if (e.key === 'Escape') { jump.open = false; $('summary', jump).focus(); } });

  const V = window.Scene.V, M = window.Scene.M, ground = window.Scene.ground, D2R = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = t => { t = cl(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  const lines = window.MARS.rovers, FONT = '"Young Serif", Georgia, serif';

  /* ── places on the surface: where along the road, which year, whose rover ── */
  const PLACE = { propm: { x: 0, year: 1971 }, sojourner: { x: 40, year: 1997 }, spirit: { x: 80, year: 2004 }, opportunity: { x: 122, year: 2004 }, curiosity: { x: 176, year: 2012 }, perseverance: { x: 232, year: 2021 }, zhurong: { x: 284, year: 2021 }, ruler: { x: 325 }, plain: { x: 420 }, night: { x: 436 }, night2: { x: 450 }, night3: { x: 464 }, family: { x: 492 }, dawn: { x: 520 } };
  for (const k in PLACE) { const p = PLACE[k]; p.y = ground(p.x, 0); p.rover = window.ROVERS[k]; }
  /* what else happened on the road between two of them */
  const EVENTS = { sojourner: [[5 / 26, ['1976: two Vikings land.', 'Neither can move.']], [14.5 / 26, ['For twenty years,', 'nobody lands.']]], spirit: [[.42, ['1999: two ships lost', 'in three months.']]], opportunity: [[.34, ['Three weeks later']]], curiosity: [[4 / 8, ['2008: Phoenix', 'digs up ice.']]], perseverance: [[6 / 9, ['2018: InSight listens', 'for quakes.']]], zhurong: [[.36, ['Twelve weeks later']]] };
  const TRACK = { sojourner: { gauge: .2, width: .08, length: 3, pitch: .034 }, spirit: { gauge: .52, width: .17, length: 9, pitch: .07 }, opportunity: { gauge: .52, width: .17, length: 14, pitch: .07 }, curiosity: { gauge: 1.12, width: .4, length: 20, pitch: .105, morse: true }, perseverance: { gauge: 1.12, width: .33, length: 20, pitch: .055 }, zhurong: { gauge: .72, width: .2, length: 9, pitch: .07 } };
  const FAMILY = [['curiosity', -2.5, -2.4], ['perseverance', 1.6, -2.9], ['zhurong', -.7, .4], ['spirit', -3.4, 1.0], ['opportunity', 2.3, .9], ['sojourner', .75, 2.5]];
  const COAT = { propm: .55, sojourner: .5, spirit: .5, opportunity: .45, curiosity: .4, perseverance: .3, zhurong: .95 };
  /* the odometer: kilometres, and what hangs under the line (r right-aligned, row 0 or 1) */
  const KM = 1.5, MARKS = [[0, '0', 'c', 0], [1.921, 'Zhurong', 'l', 0], [.104, 'Sojourner', 'l', 1], [7.73, 'Spirit', 'l', 0], [10, '10', 'c', 0], [20, '20', 'c', 0], [30, '30', 'c', 0], [38.58, 'Curiosity', 'r', 0], [40, '40', 'c', 0], [42.195, 'a marathon', 'r', 1], [45.16, 'Opportunity', 'c', 0]];
  /* what the cursor does when it has finished typing: a bar from one point to another, in the rover's own metres */
  const BARS = {
    propm: { skis: t => { const s = Math.sin(t * 1.6) * .05; return [[.1 + s, .03, .3], [.1 + s, .3, .3]]; }, lead: () => [[-.9, .06, .3], [-.9, .42, .3]] },
    sojourner: { all: () => [[.42, .02, .36], [.42, .4, .36]], wheels: () => [[-.02, .01, .42], [-.02, .24, .42]], nose: () => [[.5, .02, .1], [.5, .3, .1]], antenna: () => [[-.24, .84, .17], [-.24, 1.12, .17]] },
    spirit: { all: () => [[1.15, .02, .95], [1.15, .95, .95]], mast: () => [[.9, 1.15, .3], [.9, 1.75, .3]], wheels: () => [[1.0, -.22, .95], [1.28, .42, .98]], panels: () => [[-.2, .98, 1.05], [-.5, 1.42, 1.1]] },
    opportunity: { all: () => [[1.15, .02, .95], [1.15, .95, .95]], mast: () => [[.9, 1.35, .3], [.9, 1.58, .3]], ground: () => [[1.0, .07, 1.15], [1.75, .09, 1.0]], wheels: () => [[-.12, .02, 1.05], [-.12, .5, 1.05]], panels: () => [[-.35, 1.0, .7], [-.35, 1.4, .7]] },
    curiosity: { all: () => [[2.0, .02, 1.5], [2.0, 1.5, 1.5]], mast: () => [[1.55, 1.75, .75], [1.55, 2.6, .75]], arm: () => [[2.12, -.05, .14], [2.12, .62, .14]], power: () => [[-1.85, .75, .75], [-1.85, 1.6, .75]], tracks: () => [[-1.75, .02, 1.85], [-1.75, .7, 1.85]] },
    perseverance: { all: () => [[2.0, .02, 1.6], [2.0, 1.5, 1.6]], mast: () => [[1.55, 1.75, .75], [1.55, 2.6, .75]], arm: () => [[2.14, -.05, .1], [2.14, .62, .1]], heli: t => { const a = t * 2.4 + .5; return [[3.4 - Math.cos(a) * .62, .53, 1.1 - Math.sin(a) * .62], [3.4 + Math.cos(a) * .62, .53, 1.1 + Math.sin(a) * .62]]; }, wheels: () => [[.05, .02, 1.95], [.05, .8, 1.95]] },
    zhurong: { all: () => [[1.5, .02, 1.3], [1.5, 1.3, 1.3]], mast: () => [[1.05, 1.35, .5], [1.05, 2.05, .5]], below: t => { const d = .28 * Math.sin(t * 1.3); return [[1.3, -.55 + d, .95], [1.3, .42 + d, .95]]; }, panels: () => [[-.45, 1.3, 1.1], [-.45, 1.75, 1.1]] }
  };

  /* night to dawn: zenith, horizon, the Sun's blue halo, a warm rest; where the Sun is; how thick the air; and how hot the cursor burns */
  const EMBER = [[1, .62, .34], [1, .3, .09]], AMBER = [[1, .76, .48], [1, .46, .15]], GOLD = [[1, .87, .66], [1, .62, .28]], WHITE = [[1, .96, .89], [.96, .8, .6]], BLUE = [[.8, .9, 1], [.45, .68, 1]];
  const sky = (zen, hor, halo, warm, haloK, az, el, fog, dust, stars, amb, t) => ({ zen, hor, halo, warm, haloK, sun: [Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R)], fog, dust, stars, amb, hot: t[0], gold: t[1] });
  const SKY = {
    space: { ...sky([0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 0, 0, 0, 0, .1, 1, 1, AMBER) },
    propm: sky([.001, .001, .002], [.009, .006, .007], [.02, .03, .05], [.006, .003, .002], .2, 26, -5, .014, .5, .3, .8, EMBER),
    sojourner: sky([.0015, .0013, .002], [.014, .009, .008], [.02, .035, .055], [.008, .004, .002], .3, 14, 3, .013, .5, .16, .7, EMBER),
    spirit: sky([.003, .002, .0015], [.019, .011, .007], [.012, .014, .016], [.01, .005, .002], .3, -22, 8, .014, .5, 0, .6, AMBER),
    opportunity: sky([.003, .0018, .0012], [.02, .011, .006], [.01, .01, .01], [.01, .005, .002], .3, 18, 9, .016, .55, 0, .6, AMBER),
    storm: sky([.0012, .0006, .0004], [.006, .0028, .0014], [0, 0, 0], [0, 0, 0], 0, 18, 9, .1, 1.3, 0, .4, EMBER),
    curiosity: sky([.0022, .0018, .0022], [.018, .011, .008], [.016, .024, .034], [.01, .005, .002], .35, 24, 5, .012, .45, .06, .65, GOLD),
    perseverance: sky([.0016, .0018, .0032], [.013, .011, .013], [.03, .06, .1], [.006, .003, .002], .55, 13, 1.6, .012, .45, .16, .7, GOLD),
    zhurong: sky([.001, .001, .002], [.009, .006, .008], [.01, .02, .036], [.004, .002, .002], .25, -14, -3, .013, .5, .3, .8, EMBER),
    ruler: sky([.0008, .0007, .0009], [.006, .0045, .0045], [0, 0, 0], [0, 0, 0], 0, 0, -8, .012, .5, .25, .9, WHITE),
    night: sky([.0007, .0006, .0012], [.004, .003, .0038], [0, 0, 0], [0, 0, 0], 0, 0, -10, .012, .5, .8, .9, WHITE),
    family: sky([.001, .001, .0016], [.01, .007, .008], [.02, .04, .07], [.004, .002, .002], .4, 8, -.5, .012, .45, .4, .7, GOLD),
    dawn: sky([.006, .010, .022], [.05, .05, .066], [.12, .26, .46], [.02, .01, .012], 1.5, 7, 1.2, .010, .4, .3, .7, BLUE)
  };
  SKY.plain = SKY.ruler; SKY.night2 = SKY.night3 = SKY.night;
  const hex = v => '#' + v.map(x => Math.round(Math.pow(cl(x), 1 / 2.2) * 255).toString(16).padStart(2, '0')).join('');
  const mixSky = (a, b, t) => { if (a === b || t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? V.mix(a[k], b[k], t) : lerp(a[k], b[k], t); o.sun = V.norm(o.sun); return o; };
  const globe = (lat, lon, r = 10) => [Math.cos(lat * D2R) * Math.sin(lon * D2R) * r, Math.sin(lat * D2R) * r, Math.cos(lat * D2R) * Math.cos(lon * D2R) * r];
  const slerp = (a, b, t) => { const w = Math.acos(cl(V.dot(a, b), -1, 1)); if (w < 1e-4) return a; const s = Math.sin(w); return V.add(V.mul(a, Math.sin((1 - t) * w) / s), V.mul(b, Math.sin(t * w) / s)); };
  const NAMES = 'Olympus Mons,Valles Marineris,Hellas Planitia,Syrtis Major,Arabia Terra,Tharsis,Elysium Planitia,Gale,Jezero,Gusev,Meridiani Planum,Utopia Planitia,Isidis Planitia,Argyre Planitia,Arsia Mons,Pavonis Mons,Ascraeus Mons,Alba Mons,Acidalia Planitia,Chryse Planitia,Ares Vallis,Kasei Valles,Noachis Terra,Terra Sabaea,Terra Cimmeria,Terra Sirenum,Hesperia Planum,Solis Planum,Noctis Labyrinthus,Amazonis Planitia,Arcadia Planitia,Mawrth Vallis,Nili Fossae,Oxia Planum,Holden,Eberswalde,Schiaparelli,Huygens,Cassini,Aeolis Mons,Ma’adim Vallis,Vastitas Borealis,Planum Boreum,Planum Australe,Medusae Fossae,Margaritifer Terra,Tempe Terra,Lunae Planum,Daedalia Planum,Promethei Terra,Tyrrhena Terra,Endeavour,Victoria,Eagle,Columbia Hills'.split(',');

  /* ── words that stand in the world ── */
  const pad = document.createElement('canvas').getContext('2d'), width = t => pad.measureText(t).width / 100;
  /* break into rows that come out even; the blank, if there is one, is one more word that nothing is written in */
  function rowsOf(text, max, blank) {
    const words = text.trim().split(/\s+/).map(w => ({ t: w, w: width(w) })); if (blank) words.push({ t: '', w: blank, blank: true }); const sp = width(' ');
    const fill = m => { const R = [[]]; let x = 0; words.forEach(w => { const r = R[R.length - 1]; if (r.length && x + sp + w.w > m) { R.push([w]); x = w.w; } else { x += (r.length ? sp : 0) + w.w; r.push(w); } }); return R; }, wide = R => Math.max(...R.map(r => r.reduce((a, w, i) => a + w.w + (i ? sp : 0), 0)));
    let best = fill(max), n = best.length; for (let m = max; m > max * .5; m -= .2) { const R = fill(m); if (R.length > n) break; best = R; } return { rows: best, w: wide(best), n: best.length };
  }
  /* glyphs of those rows in a plane whose x is to the right and y up; `spots` is the way the cursor goes */
  function typeset(L, em, lead = 1.24, x0 = 0, y0 = 0, s0 = 0) {
    const g = [], spots = [], marks = []; let s = s0, blank = null; const sp = width(' ');
    L.rows.forEach((r, j) => { const y = y0 + (L.n - 1 - j) * lead * em, t = r.filter(w => !w.blank).map(w => w.t).join(' '), a = s; spots.push([s, x0, y]); [...t].forEach((c, i) => { const x = width(t.slice(0, i)), w = width(t.slice(0, i + 1)) - x; if (c !== ' ') g.push([c, x0 + x * em, y, em, s + w * .3]); s += w; spots.push([s, x0 + (x + w) * em, y]); }); marks.push({ x0, x1: x0 + width(t) * em, y, s0: a, s1: s }); const b = r.find(w => w.blank); if (b) blank = { x: x0 + (t ? width(t) + sp : 0) * em, y, w: b.w * em }; if (j < L.n - 1) s += 1.2; });
    const at = q => { if (q <= spots[0][0]) return spots[0].slice(1); for (let i = 1; i < spots.length; i++) if (q <= spots[i][0]) { const f = (q - spots[i - 1][0]) / Math.max(spots[i][0] - spots[i - 1][0], 1e-6); return [lerp(spots[i - 1][1], spots[i][1], f), lerp(spots[i - 1][2], spots[i][2], f)]; } return spots[spots.length - 1].slice(1); };
    return { g, total: s, at, marks, blank, em, w: L.w * em, h: L.n * lead * em };
  }
  const plain = (rows, em, x0, y0, s0, align = 'l') => { const g = []; let s = s0; rows.forEach((t, j) => { const W = width(t) * em, x = x0 - (align === 'r' ? W : align === 'c' ? W / 2 : 0); [...t].forEach((c, i) => { if (c !== ' ') g.push([c, x + width(t.slice(0, i)) * em, y0 + (rows.length - 1 - j) * 1.22 * em, em, s]); s += .02; }); }); return g; };
  const X = [1, 0, 0], Y = [0, 1, 0];

  /* ── the Typist: running text, word by word, always at the same height of the window ── */
  const Typist = (() => {
    const LINE = .66, SEL = '.hero-text p, .talk h2, .talk h3, .talk .col > p, .talk figcaption p, .ways li, .orbiters li, .dates li, .board tr, .line, .key, .decade, .block > h3, .block > h4, .block > p, .block dl > div';
    let units = [], active = null;
    function collect() {
      if (units.length) return;
      $$(SEL).forEach(e => { if (e.closest('details')) return; const T = [], walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { if (!c.nodeValue.trim()) return; const f = document.createDocumentFragment(); c.nodeValue.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; } const w = document.createElement('span'); w.className = 'w'; w.textContent = p; f.append(w); T.push({ e: w }); }); c.replaceWith(f); } else if (c.nodeType === 1) { if (c.classList.contains('k')) T.push({ e: c, k: true }); else if (c.classList.contains('run')) T.push({ e: c, run: e }); else walk(c); } }); }; walk(e); e.classList.add('typed'); units.push({ e, T, n: -1, hero: !!e.closest('.hero') }); });
    }
    function measure() { const Y0 = scrollY; let end = -1e9; units.forEach(u => { const r = u.e.getBoundingClientRect(); u.top = r.top + Y0; u.h = r.height; u.T.forEach(t => { const b = t.e.getBoundingClientRect(); t.x = b.left; t.y = b.top + Y0; t.w = t.run ? b.width * t.run.v : b.width; t.h = b.height; t.len = t.run ? 14 : t.k ? 2 : t.e.textContent.length + 1; if (t.k) { t.y += t.h * .22; t.h *= .56; } if (t.run) { t.y += t.h * .5 - 13; t.h = 26; } }); u.len = u.T.reduce((a, t) => a + t.len, 0); if (u.hero) return; u.s = Math.max(u.top - vh * LINE, end); u.end = u.s + u.h * .95 + 8; end = u.end; }); }
    const paint = (u, f) => {
      const cool = f >= 1 ? Math.round((u.cold || 0) * 12) : 0; if (u.f === f && u.c === cool) return; u.f = f; u.c = cool;
      const q = f * u.len; let a = 0, n = 0; while (n < u.T.length && a + u.T[n].len <= q + 1e-6) a += u.T[n++].len; const part = n < u.T.length ? cl((q - a) / u.T[n].len) : 0, done = f >= 1, cold = done ? cl(u.cold || 0) * 12 : 0, key = n + '|' + part.toFixed(2) + '|' + (cold | 0); if (key === u.key) return; u.key = key; u.e.classList.toggle('go', q > 0);
      u.T.forEach((t, i) => { const on = i < n || (i === n && part > 0); if (t.run) { t.run.draw(i < n ? 1 : i === n ? part : 0); return; } if (t.on !== on) { t.on = on; t.e.classList.toggle('on', on); } if (t.k) return; const age = i >= n ? 0 : n - 1 - i + cold, h = !on || age > 9 ? '' : age < 2 ? 't0' : age < 4 ? 't1' : age < 7 ? 't2' : 't3'; if (t.heat !== h) { if (t.heat) t.e.classList.remove(t.heat); if (h) t.e.classList.add(h); t.heat = h; } const c = i === n && part > 0 && part < 1 ? `inset(-.4em ${((1 - part) * 100).toFixed(0)}% -.4em -.4em)` : ''; if (t.clip !== c) { t.clip = c; t.e.style.clipPath = c; } });
    };
    /* where in the window the cursor is, at fraction f of a unit */
    const spot = (u, f) => { const q = f * u.len; let a = 0, i = 0; while (i < u.T.length - 1 && a + u.T[i].len < q) a += u.T[i++].len; const t = u.T[i], k = cl((q - a) / t.len); return { x: t.x + t.w * Math.min(1, k * 1.04) + (f >= 1 ? 5 : 1), y: t.y - SY, h: t.h }; };
    return {
      collect, measure, all() { units.forEach(u => { u.cold = 1; paint(u, 1); }); },
      hero(f) { const H = units.filter(u => u.hero), L = H.reduce((a, u) => a + u.len, 0); let q = f * L, at = null; H.forEach(u => { const g = cl(q / u.len); u.cold = f >= 1 ? 1 : cl((q - u.len) / 30); paint(u, g); if (q >= 0) at = spot(u, g); q -= u.len; }); return at; },
      /* y is the smoothed scroll position; answers the cursor's place, how long since it finished, how long until it is wanted again */
      run(y, el, still) {
        let cur = null, next = null; units.forEach(u => { if (u.hero) return; const f = still ? 1 : cl((y - u.s) / Math.max(u.end - u.s, 1)); u.cold = still ? 1 : cl((y - u.end) / (vh * .22)); paint(u, f); if (!el.contains(u.e)) return; if (y >= u.s) cur = u; else if (!next) next = u; });
        const rest = cur ? Math.max(0, y - cur.end) : 0, until = next ? next.s - y : 1e9; if (!cur && !next) return null; let p = cur ? spot(cur, cl((y - cur.s) / Math.max(cur.end - cur.s, 1))) : spot(next, 0); if (cur && next && until < 80 && rest > 0) { const b = spot(next, 0), e = ez(1 - until / Math.min(80, rest + until)); p = { x: lerp(p.x, b.x, e), y: lerp(p.y, b.y, e), h: lerp(p.h, b.h, e) }; } return { ...p, rest: cur ? rest : 1e9, until, started: !!cur };
      }
    };
  })();

  /* ── start ── */
  let SY = 0, S = null, beats = [], vw = 1, vh = 1, lvh = 1, asp = 1, tall = false, fov = .6, ty = .3, quality = 1;
  const canvas = $('#world'), labels = $('#labels'), LEAN = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  /* inside running text the cursor is a piece of the page, so that it scrolls with the words and not after them */
  const caret = document.createElement('i'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true'); document.body.append(caret);
  const wait = document.createElement('div'); wait.className = 'wait'; wait.innerHTML = '<i></i>'; wait.setAttribute('aria-hidden', 'true');
  const tags = lines.map(r => { const d = document.createElement('div'); d.innerHTML = `${r.name}<small>${r.where}, ${r.year}</small>`; if (r.on) d.className = 'live'; labels.append(d); return d; });
  const ORB = ['Mars Express', 'Mars Reconnaissance Orbiter', 'Trace Gas Orbiter', 'Hope', 'Tianwen-1'], orbTags = ORB.map(n => { const d = document.createElement('div'); d.textContent = n; labels.append(d); return d; });

  let mapped = () => {}; const map = new Promise(ok => { mapped = ok; });
  function boot() {
    if (S) return true;
    pad.font = '100px ' + FONT; pad.fontKerning = 'normal';
    const chars = [...new Set($$('.say').map(e => e.textContent).join('') + Object.values(EVENTS).flat(3).join('') + MARKS.map(m => m[1]).join('') + '0123456789.,:km ')].filter(c => c.trim()).join('');
    const stations = lines.map(r => [PLACE[r.id].x, window.ROVERS[r.id].size * (r.id === 'perseverance' ? 1.5 : 1.05)]).concat([[0, 1.6], [PLACE.ruler.x, 4.5], [PLACE.dawn.x, 5.5], [PLACE.family.x, 6.5]]);
    const beads = Array.from({ length: 46 }, (_, i) => [PLACE.opportunity.x + 1.05 + (i * .377 % 1) * .85, .72 + (i * .618 % 1) * .62, .012 + (i * .213 % 1) * .01, i]);
    try { S = window.Scene(canvas, { lean: LEAN, ready: () => mapped(), map: 'mars.webp', font: FONT, chars, names: NAMES, end: 560, stations, boulders: [[41.05, -.42, .3, 2.1], [39.1, -1.3, .34, .4], [42.3, -1.9, .5, 1.2], [83.5, -3.2, .6, 2], [76.4, -2.7, .42, .2], [181.2, -4.8, 1.2, 1.1], [171.5, -5.6, .9, 2.2], [178.2, .15, .16, .6], [234.4, -.25, .24, 1.9], [238.5, -5, 1.3, .3], [227, -6.2, 1, 1.4], [288, -4.4, .5, 2.6], ...beads] }); } catch (e) { console.error(e); S = null; }
    if (!S) { flatten(true); flat.hidden = true; return false; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S = null; flatten(true); });
    return true;
  }
  const basis = c => M.look(c.cam, c.look, c.up);
  /* a point in the window (-1..1), `d` in front of a camera pose, back in the world */
  const unproject = (c, nx, ny, d) => { const b = basis(c); return V.add(V.add(V.add(c.cam, V.mul(b.z, -d)), V.mul(b.x, (nx - c.sx) * ty * asp * d)), V.mul(b.y, (ny - c.sy) * ty * d)); };
  /* the cursor where the Typist has it */
  const inText = (c, t, d) => { const nx = t.x / vw * 2 - 1, y = v => 1 - v / lvh * 2; return { a: unproject(c, nx, y(t.y + t.h * .94), d), b: unproject(c, nx, y(t.y + t.h * .06), d) }; };

  /* how many pixels the scene gets. Nothing else depends on it, so it can change at any moment */
  function resolve() { const most = LEAN ? 1.05e6 : 2.2e6, k = Math.min(devicePixelRatio || 1, LEAN ? 2 : 1.6, Math.sqrt(most / (vw * lvh))) * quality; S.size(Math.max(2, Math.round(vw * k)), Math.max(2, Math.round(lvh * k))); }

  /* ── lay everything out for this window ── */
  function layout() {
    if (!S || !root.classList.contains('live')) return;
    vw = document.documentElement.clientWidth; vh = innerHeight; lvh = canvas.clientHeight || vh; asp = vw / lvh; tall = asp < .85; fov = (tall ? 50 : 38) * D2R; ty = Math.tan(fov / 2);
    resolve();
    $$('section[data-beat="say"]').forEach(s => { s.style.height = Math.round(110 + $('.say', s).textContent.length * 3.4 + (s.classList.contains('long') ? 50 : 0)) + 'vh'; });
    SY = scrollY; tags.concat(orbTags).forEach(d => { d.wide = d.offsetWidth; }); Typist.collect(); Typist.measure();
    const Y0 = scrollY; beats = $$('[data-beat]').map((el, i) => { const r = el.getBoundingClientRect(); return { el, i, type: el.dataset.beat, place: el.dataset.place, space: el.dataset.sky === 'space', top: r.top + Y0, h: r.height, id: 'b' + i }; });
    beats.forEach(b => { if (b.type === 'say' || b.type === 'title') setSay(b); if (b.type === 'answer') setAnswer(b); if (b.type === 'stop') { b.stops = $$('.block', b.el).map(e => { const r = e.getBoundingClientRect(); return { y: r.top + Y0 + Math.min(r.height, vh * .9) / 2, part: e.dataset.part }; }), b.right = $('.block', b.el).getBoundingClientRect().right; } if (b.type === 'talk') b.wide = !!$('.wide', b.el); if (b.type === 'drive') setDrive(b); if (b.type === 'tour') setTour(b); if (b.type === 'ruler') setRuler(b); });
    beats.forEach(b => { const k = SKY[b.space ? 'space' : 'storm' in b.el.dataset ? 'storm' : b.place || b.el.dataset.to]; if (k) { b.hot = hex(k.hot); b.warm = hex(k.gold); b.el.style.setProperty('--hot', b.hot); b.el.style.setProperty('--warm', b.warm); } });
    beats.forEach(b => { if (b.type === 'say' && b.place && !('storm' in b.el.dataset)) { b.last = beats.findLast(c => (c.place === b.place) && (c.type === 'answer' || (c.type === 'stop' && !('storm' in c.el.dataset)))) || b; } });
  }
  const WIDE = () => tall ? 'tall' : 'wide';
  const SPACECAM = { title: () => ({ cam: globe(8, tall ? -72 : -52, tall ? 56 : 42), look: [0, 0, 0], sx: tall ? .25 : .46, sy: tall ? -.3 : -.12 }), signal: () => ({ cam: globe(-12, 168, tall ? 54 : 40), look: [0, 0, 0], sx: tall ? .3 : .62, sy: tall ? -.62 : -.3 }) };
  function setSay(b) {
    const e = $('.say', b.el), text = e.textContent.replace(/\s+/g, ' '), ans = beats.find(c => c.type === 'answer' && c.place === b.place && c.i > b.i), open = +b.el.dataset.blank || 0, blank = 'storm' in b.el.dataset ? 0 : open || (ans && !b.space ? Math.max(2.4, 'open' in ans.el.dataset ? 3 : width($('.say', ans.el).textContent.trim()) + .3) : 0), L = rowsOf(text, +e.dataset[WIDE()], blank), n = L.n;
    if (b.space) {
      const c = SPACECAM[b.type === 'title' ? 'title' : 'signal'](), d = 24, full = 2 * ty * d, em = Math.min(full * asp * (tall ? .84 : b.type === 'title' ? .5 : .62) / L.w, full * (tall ? .5 : .4) / (n * 1.24)), B = basis(c), at = unproject(c, tall ? -.84 : -.87, b.type === 'title' ? (tall ? .68 : .46) : (tall ? .55 : .4), d);
      b.cam0 = c; b.text = typeset(L, em); Object.assign(b, { o: V.add(at, V.mul(B.y, -em * (.75 + (n - 1) * 1.24))), u: B.x, v: B.y, scale: em * 1.6 });
    } else {
      const p = PLACE[b.place], R = p.rover, sz = R ? R.size : b.place === 'family' ? 5 : 2.4, em = b.place === 'family' ? .8 : b.place === 'dawn' ? .8 : cl(sz * .36, .19, .92), top = b.place === 'family' ? 2.75 : R ? (R.over || R.top * 1.12) + em * .3 : b.place === 'dawn' ? .32 : .3, z = R ? -sz * .3 : b.place === 'family' ? -1.6 : -1;
      b.text = typeset(L, em); const w = b.text.w, h = b.text.h, sx = p.x - w / 2; Object.assign(b, { o: [sx, p.y + top, z], u: X, v: Y, scale: b.place === 'family' ? 2.2 : Math.max(sz * .5, .3) });
      const H = top + h, hw = ty * asp, d = Math.max(Math.max(w, sz * 1.15, b.place === 'family' ? (tall ? 7 : 8.6) : 0) * (tall ? 1.14 : b.place === 'family' ? 1.2 : 1.42) / (2 * hw), H * (tall ? 1.3 : 1.26) / (2 * ty)); b.frame = { x: p.x, y: p.y + H * (R || b.place === 'family' ? .47 : .8), d, w };
      b.stand = !R && b.place !== 'family';
    }
    S.type(b.id, b.text.g);
  }
  function setAnswer(b) {
    const q = beats.findLast(c => c.i < b.i && c.type === 'say' && c.place === b.place && !('storm' in c.el.dataset)), B = q.text.blank, em = q.text.em; b.q = q; b.scale = q.scale; b.open = 'open' in b.el.dataset;
    if (!b.open) { b.text = typeset(rowsOf($('.say', b.el).textContent, 99), em, 1.24, B.x + em * .12, B.y); S.type(b.id, b.text.g); }
    else b.guess = $$('li', b.el).map((li, i) => { const e = em * .5 * Math.pow(.92, i), t = li.textContent, id = b.id + 'g' + i; const wide = width(t) * e; S.type(id, plain([t], e, 0, 0, 0)); return { id, o: V.add(q.o, [Math.min(B.x + i * em * .55, q.text.w + em * .9 - wide), (tall ? q.text.h + em * .1 : B.y + em * 1.12) + i * em * .7, -i * em * .45]), n: t.length * .02 }; });
  }
  function setDrive(b) {
    const A = PLACE[b.el.dataset.from], B = PLACE[b.el.dataset.to], a = A.x + (A.rover.size || 1) * 1.05 + .5, z = B.x - B.rover.size * .95 - .5, Z = 1.25, segs = [], g = []; let s = 0; const yr = B.year - A.year, y = x => Math.max(ground(x, Z), ground(x, Z - .3), ground(x + .3, Z)) + .035; b.z = Z; b.x0 = a; b.x1 = z; b.yAt = y;
    for (let i = 0; i < 240; i++) { const x0 = lerp(a, z, i / 240), x1 = lerp(a, z, (i + 1) / 240); segs.push(x0, y(x0), Z, x1, y(x1), Z, x0 - a, x1 - a); }
    for (let k = 1; k <= yr; k++) { const x = lerp(a, z, k / yr) - .01, big = yr < 12 || (A.year + k) % 5 === 0; segs.push(x, y(x), Z, x, y(x) + .012, Z - (big ? .34 : .18), x - a, x - a + .1); if (big && k < yr) g.push(...plain([String(A.year + k)], .26, x, y(x) + .1, x - a + .05, 'c')); }
    (EVENTS[b.el.dataset.to] || []).forEach(([t, rows]) => { const x = lerp(a, z, t); g.push(...plain(rows, .42, x - .2, y(x) + .62, x - a + .3)); });
    S.write(b.id, segs); S.type(b.id, g); b.total = z - a; b.from = A; b.to = B; b.o = [0, 0, Z - .42];
    const em = cl(B.rover.top * .8, .55, 1.7), t = String(B.year), W = width(t) * em, right = B.x - B.rover.size * .72 - .25; S.type(b.id + 'y', plain([t], em, right, 0, 0, 'r')); b.year = { o: [0, ground(right - W / 2, -B.rover.size * .4 - .6) - em * .02, -B.rover.size * .4 - .6], em, x: right - W / 2, w: W };
  }
  function setTour(b) {
    const site = lines.map(r => V.norm(globe(...r.at, 1))), segs = [], path = [], stops = [0]; let s = 0, last = null;
    for (let i = 0; i < 5; i++) { const w = Math.acos(cl(V.dot(site[i], site[i + 1]), -1, 1)); for (let k = i ? 1 : 0; k <= 60; k++) { const t = k / 60, p = V.mul(slerp(site[i], site[i + 1], t), 10.06 + Math.sin(t * Math.PI) * w * .8); if (last) { const l = V.len(V.sub(p, last)); segs.push(...last, ...p, s, s + l); s += l; } path.push([s, ...p]); last = p; } stops.push(s); }
    b.path = path; b.total = s; b.stopsAt = stops; b.site = site; S.write(b.id, segs);
  }
  function setRuler(b) {
    const P = PLACE.ruler, x0 = P.x + 4, h = P.y + 1.15, end = 45.28 * KM, segs = [], g = []; for (let i = 0; i < 60; i++) segs.push(x0 + end * i / 60, h, 0, x0 + end * (i + 1) / 60, h, 0, end * i / 60, end * (i + 1) / 60);
    MARKS.forEach(([km, t, al, row]) => { const x = km * KM, num = al === 'c' && /\d/.test(t); segs.push(x0 + x, h, 0, x0 + x, h - (num ? .12 : .18 + row * .42), 0, x, x + .1); g.push(...plain([t], num ? .26 : .36, x0 + x + (al === 'l' ? -.02 : al === 'r' ? .02 : 0), h - (num ? .4 : .5) - row * .44, x + .05, al)); });
    Object.assign(b, { x0, level: h, end }); S.write(b.id, segs); S.type(b.id, g);
  }

  /* ── what every kind of beat looks like at p: the camera, and the cursor from its foot a to its head b ── */
  const NEUTRAL = { sx: 0, sy: 0, scrimX: 0, scrimY: 0, veil: 0, power: 1, scale: 1, up: Y };
  const span = p => cl((p - .1) / .58), HOLD = 14;
  const onLine = (b, t, q, k = 1) => { const [x, y] = t.at(q), e = t.em; return { a: V.add(b.o, V.add(V.mul(b.u, x + e * .04), V.mul(b.v, y - e * .2))), b: V.add(b.o, V.add(V.mul(b.u, x + e * .04), V.mul(b.v, y + e * (.82 * k - .2 * (1 - k))))) }; };
  const inBlank = (b, f) => { const B = b.text.blank, e = b.text.em, x = B.x + B.w * f; return { a: V.add(b.o, V.add(V.mul(b.u, x), V.mul(b.v, B.y - e * .16))), b: V.add(b.o, V.add(V.mul(b.u, x), V.mul(b.v, B.y + e * .84))) }; };
  const mixBar = (p, q, t) => ({ a: V.mix(p.a, q.a, t), b: V.mix(p.b, q.b, t) });
  const pathAt = (P, s) => { let a = 0, b = P.length - 1; if (s <= 0) return P[0].slice(1); if (s >= P[b][0]) return P[b].slice(1); while (b - a > 1) { const m = (a + b) >> 1; if (P[m][0] <= s) a = m; else b = m; } return V.mix(P[a].slice(1), P[b].slice(1), (s - P[a][0]) / Math.max(P[b][0] - P[a][0], 1e-6)); };
  const frameOf = (b, p, from, to) => { const f = b.frame, az = lerp(from, to, ez(p)), d = f.d * lerp(1.05, .97, ez(p)), low = b.stand ? .55 : .62; const cam = [f.x + Math.sin(az) * d, PLACE[b.place].y + (f.y - PLACE[b.place].y) * low + f.d * .045, Math.cos(az) * d]; cam[1] = Math.max(cam[1], ground(cam[0], cam[2]) + .15); return { cam, look: [f.x, f.y, 0] }; };
  const KIND = {
    title(b, p) { const f = cl(intro / .56), c = { ...NEUTRAL, ...b.cam0, cam: V.mul(b.cam0.cam, 1 - .06 * ez(p)) }; let bar = onLine(b, b.text, b.text.total * f), dom = null; if (intro > .56) { const t = Typist.hero(cl((intro - .6) / .4)); if (t) { bar = mixBar(bar, inText(c, t, 24), ez((intro - .56) / .05)); if (intro > .615) dom = t; } } else Typist.hero(-.01); return { ...c, ...bar, dom, scale: b.scale, power: .55, sky: 'space' }; },
    say(b, p) {
      const storm = 'storm' in b.el.dataset, f = span(p), q = b.text.total * f, dying = storm ? ez((p - .25) / .55) : 0; b.pen = q + (f >= 1 ? HOLD * cl((p - .68) / .16) : 0); let bar = onLine(b, b.text, q, 1 - dying * .55); b.held = 0;
      if (b.text.blank && f >= 1) { const e = ez((p - .69) / .13), s = inBlank(b, 0); b.held = e; bar = mixBar(mixBar(bar, s, ez((p - .68) / .02)), inBlank(b, 1), e); }
      if (b.space) return { ...NEUTRAL, ...b.cam0, ...bar, scale: b.scale, power: .55, sky: 'space' };
      return { ...NEUTRAL, ...frameOf(b, p, -.2, .14), ...bar, scale: b.scale, power: storm ? lerp(1, .12, dying) : 1, sky: storm ? 'storm' : b.place };
    },
    answer(b, p) {
      const Q = b.q; let bar; if (b.open) { bar = inBlank(Q, 1); b.pen = 0; } else { const f = cl((p - .3) / .22), q = b.text.total * f; bar = mixBar(inBlank(Q, 1), inBlank(Q, 0), ez((p - .16) / .12)); if (f > 0) bar = onLine(Q, b.text, q); b.pen = q + (f >= 1 ? HOLD * cl((p - .52) / .2) : 0); }
      return { ...NEUTRAL, ...frameOf(Q, p, .14, .3), ...bar, scale: Q.scale, power: 1, sky: b.place };
    },
    tour(b, p) {
      const N = 6, q = cl((p - .02) / .96) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, t = i < N - 1 ? ez((f - .42) / .58) : 0, s = lerp(b.stopsAt[i], b.stopsAt[Math.min(i + 1, 5)], t), l = pathAt(b.path, s), at = V.norm(l), side = V.norm(V.cross([0, 1, 0], at)), r = V.len(l); b.pen = s; b.reached = i + (t > .97 ? 1 : 0);
      return { ...NEUTRAL, cam: V.mul(V.norm(V.add(V.add(at, V.mul(side, -.42)), [0, .1, 0])), tall ? 44 : 31), look: [0, 0, 0], sy: tall ? .05 : 0, a: V.mul(at, r), b: V.mul(at, r + 1.25), scale: 2.0, power: .8, sky: 'space' };
    },
    talk(b, p, y, live) {
      const side = !b.wide && !tall; let c;
      if (b.space) c = b.wide ? { cam: globe(14, 118 + p * 10, tall ? 50 : 36), look: [0, 0, 0], sx: tall ? .2 : .92, sy: tall ? -1.1 : -.8 } : { ...SPACECAM.signal(), cam: globe(-12, 168 + p * 26, tall ? 54 : 38) };
      else if (b.place === 'family') c = { cam: [PLACE.family.x - 1.2 + p * 2.4, PLACE.family.y + 2.1, tall ? 19 : 13], look: [PLACE.family.x, PLACE.family.y + 2.4, 0], sx: tall ? 0 : .28, sy: tall ? .5 : -.25 };
      else { const x = PLACE[b.place].x + 1 + p * 5, up = b.place === 'plain' ? 0 : b.place === 'night' ? 4.8 : 3; c = { cam: [x, ground(x, 4.2) + 1.25, 4.2], look: [x + .5, ground(x, 0) + 1.35 + up, -6] }; }
      c = { ...NEUTRAL, ...c, scrimX: side ? .7 : 0, scrimY: side ? .2 : b.space || b.place === 'family' ? .82 : .5, sky: b.space ? 'space' : b.place };
      const d = b.space ? 14 : b.place === 'family' ? 7 : 2.6, t = live && Typist.run(y, b.el, calm.matches); if (t) { b.mark = t; } const k = b.mark || { x: vw * .1, y: vh * .7, h: 30 }; return { ...c, ...inText(c, k, d), dom: live ? t : null, scale: b.space ? 1.3 : b.place === 'family' ? 1.5 : .6, power: .8 };
    },
    stop(b, p, y, live, time) {
      const col = tall ? 0 : b.right / vw, room = tall ? 1 : cl(.6 / (1 - col), 1, 1.5), st = b.stops, R = window.ROVERS[b.place], C = y + vh * .5; let i = 0; while (i < st.length - 1 && C > st[i + 1].y) i++; const j = Math.min(i + 1, st.length - 1), t = i === j ? 0 : ez(((C - st[i].y) / (st[j].y - st[i].y) - .34) / .5);
      const pose = k => { const q = R.parts[st[k].part], heli = st[k].part === 'heli', look = V.mix([0, R.top * .44, 0], q[0], heli ? .8 : .5), az = cl(q[1][0] / R.size, -.75, .85) * .95, d = R.size * (st[k].part === 'all' ? 1.95 : heli ? 1.15 : 1.5) * (tall ? 1.75 : room); return { look, dir: V.norm([Math.sin(az), .27, Math.cos(az)]), d }; };
      const A = pose(i), B = pose(j), look = V.mix(A.look, B.look, t), dir = V.norm(V.mix(A.dir, B.dir, t)), d = lerp(A.d, B.d, t), P = PLACE[b.place], sunk = R.sunk || 0, W = V.add([P.x, P.y - sunk, 0], look), cam = V.add(W, V.mul(V.norm([dir[0] + (p - .5) * .16, dir[1], dir[2]]), d)); cam[1] = Math.max(cam[1], ground(cam[0], cam[2]) + .1 * R.size);
      const storm = 'storm' in b.el.dataset, c = { ...NEUTRAL, cam, look: W, sx: tall ? 0 : cl(col, .34, .62), sy: tall ? .38 : 0, scrimX: tall ? .6 : .92 };
      const near = k => { const q = BARS[b.place][st[k].part](calm.matches ? .6 : time), o = v => V.add([P.x, P.y - sunk, 0], v); return { a: o(q[0]), b: o(q[1]) }; };
      const ty_ = live ? Typist.run(y, b.el, calm.matches) : null; let bar = near(t > .5 ? j : i), k = 1; if (live) b.key = null; if (ty_ && !calm.matches) { const inn = inText(c, ty_, d * .92); k = ty_.started ? ez(ty_.rest / (vh * .2)) * ez(ty_.until / (vh * .22)) : 0; bar = mixBar(inn, bar, k); if (k > 0 && k < 1) { const h = Math.sin(k * Math.PI) * R.size * .16; bar.a[1] += h; bar.b[1] += h; } }
      return { ...c, ...bar, dom: ty_ && k <= 0 && ty_.started ? ty_ : null, scale: R.size * .42, power: storm ? .16 : lerp(.55, .95, k), sky: storm ? 'storm' : b.place };
    },
    drive(b, p) {
      const e = ez(p * 1.04 - .02), x = lerp(b.x0, b.x1, e), y = b.yAt(x), h = .62, lean = Math.sin(e * Math.PI) * .16; b.pen = x - b.x0;
      const cam = [x - 1.1 + lerp(-1.2, 1.4, p), 0, b.z + (tall ? 6.2 : 4.6)]; cam[1] = Math.max(ground(cam[0], cam[2]) + .3, y + .9);
      return { ...NEUTRAL, cam, look: [x + (tall ? .3 : 1.2), y + (tall ? .9 : .62), b.z - 1.6], a: [x, y, b.z], b: [x + lean, y + h, b.z], scale: .95, power: .95, sky: [b.el.dataset.from, b.el.dataset.to, ez(p)] };
    },
    ruler(b, p) {
      const e = ez((p - .04) / .82), x = b.end * e, X0 = b.x0 + x, z = ez((p - .86) / .12), roll = -.2 * Math.sin(cl(p / .9) * Math.PI) + .05 * z; b.pen = x; b.km = x / KM;
      const cam = [X0 - 1.7 + lerp(2.4, -2.6, p), b.level + lerp(.5, 1.5, Math.sin(p * Math.PI)), tall ? 12.5 : 8.8]; return { ...NEUTRAL, cam, look: [X0 - (tall ? 1.9 : 2.7), b.level + .3, 0], up: [Math.sin(roll), Math.cos(roll), 0], a: [X0, b.level - .02, 0], b: [X0, b.level + 1.35, 0], scale: 1.5, power: 1.1, sky: 'ruler' };
    },
    descent(b, p) {
      const site = V.norm(globe(-45, 202, 1)), a = V.norm(globe(...lines[5].at, 1));
      if (p < .5) { const t = ez(p / .46), at = slerp(a, site, ez(p / .34)), r = lerp(tall ? 44 : 31, 11.2, t * t), q = lerp(11.2, 10.05, t); return { ...NEUTRAL, cam: V.mul(V.norm(V.add(at, V.mul([.3, .1, 0], 1 - t))), r), look: V.mul(at, 10 * t), a: V.mul(at, q), b: V.mul(at, q + lerp(1.25, .5, t)), scale: lerp(1.8, .5, t), power: .9, veil: ez((p - .3) / .18), sky: 'space', space: true }; }
      const t = ez((p - .5) / .5), P = PLACE.propm, x = P.x + lerp(-4, .55, t), y = P.y + lerp(8.4, .03, t * t), z = lerp(-9, .5, t); return { ...NEUTRAL, cam: [P.x - 1.5, P.y + .5, 3.4], look: [P.x + lerp(-2.4, 0, t), P.y + lerp(5.2, .6, t), lerp(-6, 0, t)], a: [x, y, z], b: [x - .5 * (1 - t), y + .34 + .9 * (1 - t), z - .4 * (1 - t)], scale: lerp(2.2, .5, t), power: 1, veil: 1 - ez((p - .5) / .2), sky: 'propm', space: false };
    }
  };

  /* ── one moment ── */
  let q = null, intro = 0, started = 0, lastT = 0, idle = 0, sparks = [], bar0 = null, slow = 0, seen = 0, navAt = null;
  const skyOf = s => Array.isArray(s) ? mixSky(SKY[s[0]], SKY[s[1]], s[2]) : SKY[s];
  function moment(sy, time) {
    const y = sy + vh * .5; let i = 0; while (i < beats.length - 1 && beats[i + 1].top <= y) i++; const b = beats[i], p = cl((y - b.top) / b.h), cur = KIND[b.type](b, p, sy, true, time), sp = cur.space == null ? b.space : cur.space; let K = skyOf(cur.sky), o = cur;
    if (b.type !== 'talk' && b.type !== 'stop') Typist.run(sy, b.el, calm.matches); if (b.type !== 'title') Typist.hero(1);
    const prev = beats[i - 1], room = Math.min(vh * (b.type === 'drive' ? .5 : b.type === 'answer' ? .4 : .62), b.h * .4), e = prev ? ez((y - b.top) / room) : 1;
    if (prev && e < 1) {
      const z = KIND[prev.type](prev, 1, sy, false, time), zs = z.space == null ? prev.space : z.space;
      if (zs === sp) { o = { ...cur }; const quick = b.type === 'talk' || b.type === 'stop' ? ez((y - b.top) / (vh * .24)) : e; if (quick < 1) o.dom = null; ['cam', 'look', 'up'].forEach(k => { o[k] = V.mix(z[k], cur[k], e); }); ['a', 'b'].forEach(k => { o[k] = V.mix(z[k], cur[k], quick); }); ['sx', 'sy', 'scrimX', 'scrimY', 'power', 'veil'].forEach(k => { o[k] = lerp(z[k], cur[k], e); }); o.scale = Math.exp(lerp(Math.log(z.scale), Math.log(cur.scale), e));
        if (sp && V.len(o.cam) < 24) o.cam = V.mul(V.norm(o.cam), Math.max(V.len(o.cam), lerp(V.len(z.cam), V.len(cur.cam), e))); if (sp) { const r = V.len(o.a); if (r < 10.4) { const k = 10.4 / r; o.a = V.mul(o.a, k); o.b = V.mul(o.b, k); } } else { const h = Math.sin(e * Math.PI) * o.scale * .3; o.a = V.add(o.a, [0, h, 0]); o.b = V.add(o.b, [0, h, 0]); } K = mixSky(skyOf(z.sky), K, e); }
    }
    return { b, i, p, y, o, K, sp };
  }
  function frame(now) {
    requestAnimationFrame(frame); if (!ready || !S || !root.classList.contains('live') || !beats.length || document.hidden) return;
    const ms = now - lastT, dt = Math.min(.1, ms / 1000 || .016), still = calm.matches, want = SY = scrollY;
    if (q == null) q = want; const gap = want - q; if (still) q = want; else if (Math.abs(gap) > vh * 3.2) q = want - Math.sign(gap) * vh * .7; else q += gap * (1 - Math.exp(-dt * 8));
    if (Math.abs(want - q) < .3) { q = want; idle++; } else idle = 0;
    if (!started) started = now; intro = still || scrollY > vh * .6 ? 1 : Math.max(intro, cl((now - started - 300) / 5200)); if (intro < 1) idle = 0;
    if (still && idle > 3 && ms < 400) return; if (idle > 100 && ms < 30) return;
    /* if it still cannot keep up, fewer pixels, and nothing but fewer pixels */
    lastT = now; if (idle < 60 && ms < 200) { slow += ms > 24 ? 1 : -.6; if (slow < 0) slow = 0; if (slow > 24 && quality > .55) { quality = Math.max(.55, quality * .85); slow = 0; resolve(); } }
    show(still ? 0 : now / 1000, dt);
  }
  function show(time, dt) {
    const still = calm.matches, { b, i, p, y, o, K, sp } = moment(q, time), pens = [], rows = [], dots = [], texts = [], loose = [], unit = o.scale;
    const T = (id, c, pen, dim, x = {}) => { if (dim > .004 && pen > 0) texts.push({ id, o: c.o, u: c.u || X, v: c.v || Y, pen, cool: 2.6, floor: .5, dim, ...x }); };
    beats.forEach((c, k) => {
      if (Math.abs(k - i) > 4) return; const inS = c.type === 'tour' || c.type === 'title' || c.space; if (inS !== !!sp) return; const past = beats[k + 1] ? (y - beats[k + 1].top) / vh : 0;
      if (c.type === 'title' || c.type === 'say') {
        if (k > i) return; const storm = 'storm' in c.el.dataset, L = c.last ? c.last.i : k; let dim = 1, pen = k === i ? (c.type === 'title' ? c.text.total * cl(intro / .56) + HOLD * cl((intro - .56) / .15) : c.pen) : c.text.total + HOLD;
        if (k < i) { if (b.type === 'answer' && b.q === c) dim = ez(p / .16); else if (i <= L) dim = 1 - ez(past / .4); else dim = 1 - ez((y - beats[L + 1].top) / (vh * .45)); if (i <= L && b.type === 'stop') dim = 1 - ez(past / .4); }
        T(c.id, c, pen, dim, { floor: storm ? lerp(.55, .3, cl(p * 1.4 - .4)) : .55, mirror: c.space ? -c.text.em * .2 : null, em: c.text.em, slices: LEAN ? 2 : 4, depth: c.text.em * .09, cast: c.stand });
        c.text.marks.forEach(m => { const u = cl((pen - m.s0) / Math.max(m.s1 - m.s0, 1e-4)); if (u > 0 && dim > 0) { const at = (x, h) => V.add(c.o, V.add(V.mul(c.u, x), V.mul(c.v, m.y + h))); rows.push({ a: at(m.x0, c.text.em * .3), b: at(lerp(m.x0, m.x1, u), c.text.em * .3), k: .03 * dim }); } });
        /* the blank it holds open */
        if (c.text.blank && dim > .01) { const f = k === i ? c.held : 1, B = c.text.blank, at = x => V.add(c.o, V.add(V.mul(c.u, x), V.mul(c.v, B.y - c.text.em * .16))); if (f > .01) loose.push({ a: at(B.x), b: at(B.x + B.w * f), w: c.text.em * .014, dim: .75 * dim, ember: .25, old: .4 }); }
      }
      if (c.type === 'answer' && k <= i) { const dim = k === i ? 1 : 1 - ez(past / .45); if (c.open) c.guess.forEach((g, n) => { const f = k === i ? ez((p - .2 - n * .13) / .1) : 1; T(g.id, g, f >= 1 ? 3 : f * (g.n + .1), dim, { floor: lerp(.55, .16, n / 4), cool: .25, gain: .15 }); }); else T(c.id, c.q, k === i ? c.pen : c.text.total + HOLD, dim, { floor: .6, slices: LEAN ? 2 : 4, depth: c.text.em * .09 }); }
      if (c.type === 'drive') { const s = k < i ? c.total : k === i ? c.pen || 0 : 0, z = k < i ? 1 - cl(past / .7) : 1; if (s > 0 && z > 0) { pens.push({ id: c.id, pen: s, w: .0055, cool: 3, ember: .3, dim: .85 * z }); T(c.id, c, s, z, { floor: .1, cool: 1.1, gain: .7, cast: true }); } }
      /* the year of arrival, a big one, waiting in the dark for the cursor to come by */
      if (c.type === 'drive' && Math.abs(k - i) < 4) T(c.id + 'y', c.year, 40, b.type === 'stop' ? 1 - .8 * ez((y - b.top) / (vh * .5)) : b.type === 'answer' ? .2 + .8 * ez(p / .2) : 1, { floor: .012, gain: .75, cool: .3, slices: LEAN ? 5 : 9, depth: c.year.em * .3, cast: true });
      if (c.type === 'tour') { const s = k < i ? c.total : k === i ? c.pen || 0 : 0, z = k < i ? 1 - cl(past / .7) : 1; if (s > 0 && z > 0) pens.push({ id: c.id, pen: s, w: .018, cool: 9, ember: .2, dim: .85 * z }); }
      if (c.type === 'ruler' && k <= i) { const s = k < i ? c.end : c.pen, z = k < i ? 1 - cl(past / .5) : 1; if (s >= 0 && z > 0) { pens.push({ id: c.id, pen: s + .12, w: .014, cool: 6, ember: 0, dim: .8 * z }); T(c.id, { o: [0, 0, 0] }, s + .12, z, { floor: .16, cool: 1.2, gain: .8 }); const t = (k < i ? 45.28 : c.km).toFixed(2) + ' km', em = tall ? .86 : 1.55; if (t !== c.shown) { c.shown = t; S.type('odo', plain([t], em, 0, 0, 0, 'r')); } T('odo', { o: [c.x0 + s - .22, c.level + .06, -.02] }, 40, z, { floor: .42, gain: .22, slices: LEAN ? 5 : 9, depth: em * .3 }); } }
    });
    /* rovers in sight, and the dust that has settled on them */
    const list = []; if (!sp) {
      Object.keys(PLACE).forEach(k => { const P = PLACE[k]; if (!P.rover || Math.abs(P.x - o.cam[0]) > 58) return; const l = lines.find(r => r.id === k); let coat = COAT[k]; if (k === 'opportunity') { const s = beats.find(c => 'storm' in c.el.dataset); coat = lerp(coat, 1, cl((y - s.top) / s.h)); } list.push({ kind: k, at: [P.x, P.y - (P.rover.sunk || 0), 0], coat, alive: l && l.on ? .8 : 0, shadow: Math.abs(P.x - o.a[0]) < P.rover.size * 1.9 && b.type !== 'drive', tilt: k === 'spirit' ? -.03 : 0 }); });
      if (Math.abs(PLACE.family.x - o.cam[0]) < 60) FAMILY.forEach(([k, x0, z]) => { const x = x0 * (tall ? .8 : 1), l = lines.find(r => r.id === k); list.push({ kind: k, at: [PLACE.family.x + x, ground(PLACE.family.x + x, z), z], yaw: -.55 - x * .05, coat: l.on ? .25 : .85, alive: l.on ? 1.1 : 0, shadow: k === 'zhurong' }); });
    }
    const near = Object.keys(TRACK).sort((a, c) => Math.abs(PLACE[a].x - o.cam[0]) - Math.abs(PLACE[c].x - o.cam[0]))[0], track = { x: PLACE[near].x + window.ROVERS[near].size * .3, z: 0, ...TRACK[near] };
    /* the cursor: it smears when it runs, blinks when it waits, and sheds a few sparks while it writes */
    const A = o.a, B = o.b, len = Math.max(V.len(V.sub(B, A)), 1e-3), mid = V.mix(A, B, .55), run = bar0 && !still ? cl(V.len(V.sub(mid, bar0)) / len / .5) : 0, waiting = idle > 45 && !still ? (Math.sin(time * 5.6) > -.25 ? 1 : .22) : 1; blink += (waiting - blink) * .35; const lit = .3 + .7 * Math.min(1, o.power);
    if (!o.dom) loose.push({ a: A, b: B, w: len * (.016 + run * .035), dim: 2.1 * blink * lit, ember: 0 });
    if (o.dom) { const d = o.dom; caret.style.transform = `translate3d(${d.x.toFixed(1)}px,${(d.y + SY + d.h * .06).toFixed(1)}px,0) scaleY(${(d.h * .88 / 100).toFixed(3)})`; if (!seen || caretOf !== b) { caretOf = b; caret.style.setProperty('--hot', b.hot); caret.style.setProperty('--warm', b.warm); } } if (!!o.dom !== !!seen) { seen = o.dom ? 1 : 0; caret.classList.toggle('on', !!seen); } const rest = idle > 45 && !still; if (rest !== resting) { resting = rest; caret.classList.toggle('blink', rest); }
    const L = V.add(mid, [0, 0, sp ? 0 : len * .06]), flick = still ? 1 : 1 + .03 * Math.sin(time * 11) * Math.sin(time * 7.3);
    if (!still) {
      if (bar0 && idle < 2 && run > .01 && run < 1) for (let k = 0; k < 2 && sparks.length < 70; k++) if (Math.random() < run * 1.4) sparks.push({ p: V.mix(A, B, Math.random()), v: [(Math.random() - .5) * len * .7, (Math.random() - .1) * len * .7, (Math.random() - .3) * len * .7], a: 0, l: .4 + Math.random() * .8 });
      sparks = sparks.filter(s => (s.a += dt) < s.l && V.len(V.sub(s.p, o.cam)) > unit * .5); sparks.forEach(s => { if (!sp) s.v[1] -= dt * 1.8 * len; s.p = V.add(s.p, V.mul(s.v, dt)); const k = 1 - s.a / s.l; dots.push([...s.p, len * .02 * (.6 + k), 2 * k * K.gold[0], 2 * k * k * K.gold[1], 2 * k * k * K.gold[2], 0]); });
    }
    bar0 = mid;
    const sites = new Float32Array(24), tour = beats.find(c => c.type === 'tour'); if (sp) lines.forEach((r, k) => { const seen = i > tour.i ? 1 : i < tour.i ? 0 : k <= (tour.reached || 0) ? 1 : 0; sites.set([...tour.site[k], seen * (r.on ? 1.0 + (still ? 0 : .2 * Math.sin(time * 2 + k)) : .16)], k * 4); });
    /* orbiters crossing the night */
    const orb = b.place === 'night' ? cl((y - b.top) / vh) * (b.type === 'talk' ? 1 - cl((y - b.top - b.h + vh * .6) / (vh * .5)) : 1) : 0, orbAt = [];
    if (orb > 0) ORB.forEach((_, k) => { const a = (k * .21 + time * (.006 + k * .0011) + .08) % 1, az = lerp(.2, .85, a), el = .2 + k * .085 + .1 * Math.sin(a * Math.PI), d = 90, at = [o.cam[0] + Math.sin(az) * Math.cos(el) * d, o.cam[1] + Math.sin(el) * d, o.cam[2] - Math.cos(az) * Math.cos(el) * d]; orbAt.push(at); dots.push([...at, 2.4, 1.3 * orb, 1.2 * orb, 1.05 * orb, 1]); });
    const earth = V.norm(sp ? V.sub(unproject(o, tall ? -.6 : -.74, .8, 1), o.cam) : [-.52, .42, -.74]);
    const c = b.type === 'drive' && p > .55 ? b.year : null, standing = c ? { at: [c.x, c.o[1] + c.em * .4, c.o[2]], rad: c.w * .62 } : b.type === 'drive' ? { at: [o.a[0], o.a[1] + .5, 1.25 - .42], rad: 2.4 } : b.stand ? { at: [b.frame.x, b.o[1] + b.text.h * .5, b.o[2]], rad: b.text.w * .56 } : null;
    const info = S.draw({ space: sp, cam: o.cam, look: o.look, up: V.norm(o.up), fov, shift: [o.sx, o.sy], light: L, power: 2.5 * o.power * flick * (.35 + .65 * blink) * (sp ? 1.5 : 1), scale: unit, sky: K, tint: K, rows, pens, texts, lines: loose, dots, rovers: list, standing, track, sites, earth, earthK: sp ? .35 : 0, veil: o.veil, veilC: [.012, .005, .003], scrim: [o.scrimX, o.scrimY, 0, 0], time });
    /* names beside things */
    const put = (d, at, on) => { if (on) { const m = info.vp, w = m[3] * at[0] + m[7] * at[1] + m[11] * at[2] + m[15], x = (m[0] * at[0] + m[4] * at[1] + m[8] * at[2] + m[12]) / w, yy = (m[1] * at[0] + m[5] * at[1] + m[9] * at[2] + m[13]) / w, py = (.5 - yy * .5) * lvh; d.style.transform = `translate(${Math.min((x * .5 + .5) * vw, vw - d.wide - 8).toFixed(1)}px,${(py - 12).toFixed(1)}px)`; if (py < 70) on = false; } on = !!on; if (d.isOn !== on) { d.isOn = on; d.classList.toggle('on', on); } };
    lines.forEach((r, k) => { const d = tour.site[k]; put(tags[k], V.mul(d, 10), sp && b === tour && (tall ? k === (tour.reached || 0) : k <= (tour.reached || 0)) && V.dot(d, V.norm(o.cam)) > .42); });
    ORB.forEach((_, k) => put(orbTags[k], orbAt[k], orbAt.length && orb > .5 && !tall && b.type === 'talk'));
    if (navAt !== b) { navAt = b; let id = null; for (let k = i; k >= 0 && !id; k--) if (beats[k].el.dataset.name) id = beats[k].el.id; $$('a', nav).forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  }
  let blink = 1, caretOf = null, resting = false, ready = false;

  /* ── switching between the journey and plain text ── */
  function flatten(on) { root.classList.toggle('live', !on); flat.setAttribute('aria-pressed', String(on)); $$('section').forEach(s => { s.style.height = ''; }); $$('.line').forEach(l => l.draw(1)); Typist.all(); if (!on && boot()) { ready = true; layout(); S.warm(); } caret.classList.remove('on'); seen = 0; }
  let keep = false; try { keep = localStorage.getItem('mars-text') === '1'; } catch (e) { /* private window */ }
  flat.addEventListener('click', () => { const on = root.classList.contains('live'); flatten(on); try { localStorage.setItem('mars-text', on ? '1' : '0'); } catch (e) { /* private window */ } scrollTo(0, 0); q = null; });
  let rs = 0, lw = innerWidth; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (innerWidth === lw && Math.abs(innerHeight - vh) < 130 && tall) return; lw = innerWidth; layout(); }, 120); });
  const beat = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  /* Everything is made, uploaded and drawn once behind the curtain, so that nothing is left to do while scrolling.
     The same rehearsal shows how fast this device is, and that decides how many pixels it gets. */
  async function rehearse() {
    const t0 = performance.now(), line = $('i', wait), took = [], at = b => b.top + b.h * .6 - vh * .5, order = beats.filter((b, i) => i); S.warm(); intro = 1;
    for (let i = 0; i < order.length; i++) { q = at(order[i]); show(0, .016); S.sync(); line.style.transform = `scaleX(${((i + 1) / order.length * .9).toFixed(3)})`; await beat(); if (performance.now() - t0 > 3500) break; }
    await Promise.race([map, new Promise(r => setTimeout(r, 2500))]);
    const hard = ['stop', 'say', 'ruler'].map(k => beats.findLast(b => b.type === k)); for (let i = 0; i < 9; i++) { q = at(hard[i % 3]); const t = performance.now(); show(0, .016); S.sync(); if (i > 2) took.push(performance.now() - t); await beat(); if (performance.now() - t0 > 6000) break; }
    took.sort((a, b) => a - b); const ms = took[took.length >> 1] || 8, room = LEAN ? 8 : 9; if (ms > room) { quality = Math.max(.55, Math.sqrt(room / ms)); resolve(); }
    q = null; intro = 0; sparks = []; bar0 = null; idle = 0; line.style.transform = 'scaleX(1)';
  }
  async function begin() {
    requestAnimationFrame(frame); const open = () => { root.classList.remove('wait'); wait.remove(); ready = true; };
    if (keep) { flatten(true); open(); return; }
    document.body.append(wait); if (!boot()) { open(); return; }
    try { layout(); if (document.readyState !== 'complete') { await Promise.race([new Promise(r => addEventListener('load', r, { once: true })), new Promise(r => setTimeout(r, 2500))]); layout(); } await rehearse(); } catch (e) { console.error(e); }
    $('#sources').addEventListener('toggle', layout); open(); if (location.hash) go(location.hash.slice(1));
  }
  /* the letters are cut from the typeface, so wait for it, but not for long */
  const font = document.fonts ? document.fonts.load('100px "Young Serif"').catch(() => {}) : Promise.resolve();
  Promise.race([font, new Promise(r => setTimeout(r, 3000))]).then(begin);
})();
