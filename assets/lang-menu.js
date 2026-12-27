/* The language button: a menu under any <button data-lang-open>, and a one-time offer to a visitor
   whose browser asks for a language we have. The engine is assets/i18n.js; this file is only its face.
   Colours come from the page (--bg, --text, --text-2, --rule, --focus) and fall back to the browser's own.

     <button class="…" type="button" data-lang-open aria-haspopup="menu" aria-expanded="false" title="Language">
       <span class="sr-only">Language</span> <svg…/> <span class="lang-now" translate="no">EN</span>
     </button>                                                                                          */
(function () {
  'use strict';
  const I = window.I18N, btn = document.querySelector('[data-lang-open]');
  if (!I || !btn) return;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  document.head.appendChild(el('style', '', `
.lang-menu, .lang-offer { position: fixed; z-index: 60; box-sizing: border-box; background: var(--bg, Canvas); color: var(--text, CanvasText);
  border: 1px solid var(--rule, currentColor); border-radius: 16px; box-shadow: 0 18px 50px -18px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.06); font-size: 15px; line-height: 1.4; }
.lang-menu { width: min(268px, calc(100vw - 32px)); padding: 6px; }
.lang-menu[hidden], .lang-offer[hidden] { display: none; }
.lang-item { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 8px 12px; border: 0; border-radius: 11px;
  background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.lang-item:hover { background: color-mix(in srgb, currentColor 7%, transparent); }
.lang-item:focus-visible, .lang-offer button:focus-visible { outline: 3px solid var(--focus, Highlight); outline-offset: -2px; }
.lang-item[aria-checked="true"] { font-weight: 600; }
.lang-item .there { margin-inline-start: auto; font-size: 13px; font-weight: 400; color: var(--text-2, inherit); }
.lang-item .tick { width: 14px; height: 14px; flex: none; visibility: hidden; }
.lang-item[aria-checked="true"] .tick { visibility: visible; }
.lang-item[aria-busy="true"] { opacity: .5; }
.lang-fail { margin: 0; padding: 4px 12px 8px; font-size: 13px; color: var(--text-2, inherit); }
.lang-offer { width: min(300px, calc(100vw - 32px)); padding: 14px 16px; animation: lang-in .5s cubic-bezier(.2,.8,.2,1) both; }
.lang-offer p { margin: 0 0 10px; }
.lang-offer div { display: flex; flex-wrap: wrap; gap: 6px; }
.lang-offer button { min-height: 36px; padding: 6px 14px; border: 1px solid var(--rule, currentColor); border-radius: 999px; background: none; color: inherit; font: inherit; font-size: 14px; cursor: pointer; }
.lang-offer button.yes { background: var(--text, CanvasText); border-color: transparent; color: var(--bg, Canvas); }
@keyframes lang-in { from { opacity: 0; transform: translateY(-8px); } }
/* the new language spreads from the button */
html.i18n-swap::view-transition-old(root) { animation: none; mix-blend-mode: normal; }
html.i18n-swap::view-transition-new(root) { mix-blend-mode: normal; animation: lang-spread .75s cubic-bezier(.4,0,.1,1) both; }
@keyframes lang-spread { from { clip-path: circle(0 at var(--i18n-x) var(--i18n-y)); } to { clip-path: circle(var(--i18n-r) at var(--i18n-x) var(--i18n-y)); } }
@media (prefers-reduced-motion: reduce) { .lang-offer { animation: none; } }`));

  /* ── the menu ── every language under its own name, so that it can be found
     by someone who reads no other. */
  const menu = el('div', 'lang-menu');
  menu.id = 'lang-menu';
  menu.hidden = true;
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Language');
  btn.setAttribute('aria-controls', menu.id);
  const fail = el('p', 'lang-fail', 'This language could not be loaded. Try again in a moment.');
  fail.setAttribute('role', 'status');
  fail.hidden = true;

  const items = Object.keys(I.LANGS).map(l => {
    const b = el('button', 'lang-item');
    b.type = 'button';
    b.dataset.lang = l;
    b.tabIndex = -1;
    b.setAttribute('role', 'menuitemradio');
    b.setAttribute('translate', 'no');
    b.innerHTML = '<svg class="tick" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.500 5.500 11 12 3.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const own = el('span', '', I.LANGS[l].name);
    own.lang = I.LANGS[l].tag;
    b.append(own, el('span', 'there'));
    b.addEventListener('click', () => choose(l, b));
    menu.appendChild(b);
    return b;
  });
  menu.appendChild(fail);
  document.body.appendChild(menu);

  function choose(l, b) {
    fail.hidden = true;
    b.setAttribute('aria-busy', 'true');
    I.set(l, btn).then(() => open(false, true), () => { fail.hidden = false; }).then(() => b.removeAttribute('aria-busy'));
  }

  function paint() {
    const now = I.LANGS[I.lang], names = new Intl.DisplayNames([now.tag], { type: 'language' });
    btn.querySelector('.lang-now').textContent = now.short;
    items.forEach(b => {
      const l = b.dataset.lang;
      b.setAttribute('aria-checked', String(l === I.lang));
      b.lastChild.textContent = l === I.lang ? '' : names.of(I.LANGS[l].tag.slice(0, 2));
    });
  }

  function hang(box) {                                       /* under the button, never off the screen */
    const r = btn.getBoundingClientRect(), w = box.offsetWidth;
    box.style.left = Math.max(16, Math.min(r.right - w, document.documentElement.clientWidth - w - 16)) + 'px';
    box.style.top = (r.bottom + 10) + 'px';
  }
  function open(show, focus) {
    if (show && offer) offer.hidden = true;
    menu.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
    if (show) { hang(menu); (items.find(b => b.dataset.lang === I.lang) || items[0]).focus({ preventScroll: true }); }
    else if (focus) btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', () => open(menu.hidden));
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement), n = items.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); items[to].focus(); }
    else if (e.key === 'Escape') { e.stopPropagation(); open(false, true); }
    else if (e.key === 'Tab') open(false);
  });
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) open(false); });
  window.addEventListener('resize', () => { if (!menu.hidden) hang(menu); if (offer && !offer.hidden) hang(offer); });
  document.addEventListener('i18n:change', paint);
  paint();

  /* ── the offer ── once, in the visitor's own language. Any answer is final. */
  let offer = null;
  const l = I.wanted();
  if (l) setTimeout(() => {
    if (I.wanted() !== l || !menu.hidden || document.querySelector('dialog[open]')) return;
    const [line, yes, no] = I.LANGS[l].offer;
    offer = el('div', 'lang-offer');
    offer.lang = I.LANGS[l].tag;
    offer.setAttribute('role', 'region');
    offer.setAttribute('aria-label', line);
    offer.setAttribute('translate', 'no');
    const row = el('div'), y = el('button', 'yes', yes), n = el('button', '', no);
    y.type = n.type = 'button';
    y.addEventListener('click', () => I.set(l, btn).then(() => { offer.hidden = true; }, () => { offer.hidden = true; }));
    n.addEventListener('click', () => { I.save('en'); offer.hidden = true; });
    row.append(y, n);
    offer.append(el('p', '', line), row);
    document.body.appendChild(offer);
    hang(offer);
    document.addEventListener('i18n:change', () => { offer.hidden = true; });
  }, 1200);
}());
