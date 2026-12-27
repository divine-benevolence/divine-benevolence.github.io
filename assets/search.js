/* ═══════════════════════════════════════════════════════════════════════
   SEARCH — find any word or phrase in every chapter of every guide.

   search-index.json is built at deploy time by scripts/build-search-index.js
   (see .github/workflows/deploy-pages.yml): the plain text of each chapter,
   split into its sections. It is fetched the first time the search panel
   opens, never on page load.

   Matching, best first:
     1. exact     — the words in order, each allowed a suffix
                    ("limit" finds "limits"), across punctuation and spacing
     2. close     — the same, but a word may be misspelt by one or two letters
                    ("center limit theorem" finds "central limit theorem")
     3. all words — every word somewhere in the same section, any order
   Wrapping the query in "quotes" turns off 2 and 3.

   A result opens the chapter with a text fragment (#:~:text=…), so browsers
   that support it scroll to the match and highlight it.

   The chapters are in English. On a page in another language (assets/i18n.js)
   the translated titles and subjects of the chapters are searched as well.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const INDEX_URL = 'search-index.json';
  const WORD = /[\p{L}\p{N}]+/gu;
  const MAX_DOCS = 40, MAX_SECTIONS = 3;

  /* ── engine ────────────────────────────────────────────────────────── */

  let data = null, vocab = null, loading = null;

  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) {
      loading = fetch(INDEX_URL, { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(ix => {
          const counts = new Map();
          for (const d of ix.docs) {
            d.tl = d.t.toLowerCase();
            for (const s of d.s) {
              s.l = (s.h + '\n' + s.x).toLowerCase();
              for (const w of s.l.match(WORD) || []) counts.set(w, (counts.get(w) || 0) + 1);
            }
          }
          vocab = Array.from(counts, ([w, c]) => ({ w, c }));
          data = ix;
          return ix;
        })
        .catch(e => { loading = null; throw e; });
    }
    return loading;
  }

  /* optimal-string-alignment distance, bailing out once it exceeds max */
  function osa(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + cost);
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v);
        if (v < best) best = v;
      }
      if (best > max) return max + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  }

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])', SUF = '[\\p{L}\\p{N}]*';

  /* Words in the index a misspelt term could stand for. The first letter must
     match; the term is compared with the whole word and with the word cut to
     the term's length (so "center" reaches "central" through "centra"). */
  function nearWords(t) {
    const max = t.length >= 5 ? 2 : t.length === 4 ? 1 : 0;
    if (!max) return [];
    const out = [];
    for (const { w, c } of vocab) {
      if (w[0] !== t[0] || w.startsWith(t) || w.length < t.length - max) continue;
      const d = Math.min(osa(t, w, max), osa(t, w.slice(0, t.length), max), osa(t, w.slice(0, t.length + 1), max));
      if (d <= max) out.push({ w, c, d });
    }
    out.sort((a, b) => a.d - b.d || b.c - a.c);
    return out.slice(0, 60);
  }

  /* A close match counts only if the whole phrase is off by at most two
     letters, so "limit central" does not turn into "luminance contrast". */
  const MAX_TYPOS = 2;

  function search(q) {
    const quoted = /^\s*".*"\s*$/.test(q);
    const terms = (q.toLowerCase().match(WORD) || []);
    if (!terms.length) return null;

    const exactT = terms.map(t => esc(t) + SUF);
    const near = terms.map(t => quoted ? [] : nearWords(t));
    const dist = near.map(n => new Map(n.map(x => [x.w, x.d])));
    const fuzzyT = terms.map((t, i) => near[i].length
      ? '(?:' + exactT[i] + '|' + near[i].map(x => esc(x.w)).join('|') + ')' : exactT[i]);
    const typos = m => (m.match(WORD) || []).reduce((a, w, i) =>
      a + (i < terms.length && !w.startsWith(terms[i]) ? (dist[i].get(w) ?? 9) : 0), 0);
    const GAP = '[^\\p{L}\\p{N}]{1,4}';
    const phrase = parts => new RegExp(B + '(?:' + parts.join(GAP) + ')' + E, 'gu');
    const reExact = phrase(exactT);
    const reFuzzy = fuzzyT.some((p, i) => p !== exactT[i]) ? phrase(fuzzyT) : null;
    const reEach = terms.length > 1 && !quoted ? exactT.map(p => new RegExp(B + p, 'u')) : null;

    const hits = [];
    const phrases = new Map();          // what the close matches actually were
    for (const d of data.docs) {
      let doc = null;
      for (const s of d.s) {
        let tier = 0, ms = [];
        reExact.lastIndex = 0;
        ms = [...s.l.matchAll(reExact)];
        if (ms.length) tier = 3;
        else if (reFuzzy) {
          reFuzzy.lastIndex = 0;
          ms = [...s.l.matchAll(reFuzzy)].filter(m => typos(m[0]) <= MAX_TYPOS);
          if (ms.length) {
            tier = 2;
            for (const m of ms) phrases.set(m[0], (phrases.get(m[0]) || 0) + 1);
          }
        }
        if (!tier && reEach && reEach.every(r => r.test(s.l))) {
          tier = 1;
          ms = reEach.map(r => s.l.match(r)).filter(Boolean).map(m => Object.assign([m[0]], { index: m.index }));
        }
        if (!tier) continue;
        if (!doc) doc = { d, tier: 0, score: 0, secs: [] };
        const inHead = ms.some(m => m.index < s.h.length);
        const score = ms.length + (inHead ? 5 : 0);
        doc.secs.push({ s, tier, score, ms });
        doc.tier = Math.max(doc.tier, tier);
      }
      if (!doc) continue;
      const top = doc.secs.filter(x => x.tier === doc.tier);
      doc.score = top.reduce((a, x) => a + x.score, 0) + (reExact.test(d.tl) ? 20 : 0);
      reExact.lastIndex = 0;
      doc.count = top.reduce((a, x) => a + x.ms.length, 0);
      doc.secs = top.sort((a, b) => b.score - a.score);
      hits.push(doc);
    }
    hits.sort((a, b) => b.tier - a.tier || b.score - a.score);

    const best = hits.length ? hits[0].tier : 0;
    let suggestion = null;
    if (best === 2) suggestion = [...phrases].sort((a, b) => b[1] - a[1])[0][0];
    return { terms, best, suggestion, hits: hits.filter(h => h.tier === best || best === 3 && h.tier >= 2) };
  }

  /* ── the page's language ───────────────────────────────────────────── */

  const L10N = window.I18N;
  const t = s => L10N ? L10N.t(s) : s;
  /* a sentence with {0}, {1}… filled in after it was translated */
  const say = (s, ...v) => t(s).replace(/\{(\d)\}/g, (_, i) => v[i]);

  function searchTranslated(q) {
    const want = q.trim().replace(/^"|"$/g, '').toLowerCase();
    if (!want || !L10N || L10N.lang === 'en' || !window.KB) return [];
    const hits = [];
    window.KB.live.forEach(repo => {
      const r = data.repos.findIndex(x => x.id === repo.id);
      if (r < 0 || !repo.groups) return;
      const guide = t(repo.label).toLowerCase().includes(want);
      repo.groups.forEach(g => g.chs.forEach(c => {
        if (!c.u) return;
        const x = t(c.d || ''), at = x.toLowerCase().indexOf(want), inTitle = t(c.t).toLowerCase().includes(want);
        if (!inTitle && at < 0 && !guide) return;
        const ms = at < 0 ? [] : [Object.assign([x.substr(at, want.length)], { index: at + 1 })];
        hits.push({ d: { r, u: repo.base + c.u, n: c.n, t: c.t }, count: 1, score: inTitle ? 2 : at < 0 ? 0 : 1,
          secs: x ? [{ s: { h: '', x }, ms, own: true }] : [] });
      }));
    });
    return hits.sort((a, b) => b.score - a.score);
  }

  /* ── panel ─────────────────────────────────────────────────────────── */

  const dlg = document.getElementById('search');
  if (!dlg) return;
  const input = dlg.querySelector('#search-q');
  const status = dlg.querySelector('#search-status');
  const list = dlg.querySelector('#search-results');
  /* both are written in the page's language here, piece by piece */
  status.setAttribute('translate', 'no');
  list.setAttribute('translate', 'no');
  const openers = document.querySelectorAll('[data-search-open]');
  let timer = 0, lastFocus = null;

  const html = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function fragment(text) {
    return '#:~:text=' + encodeURIComponent(text).replace(/-/g, '%2D');
  }

  /* ~180 characters of the section around its first match, marks on every match */
  function snippet(sec) {
    const src = sec.s.h + '\n' + sec.s.x;
    const start = sec.s.h.length + 1;
    let ms = sec.ms.filter(m => m.index >= start);
    if (!ms.length) {                                    // match is in the heading or the title only
      const t = sec.s.x.slice(0, 180);
      return html(t) + (sec.s.x.length > 180 ? '…' : '');
    }
    const first = ms[0].index;
    let a = Math.max(start, first - 70), b = Math.min(src.length, first + 150);
    if (a > start) a = src.indexOf(' ', a) + 1 || a;
    if (b < src.length) b = src.lastIndexOf(' ', b) > a ? src.lastIndexOf(' ', b) : b;
    let out = '', at = a;
    for (const m of ms) {
      const e = m.index + m[0].length;
      if (m.index < at || e > b) continue;
      out += html(src.slice(at, m.index)) + '<mark>' + html(src.slice(m.index, e)) + '</mark>';
      at = e;
    }
    out += html(src.slice(at, b));
    return (a > start ? '…' : '') + out + (b < src.length ? '…' : '');
  }

  function render(res, q) {
    list.innerHTML = '';
    if (!res) { status.textContent = blurb(); return; }
    const Q = '<b>' + html(q.trim()) + '</b>';
    const n = res.hits.length;
    if (!n) {
      status.innerHTML = say('Nothing found for {0}. Try fewer or shorter words.', Q);
      return;
    }
    const pages = t(n === 1 ? '1 chapter' : n + ' chapters');
    if (res.best === 2) status.innerHTML = say('No exact match for {0} — showing {1} in {2}.', Q, '<b>' + html(res.suggestion) + '</b>', pages);
    else if (res.best === 1) status.innerHTML = say('No chapter has {0} as a phrase — {1} with every word in one section.', Q, pages);
    else status.innerHTML = say('{0} appears in {1}.', Q, pages);

    const frag = document.createDocumentFragment();
    res.hits.slice(0, MAX_DOCS).forEach(h => {
      const repo = data.repos[h.d.r];
      const li = document.createElement('li');
      li.className = 'sr-doc';
      li.style.setProperty('--sr-c', 'var(--c-' + repo.color + ')');
      li.style.setProperty('--sr-t', 'var(--t-' + repo.color + ')');
      const more = h.secs.length - MAX_SECTIONS;
      li.innerHTML =
        '<a class="sr-head" href="' + html(h.d.u) + '">' +
          '<span class="sr-repo">' + html(t(repo.label)) + '</span>' +
          '<span class="sr-title">' + (h.d.n ? '<span class="sr-n">' + html(h.d.n) + '</span>' : '') + html(t(h.d.t)) + '</span>' +
          '<span class="sr-count">' + t(h.count + (h.count === 1 ? ' match' : ' matches')) + '</span>' +
        '</a>' +
        '<ul class="sr-secs">' + h.secs.slice(0, MAX_SECTIONS).map(sec => {
          if (sec.own) return '<li><a class="sr-sec" href="' + html(h.d.u) + '"><span class="sr-snip">' + snippet(sec) + '</span></a></li>';
          const m = sec.ms.find(x => x.index > sec.s.h.length) || sec.ms[0];
          const raw = (sec.s.h + '\n' + sec.s.x).slice(m.index, m.index + m[0].length);
          return '<li><a class="sr-sec" href="' + html(h.d.u + fragment(raw)) + '">' +
            (sec.s.h ? '<span class="sr-h">' + html(sec.s.h) + '</span>' : '') +
            '<span class="sr-snip">' + snippet(sec) + '</span></a></li>';
        }).join('') + '</ul>' +
        (more > 0 ? '<p class="sr-more">' + t('+ ' + more + ' more section' + (more === 1 ? '' : 's') + ' in this chapter') + '</p>' : '');
      frag.appendChild(li);
    });
    if (n > MAX_DOCS) {
      const li = document.createElement('li');
      li.className = 'sr-more sr-cap';
      li.textContent = t('Showing the top ' + MAX_DOCS + ' of ' + n + ' chapters — add a word to narrow it down.');
      frag.appendChild(li);
    }
    list.appendChild(frag);
    list.scrollTop = 0;
  }

  function blurb() {
    if (!data) return t('Loading the index…');
    const guides = data.repos.filter(r => r.kind !== 'apps').length;
    return t('Search ' + data.docs.length + ' pages across ' + guides + ' guides and the apps — a word, a phrase, or a "quoted phrase" for exact matches only.');
  }

  function run() {
    const q = input.value;
    const url = new URL(location.href);
    if (q.trim()) url.searchParams.set('q', q.trim()); else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
    if (!data) return;
    let res = q.trim() ? search(q) : null;
    const own = q.trim() ? searchTranslated(q) : [];
    if (own.length) {
      const rest = res && res.best === 3 ? res.hits : [], seen = new Set(own.map(h => h.d.u));
      res = { best: 3, hits: own.concat(rest.filter(h => !seen.has(h.d.u))) };
    }
    render(res, q);
  }

  function open(q) {
    if (dlg.open) { input.focus(); input.select(); return; }
    lastFocus = document.activeElement;
    if (typeof q === 'string') input.value = q;
    dlg.showModal();
    document.documentElement.classList.add('search-open');
    input.focus();
    input.select();
    status.textContent = blurb();
    load().then(() => run(), () => {
      status.textContent = t('The search index could not be loaded. It is built when the site deploys — try again shortly.');
    });
  }

  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('search-open');
    const url = new URL(location.href);
    if (url.searchParams.has('q')) { url.searchParams.delete('q'); history.replaceState(history.state, '', url); }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });  // backdrop
  dlg.querySelector('.search-close').addEventListener('click', () => dlg.close());

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(run, data ? 140 : 0);
  });

  /* ↑/↓ walk the result links; Enter in the box opens the first one */
  dlg.addEventListener('keydown', e => {
    const links = [...list.querySelectorAll('a')];
    if (!links.length) return;
    const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (i < 0 ? 0 : Math.min(i + 1, links.length - 1)) : i - 1;
      if (next < 0) input.focus(); else links[next].focus();
    } else if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      (list.querySelector('.sr-sec') || links[0]).click();
    }
  });

  openers.forEach(b => {
    b.addEventListener('click', () => open());
    b.addEventListener('pointerenter', () => { load().catch(() => {}); }, { once: true });
  });

  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
    else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(); }
  });

  const isMac = /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll('.kbd-mod').forEach(k => { k.textContent = isMac ? '⌘' : 'Ctrl'; });

  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) open(q0);

  /* for scripts/test-search.js */
  window.__kbSearch = { load, search };
}());
