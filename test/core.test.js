'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../public/core.js'); globalThis.Core = C;
const { sampleData } = require('./sample.js'), { checkOps } = require('../validate');
const ten = o => ({ id: 't', start: '2026-01-31', end: null, payDay: 31, cur: 'UZS', rents: [{ from: '2026-01-31', amount: 1000000 }], adjust: {}, trackFrom: '2026-01', openRent: 0, openJek: 0, ...o });
const pay = (amount, date, o) => ({ id: 'p' + date, tenantId: 't', kind: 'rent', date, cur: 'UZS', amount, rate: 0, ...o });
const led = (t, payments, today, bills = []) => C.ledger(t, { payments, bills }, today);

test('31-kunlik to\'lov qisqa oylarda oyning oxirgi kuniga tushadi', () => {
  assert.deepEqual(C.charges(ten(), '2026-04-30').map(c => c.due), ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
});
test('to\'lov eng eski qarzni yopadi, ortig\'i avans', () => {
  assert.equal(led(ten(), [pay(1500000, '2026-02-01')], '2026-02-28').rent.debt, 500000);
  const l = led(ten(), [pay(2300000, '2026-02-01')], '2026-02-28').rent; assert.equal(l.debt, 0); assert.equal(l.advance, 300000);
});
test('kirgan kun to\'lov kunidan farq qilsa, birinchi davr kunlarga bo\'linadi', () => {
  const c = C.charges(ten({ start: '2026-03-16', payDay: 1, rents: [{ from: '2026-03-16', amount: 3100000 }], trackFrom: '2026-03' }), '2026-04-01');
  assert.deepEqual(c.map(x => x.amount), [1600000, 3100000]);
});
test('narx o\'zgarishi faqat keyingi hisoblarga ta\'sir qiladi', () => {
  const c = C.charges(ten({ rents: [{ from: '2026-01-31', amount: 1000000 }, { from: '2026-03-01', amount: 1200000 }] }), '2026-03-31');
  assert.deepEqual(c.map(x => x.amount), [1000000, 1000000, 1200000]);
});
test('dollarlik ijara so\'mda to\'lansa, o\'sha to\'lov kursida hisoblanadi', () => {
  const l = led(ten({ cur: 'USD', rents: [{ from: '2026-01-31', amount: 30000 }] }), [pay(2400000, '2026-01-31', { rate: 12000 })], '2026-01-31').rent;
  assert.equal(l.debt, 10000);
});
test('eski qarz va eski avans', () => {
  const t = { trackFrom: '2026-02' };
  assert.equal(led(ten({ ...t, openRent: 400000 }), [], '2026-02-28').rent.debt, 1400000);
  assert.equal(led(ten({ ...t, openRent: -400000 }), [], '2026-02-28').rent.debt, 600000);
});
test('ko\'chib ketgandan keyin ijara yozilmaydi; o\'chirilgan to\'lov sanalmaydi', () => {
  assert.equal(C.charges(ten({ end: '2026-03-10' }), '2026-06-30').length, 2);
  assert.equal(led(ten(), [pay(1000000, '2026-01-31', { deleted: true })], '2026-01-31').rent.debt, 1000000);
});
test('JEK teng bo\'linadi va so\'mi yo\'qolmaydi', () => {
  assert.deepEqual(C.splitEqual(100000, ['a', 'b', 'c']).map(x => x.amount), [33334, 33333, 33333]);
  const b = { id: 'b', payer: 'recover', serviceId: 's', name: 'Gaz', date: '2026-01-31', month: '2026-01', split: [{ tenantId: 't', amount: 50000 }] };
  assert.equal(led(ten(), [], '2026-01-31', [b]).jek.debt, 50000);
  assert.equal(led(ten(), [], '2026-01-31', [{ ...b, payer: 'owner' }]).jek.debt, 0);
});
test('ilova yaratadigan hamma yozuv server tekshiruvidan o\'tadi', () => {
  for (const day of ['2026-02-28', '2026-12-27', '2027-01-01', '2028-02-29']) for (const [col, a] of Object.entries(sampleData(day))) for (const rec of a) assert.equal(checkOps([{ col, rec }]), null, col + ' ' + JSON.stringify(rec));
});
test('noto\'g\'ri yozuvlar rad etiladi', () => {
  const d = sampleData('2026-12-27'), p = d.payments[0], b = d.bills.find(x => x.payer === 'recover'), t = d.tenants[0];
  const bad = [['payments', { ...p, amount: -5 }], ['payments', { ...p, amount: 1.5 }], ['payments', { ...p, date: '2026-02-30' }], ['payments', { ...p, x: 1 }], ['bills', { ...b, amount: b.amount + 1 }], ['tenants', { ...t, rents: [] }], ['tenants', { ...t, end: '2020-01-01' }], ['__proto__', p]];
  for (const [col, rec] of bad) assert.notEqual(checkOps([{ col, rec }]), null, col);
});
