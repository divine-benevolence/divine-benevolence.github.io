/* The moving figures: one per program, Python on the left, the chosen version of the Rust on the right, both driven
   by the same buttons. They are drawings of the rules, worked out here in JavaScript; the verdicts come from verdicts.js.

   A figure is a state and two functions that turn it into a scene, a list of named things with a place. Stage moves
   every thing from where it is to where the next scene wants it. */
const TOYS = (() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg', W = 380;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const make = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
const NUM = ['x', 'y', 'w', 'h', 'o', 'r', 'f'];

/* ── the stage ── */
class Stage {
  constructor(svg) { this.svg = svg; this.back = make('g', {}, svg); this.front = make('g', {}, svg); this.at = new Map(); this.links = new Map(); this.H = 0; }
  thing(id, n) {
    const g = make('g', {}, this.front), el = { g, n, now: {}, k: n.k };
    if (n.k === 'ring') el.s = make('circle', {}, g);
    else if (n.k === 'needle' || n.k === 'x' || n.k === 'tag' || n.k === 'ptr') el.s = make('path', {}, g);
    else if (n.k !== 'label') { el.s = make('rect', {}, g); el.f = make('rect', { class: 'fill' }, g); }
    el.t = make('text', {}, g);
    /* a thing may become pressable later, so every one listens */ g.addEventListener('click', () => el.n.press && el.n.press()); g.addEventListener('keydown', e => { if (el.n.press && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.n.press(); } });
    this.at.set(id, el); return el;
  }
  set(scene, ms = 420) {
    const want = new Map(scene.nodes.map(n => [n.id, { w: 30, h: 30, o: 1, r: 0, f: 0, t: '', c: '', ...n }]));
    if (scene.H !== this.H) { this.H = scene.H; this.svg.setAttribute('viewBox', `0 0 ${W} ${scene.H}`); }
    for (const [id, n] of want) {
      let el = this.at.get(id);
      if (el && el.k !== n.k) { el.g.remove(); this.at.delete(id); el = null; }
      if (!el) { el = this.thing(id, n); el.now = { ...Object.fromEntries(NUM.map(k => [k, n[k]])), o: 0, ...(n.from || {}) }; }
      el.n = n; el.a = { ...el.now }; el.b = Object.fromEntries(NUM.map(k => [k, n[k]]));
      el.g.setAttribute('class', `t-${n.k} ${n.c}${n.press ? ' press' : ''}`);
      if (n.press) { el.g.setAttribute('role', 'button'); el.g.setAttribute('tabindex', '0'); el.g.setAttribute('aria-label', n.say || String(n.t)); } else ['role', 'tabindex', 'aria-label'].forEach(a => el.g.removeAttribute(a));
      if (el.t.textContent !== String(n.t)) el.t.textContent = n.t;
    }
    for (const [id, el] of this.at) if (!want.has(id)) { el.a = { ...el.now }; el.b = { ...el.now, o: 0 }; el.dead = true; } else el.dead = false;
    const lk = new Map((scene.links || []).map(l => [l.id || l.a + '>' + l.b, l]));
    for (const [id, l] of lk) { let e = this.links.get(id); if (!e) { e = { p: make('path', {}, this.back), o: 0 }; this.links.set(id, e); } e.l = l; e.a = e.o; e.b = 1; e.p.setAttribute('class', 't-link ' + (l.c || 'own')); }
    for (const [id, e] of this.links) if (!lk.has(id)) { e.a = e.o; e.b = 0; }
    cancelAnimationFrame(this.raf);
    const t0 = performance.now(), dur = calm.matches ? 0 : ms;
    const tick = t => {
      const u = dur ? Math.min(1, (t - t0) / dur) : 1, q = u < 0 ? 0 : u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      for (const [id, el] of this.at) { for (const k of NUM) el.now[k] = el.a[k] + (el.b[k] - el.a[k]) * q; this.draw(el); if (u >= 1 && el.dead) { el.g.remove(); this.at.delete(id); } }
      for (const [id, e] of this.links) { e.o = e.a + (e.b - e.a) * q; this.wire(e); if (u >= 1 && !e.b) { e.p.remove(); this.links.delete(id); } }
      if (u < 1) this.raf = requestAnimationFrame(tick);
    };
    tick(t0);
  }
  draw(el) {
    const { x, y, w, h, o, r, f } = el.now, { s, g, t, k } = el;
    g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})${r && k !== 'needle' ? ` rotate(${r.toFixed(1)})` : ''}`); g.setAttribute('opacity', o.toFixed(3));
    if (k === 'tag') { s.setAttribute('d', `M0 -14H${w - 11}L${w} 0L${w - 11} 14H0Z`); t.setAttribute('x', 9); }
    else if (k === 'x') s.setAttribute('d', 'M-7 -7L7 7M7 -7L-7 7');
    else if (k === 'ptr') { s.setAttribute('d', 'M-7 0H7L0 10Z'); t.setAttribute('y', -6); }
    else if (k === 'ring') s.setAttribute('r', w / 2);
    else if (k === 'needle') { const a = (r - 90) * Math.PI / 180; s.setAttribute('d', `M0 0L${(w * Math.cos(a)).toFixed(1)} ${(w * Math.sin(a)).toFixed(1)}`); }
    else if (k !== 'label') {
      const W2 = Math.max(0, w), H2 = Math.max(0, h);
      for (const [a, v] of [['x', -W2 / 2], ['y', -H2 / 2], ['width', W2], ['height', H2], ['rx', k === 'num' ? H2 / 2 : 4]]) s.setAttribute(a, v);
      const fh = Math.max(0, H2 * Math.min(1, f)); el.f.setAttribute('x', -W2 / 2); el.f.setAttribute('width', W2); el.f.setAttribute('y', H2 / 2 - fh); el.f.setAttribute('height', fh); el.f.setAttribute('rx', 3);
      if (el.n.grey != null) s.style.fill = `rgb(${el.n.grey},${el.n.grey},${el.n.grey})`;
    }
  }
  wire(e) {
    const a = this.at.get(e.l.a), b = this.at.get(e.l.b); if (!a || !b) { e.p.setAttribute('opacity', 0); return; }
    const A = a.now, B = b.now, x1 = A.x + (a.k === 'tag' ? A.w : A.w / 2), y1 = A.y, x2 = B.x - (b.k === 'tag' ? 0 : B.w / 2) - 2, y2 = B.y, m = (x1 + x2) / 2;
    e.p.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}C${m.toFixed(1)} ${y1.toFixed(1)} ${m.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    e.p.setAttribute('opacity', (e.o * Math.min(A.o, B.o)).toFixed(3));
  }
}

/* ── shorthand for things ── */
const cell = (id, x, y, t, o = {}) => ({ id, k: 'cell', x, y, t, ...o });
const num = (id, x, y, t, o = {}) => ({ id, k: 'num', x, y, t, w: 44, h: 28, ...o });
const box = (id, x, y, w, h, o = {}) => ({ id, k: 'box', x, y, w, h, ...o });
const tag = (id, x, y, t, o = {}) => ({ id, k: 'tag', x, y, t, w: 26 + String(t).length * 8.4, ...o });
const label = (id, x, y, t, c = '') => ({ id, k: 'label', x, y, t, c });
const cross = (id, x, y) => ({ id, k: 'x', x, y });
const own = (a, b) => ({ a, b }), loan = (a, b) => ({ a, b, c: 'loan' });
const pickOne = a => a[Math.floor(Math.random() * a.length)];

/* ══════════════════════════════ the thirteen figures ══
   ready   the state to begin from
   py, rs  state -> { nodes, links, H, cap, line }. rs also gets the key of the chosen version and its verdict
   demo    what plays by itself: change the state, call go(), wait()
   tools   the buttons (and one text box, two sliders) */
const T = {};

/* 1 ── a training loop. weights are bars; train as long as you like */
T.checkpoint = {
  hint: 'Keep training, and watch the best.',
  ready: () => ({ w: [.2, .7], ep: 3, best: false }),
  draw(s, shared, dotted) {
    const list = (id, v, y) => [box(id, 285, y, 130, 74), ...v.map((x, i) => cell(id + i, 254 + i * 62, y, x.toFixed(1), { w: 54, h: 62, f: x / 10, c: x > 5 ? 'hot' : '' }))];
    const nodes = [label('ep', 8, 16, 'epoch ' + s.ep), tag('weights', 8, shared ? 62 : 58, 'weights'), ...list('A', s.w, shared ? 86 : 58)], links = [own('weights', 'A')];
    if (s.best) { nodes.push(tag('best', 8, shared ? 112 : 150, 'best'), ...(shared ? [] : list('B', [.2, .7], 150).map(n => ({ ...n, from: { y: n.y - 92 } })))); links.push(shared ? { a: 'best', b: 'A', c: dotted ? 'loan' : 'own' } : own('best', 'B')); }
    return { nodes, links, H: 196 };
  },
  py(s) { return { ...this.draw(s, true), line: s.ep === 3 ? (s.best ? 2 : 1) : 3, cap: !s.best ? 'One list, one name.' : s.ep === 3 ? 'best is a second name for the same list.' : `Epoch ${s.ep} changed the list, and best changed with it.` }; },
  rs(s, k) {
    if (k === '2') return { ...this.draw(s, false), line: s.ep === 3 ? (s.best ? 3 : 2) : 4, cap: !s.best ? 'One list, one owner.' : s.ep === 3 ? 'clone made a second list, and best owns it.' : `Epoch ${s.ep} changed one list. The best is still the best.` };
    const d = this.draw({ w: [.2, .7], ep: 3, best: true }, true, true), y = 62;
    if (k === '0') return { ...d, nodes: d.nodes.map(n => n.id === 'weights' ? { ...n, c: 'gone' } : n).concat(cross('x', 124, y)), links: [own('best', 'A')], cap: 'The list has moved to best. The name weights has nothing behind it, so line 4 is refused.' };
    return { ...d, nodes: d.nodes.concat(cross('x', 200, 40)), cap: 'The list is on loan to best (dotted), so weights may not change it while the loan is out.' };
  },
  async demo(s, c) { await c.wait(900); s.best = true; c.go(); await c.wait(1500); s.ep = 4; s.w = [9.9, .7]; c.go(); },
  tools: c => [['Train one more epoch', s => { s.best = true; s.ep++; s.w = [Math.random() * 9.9, Math.random() * 9.9]; c.go(); }], ['Start again', () => c.replay()]],
};

/* 2 ── an iterator is a queue of values that can only be taken */
T.average = {
  hint: 'Press sum and count in any order, more than once.',
  ready: () => ({ got: {}, sum: null, count: null, gone: false, last: '' }),
  draw(s, copies) {
    const V = [20, 22, 24], nodes = [tag('readings', 8, 34, 'readings', { c: s.gone && copies ? 'gone' : '' }), box('tube', 268, 34, 200, 46), label('ls', 60, 98, 'sum', 'mid'), label('lc', 268, 98, 'count', 'mid'), box('S', 60, 138, 104, 58), box('C', 268, 138, 200, 58),
      label('rs', 60, 190, s.sum == null ? '' : String(s.sum), 'mid big'), label('rc', 268, 190, s.count == null ? '' : String(s.count), 'mid big ' + (s.count === 0 ? 'bad' : ''))];
    V.forEach((v, i) => {
      const g = s.got[i], home = { x: 206 + i * 62, y: 34 }, S = { x: 27 + i * 33, y: 138, w: 31 }, C = { x: 206 + i * 62, y: 138 };
      if (copies && s.sum != null) nodes.push(num('c' + i, S.x, S.y, v, { w: 31, c: 'copy', from: { ...home, o: 0 } }));
      nodes.push(num('v' + i, 0, 0, v, g === 'S' && !copies ? S : g === 'C' ? C : home));
    });
    return { nodes, links: [own('readings', 'tube')], H: 206 };
  },
  py(s) { return { ...this.draw(s, false), line: { sum: 3, count: 4 }[s.last] || 1, cap: s.last === 'sum' ? (s.empty ? 'sum found nothing left, and answers 0.' : 'sum took every value out.') : s.last === 'count' ? (s.count ? 'count took every value out.' : 'count found nothing left, and answers 0. No error.') : 'Three values wait in readings. They can be taken once.' }; },
  rs(s, k) {
    if (k === '11') return { ...this.draw(s, false), cap: s.last ? 'by_ref lends readings out and gets it back empty. Same answers as Python, because you asked.' : 'Three values wait in readings.' };
    if (k === '02' || k === '12') return { ...this.draw(s.gone ? { ...s, got: { 0: 'C', 1: 'C', 2: 'C' }, count: 3 } : s, true), cap: s.over ? 'count has taken readings itself. Using it after that would not build.' : s.last === 'count' ? 'count took the originals. All three were there.' : s.last === 'sum' ? 'sum took a copy. The originals have not moved.' : 'Three values wait in readings.' };
    const d = this.draw({ got: { 0: 'S', 1: 'S', 2: 'S' }, sum: 66, count: null, gone: true }, false);
    d.nodes[0].c = 'gone'; d.nodes.push(cross('x', 268, 138));
    return { ...d, cap: k === '01' ? 'by_ref wants to change readings, and readings was not declared mut.' : 'readings moved into sum and is gone. There is nothing to hand to count, so line 7 is refused.' };
  },
  async take(s, c, who) {
    s.over = s.gone; s.last = who; const free = [0, 1, 2].filter(i => !s.got[i]); s.empty = !free.length; if (who === 'count') s.gone = true;
    s[who] = 0; for (const i of free) { s.got[i] = who === 'sum' ? 'S' : 'C'; s[who] += who === 'sum' ? [20, 22, 24][i] : 1; c.go(300); await c.wait(330); }
    c.go();
  },
  async demo(s, c) { await c.wait(700); await this.take(s, c, 'sum'); await c.wait(1100); await this.take(s, c, 'count'); },
  tools: c => [['sum', s => T.average.take(s, c, 'sum')], ['count', s => T.average.take(s, c, 'count')], ['Fill it up again', s => { Object.assign(s, T.average.ready()); c.go(); }]],
};

/* 3 ── sorting your own copy, or somebody else's list */
T.median = {
  hint: 'Call it with other laps.',
  ready: () => ({ laps: [71, 64, 90], step: 0 }),
  draw(s, copy, how) {
    const at = i => 172 + i * 66, order = s.laps.map((v, i) => i).sort((a, b) => s.laps[a] - s.laps[b]), pos = i => s.step >= 2 ? order.indexOf(i) : i, nodes = [tag('laps', 8, 40, 'laps'), box('L', 238, 40, 208, 52)], links = [own('laps', 'L')];
    const first = copy || s.step < 2 ? 0 : order[0];
    s.laps.forEach((v, i) => nodes.push(num('v' + i, at(copy ? i : pos(i)), 40, v, { w: 52, h: 34, c: s.step >= 4 && i === first ? (first === 0 ? 'good' : 'hot') : !copy && s.step === 3 && pos(i) === 1 ? 'good' : '' })));
    if (s.step >= 1 && s.step < 4) {
      nodes.push(tag('xs', 8, 116, 'xs')); links.push({ a: 'xs', b: copy ? 'K' : 'L', c: how || 'own' });
      if (copy) { nodes.push(box('K', 238, 116, 208, 52, { from: { y: 40 } })); s.laps.forEach((v, i) => nodes.push(num('k' + i, at(pos(i)), 116, v, { w: 52, h: 34, c: s.step === 3 && pos(i) === 1 ? 'good' : 'copy', from: { x: at(i), y: 40 } }))); }
    }
    nodes.push(label('m', 8, 176, s.step >= 3 ? 'median ' + s.laps[order[1]] : '', 'big'), label('l', 200, 176, s.step >= 4 ? 'lap 1: ' + s.laps[first] : '', 'big ' + (first ? 'bad' : '')));
    return { nodes, links, H: 194, wrong: first !== 0 };
  },
  py(s) { const d = this.draw(s, false); return { ...d, line: [5, 1, 2, 3, 7][s.step], cap: ['Laps in the order they were run.', 'xs is a second name for laps.', 'xs.sort() sorts the one list there is.', 'The median is right.', d.wrong ? 'But the first lap is no longer the first lap.' : 'These laps happened to be led by the fastest, so nobody notices. This time.'][s.step] }; },
  rs(s, k, v) {
    if (v.is === 'right') return { ...this.draw(s, true), cap: ['Laps in the order they were run.', 'median gets a copy and owns it.', 'It sorts its own list.', 'The median is right.', 'The copy is gone and the laps were never touched.'][s.step] };
    if (v.is === 'wrong') { const d = this.draw(s, false, 'loan'); return { ...d, cap: ['Laps in the order they were run.', 'xs is a loan for writing: &mut.', 'The loan allows the sort.', 'The median is right.', d.wrong ? 'Python’s bug, with mut written on it three times.' : 'These laps were led by the fastest, so nothing shows.'][s.step] }; }
    const d = this.draw({ laps: [71, 64, 90], step: 1 }, false, 'loan'); d.nodes.push(cross('x', 238, 84));
    return { ...d, cap: /^0/.test(k) ? 'xs is a loan for reading (dotted). Sorting would write, so it is refused.' : 'What the caller hands over and what the function asks for do not match.' };
  },
  async demo(s, c) { for (let i = 1; i < 5; i++) { await c.wait(i === 1 ? 700 : 1150); s.step = i; c.go(620); } },
  tools: c => [['New laps', async s => { s.step = 0; s.laps = [0, 0, 0].map(() => 60 + Math.floor(Math.random() * 40)); while (new Set(s.laps).size < 3) s.laps = s.laps.map(() => 60 + Math.floor(Math.random() * 40)); c.go(); await T.median.demo(s, c); }], ['Replay', () => c.replay()]],
};

/* 4 ── walking a queue that gets shorter under your feet */
T.queue = {
  hint: 'Press a job to turn it good or bad, then run it.',
  ready: () => ({ jobs: ['ok', 'bad', 'bad', 'ok'], sim: null, n: 0 }),
  sims(jobs, mode) {
    const list = jobs.map((t, i) => ({ t, i })), out = [], snap = (at, cap, x = {}) => out.push({ list: list.slice(), at, cap, seen: new Set(seen), ...x }), seen = new Set(), n = list.length;
    if (mode === 'retain') { const keep = []; snap(-1, 'retain asks about every job.'); list.forEach((j, i) => { seen.add(j.i); if (j.t === 'ok') keep.push(j); out.push({ list: list.slice(), at: i, cap: j.t === 'ok' ? 'Keep.' : 'Mark for removal.', seen: new Set(seen), dim: list.slice(0, i + 1).filter(q => q.t === 'bad') }); }); out.push({ list: keep, at: -1, cap: 'Every job was looked at. No bad ones left.', seen, end: true }); return out; }
    snap(-1, mode === 'py' ? 'The loop keeps a counter, starting at 0.' : `The range 0..${n} is fixed before the loop begins.`);
    for (let i = 0; mode === 'py' ? i < list.length : i < n; i++) {
      if (i >= list.length) { snap(i, `Job ${i} does not exist any more. The program stops.`, { crash: true, end: true }); return out; }
      const j = list[i]; seen.add(j.i); snap(i, `Counter at ${i}: this job is ${j.t}.`);
      if (j.t === 'bad') { const at = mode === 'py' ? list.findIndex(q => q.t === 'bad') : i; list.splice(at, 1); snap(i, 'Remove it, and the rest move up one.'); }
    }
    const left = list.filter(q => q.t === 'bad'), un = left.filter(q => !seen.has(q.i)).length; snap(-1, left.length ? (un ? 'Done, and a bad job is still here. The counter stepped over it.' : 'Done, and a bad job is still here.') : 'Done. This order of jobs hides the bug.', { end: true, bad: left.length }); return out;
  },
  draw(s, mode) {
    const f = s.sim ? this.sims(s.jobs, mode) : [{ list: s.jobs.map((t, i) => ({ t, i })), at: -1, cap: s.jobs.length + ' jobs in the queue.', seen: new Set() }], m = f[Math.min(s.n, f.length - 1)], gap = Math.min(80, 340 / Math.max(4, s.jobs.length)), x = i => 28 + gap / 2 + i * gap;
    const nodes = [box('q', 190, 66, 364, 62)];
    s.jobs.forEach((_, i) => nodes.push(label('i' + i, x(i), 118, i, 'mid dim')));
    m.list.forEach((j, p) => nodes.push(cell('j' + j.i, x(p), 66, j.t, { w: gap - 10, h: 40, c: (j.t === 'bad' ? 'hot' : 'good') + ((m.dim || []).some(q => q.i === j.i) ? ' gone' : ''), press: s.press && (() => s.press(j.i)), say: `Job ${j.i}: ${j.t}. Press to change it` })));
    nodes.push({ id: 'ptr', k: 'ptr', x: m.at < 0 ? x(0) : x(m.at), y: 22, t: m.at < 0 ? '' : m.at, o: m.at < 0 ? 0 : 1, c: m.crash ? 'hot' : '' });
    if (m.crash) nodes.push(cross('x', x(m.at), 66));
    return { nodes, links: [], H: 132, cap: m.cap, len: f.length };
  },
  py(s) { return this.draw(s, 'py'); },
  rs(s, k) {
    if (k === '1') return this.draw(s, 'index'); if (k === '2') return this.draw(s, 'retain');
    const d = this.draw({ jobs: ['ok', 'bad', 'bad', 'ok'], n: 0 }, 'py');
    return { ...d, nodes: d.nodes.filter(n => !/^(i\d|ptr)/.test(n.id)).concat(tag('loop', 40, 118, 'for loop'), tag('rem', 210, 118, 'remove'), cross('x', 316, 100)), links: [{ a: 'loop', b: 'q', c: 'loan' }].slice(1), H: 140, cap: 'The loop has the queue on loan for reading. remove needs it for writing, and has to wait until the loop is over.' };
  },
  async run(s, c) { s.sim = true; s.n = 0; c.go(); const len = Math.max(...['py', 'index', 'retain'].map(m => this.sims(s.jobs, m).length)); for (let i = 1; i < len; i++) { await c.wait(950); s.n = i; c.go(); } },
  async demo(s, c) { await c.wait(600); await this.run(s, c); },
  tools: c => { c.s.press = i => c.start(() => { const s = c.s; s.sim = null; s.n = 0; s.jobs[i] = s.jobs[i] === 'ok' ? 'bad' : 'ok'; c.go(); }); return [['Run it', s => T.queue.run(s, c)], ['Shuffle', s => { s.sim = null; s.n = 0; s.jobs = s.jobs.map(() => pickOne(['ok', 'bad'])); c.go(); }]]; },
};

/* 5 ── press a cell; see how many rows change */
T.grid = {
  hint: 'Press any cell.',
  ready: () => ({ on: {}, col: {}, last: null }),
  draw(s, k) {
    const nodes = [], links = [], shared = k !== '3', X = c => 26 + c * 38, Y = r => 34 + r * 46, M = c => 268 + c * 38;
    for (let r = 0; r < 3; r++) {
      const live = k === 'py' || k === '3' || k === '1' || r === 0;
      nodes.push(box('g' + r, 64, Y(r), 118, 38, { c: live ? '' : 'gone' }));
      for (let c = 0; c < 3; c++) {
        const v = shared ? s.col[c] : s.on[r + '' + c], can = s.press && (k === 'py' || k === '3');
        nodes.push(cell(`c${r}${c}`, X(c), Y(r), live ? (v ? 1 : 0) : '', { w: 32, h: 30, c: v ? (s.last === `${r}${c}` ? 'good' : 'hot') : live ? '' : 'gone', press: can ? () => s.press(r, c, !v) : null, say: `Row ${r + 1}, column ${c + 1}: ${v ? 1 : 0}. Press to change it` }));
      }
      if (!live) nodes.push(cross('x' + r, 150, Y(r)));
    }
    for (let r = 0; r < (shared ? 1 : 3); r++) {
      const y = shared ? Y(1) : Y(r); nodes.push(box('m' + r, 306, y, 118, 38, { from: { y: Y(1) } }));
      for (let c = 0; c < 3; c++) { const v = shared ? s.col[c] : s.on[r + '' + c]; nodes.push(num(`m${r}${c}`, M(c), y, v ? 1 : 0, { w: 32, h: 28, c: v ? 'good' : '', from: { y: Y(1) } })); }
    }
    for (let r = 0; r < 3; r++) if (k === 'py' || k === '3' || k === '1' || r === 0) links.push({ a: 'g' + r, b: 'm' + (shared ? 0 : r), c: k === '1' || k === '2' ? 'loan' : 'own' });
    nodes.push(label('lg', 64, 170, 'the grid', 'mid dim'), label('lm', 306, 170, 'in memory', 'mid dim'));
    return { nodes, links, H: 180 };
  },
  py(s) { return { ...this.draw(s, 'py'), line: s.last ? 4 : 2, cap: s.last ? 'You changed one cell. The grid holds one row three times, so three cells changed.' : 'A grid of three rows, and one row in memory.' }; },
  rs(s, k) { const d = this.draw(k === '3' ? s : { on: {}, col: {}, last: null }, k); return { ...d, cap: { 0: 'The first place took the row. There is nothing left for the other two.', 1: 'Three loans for reading are fine, until the program wants to write through one.', 2: 'One loan for writing is out. A second is refused, and so is a third.', 3: s.last ? 'You changed one cell, and one cell changed.' : 'Three rows, each with one owner.' }[k] }; },
  async demo(s, c) { await c.wait(900); s.on = { '00': true }; s.col = { 0: true }; s.last = '00'; c.go(); },
  tools: c => { /* the same line of code in both languages: grid[r][q] = v */ c.s.press = (r, q, v) => c.start(() => { const s = c.s; s.on[r + '' + q] = v; s.col[q] = v; s.last = r + '' + q; c.go(260); }); return [['Clear the grid', s => { s.on = {}; s.col = {}; s.last = null; c.go(); }]]; },
};

/* 6 ── a lift you can call */
T.lift = {
  hint: 'Press the lift buttons yourself.',
  ready: () => ({ n: 0, made: 0, over: false, to: { py: 1, rs: 1 }, hit: 0 }),
  draw(s, side, mine) {
    const Y = f => 146 - (f - 1) * 50, floor = s.to[side], nodes = [box('shaft', 338, 96, 54, 156)];
    [1, 2, 3].forEach(f => nodes.push(label('f' + f, 298, Y(f), f, 'mid dim')));
    nodes.push(cell('car', 338, Y(floor), '', { w: 42, h: 44, c: s.hit ? (floor === s.hit ? 'good' : 'hot') : 'solid' }));
    [1, 2, 3].forEach(b => { if (s.made >= b) { nodes.push(num('b' + b, 30, Y(b), b, { w: 40, h: 40, c: s.hit === b ? 'solid' : '', press: s.press && (side === 'py' || mine) ? () => s.press(b) : null, say: 'Lift button ' + b })); nodes.push(label('p' + b, 60, Y(b), mine ? 'n = ' + b : 'n', '')); } });
    if (!mine && s.n) nodes.push(cell('n', 204, 96, 'n = ' + s.n, { w: 74, h: 38 }));
    const links = mine ? [] : [1, 2, 3].filter(b => s.made >= b && s.n).map(b => ({ a: 'k' + b, b: 'n', c: s.hit === b ? 'own' : 'loan' }));
    if (!mine) [1, 2, 3].forEach(b => { if (s.made >= b) nodes.push({ id: 'k' + b, k: 'box', x: 74, y: Y(b), w: 2, h: 2, c: 'nil' }); });
    return { nodes, links, H: 192 };
  },
  py(s) { return { ...this.draw(s, 'py', false), line: s.hit ? 6 : 3, cap: !s.over ? 'Each button is told to look at n when it is pressed.' : !s.hit ? 'The loop is over, and n stopped at 3.' : s.hit === 3 ? 'Button 3 looks up n and finds 3. Right, by luck.' : `Button ${s.hit} looks up n, finds 3, and takes you to floor 3.` }; },
  rs(s, k) {
    if (k === '1') return { ...this.draw(s, 'rs', true), cap: !s.over ? 'move puts a copy of n inside each button.' : !s.hit ? 'The loop is over. Every button has its own n.' : `Button ${s.hit} goes to floor ${s.hit}.` };
    const d = this.draw({ n: 3, made: 3, to: { rs: 1 } }, 'rs', false);
    return { ...d, nodes: d.nodes.map(n => n.id === 'n' ? { ...n, t: 'n', c: 'gone' } : n).concat(cross('x', 204, 96)), cap: 'Every turn of the loop throws its n away. The buttons would be left holding loans of something that is gone.' };
  },
  async press(s, c, b) { s.hit = 0; c.go(150); await c.wait(160); s.hit = b; s.to = { py: 3, rs: b }; c.go(900); },
  async demo(s, c) { for (let i = 1; i < 4; i++) { await c.wait(600); s.n = i; s.made = i; c.go(); } await c.wait(700); s.over = true; c.go(); await c.wait(900); await this.press(s, c, 1); await c.wait(1700); await this.press(s, c, 2); },
  tools: c => { c.s.press = b => c.start(() => { Object.assign(c.s, { n: 3, made: 3, over: true }); return T.lift.press(c.s, c, b); }); return [1, 2, 3].map(b => ['Floor ' + b, () => { Object.assign(c.s, { n: 3, made: 3, over: true }); return T.lift.press(c.s, c, b); }]); },
};

/* 7 ── images you are done with, and images Python thinks you are not */
T.header = {
  hint: 'Read a few more images.',
  ready: () => ({ n: 0, busy: false }),
  draw(s, keeps) {
    const nodes = [box('fn', 72, 78, 128, 122, { c: s.busy ? '' : 'gone' }), label('lf', 72, 28, 'header()', 'mid dim')], X = i => 166 + (i % 4) * 50, Y = i => 50 + Math.floor(i / 4) * 60;
    for (let i = 0; i < s.n; i++) {
      const inside = s.busy && i === s.n - 1, x = inside ? 72 : X(i), y = inside ? 84 : Y(i);
      if (inside || keeps) nodes.push(box('im' + i, x, y, inside ? 92 : 44, inside ? 84 : 52, { c: inside ? 'solid' : 'hot', from: { x: 72, y: 84, w: 20, h: 20 } }));
      nodes.push(num('hd' + i, inside ? x - 34 : x - (keeps ? 14 : 0), inside ? y - 33 : y - (keeps ? 17 : 0), '', { w: 12, h: 9, c: 'good', from: { x: 38, y: 51 } }));
    }
    const done = s.busy ? s.n - 1 : s.n;
    nodes.push(label('tot', 262, 164, keeps ? done * 100 + ' MB held' : done * 4 + ' bytes held', 'mid big ' + (keeps && done ? 'bad' : '')));
    return { nodes, links: [], H: 182 };
  },
  py(s) { return { ...this.draw(s, true), line: s.busy ? 5 : s.n ? 6 : null, cap: s.busy ? 'The function reads 100 MB to get at four bytes (green).' : !s.n ? 'Nothing has been read yet.' : s.n > 1 ? `${s.n * 4} bytes wanted, and ${s.n} whole images kept alive for them.` : 'The view holds on to the image, so the image stays.' }; },
  rs(s, k) {
    if (k === '21') return { ...this.draw(s, false), cap: s.busy ? 'The function reads 100 MB to get at four bytes (green).' : !s.n ? 'Nothing has been read yet.' : 'The four bytes were copied out. The image was freed when the function returned.' };
    return { nodes: [box('fn', 72, 78, 128, 122, { c: 'gone' }), label('lf', 72, 28, 'header()', 'mid dim'), box('im0', 72, 84, 92, 84, { c: 'gone' }), tag('h', 220, 84, 'h'), cross('x', 166, 84)], links: [], H: 182, cap: { '10': 'The image is freed when the function returns, so h would point at nothing.', '00': 'h would be borrowed from something. The compiler asks from what.', '01': 'The bytes are copied, but the signature still promises a loan.' }[k] || 'What the function returns is not what its signature promises.' };
  },
  async read(s, c) { if (s.n >= 8) s.n = 0; s.n++; s.busy = true; c.go(); await c.wait(1100); s.busy = false; c.go(700); },
  async demo(s, c) { await c.wait(500); await this.read(s, c); },
  tools: c => [['Read an image', s => T.header.read(s, c)], ['Read eight', async s => { s.n = 0; s.busy = false; c.go(); for (let i = 0; i < 8; i++) { s.n++; s.busy = true; c.go(200); await c.wait(300); s.busy = false; c.go(250); await c.wait(180); } }], ['Start again', () => c.replay()]],
};

/* 8 ── cut your own address */
T.path = {
  hint: 'Type an address of your own, with or without a question mark.',
  ready: () => ({ url: '/index.html', step: 0 }),
  draw(s, mode) {
    const u = s.url, n = u.length, g = Math.min(26, 356 / Math.max(n, 1)), x = i => 190 - n * g / 2 + g * (i + .5), at = u.indexOf('?'), cut = at >= 0 ? at : mode === 'py' ? Math.max(0, n - 1) : n, nodes = [];
    [...u].forEach((ch, i) => { const off = s.step >= 2 && i >= cut && !(mode === 'unwrap' && at < 0); nodes.push(cell('c' + i, x(i), off ? 104 : 62, ch, { w: g - 3, h: 32, r: off ? 14 : 0, o: off ? .55 : 1, c: off ? 'hot' : s.step >= 2 ? 'good' : ch === '?' ? 'solid' : '' })); });
    const edge = i => 190 - n * g / 2 + g * i, found = s.step >= 1;
    if (found) nodes.push({ id: 'ptr', k: 'ptr', x: s.step < 2 && at < 0 ? edge(0) - 6 : edge(cut), y: 28, t: mode === 'py' ? (at < 0 ? -1 : at) : at < 0 ? 'None' : `Some(${at})`, c: at < 0 && mode !== 'opt' ? 'hot' : '', from: { x: edge(0) } });
    const crash = mode === 'unwrap' && at < 0 && s.step >= 2;
    if (crash) nodes.push(cross('x', 190, 104));
    nodes.push(label('out', 190, 150, s.step >= 2 ? (crash ? 'the program stops' : u.slice(0, cut) || '(empty)') : '', 'mid big ' + (crash || mode === 'py' && at < 0 ? 'bad' : '')));
    return { nodes, links: [], H: 168, at, n };
  },
  py(s) { const d = this.draw(s, 'py'); return { ...d, line: 2, cap: s.step === 0 ? 'Where is the question mark?' : d.at >= 0 ? (s.step === 1 ? `find says ${d.at}.` : `Everything before ${d.at} is kept.`) : s.step === 1 ? 'There is none, and find says −1.' : 'As an index, −1 counts from the end. It cuts off the last letter.' }; },
  rs(s, k) {
    if (k === '0') return { nodes: [box('o', 100, 62, 150, 56), num('v', 100, 62, 'Some or None', { w: 126, h: 32 }), box('slot', 286, 62, 120, 44, { c: 'gone' }), label('st', 286, 62, 'a number', 'mid dim'), cross('x', 200, 62), label('lo', 100, 112, 'what find returns', 'mid dim'), label('ls', 286, 112, 'what [..end] takes', 'mid dim')], links: [], H: 168, cap: 'find returns a box that may be empty. A box is not a number, so it does not fit.' };
    const m = k === '1' ? 'unwrap' : 'opt', d = this.draw(s, m);
    return { ...d, cap: s.step === 0 ? 'Where is the question mark?' : d.at >= 0 ? (s.step === 1 ? `find says Some(${d.at}).` : `Everything before ${d.at} is kept.`) : s.step === 1 ? 'There is none, and find says None.' : m === 'opt' ? 'None, so use the whole length. Nothing is lost.' : 'unwrap was promised a number and got None.' };
  },
  async run(s, c) { s.step = 0; c.go(200); await c.wait(500); s.step = 1; c.go(); await c.wait(1300); s.step = 2; c.go(700); },
  async demo(s, c) { await this.run(s, c); },
  tools: c => [{ text: '/index.html', name: 'Address', max: 18, clean: t => t.replace(/[^\x21-\x7e]/g, ''), set: (s, t) => { s.url = t; return T.path.run(s, c); } }, ['/search?q=rust', s => { s.url = '/search?q=rust'; return T.path.run(s, c); }], ['/index.html', s => { s.url = '/index.html'; return T.path.run(s, c); }]],
};

/* 9 ── nothing, or nought */
T.retries = {
  hint: 'Make the three calls.',
  ready: () => ({ v: 0, step: 0 }),
  draw(s, py) {
    const none = s.v == null, t = py ? (none ? 'None' : s.v) : none ? 'None' : `Some(${s.v})`, repl = py ? !s.v : none, n = s.step >= 2 ? (repl ? 3 : s.v) : 0, bad = py && s.v === 0;
    const nodes = [label('lc', 8, 16, `connect(${none ? '' : s.v})`), box('gate', 190, 62, 128, 60), label('q', 190, 104, py ? 'is it truthy?' : 'is there a value?', 'mid dim'),
      num('v', s.step === 0 ? 60 : s.step === 1 ? 190 : repl ? 190 : 320, s.step >= 2 && repl ? 134 : 62, t, { w: py ? 56 : 82, h: 32, c: s.step >= 2 && repl ? 'gone' : '' })];
    if (s.step >= 2 && repl) nodes.push(num('d', 320, 62, 3, { w: 56, h: 32, c: bad ? 'hot' : 'good', from: { x: 190 } }));
    nodes.push(label('lt', 8, 176, 'tries', 'dim'), num('t0', 74, 176, '', { w: 18, h: 18, c: s.step >= 2 ? 'solid' : 'gone' }));
    for (let i = 1; i <= n; i++) nodes.push(num('t' + i, 74 + i * 30, 176, '', { w: 18, h: 18, c: bad ? 'hot' : 'good', from: { x: 74 } }));
    return { nodes, links: [], H: 194, repl };
  },
  py(s) { const d = this.draw(s, true); return { ...d, line: s.step ? 2 : [7, 6, 5][s.v == null ? 1 : s.v ? 2 : 0], cap: s.step === 0 ? (s.v === 0 ? 'The caller says: no retries.' : s.v == null ? 'The caller says nothing.' : `The caller says: ${s.v} retries.`) : s.step === 1 ? 'or asks whether the value is truthy.' : s.v === 0 ? '0 is not, so it is thrown away for a 3. Three retries nobody wanted.' : s.v == null ? 'None is not, so it becomes 3. Right.' : `${s.v} is, so it stays.` }; },
  rs(s, k) {
    if (k !== '2') { const d = this.draw({ v: 5, step: 1 }, false); return { ...d, nodes: d.nodes.map(n => n.id === 'q' ? { ...n, t: 'true or false?' } : n).concat(cross('x', 190, 22)), cap: 'This place takes true or false. An Option is neither, so nothing gets through.' }; }
    return { ...this.draw(s, false), cap: s.step === 0 ? (s.v === 0 ? 'The caller says: no retries.' : s.v == null ? 'The caller says nothing.' : `The caller says: ${s.v} retries.`) : s.step === 1 ? 'unwrap_or asks whether there is a value.' : s.v == null ? 'There is none, so it becomes 3. Right.' : `There is one, so it stays: ${s.v}.` };
  },
  async run(s, c, v) { s.v = v; s.step = 0; c.go(200); await c.wait(900); s.step = 1; c.go(); await c.wait(1100); s.step = 2; c.go(650); },
  async demo(s, c) { await this.run(s, c, 0); },
  tools: c => [['connect(5)', s => T.retries.run(s, c, 5)], ['connect()', s => T.retries.run(s, c, null)], ['connect(0)', s => T.retries.run(s, c, 0)]],
};

/* 10 ── numbers are round, text is square */
T.banned = {
  hint: 'Send somebody else to the door.',
  ready: () => ({ id: 1042, step: 0 }),
  draw(s, listNum, idText) {
    const L = [1042, 2071], hit = listNum !== idText ? L.indexOf(s.id) : -1, last = hit >= 0 ? hit : 1, p = Math.min(s.step, last + 1), end = s.step > last + 1, blocked = end && hit >= 0, Q = v => `"${v}"`;
    const nodes = [label('ll', 292, 18, 'banned', 'mid dim'), box('li', 292, 86, 130, 112)];
    L.forEach((v, i) => nodes.push((listNum ? num : cell)('l' + i, 292, 60 + i * 52, listNum ? v : Q(v), { w: 92, h: 34, c: blocked && i === hit ? 'good' : '' })));
    const pos = p === 0 ? [60, 86] : end && !blocked ? [120, 172] : [164, 60 + (p - 1) * 52];
    nodes.push((idText ? cell : num)('u', pos[0], pos[1], idText ? Q(s.id) : s.id, { w: 82, h: 34, c: blocked ? 'good' : end ? (L.includes(s.id) ? 'hot' : 'good') : 'solid' }));
    if (p > 0 && !end) nodes.push(label('cmp', 217, 60 + (p - 1) * 52, hit === p - 1 ? '=' : '≠', 'mid big'));
    nodes.push(label('out', 292, 172, end ? (blocked ? 'blocked' : 'welcome back') : '', 'mid big ' + (end && !blocked && L.includes(s.id) ? 'bad' : '')));
    return { nodes, links: [], H: 194, end, blocked, p };
  },
  py(s) { const d = this.draw(s, false, false), ban = [1042, 2071].includes(s.id); return { ...d, line: s.step ? (d.end ? 7 : 4) : 2, cap: !s.step ? `User ${s.id}, a number (round), is at the door.` : !d.end ? 'A number and a piece of text (square) are never equal, whatever they say.' : ban ? 'No match, no error, and a banned user is in.' : 'Not on the list, so this one is right.' }; },
  rs(s, k, v) {
    if (v.is === 'no') { const both = k === '11', d = this.draw({ id: 1042, step: 1 }, both, both); return { ...d, nodes: d.nodes.filter(n => n.id !== 'cmp' && n.id !== 'out').concat(cross('x', 217, 60)), cap: both ? 'Now the list is numbers and the user is text. Refused again, the other way round.' : 'A number against text. The question itself is refused.' }; }
    const d = this.draw(s, k === '10', k === '01'); return { ...d, cap: !s.step ? (k === '01' ? 'The number is written out as text first.' : 'The list holds numbers, like the database.') : !d.end ? 'Same kind of thing, so they can be compared.' : d.blocked ? 'A match. Blocked.' : 'Not on the list. Welcome.' };
  },
  async run(s, c, id) { s.id = id; s.step = 0; c.go(250); for (let i = 1; i < 4; i++) { await c.wait(1100); s.step = i; c.go(); } },
  async demo(s, c) { await this.run(s, c, 1042); },
  tools: c => [1042, 2071, 3000].map(i => ['User ' + i, s => T.banned.run(s, c, i)]),
};

/* 11 ── a coin sorter with a slot missing */
T.order = {
  hint: 'Drop another order in.',
  ready: () => ({ st: 2, step: 0 }),
  draw(s, slots, floor) {
    const N = ['Paid', 'Shipped', 'Refunded'], R = ['being packed', 'on its way', 'refunded'], Y = i => 66 + i * 46, nodes = [], hit = slots.findIndex(q => q === s.st || q === '_'), end = hit < 0 ? slots.length : hit, p = Math.min(s.step, end + 1), fell = p > end;
    slots.forEach((q, i) => nodes.push(box('s' + i, 84, Y(i), 132, 34, { c: p === i + 1 && !(fell && i === hit) ? 'solid2' : '' }), label('sl' + i, 84, Y(i), q === '_' ? '_' : N[q], 'mid dim'), box('r' + i, 290, Y(i), 150, 34, { c: fell && i === hit ? 'good' : '' }), label('rl' + i, 290, Y(i), q === '_' ? 'somewhere' : R[q], 'mid')));
    if (floor) nodes.push(label('fl', 190, 196, fell && hit < 0 ? 'Your order is None' : '', 'mid big bad'));
    const y = p === 0 ? 20 : fell ? (hit < 0 ? 166 : Y(hit)) : Y(p - 1), x = fell && hit >= 0 ? 187 : 84;
    nodes.push(num('coin', x, y, fell && hit >= 0 ? '' : N[s.st], { w: fell && hit >= 0 ? 26 : 96, h: 26, r: 0, c: fell && hit < 0 ? 'hot' : 'solid' }));
    return { nodes, links: [], H: 212, fell, hit };
  },
  py(s) { const d = this.draw(s, [0, 1], true); return { ...d, line: d.fell ? (d.hit < 0 ? 9 : 6 + d.hit) : s.step ? 5 + s.step : 5, cap: !d.fell ? 'The status is tried against each case in turn.' : d.hit < 0 ? 'No case fits. It falls out of the bottom as None, and nothing complains.' : 'A case fits, and the customer gets a proper answer.' }; },
  rs(s, k) {
    if (k === '0') { const d = this.draw({ st: 2, step: 0 }, [0, 1], false); return { ...d, nodes: d.nodes.filter(n => n.id !== 'coin').concat(box('hole', 190, 158, 350, 34, { c: 'gone' }), label('hl', 84, 158, 'Refunded', 'mid bad'), cross('x', 290, 158)), cap: 'The compiler counts the cases before anything is dropped in. One is missing, so there is no program.' }; }
    const d = this.draw(s, [0, 1, k === '1' ? '_' : 2], false); return { ...d, cap: !d.fell ? 'The status is tried against each case in turn.' : s.st === 2 && k === '1' ? '_ catches anything, so the customer is told “somewhere”.' : 'Every status has a case of its own. This one fits.' };
  },
  async run(s, c, st) { s.st = st; s.step = 0; c.go(200); for (let i = 1; i < 5; i++) { await c.wait(i === 1 ? 700 : 800); s.step = i; c.go(); } },
  async demo(s, c) { await this.run(s, c, 2); },
  tools: c => ['Paid', 'Shipped', 'Refunded'].map((n, i) => [n, s => T.order.run(s, c, i)]),
};

/* 12 ── you are the scheduler */
T.hits = {
  hint: 'You decide which thread goes next. Try to lose a visit.',
  ready: () => ({ py: { hits: 0, done: 0, th: [{ at: 0 }, { at: 0 }] }, mx: { hits: 0, done: 0, th: [{ at: 0 }, { at: 0 }], lock: -1, wait: -1 }, at: { hits: 0, done: 0, th: [{ at: 0 }, { at: 0 }] }, who: -1 }),
  step(s, w) {
    s.who = w; s.why = {};
    const one = (m, name, lock) => {
      const t = m.th[w]; m.wait = -1;
      if (name === 'at') { m.hits++; m.done++; t.mine = m.hits; return; }
      if (t.at === 0) { if (lock && m.lock >= 0 && m.lock !== w) { m.wait = w; return; } if (lock) m.lock = w; t.mine = m.hits; t.at = 1; }
      else if (t.at === 1) { t.mine++; t.at = 2; }
      else { m.hits = t.mine; m.done++; t.at = 0; t.mine = null; if (lock) m.lock = -1; }
    };
    one(s.py, 'py', false); one(s.mx, 'mx', true); one(s.at, 'at', false);
  },
  draw(m, who, kind) {
    const nodes = [box('H', 190, 66, 96, 74, { c: kind === 'mx' && m.lock >= 0 ? 'solid2' : '' }), label('lh', 190, 16, 'hits', 'mid dim'), label('hv', 190, 68, m.hits, 'mid huge')], links = [];
    [0, 1].forEach(i => {
      const x = i ? 328 : 52, t = m.th[i], act = who === i;
      nodes.push(box('T' + i, x, 66, 88, 74, { c: act ? 'solid2' : '' }), label('lt' + i, x, 16, 'thread ' + 'AB'[i], 'mid dim'));
      if (t.mine != null) nodes.push(num('v' + i, x, 56, t.mine, { w: 42, h: 30, c: t.at === 2 ? 'solid' : '', from: { x: 190, y: 66 } }));
      nodes.push(label('d' + i, x, 122, kind === 'at' ? 'one step' : m.wait === i ? 'waits' : ['next: read', 'next: add', 'next: write'][t.at], 'mid ' + (m.wait === i ? 'bad' : 'dim')));
    });
    if (kind === 'mx') nodes.push(label('lk', 190, 122, m.lock >= 0 ? 'locked by ' + 'AB'[m.lock] : 'unlocked', 'mid dim'));
    const lost = m.done - m.hits; nodes.push(label('sum', 190, 164, `${m.done} visit${m.done === 1 ? '' : 's'}, ${lost} lost`, 'mid big ' + (lost ? 'bad' : '')));
    return { nodes, links, H: 182, lost };
  },
  py(s) { const m = s.py, d = this.draw(m, s.who, 'py'); return { ...d, line: 7, cap: d.lost ? 'Two threads read the same number, and the second to write wiped out the first.' : m.th[0].at && m.th[1].at && m.th[0].mine === m.th[1].mine ? 'Both threads now hold the same number.' : 'hits += 1 is three steps, and the threads may be cut in between any of them.' }; },
  rs(s, k) {
    if (k === '22') { const m = s.mx, d = this.draw(m, s.who, 'mx'); return { ...d, cap: m.wait >= 0 ? `Thread ${'AB'[m.wait]} wants in, but ${'AB'[m.lock]} has the lock. It waits, and nothing is lost.` : 'Whoever has the lock has the number. The other cannot even see it.' }; }
    if (k === '11') return { ...this.draw(s.at, s.who, 'at'), cap: 'An atomic add cannot be cut in half: reading, adding and writing are one step.' };
    const d = this.draw({ hits: 0, done: 0, th: [{ at: 0 }, { at: 0 }] }, -1, 'py');
    return { ...d, nodes: d.nodes.filter(n => !/^(d\d|sum)/.test(n.id)).concat(label('d0', 52, 122, '&mut hits', 'mid'), label('d1', 328, 122, '&mut hits', 'mid bad'), cross('x', 262, 66)), cap: k === '00' ? 'Thread A has the loan for writing. There is only ever one of those, so B is refused.' : 'The kind of number and what is done to it do not belong together.' };
  },
  async demo(s, c) { for (const w of [0, 1, 0, 1, 0, 1]) { await c.wait(1100); this.step(s, w); c.go(); } },
  tools: c => [['Step thread A', s => { T.hits.step(s, 0); c.go(300); }], ['Step thread B', s => { T.hits.step(s, 1); c.go(300); }], ['Race', async s => { for (let i = 0; i < 90; i++) { T.hits.step(s, Math.random() < .5 ? 0 : 1); c.go(70); await c.wait(75); } }], ['Start again', s => { Object.assign(s, T.hits.ready()); c.go(); }]],
};

/* 13 ── a dial with 256 places on it */
T.brightness = {
  hint: 'Move the two pixels.',
  ready: () => ({ a: 200, b: 100, step: 0 }),
  px: (s, res, bad) => [box('pa', 34, 34, 48, 48, { grey: s.a }), box('pb', 34, 90, 48, 48, { grey: s.b }), box('pr', 334, 62, 72, 72, { grey: s.step >= 3 ? res : 128, o: s.step >= 3 ? 1 : 0 }), label('la', 64, 34, s.a), label('lb', 64, 90, s.b), label('lr', 334, 116, s.step >= 3 ? 'average ' + res : '', 'mid ' + (bad ? 'bad' : ''))],
  bar(s) {
    const k = 170 / 510, n = [...this.px(s, Math.floor((s.a + s.b) / 2)), box('ta', 112 + s.a * k / 2, 150, s.step >= 1 ? s.a * k : 0, 22, { c: 'solid' }), box('tb', 112 + s.a * k + s.b * k / 2, 150, s.step >= 2 ? s.b * k : 0, 22, { c: 'good' }), label('tt', 302, 150, s.step >= 2 ? s.a + s.b : s.step ? s.a : '', 'big')];
    return { nodes: n, links: [], H: 172 };
  },
  dial(s) {
    const sum = s.a + s.b, w = sum % 256, deg = v => v / 256 * 360, over = sum > 255;
    return { nodes: [...this.px(s, Math.floor(w / 2), over), { id: 'ring', k: 'ring', x: 192, y: 84, w: 116, c: s.step >= 2 && over ? 'hot' : '' }, ...[0, 64, 128, 192].map(v => label('d' + v, 192 + 72 * Math.sin(deg(v) * Math.PI / 180), 84 - 72 * Math.cos(deg(v) * Math.PI / 180), v, 'mid dim')),
      { id: 'nd', k: 'needle', x: 192, y: 84, w: 50, r: s.step >= 2 ? deg(sum) : s.step ? deg(s.a) : 0, c: s.step >= 2 && over ? 'hot' : '' }, label('tt', 334, 150, s.step >= 2 ? 'total ' + w : s.step ? 'total ' + s.a : '', 'mid')], links: [], H: 172 };
  },
  py(s) { return { ...this.bar(s), line: [1, 3, 3, 4][s.step], cap: s.step < 2 ? 'Python’s integers have as much room as they need.' : `${s.a} + ${s.b} = ${s.a + s.b}, and half of that is ${Math.floor((s.a + s.b) / 2)}.` }; },
  rs(s, k) {
    if (k === '11') return { ...this.bar(s), cap: s.step < 2 ? 'A u32 has room for four billion.' : `Each pixel became a u32 first. ${s.a} + ${s.b} = ${s.a + s.b}.` };
    if (k === '00') { const over = s.a + s.b > 255; return { ...this.dial(s), cap: s.step < 2 ? 'A u8 is a dial with 256 places, 0 to 255.' : over ? `${s.a} + ${s.b} goes past 255 and round again, to ${(s.a + s.b) % 256}. The picture goes dark.` : `${s.a} + ${s.b} = ${s.a + s.b} fits on the dial, so this one is right.` }; }
    return { nodes: [box('o', 100, 74, 120, 56), label('ot', 100, 74, k === '01' ? 'u32' : 'u8', 'mid big'), box('i', 286, 74, 120, 44, { c: 'gone' }), label('it', 286, 74, k === '01' ? 'u8' : 'u32', 'mid big dim'), cross('x', 194, 74), label('lo', 100, 124, 'the pixels', 'mid dim'), label('li', 286, 124, 'the total', 'mid dim')], links: [], H: 172, cap: 'The pixels are one kind of number and the total is another. Rust does not convert by itself.' };
  },
  async run(s, c) { s.step = 0; c.go(250); for (let i = 1; i < 4; i++) { await c.wait(i === 1 ? 500 : 1000); s.step = i; c.go(850); } },
  async demo(s, c) { await this.run(s, c); },
  tools: c => [{ range: 'a', name: 'First pixel' }, { range: 'b', name: 'Second pixel' }, ['Replay', s => T.brightness.run(s, c)]],
};

/* 14 ── words lent from a text, and words of your own (in "Write your first program") */
T.words = {
  hint: 'Type a sentence, and follow the words into the count.',
  ready: () => ({ text: 'The cat saw the dog. The dog ran!', i: -1, ph: 0 }),
  strip: w => w.replace(/^[!-/:-@[-`{-~]+|[!-/:-@[-`{-~]+$/g, '').toLowerCase(),
  draw(s, rust) {
    const nodes = [], links = []; let x = 14, y = 26, rows = 1; const words = s.text.split(/\s+/).filter(Boolean), short = w => w.length > 9 ? w.slice(0, 8) + '…' : w || '""';
    const at = words.map(w => { const wd = w.length * 8.2 + 8; if (x + wd > 366) { x = 14; y += 30; rows++; } const p = { x: x + wd / 2, y, wd }; x += wd + 5; return p; });
    nodes.push(box('text', 190, 11 + rows * 15, 372, rows * 30 + 6)); words.forEach((w, i) => nodes.push(cell('w' + i, at[i].x, at[i].y, w, { w: at[i].wd, h: 24, c: i === s.i ? 'solid' : i < s.i ? 'gone' : '' })));
    const mid = rows * 30 + 46, top = mid + 46, seen = new Map(), upto = s.ph === 2 ? s.i : s.i - 1;
    for (let i = 0; i <= upto; i++) { const w = this.strip(words[i]); seen.set(w, (seen.get(w) || 0) + 1); }
    let e = 0; const cur = s.i >= 0 && s.i < words.length ? this.strip(words[s.i]) : null, isNew = cur != null && s.ph === 2 && seen.get(cur) === 1;
    for (const [w, n] of seen) { const c = e % 3, r = Math.floor(e / 3), X = 48 + c * 124, Y = top + r * 36, hit = s.ph === 2 && w === cur; if (e < 9) nodes.push(cell('k' + w, X, Y, short(w), { w: 82, h: 28, c: hit ? 'good' : w ? '' : 'hot', from: { x: 214, y: mid } }), num('n' + w, X + 58, Y, n, { w: 28, h: 28, c: hit ? 'good' : '' })); e++; }
    if (cur != null && s.i >= 0) {
      nodes.push(tag('word', 8, mid, 'word'));
      if (rust && s.ph === 0) links.push({ a: 'word', b: 'w' + s.i, c: 'loan' });
      if (!rust || s.ph === 1) { if (s.ph < 2) { nodes.push(cell('own', 214, mid, short(s.ph === 0 ? words[s.i] : cur), { w: 96, h: 30, c: 'copy', from: { x: at[s.i].x, y: at[s.i].y } })); links.push(own('word', 'own')); } }
    }
    return { nodes, links, H: top + 96, isNew, cur, n: words.length };
  },
  py(s) { const d = this.draw(s, false); return { ...d, cap: s.i < 0 ? 'split makes a new str for every word before the loop begins.' : s.i >= d.n ? 'Done.' : s.ph === 0 ? 'word is a str of its own.' : s.ph === 1 ? 'lower makes another one.' : d.isNew ? 'A new word, so the dict keeps it.' : `The dict knows “${d.cur}”. Its count goes up.` }; },
  rs(s) { const d = this.draw(s, true); return { ...d, cap: s.i < 0 ? 'split_whitespace makes nothing yet. It hands out loans one at a time.' : s.i >= d.n ? 'Done. The map owns every key in it, and the text is as it was.' : s.ph === 0 ? 'word is a &str: a loan of these letters (dotted). Nothing is copied.' : s.ph === 1 ? 'to_lowercase needs letters of its own, so it makes a String, which owns them.' : d.isNew ? 'A new word. The String moves into the map, which owns it now.' : `The map knows “${d.cur}”. Its count goes up and this String is freed.` }; },
  async run(s, c) { const n = s.text.split(/\s+/).filter(Boolean).length; for (s.i = 0; s.i < n; s.i++) for (s.ph = 0; s.ph < 3; s.ph++) { const t = s.i < 2 ? 1500 : 420; c.go(s.i < 2 ? 500 : 260); await c.wait(t); } c.go(); },
  async demo(s, c) { await c.wait(1500); await this.run(s, c); },
  tools: c => [{ text: 'The cat saw the dog. The dog ran!', name: 'Text', max: 44, clean: t => t, set: (s, t) => { s.text = t; s.i = -1; s.ph = 0; c.go(150); } },
    ['Next step', s => { const n = s.text.split(/\s+/).filter(Boolean).length; if (s.i >= n) { s.i = -1; s.ph = 0; } else if (s.i < 0) { s.i = 0; s.ph = 0; } else if (++s.ph > 2) { s.ph = 0; s.i++; } c.go(); }], ['Run it all', s => T.words.run(s, c)]],
};

/* ── put a figure on the page ── */
const STOP = {};
function mount(root, id, api) {
  const toy = T[id], esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  root.innerHTML = `<div class="toy-bar"><p>${esc(toy.hint)}</p><div class="toy-tools"></div></div>` + ['py', 'rs'].map(k => `<figure class="toy-${k}"><figcaption aria-live="polite"></figcaption><svg role="group" aria-label="${k === 'py' ? 'Python' : 'Rust'}"></svg>${k === 'rs' ? '<button type="button" class="opt fix" hidden>Show a version that works</button>' : ''}</figure>`).join('');
  const st = { py: new Stage(root.querySelector('.toy-py svg')), rs: new Stage(root.querySelector('.toy-rs svg')) }, cap = { py: root.querySelector('.toy-py figcaption'), rs: root.querySelector('.toy-rs figcaption') }, fix = root.querySelector('.fix');
  let run = 0, played = false;
  const c = {
    s: null,
    go(ms) {
      const a = toy.py(c.s), b = toy.rs(c.s, api.key(), api.verdict());
      st.py.set(a, ms); st.rs.set(b, ms); if (cap.py.textContent !== a.cap) cap.py.textContent = a.cap; if (cap.rs.textContent !== b.cap) cap.rs.textContent = b.cap;
      api.line(a.line); fix.hidden = api.verdict().is !== 'no';
    },
    wait(ms) { const me = run; return new Promise((ok, no) => setTimeout(() => me === run ? ok() : no(STOP), calm.matches ? 0 : ms)); },
    start(f) { run++; Promise.resolve().then(f).catch(e => { if (e !== STOP) throw e; }); },
    replay() { reset(); c.go(0); c.start(() => toy.demo(c.s, c)); },
  };
  const tools = () => {
    const bar = root.querySelector('.toy-tools'); bar.innerHTML = '';
    toy.tools(c).forEach(t => {
      if (Array.isArray(t)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = t[0]; b.addEventListener('click', () => c.start(() => t[1](c.s))); bar.appendChild(b); return; }
      const l = document.createElement('label'), i = document.createElement('input'); l.append(t.name + ' ', i);
      if (t.range) { Object.assign(i, { type: 'range', min: 0, max: 255, value: c.s[t.range] }); i.addEventListener('input', () => c.start(() => { c.s[t.range] = +i.value; c.s.step = 3; c.go(120); })); }
      else { Object.assign(i, { type: 'text', value: t.text, maxLength: t.max, spellcheck: false, autocapitalize: 'off', autocomplete: 'off' }); i.addEventListener('input', () => { const v = t.clean(i.value); if (v !== i.value) i.value = v; c.start(() => t.set(c.s, v)); }); }
      bar.appendChild(l);
    });
  };
  const reset = () => { const press = c.s && c.s.press; c.s = toy.ready(); if (press) c.s.press = press; };
  reset(); tools();
  fix.addEventListener('click', api.fix);
  const eye = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !played) { played = true; eye.disconnect(); c.replay(); } }, { threshold: .35 });
  return { show() { c.go(0); eye.observe(root); }, changed() { if (played) c.replay(); else c.go(0); } };
}
return { mount, ids: Object.keys(T).filter(id => id !== 'words') };
})();
