#!/usr/bin/env node
/* Checks assets/facts.json, the "Did you know?" facts of the home page.

   Usage: node scripts/check-facts.js <dir-with-cloned-repos>   (the folder build-search-index.js uses)

   Every fact names the page it comes from and a phrase on that page. This fails if the page is gone,
   if the phrase is no longer on it, or if a fact is too long for the back of a card. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const dir = process.argv[2], ROOT = path.join(__dirname, '..');
if (!dir) { console.error('usage: check-facts.js <repos-dir>'); process.exit(1); }
const MAX = 150;
const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/facts.json'), 'utf8'));
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'facts-')), 'index.json');
execFileSync('node', [path.join(__dirname, 'build-search-index.js'), dir, tmp], { stdio: ['ignore', 'ignore', 'inherit'] });
const ix = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const norm = s => s.replace(/’/g, "'").replace(/\*/g, '').replace(/\s+/g, ' ').toLowerCase();
const APPS = { 'ai-timeline': 'timeline', mojo: 'fitness' };           /* apps keep their text in code */
const sources = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => /^(\.|node_modules|dist)/.test(e.name) ? []
  : e.isDirectory() ? sources(path.join(d, e.name)) : /\.(ts|tsx|js|md)$/.test(e.name) ? [path.join(d, e.name)] : []);
let bad = 0, n = 0;
const fail = (id, f, why) => { bad++; console.log(`${id}: ${why}\n    ${f}`); };
for (const [id, list] of Object.entries(facts)) {
  const ri = ix.repos.findIndex(r => r.id === id);
  const appText = APPS[id] && norm(sources(path.join(dir, APPS[id])).map(f => fs.readFileSync(f, 'utf8')).join('\n'));
  if (ri < 0 && !appText) { fail(id, '', 'no such card'); continue; }
  for (const [fact, page, evidence] of list) {
    n++;
    if (fact.length > MAX) fail(id, fact, `${fact.length} characters, at most ${MAX}`);
    if (appText) { if (!appText.includes(norm(evidence))) fail(id, fact, `"${evidence}" not found`); continue; }
    const doc = ix.docs.find(d => d.r === ri && d.u.endsWith('/' + page));
    if (!doc) fail(id, fact, `no page ${page}`);
    else if (!norm(doc.s.map(s => s.h + ' ' + s.x).join(' ')).includes(norm(evidence))) fail(id, fact, `"${evidence}" is not on ${page}`);
  }
}
console.log(`${n} facts on ${Object.keys(facts).length} cards, ${bad} problems`);
process.exit(bad ? 1 : 0);
