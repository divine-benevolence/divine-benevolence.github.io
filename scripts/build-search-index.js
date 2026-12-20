#!/usr/bin/env node
/* Builds search-index.json: the plain text of every chapter in every live
   Knowledge Base repo, split into sections, for the search box on the home page.

   Usage: node scripts/build-search-index.js <dir-with-cloned-repos> [out-file]
          node scripts/build-search-index.js --list    → repo names, one per line

   The chapter list comes from the `repos` array in index.html, so the index
   always matches what the home page shows. Each repo must be cloned into
   <dir>/<repo-name>, where <repo-name> is the path segment of its `url`.
   A chapter's source file is found at <base-path><u>.md (or <u>/README.md,
   <u>/index.md, <u>.html). Repos with no chapter list (pill-only cards) have
   every Markdown file indexed instead. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const [reposDir, outFile = path.join(ROOT, 'search-index.json')] = args;
if (!reposDir) {
  console.error('usage: build-search-index.js <repos-dir> [out]\n       build-search-index.js --list   (print the repo names to clone)');
  process.exit(1);
}

function loadRepos() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const start = html.indexOf('const repos = [');
  const end = html.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error('repos array not found in index.html');
  // eslint-disable-next-line no-new-func
  return new Function('return ' + html.slice(start + 'const repos = '.length, end + 3))();
}

const SITE = 'https://divine-benevolence.github.io/';
const relPath = u => u.replace(SITE, '').replace(/\/$/, '');

function decodeEntities(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

/* Liquid, as Jekyll treats it on every page (code fences included): what {% raw %} protects is
   kept as written; comments, tags such as {% include %} or {% for %}, and {{ variable }} outputs
   are template code, never page text. */
function stripLiquid(src) {
  const raws = [];
  return src
    .replace(/\{%-?\s*raw\s*-?%\}([\s\S]*?)\{%-?\s*endraw\s*-?%\}/g, (_, x) => '\u0000' + (raws.push(x) - 1) + '\u0000')
    .replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, '')
    .replace(/\{%[\s\S]{0,500}?%\}/g, ' ')        /* bounded, so a stray {% in code cannot swallow a page */
    .replace(/\{\{-?\s*[A-Za-z_][\w.\[\]'"-]*(\s*\|[^{}]*)?\s*-?\}\}/g, ' ')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => raws[+i]);
}

/* Markdown (with embedded HTML) → [{h: heading, x: plain text}] */
function toSections(src, isHtml) {
  src = src.replace(/^﻿/, '').replace(/^---\n[\s\S]*?\n---\n/, '');
  src = stripLiquid(src);
  src = src.replace(/<!--[\s\S]*?-->/g, '')
           .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  if (isHtml) {
    src = src.replace(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, l, t) => '\n' + '#'.repeat(+l) + ' ' + t.replace(/\n/g, ' ') + '\n');
  }
  const sections = [];
  let cur = { h: '', lines: [] };
  let inFence = false;
  for (const line of src.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    const m = !inFence && /^(#{1,4})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) {
      if (cur.lines.length || cur.h) sections.push(cur);
      cur = { h: clean(m[2]), lines: [] };
    } else cur.lines.push(line);
  }
  sections.push(cur);
  return sections
    .map(s => ({ h: s.h, x: clean(s.lines.join('\n')) }))
    .filter(s => s.x || s.h);
}

function clean(s) {
  s = s.replace(/<br\s*\/?>/gi, ' ')
       .replace(/<\/(p|div|li|tr|td|th|h\d)>/gi, ' ')
       .replace(/<\/span>(?=[A-Z“"(])/g, ' ')            // a label span run into its sentence
       .replace(/<[^>]+>/g, '')
       .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')          // images → alt
       .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')           // links → text
       .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
       .replace(/^\s*\[[^\]]+\]:\s+\S+.*$/gm, '')          // link refs
       .replace(/\$`([^`]*)`\$/g, '$1')                    // $`math`$
       .replace(/\$\$?/g, '')                               // $…$, $$…$$ delimiters
       .replace(/\\[,;!: ]/g, ' ')                          // TeX spacing
       .replace(/`+/g, '')
       .replace(/^\s{0,3}>\s?/gm, '')                       // blockquotes
       .replace(/^\s*[-*+]\s+/gm, '')                       // bullets
       .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, '')         // table rules
       .replace(/\|/g, ' ')
       .replace(/(\*\*|__)(.+?)\1/g, '$2')
       .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,;:!?]|$)/g, '$1$2')
       .replace(/\{:[^}]*\}/g, '');                         // kramdown IALs
  return decodeEntities(s).replace(/\s+/g, ' ').trim();
}

