/* ═══════════════════════════════════════════════════════════════════════
   No Sleep's card on the home page: Trio, running as it does in the app
   when nothing has been changed. Dark, a new picture on every visit, seven
   seconds on each and three to the next. Drawn by the app's own shader
   (patterns.js, fetched only when the card comes near the screen).
   With reduced motion it is one still picture. With the card art switched
   off, or without WebGL2, the card stays plain.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const card = document.getElementById('app-nosleep');
  if (!card || !('IntersectionObserver' in window)) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const LOOK = { lit: false, paper: [0, 0, 0], speed: 1, calm: false };
  const STEP = 1 / 30;               /* the folds move slowly: 30 pictures a second are plenty */

  const view = document.createElement('canvas');
  view.className = 'card-trio';
  view.setAttribute('aria-hidden', 'true');

  let engine = null, ctx = null, near = false, raf = 0, last = 0, asked = false;

  const wanted = () => near && !document.hidden && root.dataset.cards !== 'basic';

  function paint(dt) {
    const s = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(card.clientWidth * s), h = Math.round(card.clientHeight * s);
    if (!w || !h) return;
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    if (engine.live(dt, ctx, LOOK)) card.classList.add('has-trio');
  }

  function tick(now) {
    raf = 0;
    if (!wanted() || reduce.matches) return;
    const dt = (now - last) / 1000;
    if (dt >= STEP - .004) { last = now; paint(Math.min(dt, .1)); }
    raf = requestAnimationFrame(tick);
  }

  function run() {
    if (!engine || !wanted()) return;
    paint(0);                        /* at once, so a resized canvas is never left empty */
    if (!raf && !reduce.matches) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function start() {
    const gl = document.createElement('canvas');
    try {
      engine = window.NoSleepPatterns.create(gl);
      if (!engine) return;
      engine.set('trio');
      ctx = view.getContext('2d');
      card.prepend(view);
      run();
    } catch (e) { engine = null; view.remove(); card.classList.remove('has-trio'); }
  }

  function load() {
    if (asked) return;
    asked = true;
    const s = document.createElement('script');
    s.src = 'assets/nosleep/patterns.js?v=2';
    s.onload = start;
    document.head.appendChild(s);
  }

  new IntersectionObserver(list => {
    near = list[list.length - 1].isIntersecting;
    if (!near) return;
    if (asked) run(); else load();
  }, { rootMargin: '200px 0px' }).observe(card);

  document.addEventListener('visibilitychange', run);
  if ('ResizeObserver' in window) new ResizeObserver(run).observe(card);
  /* the appearance panel: card art switched back on */
  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['data-cards'] });
  if (reduce.addEventListener) reduce.addEventListener('change', run);
}());
