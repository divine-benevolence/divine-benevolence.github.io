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
   every Markdown file indexed instead.

   Three things need no list. Any other published page of a guide (front matter
   with a title) is found by itself, so a new page is searchable before the home
   page mentions it. Text that a page takes from _data is read from there: the
   Big Pictures, glossaries, eval cards (see DATA). And the apps of the home
   page are indexed by what they say about themselves. Reading _data needs Ruby,
   or Python with PyYAML; without either, those pages keep only their own text. */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const [reposDir, outFile = path.join(ROOT, 'search-index.json')] = args;
if (!reposDir) {
  console.error('usage: build-search-index.js <repos-dir> [out]\n       build-search-index.js --list   (print the repo names to clone)');
  process.exit(1);
}

function loadList(name) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const start = html.indexOf(`const ${name} = [`);
  const end = html.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error(name + ' array not found in index.html');
  // eslint-disable-next-line no-new-func
  return new Function('return ' + html.slice(start + `const ${name} = `.length, end + 3))();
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

/* ── text that lives in _data ──────────────────────────────────────────
   Page name → the data files whose text it shows. */
const DATA = [
  [/^big_picture$/, ['bigpic']],
  [/glossary/, ['glossary', 'index']],
  [/^phrasebook$/, ['phrasebook']],
  [/^labs$/, ['labs']],
  [/^sources$/, ['sources']],
  [/^workflows$/, ['workflows']],
  [/^table$/, ['elements']],
  [/^problems$/, ['problems']],
  [/^runbook$/, ['recipes']],
  [/^(techniques|atlas)$/, ['techniques']],
  [/^(wall|interchange)$/, ['tools']],
  [/^swatches$/, ['patterns']],
  [/^cabinet$/, ['meters']],
  [/^die_wall$/, ['dies']],
  [/^board$/, ['board']],
  [/^wafer$/, ['wafer']],
];
/* The parts of an eval card, under the headings the page gives them. */
const EVAL = [
  ['Overview', ['overview', 'why', 'scope_in', 'scope_out']],
  ['Know these first', ['defs']],
  ['The dataset', ['data_intro', 'data', 'stats', 'comp']],
  ['Samples', ['samples_intro', 'samples']],
  ['How it is run', ['run_intro', 'run', 'settings']],
  ['Metrics', ['metrics']],
  ['The formula', ['formula_intro', 'vars', 'formula_note']],
  ['Pass / fail gate', ['gate']],
  ['Leaderboard by size', ['board']],
  ['Takeaways', ['takeaways']],
  ['References', ['refs']],
];
/* Keys that hold ids, addresses, drawing instructions or narration, not text on the page */
const SKIP = new Set(['id', 'slug', 'u', 'url', 'src', 'href', 'go', 'color', 'icon', 'ch', 'needs', 'say', 'lang', 'code', 'kind', 'prov', 'sw']);

