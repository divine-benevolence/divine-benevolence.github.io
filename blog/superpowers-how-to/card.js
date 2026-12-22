/* Superpowers: How To. The card itself: helpers, tensor boxes, the jump run,
   the year tape, cabin lights and the passengers still on board. The nineteen
   figures live in figs.js and use what is on `Card` here. */
(() => {
'use strict';
const D = document, root = D.documentElement;
const $ = (s, el = D) => el.querySelector(s), $$ = (s, el = D) => [...el.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
function make(el, a, kids) {
  for (const k in a || {}) {
    if (k === 'html') el.innerHTML = a[k];
    else if (k === 'text') el.textContent = a[k];
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), a[k]);
    else if (a[k] === true) el.setAttribute(k, '');
    else if (a[k] !== false && a[k] != null) el.setAttribute(k, a[k]);
  }
  kids.flat().forEach(c => c != null && el.append(c));
  return el;
}
const h = (t, a, ...kids) => make(D.createElement(t), a, kids);
const s = (t, a, ...kids) => make(D.createElementNS(SVGNS, t), a, kids);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fmt = n => typeof n === 'number' ? n.toLocaleString('en-US').replace(/,/g, '\u202f') : n;

/* ── colours, read from the stylesheet so canvases follow the cabin lights ── */
let pal = {}; const repaint = new Set();
const C = n => pal[n] || (pal[n] = getComputedStyle(root).getPropertyValue('--' + n).trim());

/* ── a canvas at twice its logical size ── */
function canvas(w, hh, a) {
  const c = h('canvas', Object.assign({ width: w * 2, height: hh * 2 }, a)); const x = c.getContext('2d'); x.scale(2, 2);
  return { el: c, x, w, h: hh, at: e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * w, (e.clientY - r.top) / r.height * hh]; } };
}

/* ── an animation that only runs while its figure is on screen ── */
function loop(el, fn) {
  let on = false, seen = false, last = 0, id = 0;
  const tick = t => { if (!on || !seen) { id = 0; return; } const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; fn(dt, t / 1000); id = requestAnimationFrame(tick); };
  const kick = () => { if (on && seen && !id) { last = performance.now(); id = requestAnimationFrame(tick); } };
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; kick(); }).observe(el);
  return { start() { on = true; kick(); }, stop() { on = false; }, get on() { return on; } };
}

/* ── tensor boxes ──
   A shape is drawn as a block whose sides grow with the logarithm of their
   size: up to three dimensions make a solid, any others stack copies behind. */
