/* The Cargo section and "Write your first program". What the terminals say comes from words.js, which
   programs/record_words.py writes. page.js calls FIRST.start with its own helpers. */
const FIRST = (() => {
'use strict';
let $, $$, esc, paint;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* type a command, then show what was recorded */
const jobs = new WeakMap();
function type(box, cmd, out, done) {
  clearTimeout(jobs.get(box));
  const end = () => { box.innerHTML = `<b>$ ${esc(cmd)}</b>\n${esc(out) || '<i>(says nothing, which is good news)</i>'}`; if (done) done(); };
  if (calm.matches) return end();
  let i = 0; const tick = () => { i += 2; box.innerHTML = `<b>$ ${esc(cmd.slice(0, i))}</b><span class="caret"></span>`; jobs.set(box, setTimeout(i < cmd.length ? tick : end, i < cmd.length ? 28 : 260)); };
  tick();
}

/* ── Cargo: eight commands and the files they leave behind ── */
const NOTES = {
  'cargo new words': ['uv init words', 'Makes a folder with a program in it that already works.'],
  'cargo run': ['uv run main.py', 'Builds whatever has changed, then runs it.'],
  'cargo check': ['mypy or Pyright', 'Asks the compiler for its opinion without making a program. The quickest of them, and the one you will use most.'],
  'cargo test': ['pytest', 'Runs the tests. Built in. There are none here yet.'],
  'cargo fmt': ['ruff format', 'Lays the code out the way everybody’s code is laid out.'],
  'cargo clippy': ['ruff check', 'Points out code that works but could be better, and says how.'],
  'cargo add itertools': ['uv add more-itertools', 'Fetches a package (a crate) and writes it into Cargo.toml.'],
  'cargo build --release': ['nothing quite like it', 'Builds the fast version, as one file you can hand to somebody. It also noticed that itertools is never used.'],
};
const FILES = {
  'Cargo.toml': 'pyproject.toml', 'Cargo.lock': 'uv.lock', '.gitignore': '.gitignore', 'src/main.rs': 'main.py',
  'target/debug/words': 'quick to build, slow to run', 'target/release/words': 'slow to build, quick to run',
};
function cargo() {
  const root = $('#cargo-desk'), T = WORDS.tour; let at = -1, file = null;
  root.innerHTML = `<ol class="cg-cmds">${T.map((t, i) => `<li><button type="button" data-i="${i}"><code>${esc(t.cmd)}</code><span>${esc(NOTES[t.cmd][0])}</span></button></li>`).join('')}</ol>` +
    `<div class="cg-main"><p class="cg-note" aria-live="polite"></p><pre class="term" tabindex="0" role="region" aria-label="Terminal"></pre></div>` +
    `<div class="cg-files"><p>words/</p><ul></ul><pre class="cg-view" tabindex="0" role="region" aria-label="File" hidden></pre></div>`;
  const note = $('.cg-note', root), term = $('.term', root), list = $('.cg-files ul', root), view = $('.cg-view', root);
  const all = t => ({ ...t.files, ...Object.fromEntries(t.built.map(b => [b, null])) });
  const files = fresh => {
    const now = at < 0 ? {} : all(T[at]), was = at > 0 ? all(T[at - 1]) : {};
    list.innerHTML = Object.keys(FILES).filter(f => f in now).map(f => {
      const c = !fresh ? '' : !(f in was) ? 'new' : was[f] !== now[f] ? 'changed' : '';
      const inner = `<code>${f}</code><span>${c ? c + ' · ' : ''}${FILES[f] === f ? 'the same' : FILES[f]}</span>`;
      return `<li class="${c}">${now[f] == null ? `<div>${inner}</div>` : `<button type="button" data-f="${f}" aria-pressed="${f === file}">${inner}</button>`}</li>`;
    }).join('');
    const text = file && now[file]; view.hidden = !text; if (text) view.innerHTML = file.endsWith('.rs') ? paint(text.trim(), 'rs') : esc(text.trim());
  };
  const run = i => {
    at = i; note.textContent = NOTES[T[i].cmd][1]; $$('.cg-cmds button', root).forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); b.classList.toggle('done', k < i); });
    file = { 0: 'src/main.rs', 6: 'Cargo.toml' }[i] || null; list.innerHTML = i ? list.innerHTML : ''; type(term, T[i].cmd, T[i].out, () => files(true));
  };
  root.addEventListener('click', e => { const c = e.target.closest('.cg-cmds button'), f = e.target.closest('[data-f]'); if (c) run(+c.dataset.i); else if (f) { file = file === f.dataset.f ? null : f.dataset.f; files(false); const g = $(`[data-f="${f.dataset.f}"]`, root); if (g) g.focus({ preventScroll: true }); } });
  $('#cargo-next').addEventListener('click', () => run((at + 1) % T.length));
  const eye = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { eye.disconnect(); if (at < 0) run(0); } }, { threshold: .3 }); eye.observe(root);
}

