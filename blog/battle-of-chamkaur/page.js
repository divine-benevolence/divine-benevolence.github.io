/* Lays out the page from warriors.js and sews it with silk.js. */
(() => {
'use strict';
const D = window.CHAMKAUR, S = window.SILK, $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Languages: the engine is assets/i18n.js, the dictionaries are in i18n/. Every text of warriors.js is looked up
   whole, marks and all, so that a language can put its words in its own order; what is missing stays English. */
const I = window.I18N || { lang: 'en', raw: s => s };
const T = s => s ? I.raw(String(s)) : '', txt = s => esc(T(s));
/* the texts may carry [[card-id|a link to a card]], [words](https://…), *italics*, {a word to light up}
   and {{“the Guru's own words”|the verse}} */
const rich = s => txt(s).replace(/ Ji\b/g, '\u00a0Ji').replace(/\{\{(.+?)\|(.+?)\}\}/g, (_, q, n) => `<span class="his">${q}</span> <span class="vn">${txt('Zafarnama ' + n)}</span>`).replace(/\{([^}]+)\}/g, '<b class="hl">$1</b>').replace(/\[\[([\w-]+)\|([^\]]+)\]\]/g, '<a href="#$1">$2</a>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
const paras = a => [].concat(a).map(p => `<p>${rich(p)}</p>`).join('');
const TAU = Math.PI * 2;

/* ═══════════════════════════════════════════════════════════ THE WORDS ═ */
const out = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${txt(text)}\u00a0↗</a>`;
const seen = a => `<p class="see">${out(a[3], a[6] + ', painted by Kanwar Singh')}</p>`;
/* what follows `first` in its parent is written anew; `first` itself, which carries needlework, stays */
const after = (first, html) => { while (first.nextSibling) first.nextSibling.remove(); first.insertAdjacentHTML('afterend', html); };
$('hours').innerHTML = D.day.map((h, i) => `<li data-i="${i}"><i class="knot" aria-hidden="true"></i></li>`).join('');
const lis = [...document.querySelectorAll('.hours li')];
function words() {
  $('summary').innerHTML = paras(D.summary);
  $('glance').innerHTML = D.glance.map(([t, d]) => `<div><dt>${txt(t)}</dt><dd>${rich(d)}</dd></div>`).join('');
  $('letter-in').innerHTML = rich(D.letter.intro);
  $('letter-note').innerHTML = rich(D.letter.note);
  $('couplets').innerHTML = D.letter.parts.map(([t, vs, why], k) => `<h3>${txt(t)}</h3>${why ? `<p class="why">${rich(why)}</p>` : ''}` + vs.map(([n, orig, roman, en, note], i) =>
    `<div class="duo${k || i ? '' : ' big'}"><div><p class="orig" lang="fa-Guru">${orig.map(l => `<span>${rich(l).replace(/ (॥.*)$/, '\u00a0<b class="nw">$1</b>')}</span>`).join('')}</p><p class="roman" lang="fa-Latn">${rich(roman)}</p></div>` +
    `<blockquote><p>${rich(en)}</p><cite>${txt(`Zafarnama, verse${/and/.test(n) ? 's' : ''} ${n}.`)}${note ? ' ' + rich(note) : ''}</cite></blockquote></div>`).join('')).join('');
  $('letter-by').innerHTML = rich(D.letter.foot);
  $('letter-ways').innerHTML = D.letter.ways.map(w => out(...w)).join('');
  $('orig2').textContent = D.tulip.orig;
  $('verse2').innerHTML = `<p>${rich(D.tulip.en)}</p><cite>${rich(D.tulip.from)}</cite>`;
  $('day-in').innerHTML = rich(D.dayIntro);
  D.day.forEach((h, i) => after(lis[i].firstChild, `<p class="hr">${txt(h.when)}</p><h3>${txt(h.t)}</h3>${paras(h.p)}` + (h.later ? `<p class="later">${rich(h.later)}</p>` : '') + D.art.filter(a => a[5] === i).map(seen).join('')));
  $('art-in').innerHTML = rich(D.artIntro);
  $('veil-by').innerHTML = out(D.art.find(q => q[0] === D.veil.art)[3], D.veil.by);
  $('frames').innerHTML = D.art.map(a => `<li><a href="${esc(a[3])}" target="_blank" rel="noopener" data-fam="${a[4]}"><b>${txt(a[1])}</b><span>${txt(a[2])}</span><em>${txt('See it on artofpunjab.com')}\u00a0↗</em></a></li>`).join('');
  $('artist').innerHTML = out(...D.artist);
  $('place').innerHTML = D.photos.map(([src, w, h, alt, cap]) => `<figure><img src="${esc(src)}" width="${w}" height="${h}" alt="${txt(alt)}" loading="lazy"><figcaption>${rich(cap)}</figcaption></figure>`).join('');
  $('place-by').innerHTML = rich(D.photosFrom);
  $('whence').innerHTML = D.day.map(h => `<div><dt>${txt(h.t)}</dt><dd>${rich(h.from)}</dd></div>`).join('');
  $('plan-by').innerHTML = rich(D.whence);
  $('men-in').innerHTML = paras(D.menIntro);
  $('srcs').innerHTML = D.sources.map(([t, u, d]) => `<li><b>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${txt(t)}</a>` : txt(t)}</b> ${rich(d)}</li>`).join('');
  $('lic-in').innerHTML = rich(D.creditsIntro);
  $('lic').innerHTML = D.credits.map(([what, from, own]) => `<div><dt>${txt(what)}</dt><dd>${rich(from)}</dd><dd class="own">${rich(own)}</dd></div>`).join('');
  $('fine').innerHTML = rich(D.fine);
  $('quote').innerHTML = `<p>${rich(D.quote)}</p>`;
  $('last').innerHTML = rich(D.last);
}
words();

