#!/usr/bin/env node
/* Checks the lessons of nihao/ and writes nihao/sw.js, the file that keeps the app usable offline.
   The version in it is a hash of everything the app loads, so phones fetch a new copy exactly when something changed.

   Usage: node scripts/build-nihao.js           check the lessons and write sw.js
          node scripts/build-nihao.js --check   the same, but fail if sw.js is out of date */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const APP = path.join(__dirname, '..', 'nihao');
const N = require(path.join(APP, 'lang/common.js'));
globalThis.NIHAO = N;
globalThis.window = globalThis;
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
[...html.matchAll(/src="((?:lang|data)\/[^"]+)"/g)].map(m => m[1]).filter(f => f !== 'lang/common.js').forEach(f => require(path.join(APP, f)));

/* the lessons: nothing missing, nothing the test could trip over */
const bad = [];
for (const L of N.langs) {
  const say = (what, list) => { if (list.length) bad.push(`${L.id}: ${what}: ${list.join(', ')}`); };
  say('phrases missing', Object.keys(N.phrases).filter(id => !L.phrases.some(p => p.id === id)));
  say('signs missing', Object.keys(N.signs).filter(id => !L.signs.some(p => p.id === id)));
  say('without a “say” line', [...L.phrases, ...L.signs].filter(p => !p.s || !p.y).map(p => p.id));
  const twice = a => a.filter((x, i) => a.indexOf(x) !== i);
  say('the same words twice', twice(L.phrases.map(p => p.s)));
  say('the same English twice', twice(L.phrases.map(p => p.e)));
  say('questions without choices', L.quiz.filter(q => q.a.length < 2 || new Set(q.a).size !== q.a.length || !q.x || !['meet', 'script', 'sounds', 'phrases', 'signs'].includes(q.to)).map(q => q.q));
  if (L.quiz.filter(q => !q.hear).length < 3) bad.push(`${L.id}: the test needs three questions that work without sound`);
  const st = (globalThis.NIHAO_STROKES || {})[L.id];
  if (st) say('no stroke order for', L.script.filter(b => b.k === 'write').flatMap(b => b.rows.map(r => r[0])).filter(c => !st[c]));
}
for (const [id, list] of Object.entries(N.near)) for (const x of [id, ...list]) if (!N.phrases[x]) bad.push('near: no phrase ' + x);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }

const walk = d => fs.readdirSync(path.join(APP, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name).replace(/\\/g, '/')]);
const files = walk('.').filter(f => !/^sw\.js$|\.md$|cover\.png$/.test(f)).sort();
const all = [...files, '../assets/footbar.js'];
const hash = crypto.createHash('sha256');
all.forEach(f => hash.update(f).update(fs.readFileSync(path.join(APP, f))));
const list = ['./', ...all.filter(f => f !== 'index.html')];
const sw = `/* Written by scripts/build-nihao.js. Do not edit: run the script after any change in nihao/. */
const CACHE = 'nihao-${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(list, null, 2)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nihao-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* a browser switched off on /notme.html is not counted here either */
  if (/^https:\\/\\/[a-z0-9-]+\\.goatcounter\\.com\\/count/.test(e.request.url)) return e.respondWith(caches.has('not-me').then(no => no ? new Response(null, { status: 204 }) : fetch(e.request)));
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(c => c.match(page && /\\/nihao\\/(index\\.html)?$/.test(new URL(e.request.url).pathname) ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`;
const out = path.join(APP, 'sw.js'), stale = !fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== sw;
if (stale && process.argv.includes('--check')) { console.error('nihao/sw.js is out of date. Run node scripts/build-nihao.js'); process.exit(1); }
if (stale) fs.writeFileSync(out, sw);
const kb = all.reduce((s, f) => s + fs.statSync(path.join(APP, f)).size, 0) / 1024;
console.log(`${N.langs.length} languages, ${N.langs.reduce((s, L) => s + L.phrases.length, 0)} phrases, ${list.length} files, ${Math.round(kb)} KB offline${stale ? '; wrote nihao/sw.js' : ''}`);
