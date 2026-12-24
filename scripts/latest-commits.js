#!/usr/bin/env node
/* Writes assets/latest.json: when each guide was last worked on. The home page gives the
   NEW or UPDATED banner to the three guides at the top of this list (index.html: BANNERS).

   Usage: node scripts/latest-commits.js <dir-with-cloned-repos>   (needs some history: --depth 20)

   Housekeeping does not count: a commit whose message appears in three or more guides, such as
   a new footer for all of them, says nothing about any one of them. */
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const dir = process.argv[2], ROOT = path.join(__dirname, '..');
if (!dir) { console.error('usage: latest-commits.js <repos-dir>'); process.exit(1); }

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const start = html.indexOf('const repos = ['), end = html.indexOf('\n];', start);
// eslint-disable-next-line no-new-func
const repos = new Function('return ' + html.slice(start + 'const repos = '.length, end + 3))().filter(r => r.status === 'live' && r.url);

const log = {}, seen = new Map();
for (const r of repos) {
  const d = path.join(dir, new URL(r.url).pathname.split('/')[1]);
  if (!fs.existsSync(d)) { console.log(`::warning::${r.id}: not cloned, no banner`); continue; }
  const ref = ['origin/HEAD', 'origin/main', 'HEAD'].find(x => { try { execFileSync('git', ['-C', d, 'rev-parse', '-q', '--verify', x], { stdio: 'ignore' }); return true; } catch (e) { return false; } });
  log[r.id] = execFileSync('git', ['-C', d, 'log', ref, '-20', '--format=%ct%x09%s'], { encoding: 'utf8' }).trim().split('\n')
    .map(l => { const i = l.indexOf('\t'); return { t: +l.slice(0, i), s: l.slice(i + 1).replace(/\s*\(#\d+\)$/, '') }; });
  for (const s of new Set(log[r.id].map(c => c.s))) seen.set(s, (seen.get(s) || 0) + 1);
}
const latest = Object.entries(log)
  .map(([id, cs]) => [id, cs.filter(c => seen.get(c.s) < 3).reduce((a, c) => c.t > a.t ? c : a, { t: 0, s: '' })])
  .filter(x => x[1].t).sort((a, b) => b[1].t - a[1].t);
fs.writeFileSync(path.join(ROOT, 'assets/latest.json'), '{\n' + latest.map(([id, c]) => `  ${JSON.stringify(id)}: ${JSON.stringify(new Date(c.t * 1000).toISOString())}`).join(',\n') + '\n}\n');
latest.slice(0, 5).forEach(([id, c], i) => console.log(`${i + 1}. ${id}  ${new Date(c.t * 1000).toISOString()}  ${c.s}`));
