/* ══════════════════════════════════════════════════════════════════════
   DID YOU KNOW — one odd fact a day on the back of a card.

   assets/facts.json: card id → a list of [fact, page, evidence]. The fact
   of the day is picked by the reader's own date, so it changes at local
   midnight, and every list starts again when it runs out. Lists may have
   any length. `page` is the page of that guide which tells the story;
   `evidence` is a phrase on that page, and scripts/check-facts.js makes
   sure that it is still there.

   The button turns the card over: the fact takes the place of the text, so
   the grid never changes size. Without the file, there is no button.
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

  function add(card, label, list, nth, linkOf) {
    const foot = card.querySelector('.card-foot, .app-foot');
    const btn = el('button', 'dyk-btn', 'Did you know?');
    const back = el('div', 'dyk');
    const text = el('p', 'dyk-text'), link = el('a', 'dyk-link');
    btn.type = 'button';
    back.id = 'dyk-' + card.id;
    back.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', back.id);
    btn.setAttribute('aria-label', 'Did you know? A fact about ' + label);
    link.target = '_blank';
    link.rel = 'noopener';
    back.append(text, link);
    card.insertBefore(back, foot);

    const left = foot.querySelector('.card-badge');
    if (left) { const col = el('div', 'card-left'); foot.insertBefore(col, left); col.append(btn, left); }
    else foot.prepend(btn);

    btn.addEventListener('click', e => {
      e.stopPropagation();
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
      btn.textContent = open ? 'Turn back' : 'Did you know?';
      btn.setAttribute('aria-label', open ? 'Turn the ' + label + ' card back' : 'Did you know? A fact about ' + label);
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  fetch('assets/facts.json').then(r => r.ok ? r.json() : {}).then(facts => {
    let nth = 0;
    KB.live.forEach(r => {
      const card = document.getElementById('card-' + r.id), list = facts[r.id];
      if (card && list && list.length) add(card, r.label, list, nth++, page => ({ href: (r.base || r.url) + page, title: pageTitle(r, page) || 'Read the story' }));
    });
    KB.apps.forEach(a => {
      const card = document.getElementById('app-' + a.id), list = facts[a.id];
      if (card && a.url && list && list.length) add(card, a.label, list, nth++, page => ({ href: a.url + page, title: page ? 'See it on the timeline' : 'Open ' + a.label }));
    });
    /* the foot has a line more now: let the titles and the art check their fit again */
    document.dispatchEvent(new CustomEvent('kb:layout'));
  }).catch(() => {});
}());