const side = n => typeof n === 'number' ? 9 + 5.1 * Math.log2(Math.max(1, n)) : 46;
function block(shape, fam) {
  const d = shape.filter(n => n !== 1); const big = d.slice(-3); const more = d.length > 3;
  let w = 9, hh = 9, z = 6;
  if (big.length === 1) w = side(big[0]) * 1.15;
  else if (big.length === 2) { hh = side(big[0]); w = side(big[1]); }
  else if (big.length === 3) { z = side(big[0]) * .8; hh = side(big[1]); w = side(big[2]); }
  const dx = z * .62, dy = z * .4, g = more ? 7 : 0, W = w + dx + g * 2 + 4, H = hh + dy + g * 2 + 4, y0 = H - 2 - hh;
  const one = (ox, oy, op) => `<g transform="translate(${ox} ${oy})" opacity="${op}" stroke="var(--keyline)" stroke-width="2" stroke-linejoin="round">` +
    `<path d="M2 ${y0} l${dx} ${-dy} h${w} l${-dx} ${dy}Z" fill="color-mix(in srgb, var(--${fam}) 62%, var(--card))"/>` +
    `<path d="M${2 + w} ${y0} l${dx} ${-dy} v${hh} l${-dx} ${dy}Z" fill="color-mix(in srgb, var(--${fam}) 74%, #10243E)"/>` +
    `<rect x="2" y="${y0}" width="${w}" height="${hh}" fill="var(--${fam})"/></g>`;
  return `<svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" aria-hidden="true">${more ? one(g * 2, -g * 2, .45) + one(g, -g, .7) : ''}${one(0, 0, 1)}</svg>`;
}
const DIMC = { batch: 'ink-2', count: 'ink-2', time: 'red', space: 'green', feature: 'blue', colour: 'yellow' };
/* nodes: { s: shape, d: ['kind: what it counts', …], n: name, op: the step that leads here } */
function rail(id, nodes, fam) {
  const el = $(`[data-rail="${id}"]`), row = h('div', { class: 'rail-r' }), cap = h('p', { class: 'cap', text: 'Press any number to see what it counts.' });
  const parts = nodes.map((n, i) => {
    if (n.op) row.append(h('div', { class: 'op', text: n.op }));
    const box = h('div', { class: 'tn' }), shp = h('div', { class: 'shp' }), pic = h('div'); row.append(box);
    const draw = prev => {
      box.textContent = ''; const t = D.createElement('template'); t.innerHTML = block(n.s, n.f || fam); box.append(t.content.firstChild, shp, h('div', { class: 'nm', text: n.n }));
      shp.textContent = '['; n.s.forEach((v, j) => {
        const [kind, what] = (n.d[j] || 'count: ').split(/:\s*/); const tell = () => { $$('.on', el).forEach(b => b.classList.remove('on')); b.classList.add('on'); cap.innerHTML = ''; cap.append(h('b', { text: fmt(n.s[j]) }), ' ' + what); };
        const b = h('button', { type: 'button', class: prev && prev[j] !== v ? 'chg' : '', style: `--dc:var(--${DIMC[kind] || 'ink-2'})`, text: fmt(v), 'aria-label': `${v}: ${what}`, onclick: tell, onmouseenter: tell });
        shp.append(b, j < n.s.length - 1 ? h('i', { text: ',' }) : ']');
      });
    };
    draw(); return { set(shape, name) { const p = n.s; if (name) n.n = name; if (String(p) === String(shape) && !name) return; n.s = shape; draw(p); } };
  });
  el.append(row, cap); return parts;
}

/* ── the numbered zones of a figure ── */
const heads = (el, titles, cols) => { const d = h('div', { class: 'heads' }, titles.map((t, i) => h('b', {}, h('i', { text: i + 1 }), t))); if (cols) d.style.setProperty('--hc', cols); el.append(d); return d; };
function zones(el, titles, cols) {
  const z = h('div', { class: 'zones' }); if (cols) z.style.setProperty('--zc', cols); el.append(z);
  return titles.map((t, i) => { const d = h('div', { class: 'zone' }, h('h4', {}, h('i', { text: i + 1 }), t)); z.append(d); return d; });
}
const btn = (t, fn, cls = '') => h('button', { type: 'button', class: 'btn ' + cls, text: t, onclick: fn });
function slider(label, a, fn, show = v => v) {
  const o = h('output'), i = h('input', Object.assign({ type: 'range', 'aria-label': label }, a));
  const go = () => { o.textContent = show(+i.value); i.setAttribute('aria-valuetext', o.textContent); fn(+i.value); }; i.addEventListener('input', go); o.textContent = show(+i.value);
  const el = h('label', { class: 'sl' }, h('span', { text: label }), o, i); el.input = i; el.sync = v => { i.value = v; o.textContent = show(+i.value); }; return el;
}
function pick(names, fn, start = 0) {
  const bs = names.map((n, i) => btn(n, () => set(i))); const set = i => { bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); fn(i); };
  bs.forEach((b, j) => b.setAttribute('aria-pressed', j === start)); bs.set = set; return bs;
}

/* ══ the jump run ══
   Everyone who has jumped, frozen at one moment. Whoever left first has fallen
   furthest, so the oldest powers are nearly on the ground. */
