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
  py: /(#.*)|("(?:[^"\\]|\\.)*")|\b(\d[\d_.]*)\b|\b(def|return|for|in|if|else|or|lambda|import|from|match|case|global|None)\b/g,
  rs: /(\/\/.*)|("(?:[^"\\]|\\.)*"|'\?')|\b(\d[\d_]*(?:\.\d+)?(?:u8)?)\b|\b(fn|let|mut|for|in|if|else|match|enum|use|move|dyn|as)\b/g,
};
const paint = (s, lang) => {
  let out = '', at = 0;
  for (const m of s.matchAll(RULES[lang])) {
    out += esc(s.slice(at, m.index)) + `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : 'k'}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + esc(s.slice(at));
};

/* ── line-work: one wave repeated down the sheet, its swell sliding sideways a little on every line ── */
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const waves = () => {
  const f = 3 + Math.floor(rnd() * 3), g = 1 + Math.floor(rnd() * 2), p0 = rnd() * 6, d = [];
  for (let i = -3; i < 47; i++) {
    let s = '';
    for (let x = 0; x <= 600; x += 6) {
      const t = x / 600 * Math.PI * 2, y = i * 9 + 15 * Math.sin(f * t + p0 + i * .13) * Math.sin(g * t - i * .09);
      s += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
    }
    d.push(`<path d="${s}"/>`);
  }
  return `<svg class="guilloche" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d.join('')}</svg>`;
};
const ring = (R, A, k, n, col, m = 1) => Array.from({ length: n }, (_, j) => {
  const ph = j / n * Math.PI * 2; let s = '';
  for (let i = 0; i <= 720; i++) {
    const t = i / 720 * Math.PI * 2, r = R + A * Math.sin(k * t + ph) * Math.cos(m * t);
    s += (i ? 'L' : 'M') + (250 + r * Math.cos(t)).toFixed(1) + ' ' + (250 + r * Math.sin(t)).toFixed(1);
  }
  return `<path d="${s}Z" style="stroke:var(${col})"/>`;
}).join('');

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

/* ── numbers punched into the paper ── */
const PUNCH = ['0111010001100111010111001100010111000', '0010001100001000010000100001000111000', '0111010001000010001000100010001111100', '1111000001000010111000001000011111000', '0001000110010101001011111000100001000', '1111110000111100000100001100010111000', '0011001000100001111010001100010111000', '1111100001000100010001000010000100000', '0111010001100010111010001100010111000', '0111010001100010111100001000100110000'];
const punch = n => {
  const s = String(n); let c = '';
  [...s].forEach((d, k) => { for (let i = 0; i < 35; i++) c += `<circle class="${PUNCH[d][i] === '1' ? '' : 'off'}" cx="${k * 60 + i % 5 * 10 + 5}" cy="${Math.floor(i / 5) * 10 + 5}" r="3.9"/>`; });
  return `<svg viewBox="0 0 ${s.length * 60 - 10} 70" role="img" aria-label="Number ${s}">${c}</svg>`;
};

/* ── what is in memory: names on the left, lists on the right ── */
const drawMem = m => {
  const H = Math.max(m.names.length, m.boxes.length * 1.5) * 40 + 8, ny = i => H / 2 + (i - (m.names.length - 1) / 2) * 40, by = i => H / 2 + (i - (m.boxes.length - 1) / 2) * Math.min(62, H / m.boxes.length);
  return `<svg viewBox="0 0 400 ${H}" role="img" aria-label="${esc(m.say)}">` + m.names.map(([n, to, how], i) => {
    const y = ny(i), off = how === 'gone' || how === 'refused';
    const line = to == null ? '' : `<path class="${how === 'loan' ? 'loan' : 'own'}" d="M122 ${y}C180 ${y} 180 ${by(to)} 236 ${by(to)}"/><circle cx="236" cy="${by(to)}" r="4" style="fill:var(--ti)"/>`;
    return line + `<g${off ? ' class="gone"' : ''}><path class="tag" d="M8 ${y - 14}H110L122 ${y}L110 ${y + 14}H8Z"/><text x="18" y="${y + 4.5}">${esc(n)}</text></g>` + (off ? `<path class="x" d="M136 ${y - 7}l14 14M150 ${y - 7}l-14 14"/>` : '');
  }).join('') + m.boxes.map((b, i) => `<rect class="box" x="240" y="${by(i) - 18}" width="144" height="36" rx="4"/><text x="312" y="${by(i) + 4.5}" text-anchor="middle">${esc(b)}</text>`).join('') + '</svg>';
};
const MEM = {
  checkpoint: {
    py: { cap: 'Two names, one list. Whatever happens to it happens to both.', say: 'weights and best both point at one list, [9.9, 0.7]', names: [['weights', 0], ['best', 0]], boxes: ['[9.9, 0.7]'] },
    0: { cap: 'The list has moved to best. The name weights no longer means anything.', say: 'best owns the list; weights owns nothing', names: [['weights', null, 'gone'], ['best', 0]], boxes: ['[0.2, 0.7]'] },
    1: { cap: 'The list is out on loan to best (dotted), so weights may not change it.', say: 'weights owns the list, best borrows it', names: [['weights', 0], ['best', 0, 'loan']], boxes: ['[0.2, 0.7]'] },
    2: { cap: 'Two lists, one owner each.', say: 'weights owns [9.9, 0.7], best owns [0.2, 0.7]', names: [['weights', 0], ['best', 1]], boxes: ['[9.9, 0.7]', '[0.2, 0.7]'] },
  },
  grid: {
    py: { cap: 'Four names for one row.', say: 'row and all three rows of the grid point at one list', names: [['row', 0], ['grid[0]', 0], ['grid[1]', 0], ['grid[2]', 0]], boxes: ['[1, 0, 0]'] },
    0: { cap: 'The first place in the grid took the row. There is nothing left for the other two.', say: 'grid 0 owns the row; the others get nothing', names: [['row', null, 'gone'], ['grid[0]', 0], ['grid[1]', null, 'refused'], ['grid[2]', null, 'refused']], boxes: ['[0, 0, 0]'] },
    1: { cap: 'Three loans for reading are fine, until the program wants to write through one.', say: 'row owns the list, three grid places borrow it', names: [['row', 0], ['grid[0]', 0, 'loan'], ['grid[1]', 0, 'loan'], ['grid[2]', 0, 'loan']], boxes: ['[0, 0, 0]'] },
    2: { cap: 'One loan for writing is out. A second is refused, and so is a third.', say: 'row owns the list, grid 0 has the only writing loan', names: [['row', 0], ['grid[0]', 0, 'loan'], ['grid[1]', null, 'refused'], ['grid[2]', null, 'refused']], boxes: ['[0, 0, 0]'] },
    3: { cap: 'Three rows. The last place takes the original, so only two copies are made.', say: 'each place in the grid owns a row of its own', names: [['row', null, 'gone'], ['grid[0]', 0], ['grid[1]', 1], ['grid[2]', 2]], boxes: ['[1, 0, 0]', '[0, 0, 0]', '[0, 0, 0]'] },
  },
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
    `<div class="doc py"><div class="doc-head"><span>${id}.py</span><span>Python ${d.version}${id === 'hits' ? ', free-threaded' : ''}</span></div><div class="src">${waves()}<pre class="gut" aria-hidden="true">${gut(n(d.python))}</pre><pre class="body" tabindex="0" role="region" aria-label="${id}.py">${paint(d.python, 'py')}</pre></div><div class="doc-foot"></div></div>` +
    `<div class="doc rs"><div class="doc-head"><span>${id}.rs</span><span>rustc ${VERDICTS.rustc}</span></div><div class="src">${waves()}<pre class="gut" aria-hidden="true"></pre><pre class="body"></pre></div><div class="doc-foot" aria-live="polite"></div><div class="map" role="group" aria-label="Versions of ${id}.rs"></div></div>` +
    (MEM[id] ? `<div class="mem" hidden><figure class="mpy"><figcaption></figcaption><div></div></figure><figure class="mrs"><figcaption></figcaption><div></div></figure></div>` : '');
  const pyFoot = $('.py .doc-foot', root), rsFoot = $('.rs .doc-foot', root), map = $('.map', root), mem = $('.mem', root), [, rsGut] = $$('.gut', root), rsBody = $('.rs .body', root);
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
  const memory = () => {
    if (!mem) return;
    mem.hidden = !open;
    [['.mpy', MEM[id].py], ['.mrs', MEM[id][pick.join('')]]].forEach(([s, m]) => { $(s + ' figcaption', mem).textContent = m.cap; $(s + ' div', mem).innerHTML = drawMem(m); });
  };
  const python = hit => {
    if (!open) {
      pyFoot.innerHTML = `<p class="q">${esc(d.ask)}</p><div class="opts">${d.guesses.map((g, i) => `<button type="button" class="opt" data-i="${i}">${esc(g)}</button>`).join('')}</div>`;
      return;
    }
    const g = guesses[id], good = g === d.answer;
    pyFoot.innerHTML = `<div class="foot-in"><p class="lab">${id === 'hits' ? 'Three runs print' : 'It runs, and prints'}</p><p class="out">${esc(d.out)}</p>${g == null ? '' : `<p class="guess">${good ? 'You said so.' : 'You said: ' + esc(d.guesses[g])}</p>`}</div>` + stamp('yes', `PYTHON ${d.version} · NO ERRORS ·`, '', hit);
  };
  const all = (o = {}) => { code(o.focus); python(o.py); verdict(o.rs); squares(); memory(); };
  const reveal = quiet => { if (open) return; open = true; all({ py: !quiet }); if (!quiet) { const s = $('.rs .stamp', root); if (s) { s.style.animationDelay = '.42s'; s.classList.add('hit'); } } tally(); };
  const change = focus => { const first = !open; if (first) { open = true; python(true); memory(); tally(); } code(focus); verdict(true); squares(); memory(); };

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

/* ── the first page ── */
const CRAB = '<g class="crab"><path class="in" d="M172 262C172 222 206 204 250 204S328 222 328 262C328 296 294 312 250 312S172 296 172 262Z"/><path d="M228 206C226 194 224 188 220 180M272 206C274 194 276 188 280 180M214 172a7 7 0 1 0 12 6a7 7 0 1 0 -12 -6M274 178a7 7 0 1 0 12 -6a7 7 0 1 0 -12 6M232 276C242 286 258 286 268 276M180 238C160 230 150 214 152 194M320 238C340 230 350 214 348 194M178 290C160 294 150 304 146 318M322 290C340 294 350 304 354 318M190 302C176 310 170 320 170 334M310 302C324 310 330 320 330 334M172 272C154 272 142 278 134 290M328 272C346 272 358 278 366 290"/><path class="in" d="M152 194C132 188 124 168 134 148C138 160 146 164 154 164C156 154 162 146 172 144C182 166 174 188 152 194Z"/><path class="in" d="M348 194C368 188 376 168 366 148C362 160 354 164 346 164C344 154 338 146 328 144C318 166 326 188 348 194Z"/></g>';
$('#rosette').innerHTML = `<svg class="turn" viewBox="0 0 500 500" aria-hidden="true">${ring(192, 44, 36, 7, '--g1', 6)}</svg><svg class="turn back" viewBox="0 0 500 500" aria-hidden="true">${ring(132, 46, 20, 8, '--g2', 5)}</svg><svg class="turn" viewBox="0 0 500 500" aria-hidden="true">${ring(70, 40, 12, 8, '--g3', 3)}</svg><svg viewBox="0 0 500 500" aria-hidden="true">${CRAB}</svg>` +
  stamp('yes', 'PYTHON · TWELVE PROGRAMS · NO ERRORS ·').replace('class="stamp', 'class="s-yes stamp') + stamp('no', '', 'E0382').replace('class="stamp', 'class="s-no stamp');

const html = document.documentElement, lamp = $('#lamp');
const label = () => { const on = html.dataset.theme === 'dark'; lamp.setAttribute('aria-pressed', String(on)); $('span', lamp).textContent = on ? 'Switch off the ultraviolet lamp' : 'Look under ultraviolet'; };
lamp.addEventListener('click', () => { const i = $(html.dataset.theme === 'dark' ? '#th-light' : '#th-dark'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); });
new MutationObserver(label).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
label();
$$('pre.list[data-lang]').forEach(p => { p.innerHTML = paint(p.textContent, p.dataset.lang); });
})();