/* ═══════════════════════════════════════════════════════════ THE CLOTH ═
   Handspun cotton: every thread a little darker or lighter than the next,
   with no regular step that a scaled screen could turn into a tartan. */
function cloth() {
  const c = document.createElement('canvas'), n = c.width = c.height = 440, x = c.getContext('2d'), g = S.rng(5), ink = root.dataset.theme === 'dark' ? '255,255,255' : '40,34,60', top = root.dataset.theme === 'dark' ? .035 : .05;
  for (let i = 0; i < n; i += 2) { x.fillStyle = `rgba(${ink},${(g() * g() * top).toFixed(4)})`; x.fillRect(0, i, n, 2); x.fillStyle = `rgba(${ink},${(g() * g() * top).toFixed(4)})`; x.fillRect(i, 0, 2, n); }
  root.style.setProperty('--weave', `url(${c.toDataURL()})`);
}
cloth();

/* ═════════════════════════════════════════════════════════════ PIECES ═ */
const MARIGOLD = ['#F7A600', '#F26A1B', '#B3122F'], LOTUS = ['#FFF6DC', '#FFC53D', '#F7A600'];   /* the lotus is the Guru's, on the plan and on the frames */
const HEART = '#FFD766';
const bloom = (kind, pal, R, x, y, heart = HEART) => [...S.flower(kind, R * .2, R, pal, x, y), { ...S.disc(x, y, R * .25, heart, 0, 18), g: 'h' + x + y }];

/* `n` points along a rectangle, evenly, with a flower in every corner */
function around(r, n) {
  const nx = Math.max(1, Math.round(r.w / (2 * (r.w + r.h) / n))), ny = n / 2 - nx, out = [];
  for (let i = 0; i < nx; i++) out.push([r.x + r.w * i / nx, r.y]);
  for (let i = 0; i < ny; i++) out.push([r.x + r.w, r.y + r.h * i / ny]);
  for (let i = 0; i < nx; i++) out.push([r.x + r.w * (1 - i / nx), r.y + r.h]);
  for (let i = 0; i < ny; i++) out.push([r.x, r.y + r.h * (1 - i / ny)]);
  return { pts: out, R: Math.min(r.w / nx, r.h / ny) / 2 };
}

/* the army: a bagh of dull lozenges round a rectangle, a colour for every side, farthest first.
   The thread has to divide q evenly, or every few rows come out thin. */
const TROOPS = [['#5A2F46', '#472537'], ['#29515C', '#203F49'], ['#31447B', '#273762'], ['#4D4075', '#3C325C']];
function troops(w, h, r, m, q) {
  const out = [], cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  for (let j = -1; (j - 1) * q < h; j++) for (let i = -1; (i - 1) * 2 * q < w; i++) {
    const x = i * 2 * q + (j & 1 ? q : 0), y = j * q;
    const dx = Math.max(r.x - m - x, x - (r.x + r.w + m)), dy = Math.max(r.y - m - y, y - (r.y + r.h + m));
    if (dx < q * .6 && dy < q * .6) continue;
    const side = dy > dx ? (y < cy ? 0 : 2) : (x < cx ? 3 : 1), far = Math.max(dx, dy);
    out.push([far, S.lozenge(x, y, q - 1.6, q - 1.6, TROOPS[side][(far / (q * 4) | 0) & 1])]);
  }
  return out.sort((a, b) => b[0] - a[0]).map(o => o[1]);
}

/* ═══════════════════════════════════════════════════ THE HOUSE AT THE TOP ═ */
let run = 0;
function hero(first) {
  const H = $('hero'), B = H.getBoundingClientRect(), R = $('house').getBoundingClientRect(), W = $('sewn').getBoundingClientRect();
  const w = Math.round(B.width), h = Math.round(B.height), r = { x: R.left - B.left, y: R.top - B.top, w: R.width, h: R.height };
  const pr = S.pair(H, w, h), me = ++run, small = w < 640;
  /* the name of the place, in gold */
  const size = Math.min(W.height * .86, r.w / 3.4), word = S.word('ਚਮਕੌਰ', `800 ${size}px "Anek Gurmukhi"`, size, r.x + r.w / 2, W.top - B.top + W.height * .84, '#FFC53D', small ? 1.9 : 2.4, 'center');
  S.stitch(pr, [word.facet], { seed: 5, gap: small ? 1.9 : 2.4, len: small ? 8 : 11 });
  const { pts, R: fr } = around(r, 40), men = troops(w, h, r, fr + 15, small ? 10 : 13);
  const flower = i => S.stitch(pr, bloom('genda', MARIGOLD, fr, ...pts[i]), { seed: i + 11, gap: fr < 22 ? 1.6 : 2.1, len: 9 });
  const opts = { gap: small ? 2.5 : 2.6, len: 12, rand: S.rng(3) };
  if (!first || calm) { S.stitch(pr, men.flat(), opts); for (let i = 0; i < 40; i++) flower(i); return; }
  /* they close in; the forty take their places one by one */
  let k = 0, i = 0, f = 0; const step = Math.ceil(men.length / 80);
  (function tick() {
    if (me !== run) return;
    if (k < men.length) { S.stitch(pr, men.slice(k, k += step).flat(), opts); }
    if (f++ % 2 && i < 40) flower(i++);
    if (k < men.length || i < 40) requestAnimationFrame(tick);
  })();
}

