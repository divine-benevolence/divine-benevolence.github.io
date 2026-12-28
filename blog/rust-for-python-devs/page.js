/* Rust for Python developers. The programs and everything the two languages said about them come from
   verdicts.js, which programs/record.py writes. Nothing here decides a verdict; it only shows them. */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const P = VERDICTS.programs;
const WORD = { no: 'does not build', right: 'builds, right answer', wrong: 'builds, wrong answer', crash: 'builds, then crashes' };
const GLYPH = { no: '×', right: '✓', wrong: '~', crash: '!' };
const cls = k => k === 'no' ? 'no_' : k;

/* ── colour the code ── */
const RULES = {
  py: /(#.*)|("(?:[^"\\]|\\.)*")|\b(\d[\d_.]*)\b|\b(def|return|for|in|if|else|or|lambda|import|from|match|case|global|None|class|with|as|assert|not|continue|self)\b/g,
  rs: /(\/\/.*)|("(?:[^"\\]|\\.)*"|'\?')|\b(\d[\d_]*(?:\.\d+)?(?:u8)?)\b|\b(fn|let|mut|for|in|if|else|match|enum|use|move|dyn|as|pub|mod|struct|impl|continue|self|Self)\b/g,
};
const paint = (s, lang) => {
  let out = '', at = 0;
  for (const m of s.matchAll(RULES[lang])) {
    out += esc(s.slice(at, m.index)) + `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : 'k'}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + esc(s.slice(at));
};

/* ── stamps ── */
let ids = 0;
const stamp = (kind, a, b, hit) => {
  const id = 'st' + ++ids, big = kind === 'no' ? 'NO' : kind === 'crash' ? 'CRASH' : 'YES', tilt = { yes: -11, no: -8, right: 7, wrong: 5, crash: -5 }[kind];
  const defs = `<defs><filter id="${id}f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="${ids}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -7 0 0 5.35"/><feComposite in="d" operator="in"/></filter><path id="${id}c" d="M80 80m-57 0a57 57 0 1 1 114 0a57 57 0 1 1 -114 0"/></defs>`;
  const body = kind === 'yes'
    ? `<circle cx="80" cy="80" r="75" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="80" cy="80" r="48" fill="none" stroke="currentColor" stroke-width="2.4"/><text font-size="19" letter-spacing="1.2"><textPath href="#${id}c" textLength="350">${esc(a)}</textPath></text><text x="80" y="98" text-anchor="middle" font-size="55">YES</text>`
    : `<rect x="4" y="4" width="192" height="112" rx="${kind === 'no' ? 3 : 16}" fill="none" stroke="currentColor" stroke-width="5"/><rect x="12" y="12" width="176" height="96" rx="${kind === 'no' ? 1 : 10}" fill="none" stroke="currentColor" stroke-width="1.8"/><text x="100" y="${kind === 'crash' ? 71 : 74}" text-anchor="middle" font-size="${kind === 'crash' ? 62 : 74}" letter-spacing="1">${big}</text><text x="100" y="99" text-anchor="middle" font-size="23" letter-spacing="1.4">${esc(b)}</text>`;
  return `<div class="stamp st-${kind}${hit ? ' hit' : ''}" style="--tilt:${tilt}deg" aria-hidden="true"><svg viewBox="0 0 ${kind === 'yes' ? '160 160' : '200 120'}">${defs}<g filter="url(#${id}f)">${body}</g></svg></div>`;
};

/* ── the numbers beside the programs, drawn in dots ── */
const PUNCH = ['0111010001100111010111001100010111000', '0010001100001000010000100001000111000', '0111010001000010001000100010001111100', '1111000001000010111000001000011111000', '0001000110010101001011111000100001000', '1111110000111100000100001100010111000', '0011001000100001111010001100010111000', '1111100001000100010001000010000100000', '0111010001100010111010001100010111000', '0111010001100010111100001000100110000'];
const punch = n => {
  const s = String(n); let c = '';
  [...s].forEach((d, k) => { for (let i = 0; i < 35; i++) c += `<circle class="${PUNCH[d][i] === '1' ? '' : 'off'}" cx="${k * 60 + i % 5 * 10 + 5}" cy="${Math.floor(i / 5) * 10 + 5}" r="3.9"/>`; });
  return `<svg viewBox="0 0 ${s.length * 60 - 10} 70" role="img" aria-label="Number ${s}">${c}</svg>`;
};

/* ── a case ── */
const guesses = {}, ORDER = Object.keys(P), TWELVE = ORDER.slice(0, 12);
const cases = ORDER.map(id => {
  const d = P[id], root = $(`.desk[data-program="${id}"]`), parts = d.rust.split(/⟦([\s\S]*?)⟧/);
  const slots = parts.filter((_, i) => i % 2).map(s => s.split('¦')), pick = slots.map(() => 0), keys = Object.keys(d.versions).sort();   // sorted: JavaScript lists "10" before "00"
  $('.no', root.closest('.case')).innerHTML = punch(ORDER.indexOf(id) + 1);
  const gut = (n, bad = []) => Array.from({ length: n }, (_, i) => bad.includes(i + 1) ? `<span class="bad">×${String(i + 1).padStart(2)}</span>` : i + 1).join('\n');
  const n = s => s.split('\n').length;
  root.innerHTML =
    `<div class="doc py"><div class="doc-head"><span>${id}.py</span><span>Python ${d.version}${id === 'hits' ? ', free-threaded' : ''}</span></div><div class="src"><i class="now" hidden></i><pre class="gut" aria-hidden="true">${gut(n(d.python))}</pre><pre class="body" tabindex="0" role="region" aria-label="${id}.py">${paint(d.python, 'py')}</pre></div><div class="doc-foot"></div></div>` +
    `<div class="doc rs"><div class="doc-head"><span>${id}.rs</span><span>rustc ${VERDICTS.rustc}</span></div><div class="src"><pre class="gut" aria-hidden="true"></pre><pre class="body"></pre></div><div class="doc-foot" aria-live="polite"></div><div class="map" role="group" aria-label="Versions of ${id}.rs"></div></div>` +
    `<div class="toy" hidden></div>`;
  const pyFoot = $('.py .doc-foot', root), rsFoot = $('.rs .doc-foot', root), map = $('.map', root), toyBox = $('.toy', root), now = $('.now', root), [, rsGut] = $$('.gut', root), rsBody = $('.rs .body', root);
  let open = false;

  const code = focus => {
    const v = d.versions[pick.join('')]; let html = '', text = '';
    parts.forEach((p, i) => {
      if (i % 2 === 0) { html += paint(p, 'rs'); text += p; return; }
      const k = (i - 1) / 2, now = slots[k][pick[k]]; text += now;
      html += `<span class="slot${now ? '' : ' void'}" role="button" tabindex="0" data-k="${k}" aria-label="Change this part. Now: ${esc(now || 'nothing')}. Choice ${pick[k] + 1} of ${slots[k].length}">${now ? paint(now, 'rs') : '+'}</span>`;
    });
    rsBody.innerHTML = html;
    rsGut.innerHTML = gut(n(text), open && v.lines || []);
    if (focus != null) $(`.slot[data-k="${focus}"]`, rsBody).focus({ preventScroll: true });
  };
  const verdict = hit => {
    const v = d.versions[pick.join('')], pre = v.out ? `<p class="out">${esc(v.out)}</p>` : '';
    if (!open) { rsFoot.innerHTML = `<p class="lab">Rust answers after you do.</p>`; return; }
    if (v.is === 'no') rsFoot.innerHTML = `<div class="foot-in"><p class="lab">It does not build.</p><p class="says"><a href="https://doc.rust-lang.org/error_codes/${v.code}.html" target="_blank" rel="noopener">${v.code}</a> ${esc(v.says)}</p><details class="full"><summary>Read the whole message</summary><pre tabindex="0">${esc(v.full)}</pre></details></div>` + stamp('no', '', v.code, hit);
    else if (v.is === 'crash') rsFoot.innerHTML = `<div class="foot-in"><p class="lab">It builds${v.out ? ', prints' : ''}</p>${pre}<p class="lab" style="margin-top:6px">${v.out ? 'and then stops:' : 'and stops when it runs:'}</p><p class="says">${esc(v.says)}</p></div>` + stamp('crash', '', 'EXIT CODE ' + v.exit, hit);
    else rsFoot.innerHTML = `<div class="foot-in"><p class="lab">It builds, and prints</p>${pre}</div>` + stamp(v.is, '', v.is === 'right' ? 'RIGHT ANSWER' : 'WRONG ANSWER', hit);
  };
  const squares = () => {
    map.innerHTML = `<span class="map-l">${keys.length} versions</span>` + keys.map((k, i) => { const v = open ? d.versions[k].is : null; return `<button type="button" class="sq ${v ? cls(v) : ''}" ${v ? '' : 'style="--sc:var(--ln)"'} data-key="${k}" aria-pressed="${k === pick.join('')}" aria-label="Version ${i + 1} of ${keys.length}${v ? ': ' + WORD[v] : ''}">${v ? GLYPH[v] : ''}</button>`; }).join('');
  };
  const toy = TOYS.mount(toyBox, id, {
    key: () => pick.join(''), verdict: () => d.versions[pick.join('')],
    line: l => { now.hidden = !l; if (l) now.style.setProperty('--l', l); },
    fix: () => { const k = keys.filter(k => d.versions[k].is === 'right').pop(); [...k].forEach((c, i) => { pick[i] = +c; }); change(); },
  });
  const figure = first => { toyBox.hidden = !open; if (open) first ? toy.show() : toy.changed(); };
  const python = hit => {
    if (!open) {
      pyFoot.innerHTML = `<p class="q">${esc(d.ask)}</p><div class="opts">${d.guesses.map((g, i) => `<button type="button" class="opt" data-i="${i}">${esc(g)}</button>`).join('')}</div>`;
      return;
    }
    const g = guesses[id], good = g === d.answer;
    pyFoot.innerHTML = `<div class="foot-in"><p class="lab">${id === 'hits' ? 'Three runs print' : 'It runs, and prints'}</p><p class="out">${esc(d.out)}</p>${g == null ? '' : `<p class="guess">${good ? 'You said so.' : 'You said: ' + esc(d.guesses[g])}</p>`}</div>` + stamp('yes', `PYTHON ${d.version} · NO ERRORS ·`, '', hit);
  };
  const all = (o = {}) => { code(o.focus); python(o.py); verdict(o.rs); squares(); };
  const reveal = quiet => { if (open) return; open = true; all({ py: !quiet }); figure(true); if (!quiet) { const s = $('.rs .stamp', root); if (s) { s.style.animationDelay = '.42s'; s.classList.add('hit'); } } tally(); };
  const change = focus => { const first = !open; if (first) { open = true; python(true); tally(); } code(focus); verdict(true); squares(); figure(first); };

  root.addEventListener('click', e => {
    const o = e.target.closest('.opt'), s = e.target.closest('.slot'), q = e.target.closest('button.sq');
    if (o) { guesses[id] = +o.dataset.i; reveal(); const l = $('.rs .slot', root); if (l) l.focus({ preventScroll: true }); }
    else if (s) { const k = +s.dataset.k; pick[k] = (pick[k] + 1) % slots[k].length; change(k); }
    else if (q) { const key = q.dataset.key; [...key].forEach((c, i) => { pick[i] = +c; }); change(); $(`.sq[data-key="${key}"]`, root).focus({ preventScroll: true }); }
  });
  root.addEventListener('keydown', e => { const s = e.target.closest('.slot'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); s.click(); } });
  all();
  return { id, reveal };
});

