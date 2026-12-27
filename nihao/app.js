/* Ni Hao: the app. The lessons live in lang/*.js; this file draws them.
   One page, routed by the hash: #/ is the list of languages, #/zh/phrases a step
   of one language. No build step and no dependencies. */
(function () {
  'use strict';
  const N = window.NIHAO, STROKES = window.NIHAO_STROKES || {};
  const app = document.getElementById('app'), big = document.getElementById('big');
  const STEPS = [['meet', 'Meet'], ['script', 'Script'], ['sounds', 'Sounds'], ['phrases', 'Phrases'], ['signs', 'Signs'], ['test', 'Test']];
  const NEXT = { meet: 'Next: how it is written', script: 'Next: how it sounds', sounds: 'Next: phrases for your trip', phrases: 'Next: signs you will see', signs: 'Next: take the test' };
  const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][N.langs.length] || String(N.langs.length);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ── small helpers ── */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const paras = p => p.map(x => `<p>${esc(x)}</p>`).join('');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = (() => {
    let d = {};
    try { d = JSON.parse(localStorage.getItem('nihao') || '{}') || {}; } catch (e) { /* private mode: nothing is kept */ }
    return { get: (k, or) => k in d ? d[k] : or, set(k, v) { d[k] = v; try { localStorage.setItem('nihao', JSON.stringify(d)); } catch (e) { /* as above */ } } };
  })();
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',
    show: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
  };

  /* ── the voice ──
     The phone or computer speaks, with the voice it has for the language. Most
     phones have one built in, which works offline. Where there is none the
     buttons are hidden and the page says how to add one. */
  const synth = window.speechSynthesis;
  let voices = [], speaking = null;
  const code = v => v.lang.replace('_', '-').toLowerCase();
  function voiceFor(L) {
    const want = L.bcp.toLowerCase(), base = want.slice(0, 2);
    const rank = v => (code(v) === want ? 8 : 0) + (v.localService ? 4 : 0) + (/premium|enhanced|natural|neural|siri/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
    /* Cantonese voices call themselves zh-HK, yue-HK or zh-Hant-HK. They never read Mandarin, nor the other way round. */
    const canto = c => /^yue|^zh\b.*(hk|mo|yue)$/.test(c);
    return voices.filter(v => L.id === 'yue' ? canto(code(v)) : code(v).slice(0, 2) === base && !canto(code(v))).sort((a, b) => rank(b) - rank(a))[0] || null;
  }
  function say(L, text, btn, slow) {
    const v = voiceFor(L);
    if (!v) return;
    synth.cancel();
    if (speaking) speaking.classList.remove('is-on');
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = slow || store.get('slow', false) ? 0.6 : 0.9;
    speaking = btn || null;
    if (btn) {
      btn.classList.add('is-on');
      u.onend = u.onerror = () => btn.classList.remove('is-on');
    }
    say.keep = u;               /* Chrome drops an utterance nobody holds, and its end event with it */
    synth.speak(u);
  }
  const spoken = p => p.t || p.s;
  const playBtn = (text, label) => `<button type="button" class="play" data-say="${esc(text)}" aria-label="Hear ${esc(label || text)}">${ICON.play}</button>`;
  function voiceNote(L) {
    const v = voiceFor(L);
    if (!v) return `<p class="note voice-note"><b>This device has no ${L.name} voice, so there is no sound.</b> The “say” lines still work. To add a voice, search your device’s settings for “text-to-speech” or “voices”, download ${L.voice || L.name}, and open this page again.</p>`;
    if (!v.localService) return `<p class="note voice-note">The ${L.name} voice on this device needs the internet. For the trip, search your device’s settings for “text-to-speech” and download ${L.voice || L.name}.</p>`;
    return '';
  }
  function loadVoices() {
    voices = synth ? synth.getVoices() : [];
    const L = here.L;
    if (!L) return;
    app.classList.toggle('no-voice', !voiceFor(L));
    app.querySelectorAll('[data-voice-note]').forEach(n => { n.innerHTML = voiceNote(L); });
  }

  /* ── practice paper ──
     Each script gets the paper its learners write on: squares with a dashed
     cross, ruled lines, or one line that the letters hang from. */
  function paper(L, text) {
    if (L.paper === 'square') return `<span class="paper squares" lang="${L.bcp}" style="--n:${[...text].length}">${[...text].map(c => `<span class="sq"><span>${esc(c)}</span></span>`).join('')}</span>`;
    return `<span class="paper ${L.paper}" lang="${L.bcp}"><span>${esc(text)}</span></span>`;
  }

  /* ── drawing a character stroke by stroke ── */
  let uid = 0;
  function glyph(L, ch) {
    const d = (STROKES[L.id] || {})[ch], id = 'g' + (++uid);
    const cross = '<path class="cross" d="M54.500 0V109M0 54.500H109"/>';
    if (!d) {
      const size = [...ch].length > 1 ? Math.min(62, 108 / ([...ch].length * .58)) : 66;
      const line = L.paper === 'hanging' ? '<path class="line" d="M0 35.500H109"/>' : '<path class="line" d="M0 31H109M0 74H109"/><path class="cross" d="M0 45H109"/>';
      return { n: 0, html: `<svg class="glyph" viewBox="0 0 109 109" lang="${L.bcp}">${line}<text class="ghost" x="54.500" y="74" text-anchor="middle" font-size="${size}">${esc(ch)}</text><g class="trace"></g></svg>` };
    }
    if (d.o) {                                    /* outline + pen line (Chinese) */
      const box = 'transform="scale(.10645) translate(0 900) scale(1 -1)"';
      return { n: d.o.length, html: `<svg class="glyph" viewBox="0 0 109 109">${cross}<defs>${d.o.map((o, i) => `<clipPath id="${id}-${i}"><path d="${o}"/></clipPath>`).join('')}</defs>` +
        `<g ${box}>${d.o.map(o => `<path class="ghost" d="${o}"/>`).join('')}</g>` +
        `<g ${box}>${d.m.map((m, i) => `<path class="pen fat" pathLength="1" clip-path="url(#${id}-${i})" d="${m}"/>`).join('')}</g><g class="trace"></g></svg>` };
    }
    return { n: d.length, html: `<svg class="glyph" viewBox="0 0 109 109">${cross}${d.map(p => `<path class="ghost-line" d="${p}"/>`).join('')}${d.map(p => `<path class="pen" pathLength="1" d="${p}"/>`).join('')}<g class="trace"></g></svg>` };
  }
  function ink(svg, wait) {                       /* run the pen along every stroke */
    const pens = [...svg.querySelectorAll('.pen')];
    pens.forEach(p => p.getAnimations().forEach(a => a.cancel()));
    if (calm.matches) { pens.forEach(p => { p.style.strokeDashoffset = 0; }); return; }
    pens.forEach((p, i) => {
      p.style.strokeDashoffset = 1;
      p.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 420, delay: (wait || 0) + i * 520, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    });
  }
  function inkWhenSeen(svg, wait) {               /* the first character of a lesson waits until it is on the screen */
    if (!('IntersectionObserver' in window)) { requestAnimationFrame(() => ink(svg, wait)); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (!svg.querySelector('.pen') || !svg.querySelector('.pen').getAnimations().length) ink(svg, wait); } }, { threshold: .6 });
    io.observe(svg);
  }
  function tracing(svg) {                         /* a finger or a mouse draws on the paper */
    let line = null, pts = '';
    const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return p.x.toFixed(1) + ' ' + p.y.toFixed(1); };
    svg.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault(); svg.setPointerCapture(e.pointerId);
      line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pts = 'M' + at(e); line.setAttribute('d', pts + 'l.1 0');
      svg.querySelector('.trace').appendChild(line);
    });
    svg.addEventListener('pointermove', e => { if (line) { pts += 'L' + at(e); line.setAttribute('d', pts); } });
    ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { line = null; }));
  }

  /* the writing stage: a sheet of paper, and tiles that put a letter on it */
  function stage(L, tiles, opt) {
    const el = h(`<div class="stage"><div class="sheet"><div class="sheet-paper"></div><div class="sheet-info"><p class="sheet-name"></p><p class="sheet-note"></p>
      <div class="sheet-btns"><button type="button" class="btn small play-text" data-hear>Hear it</button><button type="button" class="btn small" data-strokes>Show the strokes</button><button type="button" class="btn small" data-clear hidden>Clear</button></div></div></div><div class="tiles-side"></div></div>`);
    const pap = el.querySelector('.sheet-paper'), hear = el.querySelector('[data-hear]'), strokes = el.querySelector('[data-strokes]'), clear = el.querySelector('[data-clear]');
    let now = null;
    function put(t, quiet) {
      now = t;
      const g = glyph(L, t.s);
      pap.innerHTML = g.html;
      const svg = pap.firstElementChild;
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', t.s + (g.n ? `, ${g.n} stroke${g.n > 1 ? 's' : ''}` : ''));
      tracing(svg);
      svg.addEventListener('pointerdown', () => { clear.hidden = false; });
      clear.hidden = true; strokes.hidden = !g.n; hear.hidden = !t.say;
      el.querySelector('.sheet-name').textContent = t.r;
      el.querySelector('.sheet-note').textContent = [t.e, g.n ? `${g.n} stroke${g.n > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ');
      el.querySelectorAll('.tile-ch').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ch === t.s)));
      if (quiet) inkWhenSeen(svg, 150); else ink(svg, 150);
      if (!quiet && t.say) say(L, t.say, hear);
    }
    hear.addEventListener('click', () => say(L, now.say, hear));
    strokes.addEventListener('click', () => ink(pap.firstElementChild));
    clear.addEventListener('click', () => { pap.querySelector('.trace').textContent = ''; clear.hidden = true; });
    function fill(list, cols) {
      const side = el.querySelector('.tiles-side');
      side.innerHTML = `<div class="tiles${cols ? ' fixed' : ''}" style="--cols:${cols || 0}" lang="${L.bcp}">${list.map(t => t ? `<button type="button" class="tile-ch" data-ch="${esc(t.s)}" aria-pressed="false"><b>${esc(t.s)}</b><small lang="en">${esc(t.r)}</small></button>` : '<span></span>').join('')}</div>`;
      side.querySelectorAll('.tile-ch').forEach(b => b.addEventListener('click', () => put(list.find(t => t && t.s === b.dataset.ch))));
      put(list.find(Boolean), true);
    }
    fill(tiles, opt && opt.cols);
    return { el, fill };
  }

  /* ── the kinds of lesson block, by `k` ── */
  const card = (L, [s, r, e], cls) => `<button type="button" class="word ${cls || ''}" data-say="${esc(s)}"><b lang="${L.bcp}">${esc(s)}</b><span>${esc(r)}</span>${e ? `<small>${esc(e)}</small>` : ''}</button>`;
  const BLOCKS = {
    text: () => null,
    build(L, b) {
      const arrows = b.sep === '→';
      return h(`<div class="sums">${b.items.map(it => `<div class="sum">${it.map(([s, e, r], i) => {
        const last = i === it.length - 1 && !arrows;
        const sign = i === 0 ? '' : `<i aria-hidden="true">${arrows ? '→' : last ? '=' : '+'}</i>`;
        return `<span class="term">${sign}<span class="part${last ? ' is-sum' : ''}"><b lang="${L.bcp}">${esc(s)}</b><small>${esc(e)}${r ? `<br>${esc(r)}` : ''}</small></span></span>`;
      }).join('')}</div>`).join('')}</div>`);
    },
    write(L, b) {
      const mute = b.mute || [];
      const el = stage(L, b.rows.map(([s, r, e, t]) => ({ s, r, e, say: mute.includes(s) ? '' : t || s })), { cols: b.grid }).el;
      if (b.voice) el.append(h(`<p class="after">${esc(b.voice)}</p>`));
      return el;
    },
    kana(L, b) {
      const set = i => b.rows.flatMap(r => { const ro = r[2].split(' '); return [...r[i]].map((c, j) => c === '\u3000' ? null : { s: c, r: ro[j], e: '', say: c }); });
      const st = stage(L, set(0), { cols: 5 });
      const pick = h('<div class="switch" role="group" aria-label="Alphabet"><button type="button" aria-pressed="true">Hiragana</button><button type="button" aria-pressed="false">Katakana</button></div>');
      [...pick.children].forEach((x, i) => x.addEventListener('click', () => { [...pick.children].forEach(y => y.setAttribute('aria-pressed', String(y === x))); st.fill(set(i), 5); }));
      const w = h('<div></div>'); w.append(pick, st.el);
      return w;
    },
    builder(L, b) {
      const pick = b.start.slice(), rows = b.rows;
      const el = h(`<div class="builder"><div class="built"><div class="built-paper"></div><p class="built-read"></p><p class="built-word"></p><button type="button" class="btn small play-text" data-hear>Hear it</button></div>
        <div class="slots">${rows.map(([name, ls], r) => `<div class="slot" role="group" aria-label="${esc(name)}"><p>${esc(name)}</p><div>${ls.map(([c, ro], i) => `<button type="button" data-r="${r}" data-i="${i}"><b lang="${L.bcp}">${c ? (b.kind === 'concat' && r ? '◌' + c : c) : '–'}</b><small>${esc(ro) || (c ? 'silent' : 'none')}</small></button>`).join('')}</div></div>`).join('')}</div></div>`);
      const LEAD = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', VOWEL = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', TAIL = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
      let made = '';
      const draw = () => {
        const c = rows.map((r, i) => r[1][pick[i]]);
        made = b.kind === 'hangul' ? String.fromCharCode(0xAC00 + (LEAD.indexOf(c[0][0]) * 21 + VOWEL.indexOf(c[1][0])) * 28 + (c[2][0] ? TAIL.indexOf(c[2][0]) : 0)) : c.map(x => x[0]).join('');
        el.querySelector('.built-paper').innerHTML = paper(L, made);
        el.querySelector('.built-read').textContent = c.map(x => x[1]).join('');
        el.querySelector('.built-word').textContent = b.words[made] ? 'A real word: ' + b.words[made] : '';
        el.querySelectorAll('.slot button').forEach(x => x.setAttribute('aria-pressed', String(pick[x.dataset.r] === +x.dataset.i)));
      };
      el.addEventListener('click', e => {
        const x = e.target.closest('.slot button');
        if (x) { pick[x.dataset.r] = +x.dataset.i; draw(); }
        const hear = e.target.closest('[data-hear]');
        if (hear) say(L, made, hear);
      });
      draw();
      if (b.after) el.append(h(`<p class="after">${esc(b.after)}</p>`));
      return el;
    },
    mixed(L, b) {
      return h(`<div class="mixed"><p class="mixed-s" lang="${L.bcp}">${b.parts.map(([s, k]) => `<span class="k-${k}">${esc(s)}</span>`).join('')}</p><p class="mixed-r">${playBtn(b.say, 'the sentence')} <span>${esc(b.roman)}</span></p>
        <dl>${b.legend.map(([k, t, d]) => `<div><dt class="k-${k}">${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div>`);
    },
    tones(L, b) {
      const el = h(`<div class="tones${b.items.length === 6 ? ' six' : ''}">${b.items.map(([s, r, e, how, d]) => `<button type="button" class="tone" data-say="${esc(s)}"><svg viewBox="0 0 100 76" aria-hidden="true"><path class="staff" d="M0 8H100M0 23H100M0 38H100M0 53H100M0 68H100"/><path class="curve" pathLength="1" d="${d}"/></svg><b>${esc(r)}</b><span lang="${L.bcp}">${esc(s)}</span><span>${esc(e)}</span><small>${esc(how)}</small></button>`).join('')}</div>`);
      el.addEventListener('click', e => {
        const t = e.target.closest('.tone');
        if (t && !calm.matches) t.querySelector('.curve').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 650, easing: 'ease-in-out' });
      });
      const w = h('<div></div>'); w.append(el, h(`<p class="after">${esc(b.after)}</p>`));
      return w;
    },
    letters(L, b) {
      return h(`<ul class="letters${b.words ? ' whole' : ''}">${b.items.map(([sym, how, s, r, e]) => `<li><b class="sym" lang="${L.bcp}">${esc(sym)}</b><span class="how">${esc(how)}</span><span class="eg">${playBtn(s)}<span><b lang="${L.bcp}">${esc(s)}</b> ${esc(r)}${e ? `<small>${esc(e)}</small>` : ''}</span></span></li>`).join('')}</ul>`);
    },
    pairs(L, b) {
      return h(`<div class="pairs">${b.items.map(p => `<div class="pair">${p.map(x => card(L, x)).join('')}</div>`).join('')}</div>`);
    },
  };
  function lessons(L, blocks, root) {
    blocks.forEach(b => {
      const s = h(`<section class="block"><h2>${esc(b.h)}</h2><div class="prose">${paras(b.p)}</div></section>`);
      const x = BLOCKS[b.k](L, b);
      if (x) s.append(x);
      root.append(s);
    });
  }

  /* ── the steps ── */
  const VIEWS = {
    meet(L, root) {
      const m = L.meet;
      root.append(h(`<section class="block"><h2>${esc(m.q)}</h2><div class="prose"><p class="lead">${esc(m.lead)}</p>${m.body.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</div></section>`));
      root.append(h(`<section class="block two"><div><h2>What helps you</h2><ul class="plain">${m.easy.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h2>What takes practice</h2><ul class="plain">${m.hard.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>`));
      root.append(h(`<section class="block"><h2>When you are there</h2><ul class="plain">${m.manners.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`));
      root.append(h(`<section class="block"><h2>Emergency numbers</h2>${sos(L)}</section>`));
    },
    script(L, root) { root.append(h('<div data-voice-note></div>')); lessons(L, L.script, root); },
    sounds(L, root) { root.append(h('<div data-voice-note></div>')); lessons(L, L.sounds, root); },

    phrases(L, root) {
      const groups = N.groups.filter(g => L.phrases.some(p => p.g === g.id));
      const top = h(`<div class="tools"><label class="find"><span class="sr">Find a phrase</span><input type="search" placeholder="Find a phrase: hotel, water, bill" autocomplete="off" spellcheck="false"></label>
        <label class="slow"><input type="checkbox"${store.get('slow', false) ? ' checked' : ''}> Speak slowly</label></div>`);
      const jump = h(`<nav class="jump" aria-label="Situations">${groups.map(g => `<button type="button" data-g="${g.id}">${esc(g.t)}</button>`).join('')}</nav>`);
      const list = h('<div></div>');
      root.append(h('<div data-voice-note></div>'), top, jump, h(`<details class="key"><summary>How to read the “say” lines</summary><p>${esc(L.key)}</p></details>`), list);
      groups.forEach(g => {
        const ps = L.phrases.filter(p => p.g === g.id);
        const s = h(`<section class="group" id="g-${g.id}"><h2>${esc(g.t)}</h2></section>`);
        if (g.id === 'help') s.append(h(sos(L)));
        if (g.id === 'num') {
          s.append(h(`<ul class="nums">${ps.map(p => `<li data-q="${esc([p.e, p.s, p.y, p.r].join(' ').toLowerCase())}"><button type="button" data-say="${esc(spoken(p))}"><i>${esc(p.e)}</i><b lang="${L.bcp}">${esc(p.s)}</b><span class="y">${esc(p.y)}</span>${p.r ? `<small>${esc(p.r)}</small>` : ''}</button></li>`).join('')}</ul>`));
          const notes = ps.filter(p => p.n).map(p => `<p><b>${esc(p.e)}</b> ${esc(p.n)}</p>`).join('');
          s.append(h(`<div class="after">${notes}<p>${esc(L.numNote)}</p></div>`));
        } else {
          s.append(h(`<ul class="phs">${ps.map(p => `<li class="ph" data-q="${esc([p.e, p.s, p.y, p.r].join(' ').toLowerCase())}">${playBtn(spoken(p), p.e)}<div><p class="en">${esc(p.e)}</p><p class="s" lang="${L.bcp}">${esc(p.s)}</p><p class="y"><span class="sr">Say: </span>${esc(p.y)}</p>${p.r ? `<p class="r">${esc(p.r)}</p>` : ''}${p.w ? `<p class="w">${esc(p.w)}</p>` : ''}${p.n ? `<p class="n">${esc(p.n)}</p>` : ''}</div><button type="button" class="show" data-show="${p.id}" aria-label="Show “${esc(p.e)}” in large letters">${ICON.show}</button></li>`).join('')}</ul>`));
        }
        list.append(s);
      });
      const none = h('<p class="none" hidden>Nothing here matches. Try a single word, such as “hotel”.</p>');
      list.append(none);
      top.querySelector('[type=search]').addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        let any = false;
        list.querySelectorAll('.group').forEach(g => {
          let n = 0;
          g.querySelectorAll('[data-q]').forEach(li => { const on = !q || li.dataset.q.includes(q); li.hidden = !on; if (on) n++; });
          g.hidden = !n; if (n) any = true;
        });
        none.hidden = any; jump.hidden = Boolean(q);
      });
      top.querySelector('[type=checkbox]').addEventListener('change', e => store.set('slow', e.target.checked));
      jump.addEventListener('click', e => { const b = e.target.closest('button'); if (b) document.getElementById('g-' + b.dataset.g).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });
      list.addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (b) showBig(L, L.phrases.find(p => p.id === b.dataset.show)); });
    },

    signs(L, root) {
      root.append(h(`<section class="block"><h2>Signs worth knowing by sight</h2><div class="prose"><p>You do not need to say these, only to recognise them. Hide the meanings and test yourself; tap a sign to check it.</p></div>
        <label class="slow"><input type="checkbox" id="hide"> Hide the meanings</label>
        <ul class="signs">${L.signs.map(s => `<li><button type="button" data-say="${esc(spoken(s))}">${plate(L, s)}<span class="mean"><b>${esc(s.e)}</b><span>${esc(s.y)}</span>${s.r ? `<small>${esc(s.r)}</small>` : ''}</span></button>${s.n ? `<p>${esc(s.n)}</p>` : ''}</li>`).join('')}</ul></section>`));
      const ul = root.querySelector('.signs');
      root.querySelector('#hide').addEventListener('change', e => { ul.classList.toggle('is-hidden', e.target.checked); ul.querySelectorAll('.is-open').forEach(x => x.classList.remove('is-open')); });
      ul.addEventListener('click', e => { const li = e.target.closest('li'); if (li) li.classList.add('is-open'); });
    },

    test(L, root) { testIntro(L, root); },
  };
  const plate = (L, s) => `<span class="plate p-${s.c}" lang="${L.bcp}" style="--len:${Math.max(3, [...s.s].length * (/[\u3000-\uD7FF]/.test(s.s) ? 1.05 : .62)).toFixed(1)}"><span>${esc(s.s)}</span></span>`;
  const sos = L => `<ul class="sos">${L.meet.sos.map(([t, n]) => `<li><a href="tel:${n}"><b>${n}</b><span>${esc(t)}</span></a></li>`).join('')}</ul>`;

  /* a phrase in letters big enough to hold up to a taxi driver */
  function showBig(L, p) {
    const longest = Math.max(...p.s.split(' ').map(w => [...w].length)), wide = /[\u3000-\uD7FF]/.test(p.s);
    big.style.setProperty('--lang', `var(--${L.id})`);
    big.innerHTML = `<div class="big-in"><p class="big-s" lang="${L.bcp}" style="--fit:${wide ? Math.max(4, Math.min(longest, 6)) * 1.12 : Math.max(5, longest) * .68}">${esc(p.s)}</p><p class="big-y">${esc(p.y)}</p><p class="big-e">${esc(p.e)}</p></div>
      <div class="big-btns"><button type="button" class="btn play-text" data-hear>Hear it</button><button type="button" class="btn" data-close>Close</button></div>`;
    big.classList.toggle('no-voice', !voiceFor(L));
    const hear = big.querySelector('[data-hear]');
    hear.addEventListener('click', () => say(L, spoken(p), hear));
    big.querySelector('[data-close]').addEventListener('click', () => big.close());
    big.showModal();
  }

  /* ── the test ──
     Ten questions: some written for the language (script, sounds, customs), the
     rest made from its phrases, signs and numbers, so every test is different. */
  function makeTest(L) {
    const ear = Boolean(voiceFor(L)), used = new Set();
    const real = L.phrases.filter(p => p.g !== 'num'), nums = L.phrases.filter(p => p.g === 'num');
    const others = (p, pool, key) => {
      const bad = new Set([p.id, ...(N.near[p.id] || [])]), seen = new Set([p[key]]);
      const near = shuffle(pool.filter(x => x.g === p.g)), far = shuffle(pool.filter(x => x.g !== p.g));
      return [...near, ...far].filter(x => !bad.has(x.id) && !seen.has(x[key]) && seen.add(x[key])).slice(0, 3);
    };
    const take = (pool, ok) => { const p = shuffle(pool).find(x => !used.has(x.id) && (!ok || ok(x))); used.add(p.id); return p; };
    const full = p => `${p.s}${p.r ? ` (${p.r})` : ''}`;
    const opts = (p, key, show, pool) => shuffle([p, ...others(p, pool, key)]).map(x => ({ html: show(x), ok: x === p, why: `“${full(x)}” means “${x.e}”.` }));
    const inWords = x => `<b lang="${L.bcp}">${esc(x.s)}</b><span>${esc(x.y)}</span>`, inEnglish = x => esc(x.e);
    const plain = p => p.s.toLowerCase() !== p.e.toLowerCase();

    const saying = () => { const p = take(real.filter(x => x.g !== 'hear'), x => x.when); return { s: 'Phrases', to: 'phrases', q: p.when, sub: 'What do you say?', o: opts(p, 's', inWords, real.filter(x => x.g !== 'hear')), x: `${full(p)}: “${p.e}”. Say ${p.y}.`, say: spoken(p), short: `${p.e}: ${p.s}` }; };
    const meaning = () => { const p = take(real, plain); return { s: 'Phrases', to: 'phrases', big: p.s, sub: 'What does this mean?', o: opts(p, 'e', inEnglish, real), x: `${full(p)} means “${p.e}”.`, say: spoken(p), short: `${p.s}: ${p.e}` }; };
    const hearing = () => { const p = take(real, plain); return { s: 'Listening', to: 'phrases', hear: spoken(p), sub: 'Listen. What did they say?', o: opts(p, 'e', inEnglish, real), x: `That was ${full(p)}, “${p.e}”.`, say: spoken(p), short: `${p.s}: ${p.e}` }; };
    const sign = () => { const p = take(L.signs, plain); return { s: 'Signs', to: 'signs', html: plate(L, p), sub: 'What does this sign say?', o: opts(p, 'e', inEnglish, L.signs), x: `${full(p)} means “${p.e}”.`, say: spoken(p), short: `${p.s}: ${p.e}` }; };
    const number = () => { const p = take(nums); return { s: 'Numbers', to: 'phrases', big: p.s, sub: 'Which number is this?', o: opts(p, 'e', inEnglish, nums), x: `${full(p)} is ${p.e}. Say ${p.y}.`, say: spoken(p), short: `${p.s}: ${p.e}` }; };
    const known = shuffle(L.quiz.filter(q => ear || !q.hear));
    const lesson = i => { const q = known[i]; return { s: q.s, to: q.to, q: q.q, hear: q.hear, o: shuffle(q.a.map((a, j) => ({ html: esc(a), ok: j === 0 }))), x: q.x, short: q.a[0].length < 40 ? `${q.q} ${q.a[0]}` : q.q }; };
    return [lesson(0), saying(), meaning(), sign(), lesson(1), saying(), number(), ear ? hearing() : meaning(), lesson(2), saying()];
  }

  function testIntro(L, root) {
    const best = store.get('best', {})[L.id];
    root.replaceChildren(h(`<section class="block test-intro"><h2>How much stuck?</h2><div class="prose"><p>Ten questions on the writing, the sounds, the phrases and the signs. You see the right answer after each one, and at the end a score with everything you missed.</p><p>The questions change every time.</p></div>
      ${best === undefined ? '' : `<p class="best">Your best so far: <b>${best} out of 10</b></p>`}<button type="button" class="btn main">Take the test</button></section>`));
    root.querySelector('.main').addEventListener('click', () => runTest(L, root, makeTest(L), false));
  }

  function runTest(L, root, qs, retry) {
    const log = [];
    const ask = i => {
      const q = qs[i];
      const el = h(`<section class="quiz"><div class="quiz-top"><p>Question ${i + 1} of ${qs.length}</p><progress max="${qs.length}" value="${i}" aria-hidden="true"></progress></div>
        ${q.html ? `<div class="quiz-sign">${q.html}</div>` : ''}${q.big ? `<p class="quiz-big" lang="${L.bcp}">${esc(q.big)}</p>` : ''}
        <h2 tabindex="-1">${esc(q.q || q.sub)}</h2>${q.q && q.sub ? `<p class="quiz-sub">${esc(q.sub)}</p>` : ''}
        ${q.hear ? `<button type="button" class="btn play-text" data-hear>${ICON.play} Play it again</button>` : ''}
        <ol class="opts">${q.o.map((o, j) => `<li><button type="button" data-j="${j}">${o.html}</button></li>`).join('')}</ol>
        <div class="verdict" role="status"></div></section>`);
      root.replaceChildren(el);
      el.querySelector('h2').focus({ preventScroll: true });
      scrollTo({ top: 0 });
      const hear = el.querySelector('[data-hear]');
      if (hear) { hear.addEventListener('click', () => say(L, q.hear, hear)); say(L, q.hear, hear); }
      el.querySelector('.opts').addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b || el.classList.contains('is-done')) return;
        el.classList.add('is-done');
        const mine = q.o[b.dataset.j], ok = mine.ok;
        el.querySelectorAll('.opts button').forEach((x, j) => { x.setAttribute('aria-disabled', 'true'); if (q.o[j].ok) x.classList.add('is-right'); else if (x === b) x.classList.add('is-wrong'); });
        log.push({ q, ok, mine });
        el.querySelector('progress').value = i + 1;
        const v = el.querySelector('.verdict');
        v.className = 'verdict ' + (ok ? 'good' : 'bad');
        v.append(h(`<p><b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(q.x)}${!ok && mine.why ? ' ' + esc(mine.why) : ''}</p>`));
        const next = h(`<button type="button" class="btn main">${i + 1 < qs.length ? 'Next question' : 'See my result'}</button>`);
        next.addEventListener('click', () => i + 1 < qs.length ? ask(i + 1) : report());
        v.append(next);
        next.focus({ preventScroll: true });
        v.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      });
    };
    const report = () => {
      const right = log.filter(x => x.ok), wrong = log.filter(x => !x.ok), share = right.length / log.length;
      const rate = share === 1 ? ['Ready to go', 'Everything right. You can read, greet and find your way.'] : share >= .8 ? ['You will get by', 'A small gap or two, listed below.'] : share >= .5 ? ['Getting there', 'The basics are in place. Go over the points below and try again.'] : ['Worth another read', 'Start with the lessons linked below. They are short.'];
      let isBest = false;
      if (!retry) { const best = store.get('best', {}); if (best[L.id] === undefined || right.length > best[L.id]) { isBest = best[L.id] !== undefined; best[L.id] = right.length; store.set('best', best); } }
      const skills = [...new Set(log.map(x => x.q.s))].map(s => { const a = log.filter(x => x.q.s === s); return [s, a.filter(x => x.ok).length, a.length]; });
      const el = h(`<section class="report"><p class="score"><b>${right.length}</b> out of ${log.length}</p><h2 tabindex="-1">${rate[0]}</h2><p class="rate">${isBest ? 'Your best score yet. ' : ''}${rate[1]}</p>
        <ul class="skills">${skills.map(([s, a, n]) => `<li><span>${s}</span><span class="pips" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('')}</span><span>${a} of ${n}</span></li>`).join('')}</ul>
        ${wrong.length ? `<h3>What to go over</h3><ul class="wrong">${wrong.map(({ q, mine }) => `<li><p class="wq">${q.html || ''}${q.big ? `<span lang="${L.bcp}">${esc(q.big)}</span> ` : ''}${esc(q.q || q.sub)}</p><p class="wm"><span>You said</span> <span>${mine.html}</span></p><p class="wr"><span>Right answer</span> <span>${q.o.find(o => o.ok).html}</span></p><p>${esc(q.x)}</p><p class="wl">${q.say || q.hear ? `<button type="button" class="link play-text" data-say="${esc(q.say || q.hear)}">Hear it</button>` : ''}<a href="#/${L.id}/${q.to}">Go to the lesson</a></p></li>`).join('')}</ul>` : ''}
        ${right.length ? `<h3>What you got right</h3><ul class="rightl">${right.map(({ q }) => `<li>${esc(q.short)}</li>`).join('')}</ul>` : ''}
        <div class="btns">${wrong.length ? '<button type="button" class="btn main" data-again>Retry the ones I missed</button>' : ''}<button type="button" class="btn${wrong.length ? '' : ' main'}" data-new>Take a new test</button></div></section>`);
      root.replaceChildren(el);
      el.querySelector('h2').focus({ preventScroll: true });
      scrollTo({ top: 0 });
      const again = el.querySelector('[data-again]');
      if (again) again.addEventListener('click', () => runTest(L, root, shuffle(wrong.map(x => x.q)).map(q => ({ ...q, o: shuffle(q.o) })), true));
      el.querySelector('[data-new]').addEventListener('click', () => runTest(L, root, makeTest(L), false));
    };
    ask(0);
  }

  /* ── pages ── */
  function home() {
    const zh = N.byId.zh, best = store.get('best', {});
    const el = h(`<div class="wrap">
      <section class="hero"><div class="hero-ink" aria-hidden="true">${['你', '好'].map(c => glyph(zh, c).html).join('')}</div>
        <div><h1>Ni Hao</h1><p class="hero-say">“nee how”. That is hello in Mandarin, and you can already say it.</p><p>${COUNT[0].toUpperCase() + COUNT.slice(1)} languages for people who have never seen them before: how the writing works, how to say it, and the phrases that get you to your hotel. It works without internet.</p></div></section>
      <h2 class="home-h">Where are you going?</h2>
      <ul class="langs">${N.langs.map(L => `<li><a class="lang" href="#/${L.id}" style="--lang:var(--${L.id})">${paper(L, L.hello)}<span class="lang-say">${esc(L.helloSay)}</span><span class="lang-n"><b>${esc(L.name)}</b> <span lang="${L.bcp}">${esc(L.own)}</span></span><small>${esc(L.where)}</small>${best[L.id] === undefined ? '' : `<small class="lang-best">Best test: ${best[L.id]} out of 10</small>`}</a></li>`).join('')}</ul>
      <section class="keep"><h2>Take it on the plane</h2><p id="offline"></p><p>To keep it at hand, add it to your home screen: on an iPhone tap Share, then “Add to Home Screen”; on Android open the browser menu and choose “Install” or “Add to Home screen”.</p><p>The phrases are spoken by the voices on your phone. Open each language you need once before you leave and check that you can hear it.</p><button type="button" class="btn" id="install" hidden>Install Ni Hao</button></section></div>`);
    app.replaceChildren(el);
    el.querySelectorAll('.hero-ink svg').forEach((s, i) => ink(s, 350 + i * 7 * 520));
    offline();
    if (prompt) armInstall();
  }
  function language(L, step) {
    const i = STEPS.findIndex(s => s[0] === step);
    const el = h(`<div class="wrap lang-page"><header class="lang-head"><div><h1>${esc(L.name)}</h1><p><span lang="${L.bcp}">${esc(L.own)}</span></p></div>${paper(L, L.hello)}</header>
      <nav class="steps" aria-label="${esc(L.name)}">${STEPS.map(([id, t]) => `<a href="#/${L.id}/${id}"${id === step ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div class="body"></div>
      ${NEXT[step] ? `<p class="next"><a class="btn main" href="#/${L.id}/${STEPS[i + 1][0]}">${NEXT[step]}</a></p>` : ''}</div>`);
    app.replaceChildren(el);
    VIEWS[step](L, el.querySelector('.body'));
  }

  const here = { L: null, step: '' };
  let first = true;
  function route() {
    const [id, step] = location.hash.replace(/^#\/?/, '').split('/');
    if (id && !N.byId[id]) return;                 /* some other anchor, such as the skip link */
    if (synth) synth.cancel();
    if (big.open) big.close();
    const L = N.byId[id] || null, same = L && here.L === L;
    here.L = L; here.step = L ? (VIEWS[step] ? step : 'meet') : '';
    app.classList.remove('no-voice');
    if (L) app.style.setProperty('--lang', `var(--${L.id})`); else app.style.removeProperty('--lang');
    if (L) language(L, here.step); else home();
    document.title = L ? `${STEPS.find(s => s[0] === here.step)[1]} · ${L.name} · Ni Hao` : 'Ni Hao: first words for your trip';
    document.querySelectorAll('#langs a').forEach(a => a.toggleAttribute('aria-current', Boolean(L) && a.dataset.id === L.id));
    loadVoices();
    if (!first) {
      const bar = same && app.querySelector('.steps');
      scrollTo({ top: bar ? Math.min(scrollY, bar.offsetTop - 60) : 0, behavior: 'instant' });
      app.focus({ preventScroll: true });
    }
    first = false;
  }

  document.getElementById('langs').innerHTML = N.langs.map(L => `<a href="#/${L.id}" data-id="${L.id}">${esc(L.name)}</a>`).join('');
  app.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b && here.L) say(here.L, b.dataset.say, b); });
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); app.focus(); });
  addEventListener('hashchange', route);
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);

  /* ── offline and install ── */
  let saved = false, prompt = null;
  function offline() {
    const p = document.getElementById('offline');
    if (!p) return;
    p.textContent = saved ? `All ${COUNT} languages are saved on this device. You can open this page with no connection.` : 'serviceWorker' in navigator ? `Saving all ${COUNT} languages on this device…` : 'This browser cannot save pages for offline use. Try Safari or Chrome.';
  }
  function armInstall() {
    const b = document.getElementById('install');
    if (!b) return;
    b.hidden = false;
    b.onclick = () => { const p = prompt; prompt = null; b.hidden = true; if (p) p.prompt(); };
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; armInstall(); });
  route();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { saved = true; offline(); })
      .catch(() => { const p = document.getElementById('offline'); if (p) p.textContent = 'This page could not be saved for offline use. Reload it to try again.'; });
  }
}());