/* a border of flowers round each empty frame */
function frames() {
  document.querySelectorAll('.frames a').forEach((a, k) => {
    const w = a.clientWidth, h = a.clientHeight, f = a.dataset.fam === 'guru' ? { kind: 'kanval', pal: LOTUS } : D.families[a.dataset.fam], R = 13, pr = S.pair(a, w, h), nx = Math.round((w - 44) / 31), ny = Math.round((h - 44) / 31), at = [];
    for (let i = 0; i <= nx; i++) for (const y of [22, h - 22]) at.push([22 + (w - 44) * i / nx, y]);
    for (let i = 1; i < ny; i++) for (const x of [22, w - 22]) at.push([x, 22 + (h - 44) * i / ny]);
    at.forEach(([x, y], i) => S.stitch(pr, bloom(f.kind, f.pal, R, x, y), { seed: i + k * 99 + 1, gap: 1.4, len: 7 }));
  });
}

/* 42 red tulips in a bed, one for every name on the roll: as many rows as the screen needs */
function tulips() {
  const box = $('bed'), w = box.clientWidth, n = 42, rows = w < 520 ? 3 : w < 1000 ? 2 : 1, per = n / rows, dx = w / per, k = Math.min(1.12, dx / 34), row = 84 * k;
  box.style.height = Math.round(row * rows + 14) + 'px';
  const pr = S.pair(box, w, Math.round(row * rows + 14)), g = S.rng(21);
  for (let i = 0; i < n; i++) {
    const x = (i % per + .5) * dx, y = (i / per | 0) * row + 14 + g() * 9 * k, P = a => a.map(([u, v]) => [x + u * k, y + v * k]), c = ['#D11F3A', '#B8142F', '#E0364A'][g() * 3 | 0], leaf = '#2F8A57';
    S.stitch(pr, [
      { p: P([[-1.6, 26], [1.6, 26], [1.6, 76], [-1.6, 76]]), c: leaf, d: 1, g: 'a' + i },
      { p: P([[0, 74], [-11, 46], [-3, 58]]), c: leaf, d: 0, g: 'a' + i }, { p: P([[0, 74], [11, 40], [3, 56]]), c: leaf, d: 0, g: 'a' + i },
      { p: P([[-11, 2], [-1, 14], [-1, 30], [-10, 22]]), c, d: 0, g: 'b' + i }, { p: P([[11, 2], [1, 14], [1, 30], [10, 22]]), c, d: 1, g: 'b' + i },
      { p: P([[0, -2], [-6, 12], [0, 24]]), c: S.mix(c, '#ffffff', .12), d: 0, g: 'c' + i }, { p: P([[0, -2], [6, 12], [0, 24]]), c: S.mix(c, '#000000', .1), d: 1, g: 'c' + i }
    ], { seed: i + 2, gap: 1.9 * Math.max(.85, k), len: 8 });
  }
}

/* the last words, inside a wall of every flower on the page */
function closing() {
  const H = $('close'), B = H.getBoundingClientRect(), R = $('box').getBoundingClientRect(), w = Math.round(B.width), h = Math.round(B.height);
  const pr = S.pair(H, w, h), { pts, R: fr } = around({ x: R.left - B.left, y: R.top - B.top, w: R.width, h: R.height }, w < 640 ? 28 : 32);
  const all = Object.values(D.families).map(f => [f.kind, f.pal]);
  pts.forEach(([x, y], i) => { const [kind, pal] = all[i % all.length]; S.stitch(pr, bloom(kind, pal, fr * .97, x, y), { seed: i + 3, gap: fr < 22 ? 1.4 : 1.7, len: 8 }); });
}

/* ══════════════════════════════════════════════════ THE PLAN OF THE HOUSE ═
   Distances are in half-widths of the house: its walls are at 1. The forty
   are tokens 0–39, the sons 40 and 41, the Guru 42. Where they stood during
   the night is recorded (eight to a wall, two at the gate); how many were
   alive at each hour is not, except at the start, at nightfall and after. */
