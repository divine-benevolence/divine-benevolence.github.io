/* ══════════════════════════════════════════════════════════════════════
   LANGUAGES — the page in the reader's own language.

   English lives in the page and in its scripts, exactly as before. This
   file swaps it for another language on screen: it looks up every piece of
   text (and every title, aria-label and placeholder) in a dictionary whose
   keys are the English strings, assets/i18n/<lang>.js. Text that a script
   adds later is translated before it is painted. Whatever a dictionary does
   not know stays in English, so a new card is never blank, only not yet
   translated. scripts/check-i18n.js lists what is missing.

   The choice is kept in localStorage under 'site-lang'. Every guide on
   divine-benevolence.github.io has the same origin, so they can all read it.
   ?lang=de in the address chooses a language too, for links.

   Load it in <head>, without defer:
     <script src="/assets/i18n.js?v=1" data-dict="/some-guide/i18n/"></script>
   data-dict is the folder of the dictionaries (default: i18n/ beside this
   file); they are fetched with the same ?v=, so raise it when one changes.

   Keys
     'Knowledge Base'              a whole string
     '{n1} chapters'               {n} a number, {s} a string that is looked
     'Open {s1} in a new tab'      up in turn, {r} one that is left alone
   A string may carry arrows or a leading dot, end in a full stop, or join
   parts with ' · '; the parts are looked up on their own. Months and
   <time datetime> come from the browser.

   Skipped: anything inside translate="no".
   For scripts: I18N.t(text), I18N.lang, I18N.set(lang), I18N.flush(), and
   the event 'i18n:change' on document.
   ══════════════════════════════════════════════════════════════════════ */