/* ── which lines of b are not in a (longest common subsequence) ── */
function added(a, b) {
  const m = a.length, n = b.length, L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = new Set(); let i = 0, j = 0;
  while (j < n) { if (i < m && a[i] === b[j]) { i++; j++; } else if (i < m && L[i + 1][j] >= L[i][j + 1]) i++; else out.add(j++); }
  return out;
}

/* ── one step of the program: two files side by side, each with its terminal ── */
const SLOT = /⟦([\s\S]*?)¦([\s\S]*?)⟧/;
function step(root) {
  const k = WORDS.steps.findIndex(s => s.id === root.dataset.step), s = WORDS.steps[k], before = WORDS.steps.slice(0, k).reverse();
  const older = { 'src/counter.rs': 'src/main.rs', 'counter.py': 'words.py' };
  const last = (lang, f) => { for (const n of [f, older[f]]) for (const p of before) if (n && p[lang][n]) return p[lang][n]; return null; };
  let fixed = 0; const open = { python: Object.keys(s.python)[0], rust: Object.keys(s.rust)[0] }, cmd = { python: 0, rust: 0 };
  root.innerHTML = ['python', 'rust'].map(l => `<div class="doc ${l === 'rust' ? 'rs' : 'py'}" data-l="${l}"><div class="doc-head tabs">${Object.keys(s[l]).map(f => `<button type="button" data-f="${f}">${f}</button>`).join('')}</div><div class="src"><pre class="gut" aria-hidden="true"></pre><pre class="body" tabindex="0" role="region"></pre></div><div class="doc-foot"><div class="cmds">${s.runs[0][l].map((r, i) => `<button type="button" class="opt" data-c="${i}">${esc(r.cmd)}</button>`).join('')}</div><pre class="term" tabindex="0" role="region" aria-label="Terminal"></pre></div></div>`).join('');
  const show = l => {
    const box = $(`[data-l="${l}"]`, root), f = open[l], raw = s[l][f], slot = raw.match(SLOT), text = slot ? raw.replace(SLOT, (_, a, b) => fixed ? b : a) : raw, old = last(l, f), lines = text.split('\n');
    const news = old ? added(old.replace(SLOT, '').split('\n'), lines) : new Set();
    let html = lines.map((x, i) => `<span class="ln${news.has(i) ? ' add' : ''}">${paint(x, l === 'rust' ? 'rs' : 'py') || ' '}</span>`);
    const nums = lines.map((_, i) => String(i + 1));
    if (slot) { const at = raw.slice(0, slot.index).split('\n').length + (fixed ? slot[2].split('\n').length - 1 : 0); html.splice(at, 0, `<span class="ln">            <span class="slot void" role="button" tabindex="0">${fixed ? '− take the repair out' : '+ put the repair in here'}</span></span>`); nums.splice(at, 0, ' '); }
    $('.gut', box).textContent = nums.join('\n'); $('.body', box).innerHTML = html.join(''); $('.body', box).setAttribute('aria-label', f);
    $$('.tabs button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  };
  const said = (l, slow) => { const box = $(`[data-l="${l}"]`, root), r = s.runs[Math.min(fixed, s.runs.length - 1)][l][cmd[l]]; $$('.cmds .opt', box).forEach((b, i) => b.setAttribute('aria-pressed', String(i === cmd[l]))); const t = $('.term', box); if (slow) type(t, r.cmd, r.out); else t.innerHTML = `<b>$ ${esc(r.cmd)}</b>\n${esc(r.out)}`; };
  const flip = l => { fixed = 1 - fixed; ['python', 'rust'].forEach(x => { show(x); said(x, true); }); const g = $(`[data-l="${l}"] .slot`, root); if (g) g.focus({ preventScroll: true }); };
  root.addEventListener('click', e => {
    const box = e.target.closest('.doc'); if (!box) return; const l = box.dataset.l, t = e.target.closest('.tabs button'), c = e.target.closest('.cmds .opt');
    if (t) { open[l] = t.dataset.f; show(l); } else if (c) { cmd[l] = +c.dataset.c; said(l, true); } else if (e.target.closest('.slot')) flip(l);
  });
  root.addEventListener('keydown', e => { if (e.target.closest('.slot') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(e.target.closest('.doc').dataset.l); } });
  ['python', 'rust'].forEach(l => { show(l); said(l); });
}

function start(h) {
  ({ $, $$, esc, paint } = h);
  cargo(); $$('.work').forEach(step);
  const box = $('#words-toy'); TOYS.mount(box, 'words', { key: () => '', verdict: () => ({ is: 'right' }), line: () => {}, fix: () => {} }).show();
}
return { start };
})();