const field = $('field'), toks = [], FIVE = [34, 35, 36, 37, 38], UP = [-.42, -.3];
const rand = S.rng(41);
const POST = Array.from({ length: 40 }, (_, i) => {
  const k = (i % 8 - 3.5) / 3.5 * .74, side = i >> 3;
  if (i < 32) return side === 0 ? [k + (k < 0 ? -.07 : .07), -.8] : side === 1 ? [.8, k * .78] : side === 2 ? [k * 1.08, .8] : [-.8, k * .78];
  if (i < 34) return [i === 32 ? -.1 : .1, -1];
  return [[.1, -.36], [.34, -.12], [.1, .1], [-.22, .22], [.36, .32], [-.02, .42]][i - 34];
});
const LAIN = Array.from({ length: 42 }, (_, i) => { const a = (rand() - .5) * 2.5, d = 1.38 + rand() * .62; return i < 40 && (i === 32 || i === 33) ? [i === 32 ? -.16 : .16, -1.26] : [Math.sin(a) * d * 1.15, -Math.cos(a) * d]; });
const ORDER = (() => { const o = [...Array(34).keys(), 39].filter(i => i !== 32 && i !== 33); for (let i = o.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } o.splice(12, 0, 32, 33); return o; })();
const party = (ids, spread = .22) => ids.map((i, k) => [i, [(k - (ids.length - 1) / 2) * spread, -1.32 - (k % 2) * .13]]);

/* what each hour looks like: down = how many of ORDER have fallen, out = who is outside the gate just now */
const SCENES = [
  { g: '#2C2C56', as: 1.9, ao: 0, camp: 1 },
  { g: '#171B3C', as: 1.7, ao: 0, labs: 1 },
  { g: '#4C4767', as: 1.24, ao: .85 },
  { g: '#3D5A4A', as: 1, ao: 1, shots: 1 },
  { g: '#48684E', as: 1, ao: 1, shots: 1, down: 15, out: ORDER.slice(15, 20) },
  { g: '#586944', as: 1, ao: 1, down: 20, out: [...ORDER.slice(20, 23), 40, ...ORDER.slice(23, 25)] },
  { g: '#6A4639', as: 1, ao: 1, down: 25, sons: [40], out: [...ORDER.slice(25, 28), 41, ...ORDER.slice(28, 30)] },
  { g: '#2F2849', as: 1.12, ao: .9, down: 35, sons: [40, 41] },
  { g: '#12162F', as: 1.12, ao: .8, down: 35, sons: [40, 41], gone: 1 },
  { g: '#54496A', as: .86, ao: 1, down: 35, sons: [40, 41], gone: 2 }
];

const stamp = (kind, pal, size, heart) => {
  const pr = S.sew(document.createElement('div'), size, size, bloom(kind, pal, size * .49, size / 2, size / 2, heart), { gap: size / 17, len: 8, seed: 4 });
  const c = document.createElement('canvas'); c.width = pr[0].canvas.width; c.height = pr[0].canvas.height;
  const x = c.getContext('2d'); pr.forEach(p => x.drawImage(p.canvas, 0, 0)); return `url(${c.toDataURL()})`;
};
const gold = stamp('genda', MARIGOLD, 40), rose = stamp('gulab', ['#E0366F', '#FFC53D', '#3E9A64'], 44), dim = stamp('gulab', ['#8E1B32', '#5E1524', '#5E1524'], 40, '#5E1524'), jot = stamp('kanval', LOTUS, 64, '#FFFFFF');
for (let i = 0; i < 43; i++) { const e = document.createElement('i'); e.className = 'tok'; field.appendChild(e); toks.push(e); }
const LABS = [['8', -.62, -1.17], ['8', 1.2, 0], ['8', 0, 1.2], ['8', -1.2, 0], ['2 at the gate', .5, -1.17]].map(([t, x, y]) => { const e = document.createElement('b'); e.className = 'lab'; e.textContent = T(t); field.appendChild(e); return [e, x, y, t]; });

