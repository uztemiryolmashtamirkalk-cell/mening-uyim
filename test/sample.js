/* Namuna: hamma ism, telefon, summa va kurs o'ylab topilgan. Sanalar bugunga qarab tuziladi. */
function sampleData(today) {
  const C = Core, ym = C.monthOf(today), day = +today.slice(8), rate = 12000;
  const svc = (id, name, icon, kind, price, unit, payer) => ({ id, name, icon, kind, price, unit, payer });
  const set = (p, all) => [svc('el', 'Elektr', 'bolt', 'meter', 1000, 'kVt·s', p), svc('gaz', 'Gaz', 'flame', 'meter', 1500, 'm³', p), svc('suv', 'Sovuq suv', 'drop', 'meter', 4000, 'm³', p), svc('jek', 'JEK xizmati', 'house', 'fixed', 85000, '', 'owner')].concat(all ? [svc('chiq', 'Chiqindi', 'bin', 'fixed', 30000, '', p)] : []);
  const homes = [
    { id: 'h1', name: 'Chilonzor, 2 xona', address: 'Namuna ko\'chasi, 12-uy, 34-xonadon', services: set('recover', true) },
    { id: 'h2', name: 'Yunusobod, 3 xona', address: 'Namuna ko\'chasi, 5-uy, 18-xonadon', services: set('recover', true) },
    { id: 'h3', name: 'Sergeli, 1 xona', address: 'Namuna ko\'chasi, 40-uy, 7-xonadon', services: set('direct', false) }];
  const back = (n, d) => C.dueIn(C.addMonths(ym, -n), d);
  const late = Math.max(1, day - 5), soon = Math.min(31, day + 3);
  const ten = (id, homeId, name, phone, room, n, payDay, cur, amount, o) => { const start = back(n, payDay); return Object.assign({ id, homeId, name, phone, room, note: '', start, end: null, payDay, cur, rents: [{ from: start, amount }], adjust: {}, trackFrom: C.monthOf(start), openRent: 0, openJek: 0, deposit: amount }, o); };
  const tenants = [
    ten('t1', 'h1', 'Dilnoza Karimova', '+998 90 555 01 01', '', 7, Math.max(1, day - 9), 'UZS', 4200000),
    ten('t2', 'h2', 'Sardor Aliyev', '+998 90 555 01 02', '1-xona', 6, late, 'UZS', 2000000),
    ten('t3', 'h2', 'Kamola Yusupova', '+998 90 555 01 03', '2-xona', 5, late, 'UZS', 1800000),
    ten('t4', 'h2', 'Bekzod Rahimov', '+998 90 555 01 04', '3-xona', 4, soon, 'UZS', 1900000),
    ten('t5', 'h3', 'Malika Tosheva', '+998 90 555 01 05', '', 6, Math.max(1, day - 12), 'USD', 30000)];
  const payments = [], bills = []; let n = 0;
  const pay = (tenantId, kind, date, cur, amount, how, note) => payments.push({ id: 'p' + ++n, tenantId, kind, date: date > today ? today : date, cur, amount, rate, how, note: note || '' });
  for (const t of tenants) for (const [i, c] of C.charges(t, today).entries()) {
    const now = c.month === ym, d = C.addDays(c.due, (i * 3 + n) % 4);
    if (t.id === 't3' && now) continue;
    if (t.id === 't2' && now) { pay(t.id, 'rent', d, 'UZS', 1200000, 'card', 'Qolganini keyin beradi'); continue; }
    if (t.id === 't5') pay(t.id, 'rent', d, i % 2 ? 'UZS' : 'USD', i % 2 ? 3600000 : 30000, 'cash'); else pay(t.id, 'rent', d, 'UZS', c.amount, i % 3 ? 'card' : 'cash');
  }
  const base = { el: 140, gaz: 60, suv: 7 }, meter = {};
  for (let m = 5; m >= 0; m--) { const mm = C.addMonths(ym, -m), date = C.dueIn(mm, Math.max(1, Math.min(day, 6)));
    homes.forEach((h, hi) => { const here = tenants.filter(t => t.homeId === h.id && C.activeIn(t, mm)).map(t => t.id); if (!here.length) return;
      h.services.forEach((s, si) => {
        if (m === 0 && (s.id === 'suv' || (s.id === 'gaz' && hi))) return;
        const k = h.id + s.id, prev = meter[k] || 1200 + hi * 731 + si * 377, use = s.kind === 'meter' ? base[s.id] + (m * 17 + hi * 23 + si * 5) % 31 : 0, amount = s.kind === 'meter' ? use * s.price : s.price;
        meter[k] = prev + use; const paid = m > 0 || s.id === 'jek' || s.id === 'el';
        bills.push({ id: 'b' + mm + k, homeId: h.id, serviceId: s.id, name: s.name, month: mm, date, amount, payer: s.payer, split: s.payer === 'recover' ? C.splitEqual(amount, here) : [], prev: s.kind === 'meter' ? prev : null, curr: s.kind === 'meter' ? prev + use : null, price: s.price, paid, paidDate: paid ? C.addDays(date, C.addDays(date, 2) > today ? 0 : 2) : null, note: '' });
      }); });
    for (const t of tenants) { if (m === 0 && t.id !== 't1' && t.id !== 't4') continue; const sum = bills.reduce((s, b) => s + (b.month === mm ? (b.split.find(x => x.tenantId === t.id) || { amount: 0 }).amount : 0), 0); if (sum && !(t.id === 't3' && m === 1)) pay(t.id, 'jek', C.addDays(date, 4), 'UZS', sum, 'card'); }
  }
  return { homes, tenants, payments, bills, settings: [{ id: 'main', rate }] };
}
if (typeof module === 'object' && module.exports) module.exports = { sampleData };
