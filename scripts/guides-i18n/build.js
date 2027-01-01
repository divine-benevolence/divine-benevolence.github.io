/* Writes the dictionaries: work/harvest and work/tm_<lang>.sqlite → <guide>/i18n/<lang>/common.js and <page>.js

     WORK=work GUIDES=.. node build.js <lang> [guide …]      GUIDES holds the clones of the guides; needs Node 22

   What an older dictionary already knows is kept for texts that are still on the page, so after an edit only the new
   sentences have to be translated. fix_<lang>.json, beside this file, holds corrections by hand: {"English text": "译文"}. */
'use strict';
const { DatabaseSync } = require('node:sqlite'), fs = require('fs'), path = require('path'), vm = require('vm');
const W = path.resolve(process.env.WORK || 'work'), G = path.resolve(process.env.GUIDES || path.join(__dirname, '../../..')), [lang, ...only] = process.argv.slice(2);
const engine = g => path.join(G, g, g === 'components' ? 'engine/i18n.js' : 'assets/js/i18n.js');
const files = fs.readdirSync(W + '/harvest').filter(f => f.endsWith('.json')), guides = only.length ? only : [...new Set(files.map(f => f.split('__')[0]))];
const hash = vm.runInNewContext('(' + fs.readFileSync(engine(guides[0]), 'utf8').match(/function hash\(s\) \{[\s\S]*?\n  \}/)[0] + ')');

const NUM = /\d+(?:[.,]\d+)*/g, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), un = s => s.replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const tm = new Map(), json = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
if (fs.existsSync(W + `/tm_${lang}.sqlite`)) for (const r of new DatabaseSync(W + `/tm_${lang}.sqlite`).prepare("select src,out from tm where why=''").all()) tm.set(r.src, r.out);
const fixes = json(path.join(__dirname, `fix_${lang}.json`));
/* the home page already has the names of the guides and chapters, done by hand */
const home = {}, H = path.join(__dirname, `../../assets/i18n/${lang}.js`);
if (fs.existsSync(H)) vm.runInNewContext(fs.readFileSync(H, 'utf8'), { I18N: { add: (l, o) => { for (const k in o) home[k] = o[k].replace(/[\u00AD\u200B]/g, ''); } } });
/* small things of the page's type, which a model trained on prose leaves as in English */
const CJK = '\u4e00-\u9fff';
const tidy = s => lang !== 'zh' ? s : s.replace(new RegExp(`(?<=[${CJK}）”》>])((?:</[a-z]+>)*):(?=\\s|<|$|[${CJK}])\\s*`, 'g'), (m, t, at) => /[\u4e00-\u9fff）”》]/.test(s[at - 1]) || t ? t + '：' : m)
  .replace(new RegExp(`(?<=[${CJK}）])((?:</[a-z]+>)*),\\s*(?=(?:<[a-z]+/?>)*[${CJK}])`, 'g'), '$1，').replace(new RegExp(`(?<=[${CJK}])(?<!章|录) ?— ?(?=[${CJK}])`, 'g'), '——').replace(/([：，；])((?:<\/[a-z]+>)+) +/g, '$1$2').replace(/ +([，。、；：！？）])/g, '$1').replace(/([，。、；：！？（]) +/g, '$1');
const stop = (t, o) => lang === 'zh' && !/[.!?…。:;]['”"’)]*(?:<\/?[a-z]+\/?>)*$/.test(t) ? o.replace(/。((?:<\/[a-z]+>)*)$/, '$1') : o;        /* a label takes no full stop */
/* slips of the model that are right in another trade: [the English has, but has not, wrong, right] */
const SLIPS = lang !== 'zh' ? [] : [[/\blayer/i, /photoshop|gimp/i, /图层/g, '层'], [/\bkernel/i, /svm|support vector|trick|rbf|gaussian|density/i, /核函数/g, '内核'], [/\bloss\b/i, /(?:information|packet|data|detail) loss|loss of (?:information|data|detail|precision)/i, /丢失|亏损/g, '损失'], [/\btokens?\b/i, /mark/i, /令牌|代币/g, '词元'], [/\bepisode/i, /netflix|series|podcast/i, /剧集|片段(?=数|长度)|(?<=第 ?[\d{}]+ ?|[\d}] ?)集(?!合|成|群|中)/g, '回合'], [/\bLion\b/, /\blions?\b/, /狮子/g, 'Lion'], [/Nesterov/, /\0/, /涅斯特(?:罗夫|洛夫)|内斯特罗夫/g, 'Nesterov'], [/actor[-–— ]critic/i, /\0/, /演员[-–— ]?评论(?:家|员)|行动者[-–— ]?评论(?:家|者)/g, 'Actor-Critic'], [/Rosenbrock/, /\0/, /罗森布罗克/g, 'Rosenbrock'], [/field guide/i, /\0/, /野外指南|现场指南|领域指南/g, '实地指南'], [/ten-year-old/i, /\0/, /告诉一个十岁的孩子/g, '讲给十岁的孩子听']];
const slips = (t, o) => SLIPS.reduce((o, [has, not, bad, good]) => o.search(bad) >= 0 && has.test(t) && !not.test(t) ? o.replace(bad, good) : o, o);
const own = (t, o) => t.includes('Karamjot Singh') && !o.includes('Karamjot Singh') ? o.replace(/[\u4e00-\u9fff]{2,6}\s?[·•・-]?\s?[\u4e00-\u9fff]{0,6}辛格/g, 'Karamjot Singh') : o;       /* a name stays as its owner writes it */
const SUF = /^(.*?\S)((?: <([a-z]+)>[^<]{1,40} (?:float|int|uint|bool|bit|bits)\w*<\/\3>)(?: <([a-z]+)>added<\/\4>)?)$/;
const TITLES = Object.keys(fixes).filter(k => / — (?:The|A|How) /.test(k));
const WORDS = { zh: { step: '步骤 $1：', added: '新增', cell: '$1 第 $2 行第 $3 列', of: '$1 / $2' } }[lang];
function get(t) {
  if (t in fixes) return fixes[t];
  if (/^[A-Z][a-z]$/.test(t)) return t;                          /* the sign of an element in a table */
  if (!/<[a-z]/.test(t) && un(t) in home) return esc(home[un(t)]);
  let m;
  if (WORDS && / (?:—|:) home$|: home$/.test(t)) { const o = get(t.replace(/(?: —|:) home$/, '')); if (o !== undefined) return o + '：首页'; }
  if (WORDS && /^chapter<a\/>\S+$/.test(t)) return t.replace(/^chapter<a\/>(\S+)$/, '第<a/>$1 章');
  const cut = t.indexOf(' — ');                                 /* "a chapter — the guide", the title of a page */
  if (cut > 0 && !t.includes('<') && !tm.has(t)) { const a = get(t.slice(0, cut)), b = get(t.slice(cut + 3)); if (a !== undefined && b !== undefined) return a + ' — ' + b; }
  for (const k of TITLES) if (t.endsWith(' — ' + k)) { const o = get(t.slice(0, -k.length - 3)); if (o !== undefined) return o + ' — ' + fixes[k]; }
  if (WORDS) {                                                 /* patterns that come back hundreds of times */
    if (/^\S+ row \d+, column \d+$/.test(t)) return t.replace(/^(\S+) row (\d+), column (\d+)$/, WORDS.cell);
    if (/^\d+ (?:of|in) \d+$/.test(t)) return t.replace(/^(\d+) \w+ (\d+)$/, WORDS.of);
    if ((m = SUF.exec(t))) { const o = get(m[1]); if (o !== undefined) return o + m[2].replace('>added<', '>' + WORDS.added + '<'); }
    if ((m = /^[Ss]tep (\d+): (\S[^]*)$/.exec(t)) && !tm.has(t)) { const o = get(m[2]); if (o !== undefined) return WORDS.step.replace('$1', m[1]) + o; }
  }
  return tm.has(t) ? slips(t, own(t, stop(t, tidy(tm.get(t))))) : undefined;
}

