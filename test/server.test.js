'use strict';
/* TEST_DATABASE_URL — bo'sh sinov bazasi. Undagi jadvallar o'chirib qayta yaratiladi! */
const test = require('node:test'), assert = require('node:assert/strict');
const url = process.env.TEST_DATABASE_URL;
test('server', { skip: !url && 'TEST_DATABASE_URL berilmagan' }, async t => {
  const { Client } = require('pg'), c = new Client({ connectionString: url });
  await c.connect(); await c.query('DROP TABLE IF EXISTS records, history, owner, sessions');
  const db = require('../db').open(url); await db.init();
  const srv = require('../server').createApp(db, { setupCode: 'kod-123', secure: true });
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  t.after(async () => { srv.closeAllConnections(); srv.close(); await db.close(); await c.end(); });
  const get = (p, ck) => fetch(base + p, { headers: ck ? { cookie: ck } : {} });
  const post = (p, body, ck, h = {}) => fetch(base + '/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-app': 'mening-uyim', ...(ck ? { cookie: ck } : {}), ...h }, body: JSON.stringify(body) });
  const ck = r => r.headers.get('set-cookie').split(';')[0], pw = 'juda-maxfiy-1';
  const home = { id: 'h1', name: '=Uy', address: '', services: [] }, ops = [{ col: 'homes', rec: home }];

  assert.deepEqual(await (await get('/api/state')).json(), { auth: false, setup: true, canSetup: true });
  assert.equal((await post('batch', { ops })).status, 401);
  assert.equal((await get('/api/export/backup.json')).status, 401);
  assert.equal((await post('setup', { code: 'xato', password: pw })).status, 403);
  assert.equal((await post('setup', { code: 'kod-123', password: 'qisqa' })).status, 400);
  let r = await post('setup', { code: 'kod-123', password: pw }); assert.equal(r.status, 200);
  assert.match(r.headers.get('set-cookie'), /HttpOnly.*SameSite=Lax.*Secure/); const a = ck(r);
  assert.equal((await post('setup', { code: 'kod-123', password: 'boshqa-parol' })).status, 403);

  assert.equal((await post('batch', { ops }, a)).status, 200);
  assert.equal((await post('batch', { ops }, a, { 'x-app': '' })).status, 403);
  assert.equal((await post('batch', { ops: [{ col: 'homes', rec: { ...home, id: 'h2' } }, { col: 'homes', rec: { id: 'h3' } }] }, a)).status, 400);
  assert.deepEqual((await (await get('/api/state', a)).json()).data.homes, [home]);
  await post('batch', { ops: [{ col: 'homes', rec: { ...home, deleted: true } }] }, a);
  assert.equal((await (await get('/api/state', a)).json()).data.homes.length, 0);
  assert.equal((await (await get('/api/export/backup.json', a)).json()).homes.length, 1);
  assert.equal((await c.query('SELECT count(*)::int n FROM history')).rows[0].n, 2);

  await post('batch', { ops: [{ col: 'homes', rec: home }, { col: 'tenants', rec: { id: 't1', homeId: 'h1', name: 'A;B', phone: '', room: '', note: '', start: '2026-01-01', end: null, payDay: 1, cur: 'USD', rents: [{ from: '2026-01-01', amount: 30050 }], adjust: {}, trackFrom: '2026-01', openRent: 0, openJek: 0, deposit: 0 } }, { col: 'payments', rec: { id: 'p1', tenantId: 't1', kind: 'rent', amount: 30050, cur: 'USD', rate: 12000, date: '2026-01-01', how: 'cash', note: '' } }] }, a);
  assert.match(await (await get('/api/export/payments.csv', a)).text(), /2026-01-01;"A;B";'=Uy;;Ijara;300,5;USD;12000;Naqd;/);

  r = await post('login', { password: pw }); assert.equal(r.status, 200); const b = ck(r);
  r = await post('password', { old: pw, password: 'yangi-parol-1' }, b); assert.equal(r.status, 200);
  assert.equal((await (await get('/api/state', a)).json()).auth, false);
  assert.equal((await (await get('/api/state', ck(r))).json()).auth, true);
  await post('logout', {}, ck(r)); assert.equal((await (await get('/api/state', ck(r))).json()).auth, false);

  assert.equal((await get('/')).status, 200); assert.equal((await get('/healthz')).status, 200);
  for (const p of ['/server.js', '/..%2fserver.js', '/package.json', '/api/nima']) assert.equal((await get(p)).status, 404);
  const many = await Promise.all(Array.from({ length: 12 }, () => post('login', { password: 'notogri-parol' })));
  assert.equal(many.filter(x => x.status === 429).length, 4);
});
