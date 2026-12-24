/* ══════════════════════════════════════════════════════════════════════
   DID YOU KNOW — one odd fact a day on the back of a card.

   assets/facts.json: card id → a list of [fact, page, evidence]. The fact
   of the day is picked by the reader's own date, so it changes at local
   midnight, and every list starts again when it runs out. Lists may have
   any length. `page` is the page of that guide which tells the story;
   `evidence` is a phrase on that page, and scripts/check-facts.js makes
   sure that it is still there.

   The ? button turns the card, and so does a click on a guide's card. The
   fact covers the front, so the grid never changes size. An app's card opens
   the app when it is clicked, so there only the ? turns it. A card without
   facts has no ? button.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const KB = window.KB;
  if (!KB) return;

  const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };

  function pageTitle(r, page) {
    for (const g of r.groups || []) for (const c of g.chs) if (c.u === page) return c.t;
    return '';
  }

  /* Half a turn takes the card edge-on, where nobody can see the faces
     change places. The other half brings the new face round. */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const at = deg => 'perspective(1100px) rotateY(' + deg + 'deg)';
  function turn(card, swap) {
    if (card.dataset.turning) return;
    if (still.matches || !card.animate) { swap(); return; }
    card.dataset.turning = '1';
    const over = () => { delete card.dataset.turning; };
    card.animate([{ transform: at(0) }, { transform: at(90) }], { duration: 190, easing: 'cubic-bezier(.5,0,.9,.6)' }).finished.then(() => {
      swap();
      return card.animate([{ transform: at(-90) }, { transform: at(0) }], { duration: 300, easing: 'cubic-bezier(.15,.6,.3,1)' }).finished;
    }).then(over, over);
  }

  function add(card, label, list, nth, linkOf, whole) {
    const btn = card.querySelector('.tool-fact');
    const back = el('div', 'dyk'), text = el('p', 'dyk-text'), link = el('a', 'dyk-link');
    back.id = 'dyk-' + card.id;
    back.hidden = true;
    link.target = '_blank';
    link.rel = 'noopener';
    back.append(text, link);
    card.insertBefore(back, card.querySelector('.card-foot, .app-foot'));
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', back.id);

    const flip = () => turn(card, () => {
      const open = back.hidden;
      if (open) {
        const [fact, page] = list[(today() + nth) % list.length];
        const to = linkOf(page);
        text.textContent = fact;
        link.textContent = to.title + ' →';
        link.href = to.href;
      }
      back.hidden = !open;
      card.classList.toggle('is-turned', open);
      btn.title = open ? 'Turn back' : 'An odd fact';
      btn.setAttribute('aria-label', open ? 'Turn the ' + label + ' card back' : 'Turn the ' + label + ' card over for an odd fact');
      btn.setAttribute('aria-expanded', String(open));
    });
    btn.addEventListener('click', flip);
    /* the card itself, except its buttons and links, and not while text is being selected */
    (whole ? card : back).addEventListener('click', e => {
      if (e.target.closest('a, button') || String(getSelection())) return;
      flip();
    });
    if (whole) card.dataset.turns = '';
  }

  fetch('assets/facts.json').then(r => r.ok ? r.json() : {}).then(facts => {
    let nth = 0;
    KB.live.forEach(r => {
      const card = document.getElementById('card-' + r.id), list = facts[r.id];
      if (card && list && list.length) add(card, r.label, list, nth++, page => ({ href: (r.base || r.url) + page, title: pageTitle(r, page) || 'Read the story' }), true);
    });
    KB.apps.forEach(a => {
      const card = document.getElementById('app-' + a.id), list = facts[a.id];
      if (card && a.url && list && list.length) add(card, a.label, list, nth++, page => ({ href: a.url + page, title: page ? 'See it on the timeline' : 'Open ' + a.label }), false);
    });
  }).catch(() => {}).then(() => {
    document.querySelectorAll('.tool-fact:not([aria-controls])').forEach(b => b.remove());
  });
}());
