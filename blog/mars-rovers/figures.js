/* The facts, and the figures made from them. Status checked on 29 December 2026.
   window.MARS = { rovers, marks }; a mark is something the light can stand on: () => [x, y] on the screen. */
(function () {
  'use strict';
  const rovers = [
    { id: 'sojourner', name: 'Sojourner', who: 'NASA', launch: '4 December 1996', land: '4 July 1997', year: 1997, plan: 7, sols: 83, km: .104, drove: '104 m', where: 'Ares Vallis', now: 'Stopped, 1997', at: [19.13, -33.22] },
    { id: 'spirit', name: 'Spirit', who: 'NASA', launch: '10 June 2003', land: '4 January 2004', year: 2004, plan: 90, sols: 2208, km: 7.73, drove: '7.73 km', where: 'Gusev crater', now: 'Stopped, 2010', at: [-14.57, 175.47] },
    { id: 'opportunity', name: 'Opportunity', who: 'NASA', launch: '7 July 2003', land: '25 January 2004', year: 2004, plan: 90, sols: 5111, km: 45.16, drove: '45.16 km', where: 'Meridiani Planum', now: 'Stopped, 2018', at: [-1.95, -5.53] },
    { id: 'curiosity', name: 'Curiosity', who: 'NASA', launch: '26 November 2011', land: '6 August 2012', year: 2012, plan: 668, sols: 5118, km: 38.58, drove: '38.6 km', where: 'Gale crater', now: 'Driving', on: true, at: [-4.59, 137.44] },
    { id: 'perseverance', name: 'Perseverance', who: 'NASA', launch: '30 July 2020', land: '18 February 2021', year: 2021, plan: 668, sols: 2083, km: 45.28, drove: '45.28 km', where: 'Jezero crater', now: 'Driving', on: true, at: [18.44, 77.45] },
    { id: 'zhurong', name: 'Zhurong', who: 'China', launch: '23 July 2020', land: '14 May 2021', year: 2021, plan: 90, sols: 347, km: 1.921, drove: '1.92 km', where: 'Utopia Planitia', now: 'Stopped, 2022', at: [25.1, 109.92] }
  ];
  const n = x => x.toLocaleString('en-GB');
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const marks = new Map();

  /* the card of each rover, and the table */
  document.querySelectorAll('[data-ledger]').forEach(d => {
    const r = rovers.find(r => r.id === d.dataset.ledger);
    [['Launched', r.launch], ['Landed', `${r.land}, ${r.where}`], ['Drove', r.drove + (r.on ? ' so far' : '')], ['Sent by', r.who]].forEach(([a, b]) => { const w = el('div'); w.append(el('dt', '', a), el('dd', '', b)); d.append(w); });
  });
  const body = document.getElementById('board');
  rovers.forEach(r => { const tr = el('tr', r.on ? 'on' : ''); tr.dataset.lamp = ''; tr.innerHTML = `<th scope="row"><a href="#${r.id}">${r.name}</a></th><td class="now">${r.now}</td><td>${r.year}</td><td>${n(r.plan)} sols</td><td>${n(r.sols)} sols${r.on ? '<span class="so"> so far</span>' : ''}</td><td>${r.drove}</td>`; body.append(tr); });

  /* one line per rover, drawn from the left as it scrolls into view; the light is the pen */
  const NS = 'http://www.w3.org/2000/svg';
  function lines(id, max, value, label, extra) {
    const fig = document.getElementById(id), box = el('div', 'lines'); fig.append(box);
    rovers.forEach(r => {
      const row = el('div', 'line' + (r.on ? ' on' : '')), v = value(r) / max; row.dataset.lamp = '';
      row.innerHTML = `<b>${r.name}</b><span class="run"><i class="fill" style="--v:${(v * 100).toFixed(3)}%"></i>${extra ? extra(r, max) : ''}<em style="left:calc(${(v * 100).toFixed(3)}% + .6rem)">${label(r)}</em></span>`;
      box.append(row); const fill = row.querySelector('.fill'), run = row.querySelector('.run'), em = row.querySelector('em');
      /* p from 0 to 1 draws the line; it answers where its end is */
      row.draw = p => { fill.style.transform = `scaleX(${p})`; em.style.opacity = p > .97 ? 1 : 0; };
      marks.set(row, p => { const b = run.getBoundingClientRect(); return [b.left + b.width * v * p, b.top + b.height / 2]; });
    });
    return box;
  }
  const far = lines('c-far', 52, r => r.km, r => r.drove);
  far.append(el('i', 'marathon', '<span>marathon</span>')); far.style.setProperty('--m', (42.195 / 52 * 100).toFixed(3));
  lines('c-long', 6000, r => r.sols, r => `${n(r.sols)}${r.on ? ' and counting' : ''}`, (r, max) => `<i class="plan" style="left:${(r.plan / max * 100).toFixed(3)}%" title="Planned: ${n(r.plan)} sols"></i>`);

  /* every launch: name, who, date, outcome (w worked, p part, l lost, g going), what happened */
  const T = [
    ['1M No. 1', 'USSR', '10 October 1960', 'l', 'The rocket failed.'], ['1M No. 2', 'USSR', '14 October 1960', 'l', 'The rocket failed.'], ['2MV-4 No. 1', 'USSR', '24 October 1962', 'l', 'Broke up in Earth orbit.'], ['Mars 1', 'USSR', '1 November 1962', 'l', 'Went silent on the way.'], ['2MV-3 No. 1', 'USSR', '4 November 1962', 'l', 'Never left Earth orbit.'], ['Mariner 3', 'NASA', '5 November 1964', 'l', 'Its cover did not come off.'], ['Mariner 4', 'NASA', '28 November 1964', 'w', 'The first to fly past Mars and send pictures.'], ['Zond 2', 'USSR', '30 November 1964', 'l', 'Went silent on the way.'], ['Mariner 6', 'NASA', '25 February 1969', 'w', 'Flew past.'], ['2M No. 521', 'USSR', '27 March 1969', 'l', 'The rocket failed.'], ['Mariner 7', 'NASA', '27 March 1969', 'w', 'Flew past, five days behind Mariner 6.'], ['2M No. 522', 'USSR', '2 April 1969', 'l', 'The rocket failed.'],
    ['Mariner 8', 'NASA', '9 May 1971', 'l', 'The rocket failed.'], ['Kosmos 419', 'USSR', '10 May 1971', 'l', 'Never left Earth orbit.'], ['Mars 2', 'USSR', '19 May 1971', 'p', 'The orbiter worked. The lander crashed, with the first rover on board.'], ['Mars 3', 'USSR', '28 May 1971', 'p', 'The first soft landing. Silent within two minutes.'], ['Mariner 9', 'NASA', '30 May 1971', 'w', 'The first to orbit another planet.'], ['Mars 4', 'USSR', '21 July 1973', 'p', 'Missed its orbit, but took pictures flying past.'], ['Mars 5', 'USSR', '25 July 1973', 'w', 'Orbited for nine days.'], ['Mars 6', 'USSR', '5 August 1973', 'p', 'The lander went silent at touchdown.'], ['Mars 7', 'USSR', '9 August 1973', 'p', 'The lander missed the planet.'], ['Viking 1', 'NASA', '20 August 1975', 'w', 'Orbiter and lander both worked, for years.'], ['Viking 2', 'NASA', '9 September 1975', 'w', 'Orbiter and lander both worked, for years.'],
    ['Phobos 1', 'USSR', '7 July 1988', 'l', 'Went silent on the way.'], ['Phobos 2', 'USSR', '12 July 1988', 'p', 'Studied Mars from orbit, then went silent before its landers left.'],
    ['Mars Observer', 'NASA', '25 September 1992', 'l', 'Went silent just before arriving.'], ['Mars Global Surveyor', 'NASA', '7 November 1996', 'w', 'Mapped Mars for ten years.'], ['Mars 96', 'Russia', '16 November 1996', 'l', 'Fell back to Earth.'], ['Mars Pathfinder', 'NASA', '4 December 1996', 'w', 'Brought Sojourner.'], ['Nozomi', 'Japan', '3 July 1998', 'l', 'Ran short of fuel and missed its orbit.'], ['Mars Climate Orbiter', 'NASA', '11 December 1998', 'l', 'One team worked in pounds, another in newtons. It flew too low.'], ['Mars Polar Lander', 'NASA', '3 January 1999', 'l', 'Lost during landing.'],
    ['Mars Odyssey', 'NASA', '7 April 2001', 'w', 'Worked for 25 years, until this month.'], ['Mars Express', 'ESA', '2 June 2003', 'p', 'The orbiter still works. Its lander, Beagle 2, never called.'], ['Spirit', 'NASA', '10 June 2003', 'w', 'Drove until 2010.'], ['Opportunity', 'NASA', '7 July 2003', 'w', 'Drove until 2018.'], ['Mars Reconnaissance Orbiter', 'NASA', '12 August 2005', 'w', 'Still working.'], ['Phoenix', 'NASA', '4 August 2007', 'w', 'Dug up ice near the north pole.'],
    ['Fobos-Grunt', 'Russia', '8 November 2011', 'l', 'Never left Earth orbit. China’s first Mars orbiter was on board.'], ['Curiosity', 'NASA', '26 November 2011', 'w', 'Still driving.'], ['Mars Orbiter Mission', 'India', '5 November 2013', 'w', 'India’s first try, and it worked for eight years.'], ['MAVEN', 'NASA', '18 November 2013', 'w', 'Worked until December 2025.'], ['ExoMars 2016', 'ESA, Russia', '14 March 2016', 'p', 'The orbiter still works. The test lander, Schiaparelli, crashed.'], ['InSight', 'NASA', '5 May 2018', 'w', 'Listened for marsquakes for four years.'],
    ['Hope', 'UAE', '19 July 2020', 'w', 'Still working.'], ['Tianwen-1', 'China', '23 July 2020', 'w', 'Brought Zhurong. The orbiter still works.'], ['Mars 2020', 'NASA', '30 July 2020', 'w', 'Brought Perseverance, still driving, and Ingenuity.'], ['ESCAPADE', 'NASA', '13 November 2025', 'g', 'Twins. Left Earth’s neighbourhood in November 2026, due in September 2027.'], ['MMX', 'Japan', '19 October 2026', 'g', 'Bound for the moon Phobos, due in August 2027.']
  ];
  const WORD = { w: 'Worked', p: 'Part of it worked', l: 'Lost', g: 'On the way' };
  const grid = document.getElementById('tries-grid'), say = document.getElementById('tries-say'); let on = null;
  const pick = (b, t) => { if (on) on.setAttribute('aria-pressed', 'false'); on = b; b.setAttribute('aria-pressed', 'true'); say.innerHTML = `<b>${t[0]}</b> ${t[1]}, ${t[2]}. ${WORD[t[3]]}. ${t[4]}`; };
  const rows = {}; T.forEach(t => { const d = t[2].slice(-4, -1) + '0s'; (rows[d] = rows[d] || []).push(t); });
  Object.keys(rows).sort().forEach(d => { const row = el('div', 'decade'); row.dataset.lamp = ''; row.append(el('span', '', d)); const lot = el('div', 'lot'); rows[d].forEach(t => { const b = el('button', 'k ' + t[3]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${t[0]}, ${t[2]}: ${WORD[t[3]]}`); ['pointerenter', 'focus', 'click'].forEach(e => b.addEventListener(e, () => pick(b, t))); lot.append(b); }); row.append(lot); grid.append(row); });

  /* how long a signal takes at this moment: both orbits from JPL's approximate elements, good to a few seconds */
  function delay(when) {
    const D = Math.PI / 180, c = (when / 86400000 + 2440587.5 - 2451545) / 36525;
    const at = (a, e, i, L, w, O) => { let m = ((L - w) % 360 + 540) % 360 - 180; m *= D; let E = m; for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), p = (w - O) * D, o = O * D, q = i * D; return [(Math.cos(p) * Math.cos(o) - Math.sin(p) * Math.sin(o) * Math.cos(q)) * x + (-Math.sin(p) * Math.cos(o) - Math.cos(p) * Math.sin(o) * Math.cos(q)) * y, (Math.cos(p) * Math.sin(o) + Math.sin(p) * Math.cos(o) * Math.cos(q)) * x + (-Math.sin(p) * Math.sin(o) + Math.cos(p) * Math.cos(o) * Math.cos(q)) * y, Math.sin(p) * Math.sin(q) * x + Math.cos(p) * Math.sin(q) * y]; };
    const e = at(1.00000261, .01671123 - .00004392 * c, 0, 100.46457166 + 35999.37244981 * c, 102.93768193 + .32327364 * c, 0), m = at(1.52371034, .0933941 + .00007882 * c, 1.84969142 - .00813131 * c, -4.55343205 + 19140.30268499 * c, -23.94362959 + .44441088 * c, 49.55953891 - .29257343 * c);
    return Math.hypot(e[0] - m[0], e[1] - m[1], e[2] - m[2]) * 499.004784;
  }
  const sol = (t0, when) => Math.floor((when - t0) / 88775244), CUR = Date.UTC(2012, 7, 5, 13, 50), PER = Date.UTC(2021, 1, 18, 4, 36);
  const now = Date.now(), s = delay(now), NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three'], mins = Math.round(s / 60);
  if (mins > 2 && mins < 23) {
    document.getElementById('delay').textContent = `Today Mars is ${NUM[mins]} minutes away, at the speed of light.`;
    document.getElementById('delay-now').innerHTML = `A radio signal sent as you opened this page will need <b>${Math.floor(s / 60)} minutes and ${Math.round(s % 60)} seconds</b> to reach Mars. That is today's distance. It can be as little as 3 minutes and as much as 22, depending on where the two planets are.`;
  }
  const later = sol(CUR, now); if (later > 5118) document.getElementById('sol-now').textContent += ` If both are still going as you read this, they are on sols ${n(later)} and ${n(sol(PER, now))}.`;
  window.MARS = { rovers, marks, delay, tries: T };
})();