function findSource(dir, rel) {
  for (const suf of ['.md', '/README.md', '/index.md', '.markdown', '.html', '/index.html']) {
    const p = path.join(dir, rel + suf);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}

function walkMd(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || ['node_modules', 'vendor', '_site', 'scripts'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out);
    else if (/\.md$/i.test(e.name) && !/^(CLAUDE|AGENTS|CONTRIBUTING|LICENSE)\b/i.test(e.name)) out.push(p);
  }
  return out;
}

const repos = loadRepos().filter(r => r.status === 'live' && r.url);
if (reposDir === '--list') {
  console.log(repos.map(r => relPath(r.url).split('/')[0]).join('\n'));
  process.exit(0);
}
const index = { built: new Date().toISOString(), repos: [], docs: [] };
const missing = [];

repos.forEach(r => {
  const name = relPath(r.url).split('/')[0];
  const dir = path.join(reposDir, name);
  if (!fs.existsSync(dir)) { console.warn(`! ${name}: not cloned, skipped`); return; }
  const ri = index.repos.push({ id: r.id, label: r.label, color: r.color, url: r.url }) - 1;
  const baseRel = relPath(r.base || r.url).split('/').slice(1).join('/');   // path inside the repo
  const chs = (r.groups || []).flatMap(g => g.chs).filter(c => c.u);
  let n = 0;
  if (chs.length) {
    for (const c of chs) {
      const src = findSource(dir, path.join(baseRel, c.u));
      if (!src) { missing.push(`${name}/${c.u}`); continue; }
      index.docs.push({ r: ri, n: c.n, t: c.t, u: (r.base || r.url) + c.u, s: toSections(fs.readFileSync(src, 'utf8'), /\.html$/.test(src)) });
      n++;
    }
    // Chapter files that sit beside the listed ones but are not (yet) on the
    // home page — e.g. a repo that grew new chapters — are searchable too.
    const seen = new Set(index.docs.filter(d => d.r === ri).map(d => d.u));
    const baseDir = path.join(dir, baseRel);
    for (const f of fs.readdirSync(baseDir).sort()) {
      if (!/^\d+[_-].*\.md$/i.test(f)) continue;
      const page = f.replace(/\.md$/i, '');
      const u = (r.base || r.url) + page;
      if (seen.has(u)) continue;
      const s = toSections(fs.readFileSync(path.join(baseDir, f), 'utf8'), false);
      index.docs.push({ r: ri, n: f.match(/^\d+/)[0], t: ((s.find(x => x.h) || {}).h || page).replace(/^(chapter\s+)?\d+\s*[·.:—–-]\s*/i, ''), u, s });
      n++;
    }
  } else {
    for (const src of walkMd(dir)) {
      const rel = path.relative(dir, src).replace(/\\/g, '/');
      const page = /^readme\.md$/i.test(path.basename(rel))
        ? rel.replace(/readme\.md$/i, '') : rel.replace(/\.md$/i, '');
      const s = toSections(fs.readFileSync(src, 'utf8'), false);
      const title = (s.find(x => x.h) || {}).h || path.basename(page) || r.label;
      index.docs.push({ r: ri, n: '', t: title, u: r.url + page, s });
      n++;
    }
  }
  console.log(`${name}: ${n} pages`);
});

fs.writeFileSync(outFile, JSON.stringify(index));
const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
console.log(`\n${index.docs.length} pages from ${index.repos.length} repos → ${path.relative(process.cwd(), outFile)} (${kb} KB), ${missing.length} listed chapters without a source file`);
if (missing.length) console.log('  ' + missing.join('\n  '));
