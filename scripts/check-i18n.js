#!/usr/bin/env node
/* Lists what the home page says that a dictionary in assets/i18n/ does not know yet.

   Usage: node scripts/check-i18n.js            list the missing strings of every language
          node scripts/check-i18n.js --strict   the same, and fail if there are any

   It reads the lists in index.html, assets/facts.json and the three entries of assets/updates.json that
   the page shows. Interface text lives in many places, so there it only checks that all languages know
   the same strings. A missing string is no fault on the page: it is shown in English until someone adds
   it to the dictionary, under its exact English text.

   A post with a folder i18n/ of its own is checked as well: every phrase of its data has to be there, and
   every translation has to keep the links, the verse numbers and the {slots} of the English text. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'assets/i18n');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const html = read('index.html'), from = html.indexOf('const repos = ['), to = html.indexOf('const live = repos.filter');
if (from < 0 || to < 0) throw new Error('the lists were not found in index.html');
const page = vm.runInNewContext(html.slice(from, to) + '; ({ repos, apps, posts, stops, tracks, directory })');

const said = new Set(), say = (...s) => s.forEach(x => { if (x && /\p{L}/u.test(x)) said.add(x); });
page.repos.forEach(r => {
  say(r.label, r.blurb, r.scope);
  (r.groups || []).forEach(g => { say(g.name); g.chs.forEach(c => say(c.t, c.d)); });
  (r.pillGroups || []).forEach(g => say(g.name, ...g.pills));
});
page.apps.forEach(a => say(a.label, a.blurb));
page.posts.forEach(p => say(p.title, p.blurb));
Object.values(page.stops).forEach(s => say(s.name, s.can));
page.tracks.forEach(t => say(t.name, t.goal));
page.directory.flat().forEach(s => say(s.title));
Object.values(JSON.parse(read('assets/facts.json'))).flat().forEach(f => say(f[0]));
JSON.parse(read('assets/updates.json')).slice(0, 3).forEach(u => say(u.title, u.text));

const dicts = {};
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.js'))) {
  vm.runInNewContext(read('assets/i18n/' + f), { I18N: { add: (l, entries) => { dicts[l] = Object.assign(dicts[l] || {}, entries); } } });
}
const all = new Set([...said, ...Object.values(dicts).flatMap(Object.keys)]);

let missing = 0;
for (const [l, d] of Object.entries(dicts)) {
  const gone = [...all].filter(s => !(s in d));
  /* {n1}, {s1} … must all come through */
  const slots = s => (s.match(/\{\w\d?\}/g) || []).sort().join();
  const broken = Object.keys(d).filter(k => /\{\w\d\}/.test(k) && slots(d[k]).split(',').some(x => !slots(k).includes(x)));
  missing += gone.length + broken.length;
  console.log(`${l}: ${Object.keys(d).length} strings, ${gone.length} missing` + (broken.length ? `, ${broken.length} with an unknown {slot}` : ''));
  gone.slice(0, 20).forEach(s => console.log('    ' + s));
  if (gone.length > 20) console.log(`    … and ${gone.length - 20} more`);
  broken.forEach(s => console.log('    slots: ' + s));
}
const old = [...new Set(Object.values(dicts).flatMap(Object.keys))].length - said.size;
console.log(`${said.size} strings of content on the page, about ${old} of interface`);

const BLOG = path.join(ROOT, 'blog');
for (const post of fs.readdirSync(BLOG).filter(p => fs.existsSync(path.join(BLOG, p, 'i18n')))) {
  const at = `blog/${post}/`, own = {}, data = {}, texts = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, at, 'i18n'))) vm.runInNewContext(read(at + 'i18n/' + f), { I18N: { add: (l, entries) => { own[l] = Object.assign(own[l] || {}, entries); } } });
  for (const f of fs.readdirSync(path.join(ROOT, at)).filter(f => f.endsWith('.js'))) {
    try { vm.runInNewContext(read(at + f), { window: data }); } catch (e) { /* not data: it needs the page itself */ }
  }
  /* a verse is [number, original, how it sounds, translation, note]: only the last two are for the dictionary */
  (function walk(x) {
    if (typeof x === 'string') { if (/[a-z]{2,},? [a-z]{2,},? [a-z]{2,}/.test(x)) texts.add(x.replace(/^[▶→\s]+/, '')); }
    else if (x && typeof x === 'object') Object.values(Array.isArray(x) && /^\d+( and \d+)?$/.test(x[0]) ? x.slice(3) : x).forEach(walk);
  })(data);
  const marks = s => [...s.matchAll(/\[\[([\w-]+)\||\]\((https?:[^)\s]+)\)|\|(\d+)\}\}|(\{[nsr]\d\})/g)].map(m => m[1] || m[2] || m[3] || m[4]).sort().join(' ');
  for (const [l, d] of Object.entries(own)) {
    const gone = [...texts].filter(s => !(s in d) && !(s + '.' in d)), broken = Object.keys(d).filter(k => marks(k) !== marks(d[k]));
    missing += gone.length + broken.length;
    console.log(`${at} ${l}: ${Object.keys(d).length} strings, ${gone.length} missing` + (broken.length ? `, ${broken.length} with other links or slots` : ''));
    [...gone, ...broken].slice(0, 20).forEach(s => console.log('    ' + s.slice(0, 160)));
  }
}
if (missing && process.env.GITHUB_ACTIONS) console.log(`::warning::${missing} strings are not translated yet; see scripts/check-i18n.js`);
process.exit(missing && process.argv.includes('--strict') ? 1 : 0);