const frontMatter = src => (/^\uFEFF?---\n([\s\S]*?)\n---(\n|$)/.exec(src) || [])[1] || '';
const field = (fm, k) => ((new RegExp('^' + k + ':[ \\t]*(.+)$', 'm').exec(fm) || [])[1] || '').trim().replace(/^(["'])(.*)\1$/, '$2');

/* YAML files → objects, all in one call of whichever parser is there */
let yamlFailed = false;
function readYaml(files) {
  if (!files.length || yamlFailed) return {};
  const input = files.join('\n');
  const RB = "require 'yaml'; require 'json'; require 'date'; o={}; STDIN.read.split(\"\\n\").each{|f| begin; o[f]=YAML.safe_load(File.read(f, encoding: 'UTF-8'), permitted_classes: [Date, Time], aliases: true); rescue => e; warn \"! #{f}: #{e.message}\"; end}; puts JSON.generate(o)";
  const PY = "import sys,json,yaml\no={}\nfor f in sys.stdin.read().split('\\n'):\n  try: o[f]=yaml.safe_load(open(f,encoding='utf-8'))\n  except Exception as e: print('!',f,e,file=sys.stderr)\nprint(json.dumps(o,default=str))";
  for (const [cmd, a] of [['ruby', ['-e', RB]], ['python3', ['-c', PY]]]) {
    const r = spawnSync(cmd, a, { input, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'inherit'] });
    if (r.status === 0) return JSON.parse(r.stdout);
  }
  yamlFailed = true;
  console.log('::warning::no YAML parser found; pages built from _data have only their own text in the search index');
  return {};
}

/* Newer guides keep the end of a page in its front matter: `sum` (In short), `quiz` (Check yourself), `ten` and `try`
   (Told to a ten-year-old). fms: [doc, front matter] → these become sections of the doc. */
function frontSections(fms) {
  if (!fms.length) return;
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'fm-'));
  const files = fms.map(([, fm], i) => { const f = path.join(tmp, i + '.yml'); fs.writeFileSync(f, fm); return f; });
  const y = readYaml(files);
  fms.forEach(([doc], i) => {
    const d = y[files[i]]; if (!d) return;
    if (d.dek && !doc.s.some(s => s.x.includes(clean(String(d.dek)).slice(0, 60)))) doc.s.unshift({ h: '', x: clean(String(d.dek)) });
    for (const [h, v] of [['In short', d.sum], ['Check yourself', d.quiz], ['Told to a ten-year-old', [d.ten, d.try].filter(Boolean)]]) {
      const x = v ? textOf(v) : ''; if (x) doc.s.push({ h, x });
    }
  });
  fs.rmSync(tmp, { recursive: true, force: true });
}

/* every piece of text inside a value, in order */
function strings(v, out = []) {
  if (typeof v === 'string') {
    if (!/^(https?:|\/|\.\/)/.test(v) && !/^[a-z0-9]+([_/-][a-z0-9.]+)+$/.test(v)) out.push(v);
  } else if (typeof v === 'number') out.push(String(v));
  else if (Array.isArray(v)) v.forEach(x => strings(x, out));
  else if (v && typeof v === 'object') for (const k in v) if (!SKIP.has(k)) strings(v[k], out);
  return out;
}
const textOf = v => clean(strings(v).join('\n'));
const isRec = x => x && typeof x === 'object' && !Array.isArray(x);

/* a data file → one section per record */
function dataSections(d) {
  let recs = [];
  if (Array.isArray(d)) recs = d.filter(isRec);
  else if (isRec(d)) for (const [k, v] of Object.entries(d)) {
    if (Array.isArray(v)) recs.push(...v.filter(isRec));
    else if (isRec(v)) recs.push(v.t || v.title || v.name || v.n ? v : { t: k, ...v });
  }
  return recs.map(rec => {
    const hk = ['h', 'term', 't', 'title', 'name', 'n'].find(k => typeof rec[k] === 'string');
    const { [hk]: h, ...rest } = rec;
    return { h: h ? clean(h) : '', x: textOf(rest) };
  }).filter(s => s.x || s.h);
}

function evalSections(e) {
  const first = { h: clean(e.name || ''), x: textOf([e.full, e.dek, e.by, e.measures, e.format, e.items, e.metric, e.gate_s, e.status_s, e.best]) };
  return [first, ...EVAL.map(([h, keys]) => ({ h, x: textOf(keys.map(k => e[k])) })).filter(s => s.x)];
}

const dataFiles = (dir, rel, fm) => {
  const ev = field(fm, 'eval');
  const names = ev ? ['evals/' + ev] : (DATA.find(([re]) => re.test(path.basename(rel))) || [0, []])[1];
  return names.map(n => path.join(dir, '_data', n + '.yml')).filter(f => fs.existsSync(f));
};

/* The other published pages of a guide: front matter with a title (or an eval card), and not a
   stub that only sends old addresses on. Files that start with _ or . are never published. */
function otherPages(dir, rel = '', out = []) {
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    if (/^[_.]/.test(e.name) || ['node_modules', 'vendor', 'scripts', 'tools', 'assets', 'redirects'].includes(e.name)) continue;
    const p = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { otherPages(dir, p, out); continue; }
    if (!/\.(md|html)$/i.test(e.name) || /^(readme|index|404|claude|agents|prompt|contributing|license)\.(md|html)$/i.test(e.name)) continue;
    const fm = frontMatter(fs.readFileSync(path.join(dir, p), 'utf8'));
    if (!field(fm, 'title') && !field(fm, 'eval')) continue;
    if (/^(layout:\s*(moved|redirect)|redirect_to:|published:\s*false)/m.test(fm)) continue;
    out.push(p);
  }
  return out.sort();
}