/* "{0} of {1}" in place of "3 of 12", if every number of the English comes through exactly once; otherwise null */
function template(t, o) {
  const n = t.match(NUM), m = o.match(NUM) || [], used = [];
  if (!n || m.length !== n.length) return null;
  let bad = false;
  const r = o.replace(NUM, x => { const i = n.findIndex((y, k) => !used[k] && y === x); if (i < 0) { bad = true; return x; } used[i] = 1; return '{' + i + '}'; });
  return bad ? null : r;
}
const masked = t => '#' + hash(t.replace(NUM, '#')), byMask = new Map();
for (const t of tm.keys()) if (/\d/.test(t)) { const k = masked(t); if (!byMask.has(k)) { const x = template(t, get(t)); if (x) byMask.set(k, x); } }

const missing = [];
let total = 0;
for (const g of guides) {
  const on = new Map(), pages = {}, dir = path.join(G, g, 'i18n', lang), old = {};
  for (const f of files.filter(f => f.startsWith(g + '__'))) {
    const p = f.slice(g.length + 2, -5).replace(/__/g, '--').replace(/(^|--)index$/, '') || 'index';
    pages[p] = JSON.parse(fs.readFileSync(W + '/harvest/' + f, 'utf8')).map(x => x[0]);
    for (const t of new Set(pages[p])) on.set(t, (on.get(t) || 0) + 1);
  }
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), { GUIDE_I18N: { add: o => Object.assign(old, o) } });
  const entry = new Map();
  let gone = 0;
  for (const t of on.keys()) {
    const o = get(t), h = hash(t), m = /\d/.test(t) ? masked(t) : '';
    let e = null;
    if (o !== undefined) { const x = m && template(t, o); e = x ? [m, x] : [h, o]; }
    else if (m && byMask.has(m)) e = [m, byMask.get(m)];
    else if (h in old) e = [h, old[h]];
    else if (m in old) e = [m, old[m]];
    if (!e) { gone++; missing.push([g, t]); } else if (e[1] !== t) entry.set(t, e);
  }
  fs.mkdirSync(dir, { recursive: true });
  const write = (name, texts, skip) => {
    const o = new Map();
    for (const t of texts) { const e = entry.get(t); if (e && !(skip && skip.has(e[0]))) o.set(e[0], e[1]); }
    const s = (skip ? '' : '/* Generated (scripts/guides-i18n in divine-benevolence.github.io). What several pages of this guide say. */\n') + 'GUIDE_I18N.add({\n' + [...o].map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n});\n';
    fs.writeFileSync(path.join(dir, name + '.js'), s);
    total += Buffer.byteLength(s);
    return o;
  };
  const many = Math.min(3, Object.keys(pages).length), common = write('common', [...on].filter(([, n]) => n >= many).map(x => x[0]));
  for (const p in pages) write(p, pages[p], common);
  const kb = fs.readdirSync(dir).map(f => fs.statSync(path.join(dir, f)).size / 1024);
  console.log(g.padEnd(26), Object.keys(pages).length, 'pages,', on.size, 'texts,', gone, 'without a translation; common', Math.round(fs.statSync(path.join(dir, 'common.js')).size / 1024), 'KB, largest', Math.round(Math.max(...kb)), 'KB, all', Math.round(kb.reduce((a, b) => a + b)), 'KB');
}
fs.writeFileSync(W + `/missing_${lang}.json`, JSON.stringify(missing, null, 1));
console.log((total / 1e6).toFixed(1), 'MB');
