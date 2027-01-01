#!/usr/bin/env node
/* Draws the still pictures of No Sleep's picker, assets/nosleep/thumbs/<pattern>-dark.webp and -light.webp,
   with the app's own patterns. Needs Playwright with Chromium.

   Usage: node scripts/nosleep-thumbs.js            every pattern
          node scripts/nosleep-thumbs.js ribbon …   only these
   Run it after a pattern was added or changed, and raise ?v= of the thumbs in nosleep/index.html. */
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const DIR = path.join(__dirname, '../assets/nosleep'), OUT = path.join(DIR, 'thumbs'), only = process.argv.slice(2);
/* the moment that shows a pattern at its best: seconds, hue, seed. Any other starts at a fair one */
const AT = { komorebi: [150, 5.2, 11.3], hanabi: [153, .6, 11.3], flint: [153, .6, 11.3], jubilee: [90, .9, 11.3], water: [90, .3, 11.3], aurora: [433, .9, 11.3], snow: [433, .9, 11.3], skylark: [90, 1.2, 11.3], ribbon: [80, 1, 11.3], train: [30, 4.4, 11.3] };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  for (const f of ['patterns', 'scenes', 'prints']) await p.addScriptTag({ path: path.join(DIR, f + '.js') });
  const ids = (await p.evaluate(() => NoSleepPatterns.list.map(q => q.id))).filter(id => id !== 'dots' && (!only.length || only.includes(id)));
  for (const id of ids) for (const tone of ['dark', 'light']) {
    const url = await p.evaluate(({ id, lit, at: [t, hue, seed] }) => {
      const E = window.E = window.E || NoSleepPatterns.create(document.createElement('canvas')), c = document.createElement('canvas'), s = document.createElement('canvas');
      c.width = 1080; c.height = 675; s.width = 360; s.height = 225; E.stop(); E.set(id);
      E.live(0, c.getContext('2d'), { lit, paper: lit ? [.98, .973, .96] : [0, 0, 0], speed: 1, calm: false, t, hue, seed, pic: 12, since: -3 });
      const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 360, 225); return s.toDataURL('image/webp', .8);
    }, { id, lit: tone === 'light', at: AT[id] || [80, 1, 11.3] });
    fs.writeFileSync(path.join(OUT, `${id}-${tone}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(`${ids.length} patterns, ${fs.readdirSync(OUT).length} pictures`);
  await b.close();
})();
