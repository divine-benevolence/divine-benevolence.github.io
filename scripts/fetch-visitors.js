#!/usr/bin/env node
/* Writes assets/visitors.json, the numbers behind the small eye in every guide's footer, from GoatCounter
   (https://www.goatcounter.com), which counts visits without cookies or personal data.

   Runs in the deploy workflow. It needs a repository variable GOATCOUNTER_CODE (the "mysite" in
   mysite.goatcounter.com) and a repository secret GOATCOUNTER_TOKEN (an API token that may read statistics).
   Without a code it changes nothing. Without a token, or if the service is down, it publishes the code alone:
   visits are still counted and the eye stays hidden. It never fails the deployment. */
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'assets', 'visitors.json'), SINCE = '2026-01-01';
const code = (process.env.GOATCOUNTER_CODE || '').trim(), token = (process.env.GOATCOUNTER_TOKEN || '').trim();

(async () => {
  if (!code) return console.log('GOATCOUNTER_CODE is not set: visitor counts stay off');
  if (!/^[a-z0-9-]+$/.test(code)) return console.log('::warning::GOATCOUNTER_CODE should be only the first part of the address, such as mysite');
  const v = { code };
  const ask = async p => {
    const r = await fetch(`https://${code}.goatcounter.com/api/v0/stats/${p}`, { headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw Object.assign(new Error(`${p.split('?')[0]} answered ${r.status}` + ({ 401: ' (the token is not valid)', 403: ' (the token may not read statistics)', 404: ' (no such site?)' }[r.status] || '')), { final: r.status < 500 && r.status !== 429 });
    return r.json();
  };
  const get = async p => {   // three tries, because one lost connection should not hide the count for a day
    for (let i = 1; ; i++) try { return await ask(p); } catch (e) {
      const c = e.cause && (e.cause.code || e.cause.message); if (e.final || i === 3) throw new Error(e.message + (c ? ` (${c})` : ''));
      console.log(`try ${i}: ${e.message}${c ? ` (${c})` : ''}`); await new Promise(r => setTimeout(r, 3000 * i));
    }
  };
  if (!token) console.log('::warning::GOATCOUNTER_TOKEN is not set: visits are counted but not shown');
  else try {
    const total = await get('total?start=' + SINCE), where = await get('locations?limit=6&start=' + SINCE);
    v.total = total.total || 0;
    v.top = (where.stats || []).filter(s => /^[A-Z]{2}$/.test(s.id)).slice(0, 5).map(s => ({ id: s.id, name: s.name, count: s.count }));
    v.at = new Date().toISOString().slice(0, 10);
    console.log(`${v.total} visitors, ${v.top.length} countries`);
  } catch (e) { console.log('::warning::GoatCounter: ' + e.message + '. The count is hidden until the next deployment'); }
  fs.writeFileSync(FILE, JSON.stringify(v) + '\n');
})();