/* ── the score, and all versions at once ── */
function tally() {
  const done = TWELVE.filter(id => guesses[id] != null), good = done.filter(id => guesses[id] === P[id].answer).length;
  $('#t-you').textContent = done.length ? `${good} of ${done.length}` : '–';
  $('#t-note').textContent = !done.length ? 'You have not guessed yet. The questions are under the Python programs above.'
    : done.length < 12 ? `You have answered ${done.length} of the twelve.`
    : good === 12 ? 'All twelve. You have been bitten by every one of these, haven’t you?' : 'That is how many you saw coming, with a warning at the top of the page that something was wrong.';
}
tally();
$('#all').innerHTML = ORDER.map(id => `<span class="g" title="${id}.rs">${Object.keys(P[id].versions).sort().map(k => P[id].versions[k]).map(v => `<span class="sq ${cls(v.is)}">${GLYPH[v.is]}</span>`).join('')}</span>`).join('');
$('#show').addEventListener('click', () => { cases.forEach(c => c.reveal(true)); $('#show').textContent = 'All answers are showing'; $('#show').disabled = true; });

/* ── the first page: the twelve programs in turn, without giving the answers away ── */
(() => {
  const box = $('#roll'), dots = $('#roll-dots'), first = id => { const v = P[id].versions; return v[Object.keys(v).sort()[0]]; }, still = matchMedia('(prefers-reduced-motion: reduce)');
  let at = -1, timer = 0;
  dots.innerHTML = TWELVE.map((id, i) => `<button type="button" aria-label="Program ${i + 1}: ${id}"></button>`).join('');
  const show = i => {
    at = i; const id = TWELVE[i], v = first(id), code = P[id].python.split('\n').slice(0, 7);
    box.innerHTML = `<div class="r-code"><p>${id}.py</p><pre>${paint(code.join('\n'), 'py')}</pre></div><div class="r-say r-py"><b>Python ${P[id].version.split('.').slice(0, 2).join('.')}</b><span>runs it, no errors</span>${stamp('yes', 'PYTHON · NO ERRORS · RUNS ·', '', true)}</div><div class="r-say r-rs"><b>rustc ${VERDICTS.rustc}</b><span>${esc(v.says)}</span>${stamp('no', '', v.code, true)}</div>`;
    $('.r-rs .stamp', box).style.animationDelay = '.55s';
    $$('button', dots).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  };
  const go = () => { clearInterval(timer); if (!still.matches) timer = setInterval(() => { if (!document.hidden && !box.matches(':hover')) show((at + 1) % 12); }, 4200); };
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show($$('button', dots).indexOf(b)); clearInterval(timer); } });
  new IntersectionObserver(e => e[0].isIntersecting ? go() : clearInterval(timer)).observe(box);
  show(0);
})();