let U = 100, scene = -1, wide = false;
function plan() {
  const B = field.getBoundingClientRect(), H = B.height; wide = B.width / H > 1.25;
  U = H * (wide ? .25 : .225);
  /* the troops are sewn on a cloth larger than the field, so that they can press in */
  const k = 1.5, w = B.width * k, h = H * k, box = $('troops');
  Object.assign(box.style, { inset: 'auto', left: (B.width - w) / 2 + 'px', top: (H - h) / 2 + 'px', width: w + 'px', height: h + 'px' });
  const c = U * 1.12;
  S.stitch(S.pair(box, w, h), troops(w, h, { x: w / 2 - c, y: h / 2 - c, w: 2 * c, h: 2 * c }, 0, H < 320 ? 8 : 11).flat(), { gap: H < 320 ? 2 : 2.2, len: 10, seed: 8 });
  /* the house: mud walls with one gate to the north, a yard, and the upper room */
  const mud = '#C08F55', mud2 = '#9C6E3B', X = B.width / 2, Y = H / 2, t = .085;
  const rect = (x0, y0, x1, y1, col, d) => S.poly([[X + x0 * U, Y + y0 * U], [X + x1 * U, Y + y0 * U], [X + x1 * U, Y + y1 * U], [X + x0 * U, Y + y1 * U]], col, d);
  const [ux, uy] = UP, s = .27;
  S.sew($('walls'), B.width, H, [
    rect(-1 - t, -1 - t, -.22, -1 + t, mud, 0), rect(.22, -1 - t, 1 + t, -1 + t, mud, 0), rect(-1 - t, 1 - t, 1 + t, 1 + t, mud, 0),
    rect(-1 - t, -1 + t, -1 + t, 1 - t, mud2, 1), rect(1 - t, -1 + t, 1 + t, 1 - t, mud2, 1),
    rect(ux - s, uy - s, ux + s, uy - s + .05, '#FFC53D', 0), rect(ux - s, uy + s - .05, ux + s, uy + s, '#FFC53D', 0), rect(ux - s, uy - s, ux - s + .05, uy + s, '#E2A21C', 1), rect(ux + s - .05, uy - s, ux + s, uy + s, '#E2A21C', 1)
  ], { gap: H < 320 ? 1.6 : 2.1, len: 10, seed: 6 });
  Object.assign($('yard').style, { left: X - U + 'px', top: Y - U + 'px', width: 2 * U + 'px', height: 2 * U + 'px' });
  /* arrows and shot, going out from the walls */
  const g = S.rng(12); let d = '';
  for (let i = 0; i < 30; i++) { const a = g() * TAU, q = 1.08 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), x = Math.cos(a) * q, y = Math.sin(a) * q, b = a + (g() - .5) * .5; d += `<path d="M${(X + x * U).toFixed(1)} ${(Y + y * U).toFixed(1)}l${(Math.cos(b) * U * .95).toFixed(1)} ${(Math.sin(b) * U * .95).toFixed(1)}" style="animation-delay:-${(g() * 1.5).toFixed(2)}s"/>`; }
  $('shots').setAttribute('viewBox', `0 0 ${B.width.toFixed(1)} ${H.toFixed(1)}`); $('shots').innerHTML = d;
  LABS.forEach(([e, x, y]) => { e.style.setProperty('--x', x * U + 'px'); e.style.setProperty('--y', y * U + 'px'); });
  const now = scene; scene = -1; show(Math.max(0, now));
}

function show(n) {
  if (n === scene) return; scene = n;
  const s = SCENES[n], down = new Set(ORDER.slice(0, s.down || 0)), out = new Map(party(s.out || [])), sons = new Set(s.sons || []);
  field.style.setProperty('--g', s.g); field.style.setProperty('--as', s.as); field.style.setProperty('--ao', s.ao);
  $('shots').classList.toggle('on', !!s.shots); LABS.forEach(([e]) => e.classList.toggle('on', !!s.labs));
  toks.forEach((e, i) => {
    let p, img = i < 40 ? gold : i < 42 ? rose : jot, size = i < 40 ? .235 : i < 42 ? .29 : .42, o = 1;
    if (s.camp) { const a = i * 2.4, r = i === 42 ? 0 : .095 * Math.sqrt(i + 5), c = wide ? [-2.2, 1.15] : [-1.55, 1.58]; p = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }
    else if (i === 42) p = s.gone ? (s.gone === 1 ? [-1.95, .34] : [-4.4, .7]) : UP;
    else if (out.has(i)) p = out.get(i);
    else if (down.has(i) || sons.has(i)) { p = LAIN[i]; img = dim; size *= .9; }
    else if (i >= 40) p = i === 40 ? [UP[0] + .5, UP[1] - .12] : [UP[0] + .5, UP[1] + .16];
    else if (s.gone && FIVE.indexOf(i) < 3) p = s.gone === 1 ? [[-1.5, -1.3], [-1.75, 1.3], [-.6, 1.72]][FIVE.indexOf(i)] : [[-3.6, -1.6], [-3.6, 2], [-1.4, 3.2]][FIVE.indexOf(i)];
    else if (s.gone) { p = i === 37 ? UP : [UP[0] + .5, UP[1] + .1]; if (s.gone === 2) { img = dim; } }
    else if (s.down === 35) p = [UP[0] + .62 + (FIVE.indexOf(i) % 2) * .26, UP[1] - .3 + FIVE.indexOf(i) * .17];
    else p = POST[i];
    if (s.gone === 2 && Math.abs(p[0]) > 3) o = 0;
    e.style.setProperty('--s', (size * U).toFixed(1) + 'px'); e.style.backgroundImage = img; e.style.opacity = o; e.style.zIndex = i === 42 ? 3 : i >= 40 ? 2 : 1;
    e.style.transform = `translate(${(p[0] * U).toFixed(1)}px,${(p[1] * U).toFixed(1)}px)`;
  });
  $('t-in').innerHTML = rich(D.day[n].tally[0]).replace(/^([^:：]+[:：])/, '<b>$1</b>'); $('t-out').textContent = T(D.day[n].tally[1]);
  document.querySelectorAll('.hours li').forEach((l, i) => l.classList.toggle('now', i === n));
}