(function (W, D) {
  'use strict';
  const KEY = 'site-lang';
  /* the name in the language itself, the one on the button, the tag for <html>, and the offer to a first-time visitor */
  const LANGS = {
    en: { name: 'English', short: 'EN', tag: 'en' },
    zh: { name: '简体中文', short: '中文', tag: 'zh-Hans', offer: ['本页有中文版', '用中文阅读', '不用了'] },
    ja: { name: '日本語', short: '日本語', tag: 'ja', offer: ['このページは日本語でも読めます', '日本語で読む', '閉じる'] },
    ko: { name: '한국어', short: '한국어', tag: 'ko', offer: ['이 페이지는 한국어로도 볼 수 있습니다', '한국어로 읽기', '닫기'] },
    nl: { name: 'Nederlands', short: 'NL', tag: 'nl', offer: ['Deze pagina is er ook in het Nederlands', 'Lees in het Nederlands', 'Nee, bedankt'] },
    de: { name: 'Deutsch', short: 'DE', tag: 'de', offer: ['Diese Seite gibt es auch auf Deutsch', 'Auf Deutsch lesen', 'Nein, danke'] },
    pa: { name: 'ਪੰਜਾਬੀ', short: 'ਪੰਜਾਬੀ', tag: 'pa', offer: ['ਇਹ ਪੰਨਾ ਪੰਜਾਬੀ ਵਿੱਚ ਵੀ ਹੈ', 'ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ', 'ਨਹੀਂ, ਧੰਨਵਾਦ'] },
  };
  const me = D.currentScript, root = D.documentElement;
  const DIR = new URL(me.getAttribute('data-dict') || 'i18n/', me.getAttribute('data-dict') ? D.baseURI : me.src).href;
  const urlOf = l => DIR + l + '.js' + new URL(me.src).search;
  const known = l => Object.prototype.hasOwnProperty.call(LANGS, l);

  const saved = () => { try { const l = localStorage.getItem(KEY); return known(l) ? l : null; } catch (e) { return null; } };
  const save = l => { try { localStorage.setItem(KEY, l); } catch (e) { /* private mode: this visit only */ } };

  /* ── dictionaries ── */
  const dicts = {};
  const VAR = /\{([nsr])(\d)\}/g;
  const plain = s => s.replace(/[\u00AD\u200B]/g, '');       /* without the break hints */

  function add(l, entries, opts) {
    const d = dicts[l] || (dicts[l] = { map: new Map(), patterns: [], seen: new Map(), opts: {} });
    Object.assign(d.opts, opts);
    for (const k in entries) {
      if (k.search(VAR) < 0) { d.map.set(k, entries[k]); continue; }
      const names = [];
      const re = k.split(/(\{[nsr]\d\})/).map(p => {
        const m = /^\{([nsr])\d\}$/.exec(p);
        if (!m) return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        names.push(p);
        return m[1] === 'n' ? '(\\d[\\d.,]*)' : '(.+?)';
      }).join('');
      d.patterns.push({ re: new RegExp('^' + re + '$'), names, to: entries[k] });
    }
    d.seen.clear();
  }

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const date = (l, d, o) => new Intl.DateTimeFormat(LANGS[l].tag, o).format(d);

  /* one trimmed string; null when nothing in it is known */
  function look(d, l, s) {
    if (d.map.has(s)) return d.map.get(s);
    if (d.seen.has(s)) return d.seen.get(s);
    const out = work(d, l, s);
    if (d.seen.size > 6000) d.seen.clear();
    d.seen.set(s, out);
    return out;
  }
  function work(d, l, s) {
    if (!/\p{L}/u.test(s)) return null;
    let m = /^([·▶←★+\s]*)([\s\S]*?)([\s↗→·]*)$/.exec(s);
    if (m[1] || m[3]) { const r = look(d, l, m[2]); return r === null ? null : m[1] + r + m[3]; }
    if (s.includes(' · ')) {
      const parts = s.split(' · '), to = parts.map(p => look(d, l, p));
      return to.every(p => p === null) ? null : to.map((p, i) => p === null ? parts[i] : p).join(' · ');
    }
    m = /^([A-Z][a-z]+)(?: (\d{4}))?$/.exec(s);
    const mon = m ? MONTHS.indexOf(m[1]) : -1;
    if (mon > -1) return date(l, new Date(+m[2] || 2000, mon, 1), m[2] ? { month: 'long', year: 'numeric' } : { month: l === 'zh' ? 'short' : 'long' });   /* 12月, not 十二月 */
    for (const p of d.patterns) {
      const hit = p.re.exec(s);
      if (!hit) continue;
      const val = {};
      p.names.forEach((n, i) => { val[n] = n[1] === 's' ? look(d, l, hit[i + 1]) || hit[i + 1] : hit[i + 1]; });
      return p.to.replace(/\{[nsr]\d\}/g, n => n in val ? val[n] : n);
    }
    if (s.endsWith('.')) { const r = look(d, l, s.slice(0, -1)); if (r !== null) return r + (d.opts.stop || '.'); }
    return null;
  }

  /* keeps the space around a string; the line breaks of the HTML source count as one space */
  function raw(s) {
    const d = dicts[lang];
    if (lang === 'en' || !d) return s;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    if (!m[2]) return s;
    const r = look(d, lang, m[2].replace(/\s+/g, ' '));
    return r === null ? s : m[1] + r + m[3];
  }
  const t = s => plain(raw(String(s)));

  /* ── the page ── what each node said in English is remembered, so that any
     language can follow any other without a reload. */
  const ATTRS = ['title', 'aria-label', 'placeholder', 'aria-valuetext'];
  const SKIP = 'script,style,noscript,textarea,[translate="no"]';
  const texts = new WeakMap(), attrs = new WeakMap();

  function doText(n) {
    const v = n.nodeValue, was = texts.get(n);
    if (!was && !/\p{L}/u.test(v)) return;
    const en = was && was.out === v ? was.en : v, up = n.parentElement;
    const out = lang !== 'en' && up && up.tagName === 'TIME' && /^\d{4}-\d\d-\d\d$/.test(up.dateTime)
      ? date(lang, new Date(up.dateTime + 'T00:00:00'), { day: 'numeric', month: 'long' }) : raw(en);
    texts.set(n, { en, out });
    if (out !== v) n.nodeValue = out;
  }
  function doAttrs(e) {
    for (const a of ATTRS) {
      const v = e.getAttribute(a);
      if (!v) continue;
      let all = attrs.get(e);
      if (!all) attrs.set(e, all = {});
      const en = all[a] && all[a].out === v ? all[a].en : v, out = t(en);
      all[a] = { en, out };
      if (out !== v) e.setAttribute(a, out);
    }
  }
  function apply(n) {
    if (n.nodeType === 3) { if (n.parentElement && !n.parentElement.closest(SKIP)) doText(n); return; }
    if (n.nodeType !== 1 || n.closest(SKIP)) return;
    doAttrs(n);
    const walk = D.createTreeWalker(n, 5, { acceptNode: x => x.nodeType === 1 && x.matches(SKIP) ? 2 : 1 });
    while (walk.nextNode()) if (walk.currentNode.nodeType === 3) doText(walk.currentNode); else doAttrs(walk.currentNode);
  }

  let watcher = null;
  function digest(list) {
    for (const r of list) {
      if (r.type === 'childList') r.addedNodes.forEach(n => { if (n.isConnected) apply(n); });
      else if (r.type === 'characterData') apply(r.target);
      else if (!r.target.closest(SKIP)) doAttrs(r.target);
    }
    watcher.takeRecords();                                   /* our own changes */
  }
  const flush = () => { if (watcher) digest(watcher.takeRecords()); };
  function watch() {
    if (watcher) return;
    watcher = new MutationObserver(digest);
    watcher.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* The headline is handwritten in every language. Only its own few letters are fetched. */
  function handwriting() {
    const f = dicts[lang] && dicts[lang].opts.script;
    if (!f) return;
    root.style.setProperty('--font-script-local', '"' + f + '"');
    if (D.getElementById('i18n-font-' + lang)) return;
    const link = D.createElement('link');
    link.id = 'i18n-font-' + lang;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + '&display=swap&text=' + encodeURIComponent([...new Set(t('Let’s Learn!') + t('Pathways'))].join(''));
    D.head.appendChild(link);
  }

  /* ── choosing ── */
  let lang = 'en', turn = 0;
  function load(l) {
    if (l === 'en' || dicts[l]) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = D.createElement('script');
      s.src = urlOf(l);
      s.onload = () => dicts[l] ? ok() : no(new Error(l));
      s.onerror = () => { s.remove(); no(new Error(l)); };
      D.head.appendChild(s);
    });
  }
  function use(l) {
    lang = l;
    root.lang = LANGS[l].tag;
    root.style.removeProperty('--font-script-local');
    handwriting();
    flush();                                                 /* anything still waiting, before the swap */
    apply(root);
    if (l !== 'en') watch();
    if (watcher) watcher.takeRecords();
    D.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: l } }));
  }
  /* The new language spreads over the page from `from`, the button that was
     pressed. It is only saved once its dictionary has arrived. */
  function set(l, from) {
    if (!known(l)) return Promise.reject(new Error(l));
    const mine = ++turn;
    return load(l).then(() => {
      if (mine !== turn) return;
      save(l);
      if (l === lang) return;
      if (!from || !D.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { use(l); return; }
      const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      root.style.setProperty('--i18n-x', x + 'px');
      root.style.setProperty('--i18n-y', y + 'px');
      root.style.setProperty('--i18n-r', Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px');
      root.classList.add('i18n-swap');
      const v = D.startViewTransition(() => use(l));
      const done = () => { if (mine === turn) root.classList.remove('i18n-swap'); };
      v.finished.then(done, done);
      return v.updateCallbackDone;
    });
  }

  /* the first supported language the browser asks for, for the offer; null once a choice is saved */
  function wanted() {
    if (saved()) return null;
    for (const n of navigator.languages || [navigator.language || 'en']) {
      const l = String(n).slice(0, 2).toLowerCase();
      if (known(l)) return l === 'en' ? null : l;
    }
    return null;
  }

  W.I18N = { LANGS, add, t, raw, set, flush, wanted, save, get lang() { return lang; } };

  /* ── before the first paint ── the page waits for its dictionary, so a saved
     language never flashes English. Without the dictionary it is in English. */
  const asked = new URLSearchParams(location.search).get('lang');
  if (known(asked)) save(asked);
  const first = known(asked) ? asked : saved() || 'en';
  if (first !== 'en') {
    W.I18N.begin = () => { if (dicts[first]) { lang = first; root.lang = LANGS[first].tag; handwriting(); apply(root); watch(); } };
    D.write('<script src="' + urlOf(first).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"><\/script><script>I18N.begin()<\/script>');
  }

  /* chosen in another tab, or on another page before coming Back */
  const follow = () => { const l = saved(); if (l && l !== lang) set(l).catch(() => {}); };
  W.addEventListener('storage', e => { if (e.key === KEY) follow(); });
  W.addEventListener('pageshow', e => { if (e.persisted) follow(); });
}(window, document));