/* ── the race: both fill the same table, at the speeds that were measured ── */
(() => {
  const TIME = { 100: [854e-6, 854e-6 / 79], 1000: [.12, .12 / 98], 3000: [1.29, 1.29 / 113] }, N = 150, LONG = 9;   // seconds; Python's run is stretched to LONG seconds
  const letters = n => Array.from({ length: n }, () => 'acgt'[Math.floor(Math.random() * 4)]), cv = [$('#race-py'), $('#race-rs')], say = [$('#race-py-t'), $('#race-rs-t')];
  let size = 1000, raf = 0, img = null;
  const table = () => {
    const a = letters(N), b = a.map(c => Math.random() < .25 ? pickLetter() : c), im = new ImageData(N, N); let row = Array.from({ length: N + 1 }, (_, j) => j);
    function pickLetter() { return 'acgt'[Math.floor(Math.random() * 4)]; }
    for (let i = 0; i < N; i++) {
      const next = [i + 1]; for (let j = 0; j < N; j++) next.push(Math.min(row[j] + (a[i] !== b[j]), row[j + 1] + 1, next[j] + 1));
      for (let j = 0; j < N; j++) { const u = Math.min(1, next[j + 1] / 95), k = (i * N + j) * 4, band = next[j + 1] % 8 < 1 ? 26 : 0; im.data.set([28 + 205 * u + band, 78 + 60 * (1 - Math.abs(u - .5) * 2) + 40 * u + band, 150 - 100 * u + band, 255], k); }
      row = next;
    }
    return im;
  };
  const paintTo = (c, part) => { const x = c.getContext('2d'); x.clearRect(0, 0, N, N); if (part > 0) x.putImageData(img, 0, 0, 0, 0, N, Math.ceil(N * part)); };
  const nice = s => s >= 1 ? s.toFixed(1) + ' s' : s >= 1e-3 ? (s * 1e3).toFixed(s < .01 ? 1 : 0) + ' ms' : (s * 1e6).toFixed(0) + ' µs';
  const start = () => {
    cancelAnimationFrame(raf); img = table(); const [tp, tr] = TIME[size], slow = LONG / tp, t0 = performance.now();
    $('#race-note').textContent = `Slowed down ${Math.round(slow / (slow > 100 ? 100 : 1)) * (slow > 100 ? 100 : 1)} times so that you can see it. The picture is always a table of 150 by 150 letters.`;
    const tick = t => {
      const real = Math.min(tp, (still.matches ? tp : (t - t0) / 1000 / slow)), done = real / tr, over = real >= tp;
      paintTo(cv[0], real / tp); paintTo(cv[1], over ? 1 : done % 1);
      say[0].textContent = over ? `finished once, in ${nice(tp)}` : `${Math.floor(100 * real / tp)}% of the way`; say[1].textContent = `finished ${Math.floor(done + 1e-9)} times`;
      if (!over) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, still = matchMedia('(prefers-reduced-motion: reduce)');
  cv.forEach(c => { c.width = c.height = N; });
  $$('#race .opt').forEach(b => b.addEventListener('click', () => { size = +b.dataset.n; $$('#race .opt').forEach(o => o.setAttribute('aria-pressed', String(o === b))); start(); }));
  const eye = new IntersectionObserver(e => { if (e[0].isIntersecting) { eye.disconnect(); start(); } }, { threshold: .4 }); eye.observe($('#race'));
})();
FIRST.start({ $, $$, esc, paint });
$$('pre.list[data-lang]').forEach(p => { p.innerHTML = paint(p.textContent, p.dataset.lang); });
})();