const repos = loadList('repos').filter(r => r.status === 'live' && r.url);
const apps = loadList('apps').filter(a => a.url);
const appRepo = a => a.local ? '' : a.url.replace(/\/$/, '').split('/').pop();
if (reposDir === '--list') {
  console.log([...repos.map(r => relPath(r.url).split('/')[0]), ...apps.map(appRepo).filter(Boolean)].join('\n'));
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
    const fromData = [], fms = [];             // [doc, its data files], [doc, its front matter]
    const add = (num, title, u, src) => {
      const text = fs.readFileSync(src, 'utf8');
      const doc = { r: ri, n: num, t: title, u, s: toSections(text, /\.html$/.test(src)) };
      const fm = frontMatter(text), about = clean(field(fm, 'dek') || field(fm, 'description'));
      if (about && !field(fm, 'eval') && doc.s.reduce((a, s) => a + s.x.length, 0) < 1500) doc.s.unshift({ h: clean(title), x: about });
      const files = dataFiles(dir, path.relative(dir, src).replace(/\.\w+$/, ''), fm);
      if (files.length) fromData.push([doc, files]);
      if (/^(sum|quiz|ten):/m.test(fm)) fms.push([doc, fm]);
      index.docs.push(doc);
      n++;
      return doc;
    };
    for (const c of chs) {
      const src = findSource(dir, path.join(baseRel, c.u));
      if (!src) { missing.push(`${name}/${c.u}`); continue; }
      add(c.n, c.t, (r.base || r.url) + c.u, src);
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
      add(f.match(/^\d+/)[0], ((s.find(x => x.h) || {}).h || page).replace(/^(chapter\s+)?\d+\s*[·.:—–-]\s*/i, ''), u, path.join(baseDir, f));
      seen.add(u);
    }
    for (const f of otherPages(dir)) {
      const u = r.url + f.replace(/\.\w+$/, '');
      if (seen.has(u)) continue;
      const fm = frontMatter(fs.readFileSync(path.join(dir, f), 'utf8'));
      add('', decodeEntities(field(fm, 'title')) || field(fm, 'eval'), u, path.join(dir, f));
    }
    const yaml = readYaml([...new Set(fromData.flatMap(x => x[1]))]);
    for (const [doc, files] of fromData) for (const f of files) {
      if (!yaml[f]) continue;
      const card = /_data\/evals\//.test(f.replace(/\\/g, '/'));
      if (card && doc.t === path.basename(f, '.yml')) doc.t = yaml[f].name || doc.t;
      doc.s.push(...(card ? evalSections(yaml[f]) : dataSections(yaml[f])));
    }
    for (const [doc] of fromData) doc.s = doc.s.filter(s => s.x || s.h);
    frontSections(fms);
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

/* The apps, each one page: its line on the home page, then its llms.txt or README */
{
  const ri = index.repos.push({ id: 'apps', label: 'Apps', color: 'sky', url: SITE, kind: 'apps' }) - 1;
  for (const a of apps) {
    const dir = path.join(reposDir, appRepo(a) || '-');
    const src = ['llms.txt', 'README.md'].map(f => path.join(dir, f)).find(f => fs.existsSync(f));
    if (!src && !a.local) console.warn(`! ${appRepo(a)}: not cloned, only its line on the home page is searchable`);
    index.docs.push({ r: ri, n: '', t: a.label, u: a.local ? SITE + a.url : a.url,
      s: [{ h: a.label, x: clean(a.blurb + (a.keys ? '. ' + a.keys : '')) }, ...(src ? toSections(fs.readFileSync(src, 'utf8'), false) : [])] });
  }
  console.log(`apps: ${apps.length} pages`);
}

fs.writeFileSync(outFile, JSON.stringify(index));
const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
console.log(`\n${index.docs.length} pages from ${index.repos.length} repos → ${path.relative(process.cwd(), outFile)} (${kb} KB), ${missing.length} listed chapters without a source file`);
if (missing.length) console.log('  ' + missing.join('\n  '));
