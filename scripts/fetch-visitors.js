#!/usr/bin/env node
/* Writes assets/visitors.json, the numbers behind the small eye in every guide's footer, from GoatCounter
   (https://www.goatcounter.com), which counts visits without cookies or personal data.

   Runs in the deploy workflow. It needs a repository variable GOATCOUNTER_CODE (the "mysite" in
   mysite.goatcounter.com) and a repository secret GOATCOUNTER_TOKEN (an API token that may read statistics).
   Without a code it changes nothing. Without a token it publishes the code alone: visits are still counted and
   the eye stays hidden. If the service does not answer, the numbers that are on the site now stay. It never
   fails the deployment. */
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'assets', 'visitors.json'), SINCE = '2026-01-01', LIVE = 'https://divine-benevolence.github.io/assets/visitors.json', WAIT = [5, 15, 30, 60];   // seconds between tries
const code = (process.env.GOATCOUNTER_CODE || '').trim(), token = (process.env.GOATCOUNTER_TOKEN || '').trim();

(async () => {
  if (!code) return console.log('GOATCOUNTER_CODE is not set: visitor counts stay off');
  if (!/^[a-z0-9-]+$/.test(code)) return console.log('::warning::GOATCOUNTER_CODE should be only the first part of the address, such as mysite');
  const v = { code };
  const ask = async p => {
    const r = await fetch(`https://${code}.goatcounter.com/api/v0/stats/${p}`, { headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw Object.assign(new Error(`${p.split('?')[0]} answered ${r.status}: ` + (await r.text()).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)), { final: [400, 401, 403].includes(r.status) });
    return r.json();
  };
  const get = async p => {   // five tries over two minutes: now and then GoatCounter answers 404 for a site that exists, and works again minutes later
    for (let i = 1; ; i++) try { return await ask(p); } catch (e) {
      const c = e.cause && (e.cause.code || e.cause.message); if (e.final || i > WAIT.length) throw new Error(e.message + (c ? ` (${c})` : ''));
      console.log(`try ${i}: ${e.message}${c ? ` (${c})` : ''}`); await new Promise(r => setTimeout(r, 1000 * WAIT[i - 1]));
    }
  };
  if (!token) console.log('::warning::GOATCOUNTER_TOKEN is not set: visits are counted but not shown');
  else try {
    const total = await get('total?start=' + SINCE), where = await get('locations?limit=6&start=' + SINCE);
    v.total = total.total || 0;
    v.top = (where.stats || []).filter(s => /^[A-Z]{2}$/.test(s.id)).slice(0, 5).map(s => ({ id: s.id, name: s.name, count: s.count }));
    v.at = new Date().toISOString().slice(0, 10);
    console.log(`${v.total} visitors, ${v.top.length} countries`);
  } catch (e) {
    const old = await fetch(LIVE, { signal: AbortSignal.timeout(15000) }).then(r => r.ok ? r.json() : null).catch(() => null), keep = old && old.code === code && old.total > 0;
    if (keep) Object.assign(v, { total: old.total, top: old.top, at: old.at });
    console.log('::warning::GoatCounter: ' + e.message + (keep ? `. The count from ${old.at} stays` : '. The count is hidden until the next deployment'));
  }
  fs.writeFileSync(FILE, JSON.stringify(v) + '\n');
})();
