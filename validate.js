'use strict';
/* Bazaga faqat to'g'ri shakldagi yozuv kiradi: noto'g'ri yozuv butun hisobni buzishi mumkin. */
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const isId = v => typeof v === 'string' && ID.test(v);
const isStr = max => v => typeof v === 'string' && v.length <= max;
const isName = max => v => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const isInt = v => Number.isSafeInteger(v) && Math.abs(v) <= 1e13;
const isSum = v => isInt(v) && v >= 0;
const isNum = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e13;
const isDate = v => {
  if (typeof v !== 'string' || !/^(19|20|21)\d\d-\d\d-\d\d$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === v;
};
const isMonth = v => typeof v === 'string' && isDate(v + '-01');
const isBool = v => typeof v === 'boolean';
const oneOf = (...a) => v => a.includes(v);
const orNull = f => v => v === null || f(v);
const opt = f => Object.assign(v => v === undefined || f(v), { optional: true });
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const shape = s => v => isObj(v) && Object.keys(v).every(k => Object.hasOwn(s, k)) && Object.keys(s).every(k => Object.hasOwn(v, k) ? s[k](v[k]) : !!s[k].optional);
const listOf = (f, max, min = 0) => v => Array.isArray(v) && v.length >= min && v.length <= max && v.every(f);

const PAYER = oneOf('recover', 'direct', 'owner'), CUR = oneOf('UZS', 'USD');
const SCHEMA = {
  homes: {
    id: isId, name: isName(80), address: isStr(200), deleted: opt(isBool),
    services: listOf(shape({ id: isId, name: isName(60), icon: isStr(20), kind: oneOf('meter', 'fixed', 'manual'), unit: isStr(12), price: isNum, payer: PAYER }), 50)
  },
  tenants: {
    id: isId, homeId: isId, name: isName(80), phone: isStr(40), room: isStr(60), note: isStr(500), start: isDate, end: orNull(isDate),
    payDay: v => Number.isInteger(v) && v >= 1 && v <= 31, cur: CUR, rents: listOf(shape({ from: isDate, amount: isSum }), 500, 1),
    adjust: v => isObj(v) && Object.keys(v).length <= 1200 && Object.entries(v).every(([k, a]) => isDate(k) && shape({ amount: isSum, note: isStr(200) })(a)),
    trackFrom: isMonth, openRent: isInt, openJek: isInt, deposit: isSum, deleted: opt(isBool)
  },
  payments: {
    id: isId, tenantId: isId, kind: oneOf('rent', 'jek'), amount: v => isSum(v) && v > 0, cur: CUR, rate: isNum, date: isDate,
    how: oneOf('cash', 'card', 'bank'), note: isStr(200), deleted: opt(isBool)
  },
  bills: {
    id: isId, homeId: isId, serviceId: isId, name: isName(60), month: isMonth, date: isDate, amount: v => isSum(v) && v > 0, payer: PAYER,
    split: listOf(shape({ tenantId: isId, amount: isSum }), 100), prev: orNull(isNum), curr: orNull(isNum), price: isNum,
    paid: isBool, paidDate: orNull(isDate), note: isStr(200), deleted: opt(isBool)
  },
  settings: { id: v => v === 'main', rate: isNum }
};

/* Xato bo'lsa matn, to'g'ri bo'lsa null qaytaradi */
function checkOps(ops) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 100) return "Noto'g'ri so'rov";
  for (const op of ops) {
    if (!isObj(op) || typeof op.col !== 'string' || !Object.hasOwn(SCHEMA, op.col) || !isObj(op.rec)) return "Noto'g'ri so'rov";
    const s = SCHEMA[op.col], r = op.rec;
    for (const k of Object.keys(r)) if (!Object.hasOwn(s, k)) return `Noma'lum maydon: ${k.slice(0, 40)}`;
    for (const k of Object.keys(s)) if (Object.hasOwn(r, k) ? !s[k](r[k]) : !s[k].optional) return `Noto'g'ri qiymat: ${k}`;
    if (op.col === 'bills' && !r.deleted && r.payer === 'recover' && r.split.reduce((a, x) => a + x.amount, 0) !== r.amount) return "Ulushlar yig'indisi hisobga teng emas";
    if (op.col === 'tenants' && r.end && r.end < r.start) return "Ketgan sana kirgan sanadan oldin bo'lmasin";
  }
  return null;
}
module.exports = { checkOps, COLS: Object.keys(SCHEMA) };