/* ═══════════════════════════════════════════════════════════ THE CARDS ═ */
const FAM = D.families;
const REC = {
  3: '<svg viewBox="0 0 34 34" aria-hidden="true"><g fill="#F7A600" stroke="currentColor" stroke-width="1.3">' + Array.from({ length: 8 }, (_, i) => `<path d="M17 17C12.500 11 13.500 4 17 2.500C20.500 4 21.500 11 17 17Z" transform="rotate(${i * 45} 17 17)"/>`).join('') + '</g><circle cx="17" cy="17" r="3.6" fill="#B3122F"/></svg>',
  2: '<svg viewBox="0 0 34 34" aria-hidden="true"><g fill="#F7A600" stroke="currentColor" stroke-width="1.3">' + [-62, 62, -31, 31, 0].map(a => `<path d="M17 22C12.500 16 13 8 17 5.500C21 8 21.500 16 17 22Z" transform="rotate(${a} 17 22)"/>`).join('') + '</g><path d="M17 22V32" stroke="#2E7D4F" stroke-width="2.4" stroke-linecap="round"/></svg>',
  1: '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 31V19" stroke="#2E7D4F" stroke-width="2.4" stroke-linecap="round"/><path d="M17 21C11.500 18 12 9 17 4C22 9 22.500 18 17 21Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M17 21C13.500 19.500 12.500 16.500 12.700 14M17 21C20.500 19.500 21.500 16.500 21.300 14" fill="none" stroke="#2E7D4F" stroke-width="2.2" stroke-linecap="round"/></svg>'
};

