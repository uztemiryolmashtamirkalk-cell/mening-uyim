/* Hisob-kitob yadrosi. Brauzer ham, server ham, testlar ham shu faylni ishlatadi.
   Pul butun sonda saqlanadi: UZS — so'm, USD — sent.
   Sanalar 'YYYY-MM-DD', oylar 'YYYY-MM' ko'rinishida (mahalliy vaqt). */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Core = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const p2 = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => y + '-' + p2(m) + '-' + p2(d);
  const parts = s => s.split('-').map(Number);
  const dayNo = s => { const [y, m, d] = parts(s); return Date.UTC(y, m - 1, d) / 864e5; };
  const daysBetween = (a, b) => dayNo(b) - dayNo(a);
  const monthLen = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const monthOf = s => s.slice(0, 7);
  const addMonths = (ym, n) => { const [y, m] = parts(ym); const t = y * 12 + m - 1 + n; return Math.floor(t / 12) + '-' + p2(t % 12 + 1); };
  const dueIn = (ym, day) => { const [y, m] = parts(ym); return iso(y, m, Math.min(day, monthLen(y, m))); };
  const localToday = (d = new Date()) => iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const addDays = (s, n) => { const d = new Date((dayNo(s) + n) * 864e5); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); };

  /* Valyuta: rate — 1 dollar necha so'm */
  function convert(amount, from, to, rate) {
    if (from === to) return amount;
    if (!(rate > 0)) return 0;
    return from === 'USD' ? Math.round(amount * rate / 100) : Math.round(amount * 100 / rate);
  }

  /* Shu sanada amal qilgan ijara narxi. rents: [{from:'YYYY-MM-DD', amount}] */
  function rentAt(t, date) {
    const list = (t.rents || []).slice().sort((a, b) => a.from < b.from ? -1 : 1);
    let r = list.length ? list[0].amount : 0;
    for (const x of list) if (x.from <= date) r = x.amount;
    return r;
  }

  /* Ijara hisoblari: ko'chib kirgan kuni birinchisi, keyin har oy to'lov kunida.
     To'lov kuni kirgan kundan farq qilsa, birinchi davr kunlarga bo'lib hisoblanadi.
     trackFrom — hisob shu oydan yuritiladi; undan oldingisi "opening" qoldig'ida. */
  function charges(t, until) {
    const out = [], adj = t.adjust || {}, from = t.trackFrom || monthOf(t.start);
    const push = (due, next, base, part) => {
      if (due > until || (t.end && due >= t.end && due !== t.start)) return;
      if (monthOf(due) < from) return;
      const a = adj[due];
      out.push({ due, month: monthOf(due), to: next, base, part: part || 0, amount: a ? a.amount : base, note: a ? a.note || '' : '', changed: !!a });
    };
    let ym = monthOf(t.start), next = dueIn(ym, t.payDay);
    if (next <= t.start) next = dueIn(ym = addMonths(ym, 1), t.payDay);
    const prev = dueIn(addMonths(ym, -1), t.payDay);
    const full = rentAt(t, t.start), days = daysBetween(t.start, next), len = daysBetween(prev, next);
    const step = t.cur === 'USD' ? 100 : 1000;
    push(t.start, next, days < len ? Math.round(full * days / len / step) * step : full, days < len ? days : 0);
    for (let i = 0; i < 1200 && next <= until; i++) {
      const due = next; next = dueIn(ym = addMonths(ym, 1), t.payDay);
      push(due, next, rentAt(t, due));
    }
    return out;
  }

  /* To'lovlarni eng eski qarzdan boshlab taqsimlaydi */
  function settle(items, total, today) {
    let rest = total, debt = 0;
    const list = items.map(c => {
      const paid = Math.max(0, Math.min(rest, c.amount)); rest -= paid;
      const left = c.amount - paid;
      if (c.due <= today) debt += left;
      const status = left <= 0 ? 'paid' : c.due > today ? (paid ? 'part' : 'wait') : paid ? 'part' : 'debt';
      return Object.assign({}, c, { paid, left, status });
    });
    /* avans — hali muddati kelmagan hisoblarga o'tgan pul ham avans */
    const early = list.reduce((s, c) => s + (c.due > today ? c.paid : 0), 0);
    return { list, debt, advance: rest + early };
  }

  const live = a => (a || []).filter(x => !x.deleted);

  function ledger(t, data, today) {
    const until = dueIn(addMonths(monthOf(today), 1), 31);
    const pays = live(data.payments).filter(p => p.tenantId === t.id);
    const sum = (kind, cur) => pays.filter(p => p.kind === kind).reduce((s, p) => s + convert(p.amount, p.cur, cur, p.rate), 0);
    const open = (t.trackFrom || monthOf(t.start)) + '-01';
    const start = (v, items) => v > 0 ? [{ due: open, month: monthOf(open), opening: true, base: v, amount: v, note: '' }].concat(items) : items;
    const credit = v => v < 0 ? -v : 0;
    const rent = settle(start(t.openRent || 0, charges(t, until)), sum('rent', t.cur) + credit(t.openRent || 0), today);
    const bills = [];
    for (const b of live(data.bills)) {
      if (b.payer !== 'recover') continue;
      const s = (b.split || []).find(x => x.tenantId === t.id);
      if (s && s.amount) bills.push({ billId: b.id, serviceId: b.serviceId, name: b.name, due: b.date, month: b.month, base: s.amount, amount: s.amount, note: '' });
    }
    bills.sort((a, b) => a.month < b.month ? -1 : a.month > b.month ? 1 : a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
    const jek = settle(start(t.openJek || 0, bills), sum('jek', 'UZS') + credit(t.openJek || 0), today);
    return { rent, jek };
  }

  /* Tanlangan oy uchun ijara holati */
  function monthState(t, led, ym, today) {
    const cs = led.rent.list.filter(c => c.month === ym && !c.opening);
    const amount = cs.reduce((s, c) => s + c.amount, 0), paid = cs.reduce((s, c) => s + c.paid, 0);
    const left = amount - paid, open = cs.find(c => c.left > 0);
    let status = 'none';
    if (cs.length) status = left <= 0 ? 'paid' : cs.some(c => c.left > 0 && c.due <= today) ? (paid ? 'part' : 'debt') : (paid ? 'part' : 'wait');
    if (ym === monthOf(today) && led.rent.debt > 0 && status !== 'part') status = 'debt';
    return { status, amount, paid, left, due: open ? open.due : cs.length ? cs[0].due : null };
  }

  const activeIn = (t, ym) => monthOf(t.start) <= ym && (!t.end || monthOf(t.end) >= ym);

  /* JEK hisobini kvartirantlar orasida teng bo'lish; qoldiq birinchisiga tushadi */
  function splitEqual(amount, ids) {
    if (!ids.length) return [];
    const each = Math.floor(amount / ids.length), rest = amount - each * ids.length;
    return ids.map((id, i) => ({ tenantId: id, amount: each + (i === 0 ? rest : 0) }));
  }

  /* Bir oy bo'yicha haqiqatda tushgan pul (to'lov sanasi bo'yicha), so'mda */
  function received(data, ym) {
    const r = { rent: 0, jek: 0, total: 0, by: {} };
    for (const p of live(data.payments)) {
      if (!p.date.startsWith(ym)) continue;
      const v = convert(p.amount, p.cur, 'UZS', p.rate);
      r[p.kind] += v; r.total += v;
      const b = r.by[p.tenantId] || (r.by[p.tenantId] = { rent: 0, jek: 0, total: 0 });
      b[p.kind] += v; b.total += v;
    }
    return r;
  }

  /* JEK: ym — hisob oyi. out — men o'zim to'lagan pul (to'langan sana bo'yicha) */
  function jekMonth(data, ym) {
    const r = { total: 0, paid: 0, left: 0, mine: 0, tenants: 0, count: 0 };
    for (const b of live(data.bills)) if (b.month === ym) {
      r.count++; r.total += b.amount;
      if (b.paid) r.paid += b.amount; else r.left += b.amount;
      if (b.payer === 'owner') r.mine += b.amount; else r.tenants += b.amount;
    }
    return r;
  }
  function jekOut(data, period) {
    return live(data.bills).reduce((s, b) => s + (b.payer !== 'direct' && b.paid && (b.paidDate || '').startsWith(period) ? b.amount : 0), 0);
  }

  return { parts, iso, dayNo, daysBetween, monthLen, monthOf, addMonths, addDays, dueIn, localToday, convert, rentAt, charges, settle, ledger, monthState, activeIn, splitEqual, received, jekMonth, jekOut, live };
});
