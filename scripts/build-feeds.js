#!/usr/bin/env node
/* Builds everything that announces the site, from assets/updates.json and the lists in index.html:
     index.html   the "What's new" section (the newest three; the feed has all), between the updates:start and updates:end comments
     feed.xml     the RSS feed
     sitemap-home.xml  the home site's own pages and the single-page apps
     sitemap.xml  the list of all sitemaps: that one and one for every guide
     robots.txt   which also names the sitemap of every guide

   Usage: node scripts/build-feeds.js           write the files
          node scripts/build-feeds.js --check   fail if any of them is out of date
   To announce something, add it at the top of assets/updates.json and run this. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://divine-benevolence.github.io', SHOWN = 3;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = read('index.html'), updates = JSON.parse(read('assets/updates.json'));
const list = name => { const s = html.indexOf(`const ${name} = [`), e = html.indexOf('\n]', s); if (s < 0 || e < 0) throw new Error(name + ' not found in index.html'); return new Function('return ' + html.slice(s + `const ${name} = `.length, e + 2))(); };

updates.forEach((u, i) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(u.date) || !u.title || !u.text || !/^(\/|https:\/\/)/.test(u.url)) throw new Error('bad entry in updates.json: ' + JSON.stringify(u));
  if (i && u.date > updates[i - 1].date) throw new Error('updates.json must be newest first: ' + u.title);
});

/* What's new */
const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = d => `${+d.slice(8)} ${M[+d.slice(5, 7) - 1]}`;
const row = u => `      <li><time datetime="${u.date}">${day(u.date)}</time><a href="${esc(u.url)}"><span class="new-dot" style="background:var(--c-${u.color})"></span><b>${esc(u.title)}</b><span class="new-text">${esc(u.text)}</span></a></li>`;
const section = `<!-- updates:start (written by scripts/build-feeds.js from assets/updates.json) -->
    <ol class="new-list">
${updates.slice(0, SHOWN).map(row).join('\n')}
    </ol>
    <!-- updates:end -->`;
const out = { 'index.html': html.replace(/<!-- updates:start[\s\S]*?updates:end -->/, () => section) };
if (!html.includes('<!-- updates:start')) throw new Error('updates markers missing from index.html');

/* RSS */
const link = u => /^\//.test(u) ? SITE + u : u;   /* an app may live at an address of its own */
const when = d => new Date(d + 'T09:00:00Z').toUTCString();
out['feed.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Karamjot Singh: guides, apps and essays</title><link>${SITE}/</link><language>en</language>
<description>What is new in the Knowledge Base.</description>
<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/><lastBuildDate>${when(updates[0].date)}</lastBuildDate>
${updates.map(u => `<item><title>${esc(u.title)}</title><link>${esc(link(u.url))}</link><guid isPermaLink="false">${u.date}-${esc(u.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}</guid><pubDate>${when(u.date)}</pubDate><category>${esc(u.guide)}</category><description>${esc(u.text)}</description></item>`).join('\n')}
</channel></rss>
`;

/* sitemap.xml and robots.txt */
const posts = list('posts').map(p => [`/${p.url}`, p.date]);
const pages = [['/', updates[0].date], ['/evolution.html'], ...posts, ['/books/'], ['/fitness/'], ['/nihao/'], ['/longhand/'], ['/gre/'], ['/safety/'], ['/greatness/'], ['/sharpener/'], ['/timeline/'], ['/timeline/sources.html']];
out['sitemap-home.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([u, d]) => `<url><loc>${SITE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
const NONE = ['vision']; /* guides that do not publish a sitemap yet */
const guides = list('repos').filter(r => r.status === 'live' && r.url.startsWith(SITE)).map(r => r.url.slice(SITE.length).replace(/\//g, '')).filter(g => g && !NONE.includes(g));
out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['sitemap-home.xml', ...guides.map(g => g + '/sitemap.xml')].map(u => `<sitemap><loc>${SITE}/${u}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`;
out['robots.txt'] = `# Everything here is open to read, search and index.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n${guides.map(g => `Sitemap: ${SITE}/${g}/sitemap.xml`).join('\n')}\n`;

const stale = Object.keys(out).filter(f => !fs.existsSync(path.join(ROOT, f)) || read(f) !== out[f]);
if (process.argv.includes('--check')) { if (stale.length) { console.error('out of date: ' + stale.join(', ') + '. Run node scripts/build-feeds.js'); process.exit(1); } }
else stale.forEach(f => fs.writeFileSync(path.join(ROOT, f), out[f]));
console.log(`${updates.length} updates, ${pages.length} pages, ${guides.length} guide sitemaps` + (stale.length ? '; wrote ' + stale.join(', ') : ''));