const ROWS = [['parents', 'Parents'], ['line', 'Lineage'], ['kin', 'Family'], ['born', 'Born'], ['died', 'Martyred'], ['age', 'Age']];
const fell = m => /1705/.test(m.died);
const cell = v => v ? `<dd>${rich(v)}</dd>` : `<dd class="no">${txt('Not recorded')}</dd>`;
/* everything below the flower; in Punjabi the name needs no second line */
const own = m => I.lang === 'pa' ? m.pa : T(m.n);
const about = m => `<h3 id="n-${m.id}">${esc(own(m))}</h3><p class="pa" lang="pa">${I.lang === 'pa' ? '' : esc(m.pa)}</p><p class="did">${rich(m.did)}</p>` +
  ROWS.map(([k, t]) => `<dl class="row${k === 'age' && m.young ? ' young' : ''}"><dt>${txt(k === 'died' && m.past || t)}</dt>${cell(m[k])}</dl>`).join('') +
  `<div class="foot">${REC[m.rec]}<span><b>${txt(D.record[m.rec] + '.')}</b> ${rich(m.from + (/[.!?]$/.test(m.from) ? '' : '.'))} ${m.roll ? txt(`No. ${m.roll} on the roll.`) : fell(m) ? txt('Not on the roll.') : ''}</span></div>`;
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(window.WEAPONS).map(([k, g]) => `<g id="arm-${k}">${g}</g>`).join('')}</defs></svg>`);
$('cards').innerHTML = D.men.map(m => `<article class="w" id="${m.id}" data-fam="${m.fam}" aria-labelledby="n-${m.id}">` +
  `<div class="sq"><div class="fl"></div><div class="hem"></div><svg class="face" viewBox="-54 -54 108 108" aria-hidden="true"><use href="#arm-${m.arm}"/></svg>` +
  `<span class="role">${txt(m.role)}</span><span class="arm">${txt(D.arms[m.arm])}</span></div>${about(m)}</article>`).join('');
const cards = [...document.querySelectorAll('.w')];
function reword() {
  cards.forEach((c, k) => { const m = D.men[k], q = s => c.querySelector(s); after(q('.sq'), about(m)); q('.role').textContent = T(m.role); q('.arm').textContent = T(D.arms[m.arm]); });
}

/* sewn when they come near, unpicked when they are far away: canvases are heavy on a phone */
const hems = {};
function hem(f) {
  const key = f.pal[0]; if (hems[key]) return hems[key];
  const box = document.createElement('div'), pr = S.sew(box, 52, 26, [0, 26, 52].flatMap(x => [S.poly([[x - 13, 26], [x, 13], [x, 26]], f.pal[0], 0), S.poly([[x, 26], [x, 13], [x + 13, 26]], f.pal[0], 1)]).concat([13, 39].flatMap(x => [S.poly([[x - 5, 26], [x, 21], [x + 5, 26]], f.pal[1], 0)])), { gap: 2, len: 7, seed: 2 });
  const c = document.createElement('canvas'), k = pr[0].canvas.width / 52; c.width = 26 * k; c.height = 13 * k;
  const x = c.getContext('2d'); pr.forEach(p => x.drawImage(p.canvas, 0, -13 * k)); return hems[key] = `url(${c.toDataURL()})`;
}
const thread = card => { const f = FAM[card.dataset.fam]; S.sew(card.querySelector('.fl'), 184, 184, S.flower(f.kind, 43, 90, f.pal, 92, 92), { seed: S.hash(card.id), gap: 2.4, len: 12 }); card.querySelector('.hem').style.backgroundImage = hem(f); card.sewn = true; };
const unpick = card => { card.querySelectorAll('canvas').forEach(c => { c.width = c.height = 0; }); card.sewn = false; };
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.sewn) thread(e.target); else if (!e.isIntersecting && e.target.sewn) unpick(e.target); }), { rootMargin: '900px 0px' });
  cards.forEach(c => io.observe(c));
} else cards.forEach(thread);

/* ── one flower, one family: the key is also the filter ── */
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'‘]/g, '');
let hay;   /* what the search reads: English, and the language of the page */
const till = () => { hay = new Map(D.men.map(m => { const say = [m.n, m.role, m.did, FAM[m.fam].name, ...ROWS.map(([k]) => m[k] || '')]; return [m.id, fold([m.pa, m.keys || '', ...say, ...(I.lang === 'en' ? [] : say.map(T))].join(' ').replace(/\[\[[\w-]+\||\]\]|\*/g, ''))]; })); };
till();
let pick = 'all';
$('key').innerHTML = `<li><button type="button" data-f="all" aria-pressed="true"><b>${txt('Everyone')}</b> <span>${D.men.length}</span></button></li>` +
  Object.entries(FAM).map(([k, f]) => `<li><button type="button" data-f="${k}" aria-pressed="false"><i></i><b>${txt(f.name)}</b> <span>${D.men.filter(m => m.fam === k).length}</span></button></li>`).join('');
document.querySelectorAll('.key button').forEach(b => {
  const f = FAM[b.dataset.f];
  if (f) S.sew(b.querySelector('i'), 34, 34, bloom(f.kind, f.pal, 16.6, 17, 17), { gap: 1.5, len: 7, seed: 3 });
  b.addEventListener('click', () => { pick = pick === b.dataset.f ? 'all' : b.dataset.f; sift(); });
});
function sift() {
  const q = fold($('q').value).split(/\s+/).filter(Boolean); let n = 0;
  cards.forEach(c => { const ok = (pick === 'all' || c.dataset.fam === pick) && q.every(t => hay.get(c.id).includes(t)); c.hidden = !ok; n += ok; });
  document.querySelectorAll('.key button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === pick)));
  $('count').textContent = T(n === cards.length ? `${n} warriors` : `${n} of ${cards.length} warriors`);
  $('none').hidden = n > 0;
}
const everyone = () => { pick = 'all'; $('q').value = ''; sift(); };
$('q').addEventListener('input', sift);
$('q').addEventListener('keydown', e => { if (e.key === 'Escape' && $('q').value) { e.stopPropagation(); $('q').value = ''; sift(); } });
$('clear').addEventListener('click', () => { everyone(); $('q').focus(); });
sift();

/* ═════════════════════════════════════════════════════════ THE RUNNING ═ */
/* a knot for every hour, in the colour of the sky at that hour */
document.querySelectorAll('.hours .knot').forEach((k, i) => S.sew(k, 30, 30, bloom(i > 6 && i < 9 || i < 2 ? 'tara' : 'genda', i > 6 && i < 9 || i < 2 ? ['#3B4DA0', '#7E8FE0', '#F7A600'] : MARIGOLD, 14.6, 15, 15), { gap: 1.4, len: 7, seed: i + 1 }));

/* the photograph lifts with the first strokes of the scroll; the house behind it is sewn as it appears */
const veil = $('veil'); let sewn = false, ready = false;
function lift() {
  const p = Math.min(1, Math.max(0, scrollY / (innerHeight * .58))), e = p * p * (3 - 2 * p);
  veil.style.setProperty('--o', (1 - e).toFixed(3)); veil.style.setProperty('--z', calm ? 1 : (1 + .3 * p).toFixed(3)); veil.style.setProperty('--t', Math.max(0, 1 - p * 2.6).toFixed(3));
  veil.classList.toggle('thin', p > .5); veil.classList.toggle('gone', p === 1);
  if (ready && !sewn && p > .22) { sewn = true; hero(!location.hash); }
}

function follow() {
  const small = innerWidth <= 900, line = small ? field.parentNode.getBoundingClientRect().bottom + 120 : innerHeight * .46;
  let n = 0; lis.forEach((l, i) => { if (l.getBoundingClientRect().top < line) n = i; }); show(n);
}
let wait = false;
addEventListener('scroll', () => { if (wait) return; wait = true; requestAnimationFrame(() => { wait = false; lift(); follow(); turn(Math.sin(scrollY / 260)); }); }, { passive: true });

/* silk shines or not by where the light is: the pointer, or on a phone the scroll */
const lit = [$('hero'), $('close')], turn = v => { if (!calm) lit.forEach(e => e.style.setProperty('--turn', v.toFixed(3))); };
if (matchMedia('(hover: hover)').matches) lit.forEach(e => e.addEventListener('pointermove', p => turn((p.clientX / innerWidth - .5) * 2)));

/* a link into a closed section opens it; a link to a card that a filter has hidden brings everybody back */
const at = hash => hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null, target = () => at(location.hash);
const shut = t => { const d = t.closest('details'); return d && !d.open ? d : null; };
function reveal(t) { const d = shut(t); if (d) d.open = true; if (t.hidden) everyone(); }
function jump() { const t = target(); if (!t) return; reveal(t); t.scrollIntoView({ behavior: 'instant' }); }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), t = a && at(a.getAttribute('href')); if (t) reveal(t); });
addEventListener('hashchange', () => { const t = target(); if (t && (t.hidden || shut(t))) jump(); });
addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => { d.open = true; }));
/* the keyboard can reach the house while the photograph still covers it: lift the photograph */
$('hero').addEventListener('focusin', () => { if (scrollY < innerHeight * .58) scrollTo({ top: innerHeight * .6, behavior: calm ? 'instant' : 'smooth' }); });

/* a cloth is sewn when it comes near the screen, and again when the screen gets another width */
const cloths = [[$('field'), plan], [$('frames'), frames], [$('bed'), tulips], [$('close'), closing]];
const sewNear = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; sewNear.unobserve(e.target); cloths.find(c => c[0] === e.target)[1](); if (e.target === $('field')) follow(); }), { rootMargin: '1100px 0px' }) : null;
const sewAll = () => cloths.forEach(([e, f]) => { if (sewNear) { sewNear.unobserve(e); sewNear.observe(e); } else f(); });

/* the reader stays where they were: the part under the bar keeps its place while the words change length */
const PARTS = '.entry, main section, .hours li, .w:not([hidden]), details';
function hold() {
  const line = 130, e = [...document.querySelectorAll(PARTS)].filter(x => { const r = x.getBoundingClientRect(); return r.top <= line && r.bottom > line; }).pop();
  if (!e || scrollY < 40) return () => {};
  const r = e.getBoundingClientRect(), k = (line - r.top) / r.height;
  return () => { const go = () => { const q = e.getBoundingClientRect(); scrollBy({ top: q.top + k * q.height - line, behavior: 'instant' }); }; go(); requestAnimationFrame(go); };
}
/* taken at the click: when i18n:change comes, the fixed texts of the page have changed already */
let mark = null;
document.addEventListener('click', e => { if (e.target.closest('.lang-item, .lang-offer button')) mark = hold(); }, true);
document.addEventListener('i18n:change', () => {
  const back = mark || hold(); mark = null;
  words(); reword(); till(); LABS.forEach(([e, , , t]) => { e.textContent = T(t); });
  document.querySelectorAll('.key button').forEach(b => { b.querySelector('b').textContent = T(b.dataset.f === 'all' ? 'Everyone' : FAM[b.dataset.f].name); });
  sift(); back();
  if (sewn) hero(false); sewAll(); if (scene > -1) { scene = -1; follow(); }
});

/* light, sepia or dark: the same choice as on the home page, kept under the same name */
{
  const btn = $('theme-open'), KINDS = [['light', 'Light', '#F5F4F1'], ['sepia', 'Sepia', '#EADFC8'], ['dark', 'Dark', '#12162F']], menu = document.createElement('div');
  menu.className = 'pop'; menu.id = 'theme-menu'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Theme');
  menu.innerHTML = KINDS.map(([v, t, c]) => `<button class="pop-item" type="button" role="menuitemradio" tabindex="-1" data-theme-is="${v}"><svg class="tick" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.500 5.500 11 12 3.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${t}</span><i class="swatch" style="background:${c}"></i></button>`).join('');
  document.body.append(menu);
  const items = [...menu.children], now = () => root.dataset.theme || 'light';
  const wear = v => { if (v === now()) return; if (v === 'light') delete root.dataset.theme; else root.dataset.theme = v; cloth(); mark(); };
  const mark = () => items.forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeIs === now())));
  const open = (yes, focus) => {
    menu.hidden = !yes; btn.setAttribute('aria-expanded', String(yes)); if (!yes) { if (focus) btn.focus({ preventScroll: true }); return; }
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth; menu.style.top = r.bottom + 10 + 'px'; menu.style.left = Math.max(16, Math.min(r.right - w, root.clientWidth - w - 16)) + 'px'; items.find(b => b.dataset.themeIs === now()).focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => open(menu.hidden));
  items.forEach(b => b.addEventListener('click', () => { const v = b.dataset.themeIs; try { localStorage.setItem('theme', v); } catch (e) { /* private mode: this visit only */ } wear(v); open(false, true); }));
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement), to = { ArrowDown: (i + 1) % 3, ArrowUp: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (to !== undefined) { e.preventDefault(); items[to].focus(); } else if (e.key === 'Escape') { e.stopPropagation(); open(false, true); } else if (e.key === 'Tab') open(false);
  });
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) open(false); });
  addEventListener('storage', e => { if (e.key === 'theme') wear(['sepia', 'dark'].includes(e.newValue) ? e.newValue : 'light'); });
  addEventListener('resize', () => { if (!menu.hidden) open(false); });
  mark();
}

let W = innerWidth, timer;
addEventListener('resize', () => { if (innerWidth === W) return; W = innerWidth; clearTimeout(timer); timer = setTimeout(() => { if (sewn) hero(false); lift(); sewAll(); }, 200); });
const fonts = document.fonts ? Promise.race([document.fonts.load('800 100px "Anek Gurmukhi"', 'ਚਮਕੌਰ').then(() => document.fonts.ready), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
/* a font that arrives late moves everything: aim again, unless the reader has taken over */
let ours = true; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { ours = false; }, { once: true, passive: true }));
const aim = () => { if (ours) jump(); };
lift();
fonts.then(() => { ready = true; aim(); lift(); sewAll(); if (!target()) return; [250, 900, 2000].forEach(ms => setTimeout(aim, ms)); if (document.fonts) document.fonts.addEventListener('loadingdone', aim); });
})();