const leaves = $$('.leaf, .fall').map(el => ({ el, id: el.id, n: +el.dataset.n, y: el.dataset.y, f: [...el.classList].find(c => /^f-/.test(c)).slice(2), t: $('h3', el).lastChild.textContent.trim() }));
const FAM = { y: 'yellow', b: 'blue', g: 'green', r: 'red' };
function person(pose) {          /* a safety-card figure, about 30 units tall, head at the origin */
  const P = { hang: 'M0 8V20M0 10L-7 1M0 10L7 1M0 20L-5 31M0 20L5 31', stand: 'M0 8V20M0 10L-7 17M0 10L7 17M0 20L-5 32M0 20L5 32', wave: 'M0 8V20M0 10L-9 1M0 10L7 17M0 20L-5 32M0 20L5 32', fall: 'M0 7V16M0 9L-12 4L-15 -4M0 9L12 4L15 -4M0 16L-9 21L-11 28M0 16L9 21L11 28' }[pose];
  return `<path d="${P}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle r="5" fill="var(--ink)"/>`;
}
function canopy(f, k = 1) {      /* a round canopy in the power's colour, lines meeting at the shoulders */
  return `<g transform="scale(${k})"><path d="M-27 0L-4 34M27 0L4 34M-9 2L-2 34M9 2L2 34" stroke="var(--keyline)" stroke-width="1.6"/>` +
    `<path d="M-29 2C-29 -36 29 -36 29 2C24 -3 15 -3 10 2C6 -3 -6 -3 -10 2C-15 -3 -24 -3 -29 2Z" fill="var(--${f})" stroke="var(--keyline)" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M-10 2C-12 -16 -6 -25 0 -26.500C6 -25 12 -16 10 2C6 -3 -6 -3 -10 2Z" fill="var(--card)" stroke="var(--keyline)" stroke-width="2"/></g>`;
}
const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 30H118C134 30 134 9 116 10C112 -10 84 -14 74 0C60 -16 34 -8 34 8C16 2 -4 12 0 30Z" fill="var(--cloud)"/>`;
function plane(x, y, k) {        /* side view with the wall cut away: door at the back, heads at the windows */
  const win = [0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${116 + i * 38} 55)"><rect x="-13" y="-14" width="26" height="30" rx="10" fill="var(--haze)" stroke="var(--keyline)" stroke-width="2.6"/><circle cx="0" cy="2" r="5.500" fill="var(--ink)"/><path d="M-9 16C-9 8 9 8 9 16Z" fill="var(--ink)"/></g>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M22 40L-6 -14H26L74 30Z" fill="var(--red)" stroke="var(--keyline)" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M10 40C40 22 70 26 330 26C376 26 398 44 404 58C398 78 372 88 330 88H110C64 88 24 66 10 40Z" fill="var(--card)" stroke="var(--keyline)" stroke-width="3"/>` +
    `<path d="M18 48C40 66 74 76 112 76H396" fill="none" stroke="var(--red)" stroke-width="6"/>` +
    `<path d="M352 32H376C386 37 393 44 397 51H352Z" fill="var(--haze)" stroke="var(--keyline)" stroke-width="2.600"/>` +
    `<path d="M62 34H92V84C80 81 70 78 62 74Z" fill="var(--ink)"/><g transform="translate(78 47) scale(.88)">${person('wave').replace(/var\(--ink\)/g, 'var(--card)')}</g>` + win +
    `<path d="M170 78L122 126H164L262 78Z" fill="var(--card)" stroke="var(--keyline)" stroke-width="3" stroke-linejoin="round"/><path d="M405 30V86" stroke="var(--keyline)" stroke-width="3"/><ellipse cx="408" cy="58" rx="4" ry="34" fill="var(--ink)" opacity=".22"/></g>`;
}
function jumprun() {
  const box = $('#jump'), small = box.clientWidth < 760, W = small ? 390 : 1240, H = small ? 1010 : 800, N = leaves.length, ground = H - 58;
  const at = i => { const t = i / (N - 1); if (i === N - 1) return small ? [196, 170] : [862, 146]; return small ? [i % 2 ? 224 : 46 + t * 14, lerp(ground - 62, 246, t)] : [62 + t * 758, lerp(ground - 66, 168, Math.pow(t, .94))]; };
  let g = '';
  const land = `<path d="M0 ${ground}Q${W * .3} ${ground - 16} ${W * .55} ${ground}T${W} ${ground - 6}V${H}H0Z" fill="var(--land)"/><path d="M0 ${ground + 26}Q${W * .4} ${ground + 10} ${W} ${ground + 30}V${H}H0Z" fill="var(--land-2)"/>` +
    `<g transform="translate(${small ? 300 : 760} ${ground + 22}) scale(1 .26)"><circle r="78" fill="var(--card)"/><circle r="54" fill="var(--red)"/><circle r="30" fill="var(--card)"/><circle r="11" fill="var(--red)"/></g>`;
  leaves.forEach((p, i) => {
    const [x, y] = at(i), last = p.id === 'skydive', k = small ? .8 : 1;
    const fig = last ? `<g transform="scale(1.35)">${person('fall')}</g>` : `<g class="sway" style="animation-delay:${-i * .73}s">${canopy(FAM[p.f], .86)}<g transform="translate(0 32) scale(.8)">${person('hang')}</g></g>`;
    const lx = last ? 30 : 17, ly = last ? 6 : 44;
    g += `<a href="#${p.id}" aria-label="${p.n}. ${p.t}, ${p.y}"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><path d="${last || small ? 'M-32 -34h150v92h-150Z' : 'M-26 -34h52v65h92v30H8v-3h-34Z'}" fill="transparent"/>${fig}` +
      `<text class="lb" x="${lx}" y="${ly}">${p.t}</text><text class="yr" x="${lx}" y="${ly + 14}">${p.y}</text></g></a>`;
  });
  const clouds = x0 => cloud(x0 + 60, 70, 1.05) + cloud(x0 + 420, 250, .8) + cloud(x0 + 890, 420, 1.15) + cloud(x0 + 560, 540, .7) + cloud(x0 + 1080, 610, .9);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="The jump run: nineteen parachutists in the order they left the plane, oldest nearest the ground"><g class="drift">${clouds(0)}${clouds(1240)}</g>${land}<g class="jr">${g}</g>${small ? plane(168, 62, .52) : plane(846, 44, .92)}</svg>`.replace(/(\.\d)00/g, '$1');
}
jumprun(); let wide = innerWidth < 760; addEventListener('resize', () => { if ((innerWidth < 760) !== wide) { wide = !wide; jumprun(); } });

/* the key's two little drawings */
$('#k1').innerHTML = [0, 1, 2].map(i => `<g transform="translate(${i * 80} 0)"><rect x="2" y="12" width="52" height="50" rx="8" fill="var(--card-2)" stroke="var(--keyline)" stroke-width="2.600"/><circle cx="28" cy="37" r="14" fill="var(--ink)"/><text x="28" y="42.500" text-anchor="middle" font-family="B612" font-weight="700" font-size="16" fill="var(--card)">${i + 1}</text>${i < 2 ? '<path d="M58 32h8v-8l12 13-12 13v-8h-8Z" fill="var(--red)"/>' : ''}</g>`).join('');
{ const t = $('#k2'), b = block([1, 3, 224, 224], 'yellow'); t.outerHTML = b.replace('<svg', '<svg id="k2"'); }

/* ── the year tape, and the same reading in the bar on smaller screens ── */
const tape = $('#tape'), win = $('#win'), nowY = $('#nowY'), nowT = $('#nowT'); let cur = -1;
function where() {
  const line = innerHeight * .45; let k = 0; leaves.forEach((p, i) => { if (p.el.getBoundingClientRect().top < line) k = i; });
  if (k !== cur) { cur = k; tape.style.transform = `translateY(${-k * 40}px)`; win.textContent = nowY.textContent = leaves[k].y; nowT.textContent = leaves[k].t; }
  win.parentNode.classList.toggle('in', leaves[0].el.getBoundingClientRect().top < innerHeight * .8); const r = leaves[18].el.getBoundingClientRect(); root.style.setProperty('--fallen', clamp((innerHeight - r.top) / r.height, 0, 1));
}
let queued = false; addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; where(); }); } }, { passive: true }); where();

/* ── cabin lights: the site's own theme key ── */
const palBtn = $('#pal'), pop = $('#lights'), store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
const lights = $$('[data-l]', pop), mark = () => lights.forEach(b => b.setAttribute('aria-pressed', (root.dataset.theme || 'light') === b.dataset.l));
const shut = () => { pop.hidden = true; palBtn.setAttribute('aria-expanded', 'false'); };
palBtn.addEventListener('click', () => { pop.hidden = !pop.hidden; palBtn.setAttribute('aria-expanded', String(!pop.hidden)); });
lights.forEach(b => b.addEventListener('click', () => { if (b.dataset.l === 'light') delete root.dataset.theme; else root.dataset.theme = b.dataset.l; store('theme', b.dataset.l); mark(); }));
D.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !palBtn.contains(e.target)) shut(); });
D.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { shut(); palBtn.focus(); } });
new MutationObserver(() => { pal = {}; repaint.forEach(f => f()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); mark();
if (D.fonts) D.fonts.ready.then(() => repaint.forEach(f => f()));       /* canvases drawn before the typeface arrived */

/* ── still in the plane ── */
const NEXT = JSON.parse($('#next-data').textContent), seats = $('#seats'), card = $('#nextcard');
function passenger(at) {          /* 0 standing at the door, 1 strapped in, 2 seated and reading the card */
  const chair = '<path d="M36 128V74C36 62 50 62 50 74V104H94V128" fill="var(--haze)" stroke="var(--keyline)" stroke-width="3" stroke-linejoin="round"/>';
  if (at === 0) return `<svg viewBox="0 0 130 132" aria-hidden="true"><rect x="22" y="8" width="86" height="122" rx="16" fill="var(--sky)" stroke="var(--keyline)" stroke-width="3"/>${cloud(34, 36, .42)}<g transform="translate(66 42) scale(2.3)">${person('wave')}</g><rect x="58" y="60" width="16" height="22" rx="4" fill="var(--red)" stroke="var(--keyline)" stroke-width="2.500"/></svg>`;
  const body = '<path d="M62 62V98H88V124" fill="none" stroke="var(--ink)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="40" r="12.500" fill="var(--ink)"/>';
  return `<svg viewBox="0 0 130 132" aria-hidden="true">${chair}${body}` + (at === 1 ? '<path d="M53 70L74 90" stroke="var(--yellow)" stroke-width="6"/><path d="M62 66L82 74 84 92" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' :
    '<path d="M62 68L84 78 96 66" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 40l26 5-5 30-26-5Z" fill="var(--card)" stroke="var(--keyline)" stroke-width="3" stroke-linejoin="round"/><path d="M93 49l14 3M92 56l14 3" stroke="var(--red)" stroke-width="3"/>') + '</svg>';
}
const show = i => {
  const n = NEXT[i]; $$('.seat', seats).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); card.innerHTML = '';
  card.append(h('div', {}, h('h3', { text: n.t }), ...n.p.map(p => h('p', { html: p }))), h('dl', { class: 'io' }, h('dt', { text: 'Status' }), h('dd', { text: n.when }), ...n.io.flatMap(r => [h('dt', { text: r[0] }), h('dd', {}, r[1], r[2] ? h('br') : null, r[2] ? h('code', { text: r[2] }) : null)])));
};
NEXT.forEach((n, i) => seats.append(h('button', { type: 'button', class: 'seat', onclick: () => show(i), html: `<b>${n.short}</b>` + passenger(n.at).replace(/(\.\d)00/g, '$1') }))); show(0);

window.Card = { D, $, $$, h, s, C, canvas, loop, rail, zones, heads, btn, slider, pick, rng, clamp, lerp, fmt, calm, repaint, person, canopy, cloud, FAM };
})();
