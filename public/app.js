{
const C = Core, DEMO = window.APP_MODE !== 'server', KEY = 'mening-uyim-namuna-1';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#sheet'), tabs = $('#tabs');
const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const COLS = ['homes', 'tenants', 'payments', 'bills', 'settings'];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Matndagi tutuq belgilarini to'g'ri ko'rinishga keltiradi: o' → o‘, a' → a’ */
const uz = h => h.replace(/([oOgG])'/g, '$1‘').replace(/'/g, '’');
const cap = s => s[0].toUpperCase() + s.slice(1);
const today = () => C.localToday();
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join('');
const group = n => String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const money = (n, cur) => (n < 0 ? '−' : '') + (cur === 'USD' ? '$' + group(Math.floor(Math.abs(n) / 100)) + (n % 100 ? ',' + String(Math.abs(n) % 100).padStart(2, '0') : '') : group(n) + "\u00a0so'm");
const short = (n, cur) => cur === 'USD' ? money(n, cur) : n >= 1e6 ? String(+(n / 1e6).toFixed(n < 1e7 ? 2 : 1)).replace('.', ',') + ' mln' : n >= 1000 ? String(Math.round(n / 1000)) + ' ming' : String(n);
const mName = ym => cap(MON[+ym.slice(5) - 1]) + ' ' + ym.slice(0, 4);
const mOnly = ym => MON[+ym.slice(5) - 1];
const dName = d => +d.slice(8) + '-' + MON[+d.slice(5, 7) - 1] + (d.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + d.slice(0, 4));

const P = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.4-4 3-6 6.500-6s6.100 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.400c2 .8 3.200 2.700 3.500 5.600"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5"/>', chart: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', left: '<path d="m14.500 5-7 7 7 7"/>', right: '<path d="m9.500 5 7 7-7 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  phone: '<path d="M6 3h3.500l1.500 5-2.200 1.600a12 12 0 0 0 5.600 5.600L16 13l5 1.500V18a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 .5-6 2-9.500z"/>', drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', heat: '<path d="M6 5v14M12 5v14M18 5v14M3.500 8h17M3.500 16h17"/>',
  bin: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', house: '<path d="M5 21V4h14v17M3 21h18M9 8h2M13 8h2M9 12h2M13 12h2M10.500 21v-4h3v4"/>', net: '<path d="M4 9.500a12 12 0 0 1 16 0M7 13a7.500 7.500 0 0 1 10 0M10 16.500a3 3 0 0 1 4 0"/>', other: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${Object.hasOwn(P, n) ? P[n] : P.other}</svg>`;
const SERVICES = [
  { id: 'elektr', name: 'Elektr', icon: 'bolt', kind: 'meter', unit: 'kVt·s' }, { id: 'gaz', name: 'Gaz', icon: 'flame', kind: 'meter', unit: 'm³' },
  { id: 'sovuq', name: 'Sovuq suv', icon: 'drop', kind: 'meter', unit: 'm³' }, { id: 'issiq', name: 'Issiq suv', icon: 'drop', kind: 'meter', unit: 'm³' },
  { id: 'isitish', name: 'Isitish', icon: 'heat', kind: 'manual', unit: '' }, { id: 'chiqindi', name: 'Chiqindi', icon: 'bin', kind: 'fixed', unit: '' },
  { id: 'jek', name: 'JEK xizmati', icon: 'house', kind: 'fixed', unit: '' }, { id: 'internet', name: 'Internet', icon: 'net', kind: 'fixed', unit: '' }];
const PAYER = { recover: ["Men to'layman, kvartirantdan olaman", 'Summa kvartirant qarziga yoziladi'], direct: ["Kvartirant o'zi to'laydi", "Faqat to'langani belgilanadi"], owner: ['Mening hisobimdan', 'Kvartirantdan olinmaydi'] };
const HOW = { cash: 'Naqd', card: 'Karta', bank: 'Bank' };

/* ---------- Holat va saqlash ---------- */
const hot = window.claude && window.claude.hot;
const S = { d: null, auth: true, setup: false, canSetup: true, tab: 'home', month: C.monthOf(today()), pick: C.monthOf(today()), span: 'month', page: null, gone: false, all: false };
let F = null, sheet = null, busy = false, leds = new Map();
const live = c => C.live(S.d[c]), by = (c, id) => S.d[c].find(x => x.id === id && !x.deleted);
const rate = () => (by('settings', 'main') || {}).rate || 0;
const led = t => { if (!leds.has(t.id)) leds.set(t.id, C.ledger(t, S.d, today())); return leds.get(t.id); };
const isLive = t => !t.end || t.end > today();
const hName = t => (by('homes', t.homeId) || { name: '' }).name;
const place = t => hName(t) + (t.room ? ' · ' + t.room : '');
const toUZS = (n, cur) => C.convert(n, cur, 'UZS', rate());
const sorted = a => a.slice().sort((x, y) => x.name.localeCompare(y.name));

const empty = () => ({ homes: [], tenants: [], payments: [], bills: [], settings: [] });
function keep() { try { localStorage.setItem(KEY, JSON.stringify(S.d)); } catch {} }
function apply(ops) {
  for (const { col, rec } of ops) { const a = S.d[col], i = a.findIndex(x => x.id === rec.id); if (i < 0) a.push(rec); else a[i] = rec; }
  leds = new Map(); if (DEMO) keep();
}
async function api(path, body) {
  let r; try { r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-App': 'mening-uyim' }, body: JSON.stringify(body) } : {}); }
  catch { throw new Error("Internet yo'q. Ulanishni tekshirib, qayta urining."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { S.auth = false; S.d = null; closeSheet(); draw(); }
  if (!r.ok) throw new Error(j.error || "Saqlanmadi. Qayta urinib ko'ring.");
  return j;
}
/* Avval saqlaydi, keyin ekranda ko'rsatadi: saqlanmagan narsa saqlangandek ko'rinmaydi */
async function commit(ops, msg) {
  if (busy) return false; busy = true; const b = dlg.querySelector('[type=submit]'); if (b) b.disabled = true;
  try { ops = JSON.parse(JSON.stringify(ops)); if (!DEMO) await api('batch', { ops }); apply(ops); closeSheet(); draw(); toast(msg); return true; }
  catch (e) { fail(e.message); return false; }
  finally { busy = false; if (b) b.disabled = false; }
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = uz(m); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
const fail = m => { const e = dlg.open ? dlg.querySelector('.err') : app.querySelector('.err'); if (e) { e.textContent = uz(m); e.scrollIntoView({ block: 'nearest' }); } else toast(m); };

/* ---------- Umumiy bo'laklar ---------- */
const avatar = (t, st) => `<span class="av ${st}" aria-hidden="true">${esc(t.name.trim().split(/\s+/).slice(0, 2).map(w => Array.from(w)[0]).join('').toUpperCase())}</span>`;
const monthBar = (cls = '') => `<div class="mon ${cls}"><button class="ib" data-act="month" data-n="-1" aria-label="Oldingi oy">${ic('left')}</button><span>${mName(S.month)}</span><button class="ib" data-act="month" data-n="1" aria-label="Keyingi oy" ${S.month >= C.addMonths(C.monthOf(today()), 1) ? 'disabled' : ''}>${ic('right')}</button></div>`;
const debtOf = t => { const l = led(t); return { rent: l.rent.debt, jek: l.jek.debt }; };
const debtText = t => { const d = debtOf(t), a = []; if (d.rent) a.push(money(d.rent, t.cur)); if (d.jek) a.push((d.rent ? '+ JEK ' : 'JEK ') + money(d.jek, 'UZS')); return a; };

function paneSvg(st, i) {
  const lit = '#ffd05e', glow = '#ffe9a8', dark = '#173e4a', wood = '#8a4b2a';
  const bg = st === 'paid' ? `<rect width="100" height="64" fill="${lit}"/><circle cx="${i % 2 ? 30 : 68}" cy="22" r="34" fill="${glow}"/>` : st === 'part' ? `<rect width="100" height="64" fill="${dark}"/><rect width="50" height="64" fill="${lit}"/><circle cx="22" cy="22" r="26" fill="${glow}"/>` : st === 'debt' ? `<rect width="100" height="64" fill="${dark}"/><path d="M0 0h34L0 40zM100 64H62l38-46z" fill="#22525f"/>` : `<rect width="100" height="64" fill="#8fc9cb"/><path d="M0 0h40L0 46z" fill="#b5dedd"/>`;
  const lx = i % 2 ? 30 : 68, x = st === 'part' ? 22 : lx;
  const lamp = st === 'paid' || st === 'part' ? `<path d="M${x} 0v11" stroke="${wood}" stroke-width="2"/><path d="M${x - 9} 20q9-16 18 0z" fill="#d6284f"/>` : '';
  const curtain = st === 'debt' || st === 'part' ? `<path d="M100 0v64H78q8-30 3-64z" fill="#2f6673"/>` + (st === 'debt' ? `<path d="M0 0v64h22Q14 34 19 0z" fill="#2f6673"/>` : '') : st === 'paid' ? `<path d="M0 0v64h14Q8 30 12 0zM100 0v64H86q6-34 2-64z" fill="${['#1597a5', '#d6284f', '#2a7f62', '#c9781a'][i % 4]}"/>` : '';
  const thing = st === 'paid' ? [`<path d="M66 64c-1-9 2-13 7-13s8 4 7 13zM68 53l1-6 4 4 4-4 1 6z" fill="#3b2a2a"/>`, `<path d="M60 64l2-10h12l2 10z" fill="${wood}"/><path d="M68 54c-9-3-9-14-7-17 5 3 7 9 7 17 0-9 4-16 9-18 2 8-2 16-9 18z" fill="#2a7f62"/>`, `<path d="M20 64V48h16v16zM24 48V38h9v10z" fill="#0d4250"/>`][i % 3] : '';
  return `<svg viewBox="0 0 100 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg}${lamp}${curtain}${thing}<path d="M50 0v64" stroke="#0d4250" stroke-width="3"/>${st === 'empty' ? '<path d="M25 24v16M17 32h16" stroke="#0d4250" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`;
}
const mosaic = `<svg aria-hidden="true"><defs><pattern id="gir" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#0e8492"/><path d="M19 3l4.700 8.300 9.300-2.300-2.300 9.300L39 19l-8.300 4.700L33 33l-9.300-2.300L19 39l-4.700-8.300L5 33l2.300-9.300L-1 19l8.300-4.700L5 5l9.300 2.300z" fill="#e9f6f3"/><path d="M19 10l6.400 2.600L28 19l-2.600 6.400L19 28l-6.400-2.600L10 19l2.600-6.400z" fill="#0b5a6d"/><circle cx="19" cy="19" r="4" fill="#ffd05e"/><path d="M0 0h5L0 5zM38 0v5l-5-5zM0 38v-5l5 5zM38 38h-5l5-5z" fill="#d6284f"/></pattern></defs><rect width="100%" height="100%" fill="url(#gir)"/></svg>`;
const skyline = `<svg class="far" viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 250V120h38V84h52v52h30V60h44v70h42V98h60v44h34V72h46v40h54v138z" fill="#fff" opacity=".13"/><path d="M0 250v-76h60v-26h36v40h70v-52h38v44h62v-30h48v36h40v-54h46v118z" fill="#fff" opacity=".14"/></svg>`;
const ground = `<svg viewBox="0 0 400 58" preserveAspectRatio="none" aria-hidden="true"><path d="M0 48h400v10H0z" fill="var(--bg)"/><path d="M0 50Q200 40 400 50v8H0z" fill="#1f6b52"/></svg><svg viewBox="0 0 400 58" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="178" y="10" width="44" height="40" rx="2" fill="#0d4250"/><path d="M200 10v40" stroke="#1597a5" stroke-width="2"/><rect x="170" y="5" width="60" height="6" fill="#d6284f"/><path d="M57 52V26M343 52V28" stroke="#6b4226" stroke-width="5"/><path d="M57 2c16 0 24 12 19 22s-31 11-38 2S41 2 57 2z" fill="#2a8a66"/><path d="M50 8c-10 5-14 14-8 19 6 4 18 3 20-3-8 0-14-6-12-16z" fill="#1f6b52"/><path d="M343 6c14 0 21 10 17 19s-27 10-34 2S329 6 343 6z" fill="#2a8a66"/><path d="M337 11c-9 4-12 12-7 17 5 3 15 2 17-3-7 0-12-5-10-14z" fill="#1f6b52"/></svg>`;

function windowsHtml() {
  const list = [];
  for (const h of live('homes')) {
    const ts = live('tenants').filter(t => t.homeId === h.id && C.activeIn(t, S.month));
    for (const t of ts) list.push({ t, m: C.monthState(t, led(t), S.month, today()) });
    if (!ts.length) list.push({ h });
  }
  const n = list.length <= 4 ? 2 : 3, cells = list.slice(0, 12).map((x, i) => {
    if (x.h) return `<li><button class="win" data-act="sheet" data-s="tenant" data-home="${x.h.id}"><span class="pane">${paneSvg('empty', i)}</span><b>${esc(x.h.name)}</b><i>Bo'sh</i></button></li>`;
    const { t, m } = x, now = S.month === C.monthOf(today()), debt = now ? led(t).rent.debt : m.left;
    const st = m.status === 'none' ? 'wait' : m.status;
    const line = m.status === 'paid' ? '<i class="ok">To\'lagan</i>' : m.status === 'wait' ? `<i>${+m.due.slice(8)}-kuni</i>` : m.status === 'none' ? '<i>Hisob yo\'q</i>' : debt > 0 ? `<i class="red">Qarz ${short(debt, t.cur)}</i>` : `<i>Qoldi ${short(m.left, t.cur)}</i>`;
    return `<li><button class="win" data-act="page" data-p="tenant" data-id="${t.id}"><span class="pane">${paneSvg(st, i)}</span><b>${esc(t.name)}</b>${line}</button></li>`;
  });
  return { n, html: cells.join(''), more: list.length - 12 };
}

/* ---------- Ekranlar ---------- */
function vHome() {
  const r = C.received(S.d, S.month), out = C.jekOut(S.d, S.month), homes = live('homes'), w = windowsHtml(), now = today();
  const debtors = live('tenants').filter(t => { const d = debtOf(t); return d.rent > 0 || d.jek > 0; });
  const soon = live('tenants').flatMap(t => led(t).rent.list.filter(c => c.left > 0 && c.due > now && C.daysBetween(now, c.due) <= 7).map(c => ({ t, c }))).sort((a, b) => a.c.due < b.c.due ? -1 : 1);
  const j = C.jekMonth(S.d, S.month);
  return `${DEMO ? `<div class="demo"><span>Sinov nusxasi: ism va summalar namuna.</span><button class="link" data-act="sheet" data-s="settings">Tozalash</button></div>` : ''}
  <section class="hero"><span class="moon"></span>${skyline}
    <div class="bar"><b>Mening uyim</b><button class="ib" data-act="sheet" data-s="settings" aria-label="Sozlamalar">${ic('gear')}</button></div>
    ${monthBar()}
    <div class="sum"><p>Kvartirantlardan tushdi</p><h1 class="big">${group(r.total)}<small>so'm</small></h1><p>Ijara ${money(r.rent, 'UZS')}${r.jek ? `<br>JEK uchun ${money(r.jek, 'UZS')}` : ''}</p></div>
    <div class="bld"><div class="front"><div class="roof"></div>${homes.length ? `<ul class="wins" style="--n:${w.n}">${w.html}</ul>${w.more > 0 ? `<button class="link" data-act="tab" data-t="people">Yana ${w.more} ta</button>` : ''}` : `<div class="wins" style="--n:2">${[0, 1].map(i => `<span class="pane">${paneSvg('empty', i)}</span>`).join('')}</div><p style="padding:18px 0 4px"><b>Birinchi uyingizni qo'shing</b><br>Keyin unga kvartirant va JEK xizmatlarini kiritasiz.</p><button class="btn" style="margin-top:10px" data-act="sheet" data-s="home">Uy qo'shish</button>`}<div class="base"></div></div><div class="wall">${mosaic}</div></div>
    <div class="ground">${ground}</div>
  </section>
  ${homes.length ? `<section class="sec"><div class="head"><h2>${debtors.length ? 'Qarzi borlar' : 'Qarz yo\'q'}</h2><span class="small mute">bugungi holat</span></div>${debtors.length ? `<ul class="list">${debtors.map(t => { const d = debtOf(t), l = led(t), old = l.rent.list.concat(l.jek.list).filter(c => c.left > 0 && c.due <= now).map(c => c.due).sort()[0], days = C.daysBetween(old, now);
    return `<li class="row"><button class="t" data-act="page" data-p="tenant" data-id="${t.id}"><b>${esc(t.name)}</b><span class="red num">${debtText(t).join('<br>')}</span><span>${days ? days + ' kundan beri' : 'bugun to\'lashi kerak'}</span></button><button class="btn s" data-act="sheet" data-s="pay" data-tenant="${t.id}" data-kind="${d.rent ? 'rent' : 'jek'}">To'lov</button></li>`; }).join('')}</ul>` : '<p class="mute">Hamma kvartirant hisobini yopgan.</p>'}</section>
  ${soon.length ? `<section class="sec"><h2>Yaqin 7 kunda</h2><ul class="list">${soon.map(({ t, c }) => `<li><button class="row" data-act="page" data-p="tenant" data-id="${t.id}"><span class="t"><b>${esc(t.name)}</b><span>${dName(c.due)}</span></span><span class="r num">${money(c.left, t.cur)}</span></button></li>`).join('')}</ul></section>` : ''}
  <section class="sec"><button class="head" style="width:100%" data-act="tab" data-t="jek"><h2>JEK, ${mOnly(S.month)}</h2>${ic('right')}</button>${j.count ? `<div class="tot"><span>Jami hisob</span><b>${money(j.total, 'UZS')}</b></div><div class="tot"><span>To'langan</span><b class="ok">${money(j.paid, 'UZS')}</b></div><div class="tot"><span>To'lanmagan</span><b class="${j.left ? 'red' : ''}">${money(j.left, 'UZS')}</b></div>` : '<p class="mute">Bu oy uchun JEK hisobi hali kiritilmagan.</p>'}${out ? `<p class="note">Shu oyda o'zingiz JEKka to'lagan pul: ${money(out, 'UZS')}. Qo'lingizda qolgani: ${money(r.total - out, 'UZS')}.</p>` : ''}</section>
  <section class="sec"><div class="head"><h2>Uylarim</h2><button class="link" data-act="sheet" data-s="home">${ic('plus')}Qo'shish</button></div><ul class="list">${homes.map(h => { const ts = live('tenants').filter(t => t.homeId === h.id), act = ts.filter(isLive).length, got = ts.reduce((s, t) => s + (r.by[t.id] || { total: 0 }).total, 0);
    return `<li><button class="row" data-act="page" data-p="home" data-id="${h.id}"><span class="ico">${ic('house')}</span><span class="t"><b>${esc(h.name)}</b><span>${act ? act + ' kvartirant' : 'Bo\'sh'}</span></span><span class="r"><b class="num">${money(got, 'UZS')}</b><span class="mute">${mOnly(S.month)}da tushdi</span></span></button></li>`; }).join('')}</ul></section>` : ''}`;
}

const topBar = (title, sub, extra = '') => `<header class="top"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}${extra}</header>`;
function vPeople() {
  const all = live('tenants'), show = sorted(all.filter(t => S.gone ? !isLive(t) : isLive(t))), nGone = all.filter(t => !isLive(t)).length;
  const debt = all.reduce((s, t) => { const d = debtOf(t); return s + toUZS(d.rent, t.cur) + d.jek; }, 0), usd = !rate() && all.some(t => t.cur === 'USD' && debtOf(t).rent);
  return topBar('Kvartirantlar', `${all.length - nGone} kishi yashayapti${debt ? `, jami qarz ${money(debt, 'UZS')}` : ''}${usd ? ' (dollardagi qarzsiz: kurs kiritilmagan)' : ''}`) + `<section class="sec">
  ${nGone ? `<div class="seg" style="margin-bottom:12px"><button data-act="gone" data-v="" aria-pressed="${!S.gone}">Yashayapti</button><button data-act="gone" data-v="1" aria-pressed="${S.gone}">Ko'chib ketgan</button></div>` : ''}
  ${live('homes').map(h => { const ts = show.filter(t => t.homeId === h.id); return ts.length ? `<h2 style="margin-top:14px">${esc(h.name)}</h2><ul class="list" style="margin-bottom:18px">${ts.map(rowTenant).join('')}</ul>` : ''; }).join('')}
  ${show.length ? '' : `<div class="empty"><p>${live('homes').length ? 'Hozircha kvartirant yo\'q.' : 'Avval uy qo\'shing, keyin kvartirantni kiritasiz.'}</p></div>`}
  ${S.gone ? '' : `<button class="btn alt" style="margin-top:14px" data-act="sheet" data-s="${live('homes').length ? 'tenant' : 'home'}">${ic('plus')}${live('homes').length ? 'Kvartirant qo\'shish' : 'Uy qo\'shish'}</button>`}</section>`;
}
function rowTenant(t) {
  const m = C.monthState(t, led(t), C.monthOf(today()), today()), l = led(t), d = debtText(t);
  const st = l.rent.debt || l.jek.debt ? (m.status === 'part' ? 'part' : l.rent.debt ? 'debt' : m.status) : m.status;
  return `<li><button class="row" data-act="page" data-p="tenant" data-id="${t.id}">${avatar(t, st)}<span class="t"><b>${esc(t.name)}</b><span>${t.room ? esc(t.room) + ', ' : ''}har oy ${t.payDay}-kuni</span></span><span class="r"><b class="num">${money(C.rentAt(t, today()), t.cur)}</b>${d.length ? `<span class="red">qarz ${d.join('<br>')}</span>` : l.rent.advance ? `<span class="ok">avans ${money(l.rent.advance, t.cur)}</span>` : m.status === 'wait' ? `<span class="mute">${dName(m.due)}</span>` : '<span class="ok">qarzi yo\'q</span>'}</span></button></li>`;
}
const stat = (label, l, cur) => `<div><span>${label}</span><b class="${l.debt ? 'bad' : ''}">${l.debt ? money(l.debt, cur) : l.advance ? money(l.advance, cur) : 'Yopilgan'}</b><span>${l.debt ? 'qarz' : l.advance ? 'avans' : 'qarz yo\'q'}</span></div>`;
const STAT = { paid: ['ok', "To'langan"], part: ['red', 'Qisman'], debt: ['red', "To'lanmagan"], wait: ['', 'Kutilmoqda'] };
function vTenant(t) {
  const l = led(t), pays = live('payments').filter(p => p.tenantId === t.id).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const lim = S.all ? 1e4 : 6, rs = l.rent.list.slice().reverse(), js = l.jek.list.slice().reverse();
  const line = (c, cur, name, act) => { const [k, s] = STAT[c.status]; const part = c.status === 'part'; return `<li><${act ? 'button ' + act : 'div'} class="row"><span class="t"><b>${name}</b><span>${dName(c.due)}${c.part ? `, ${c.part} kun uchun` : ''}${c.note ? ', ' + esc(c.note) : ''}</span></span><span class="r"><b class="num">${money(c.amount, cur)}</b><span class="${part && c.due > today() ? 'mute' : k || 'mute'}">${part ? 'qoldi ' + money(c.left, cur) : s}</span></span></${act ? 'button' : 'div'}></li>`; };
  return `<header class="top"><div class="bar"><button class="ib" data-act="back" aria-label="Orqaga">${ic('left')}</button><button class="ib" data-act="sheet" data-s="tenant" data-id="${t.id}" aria-label="Tahrirlash">${ic('edit')}</button></div><h1>${esc(t.name)}</h1><p>${esc(place(t))}</p><div class="stats">${stat('Ijara', l.rent, t.cur)}${stat('JEK', l.jek, 'UZS')}</div></header>
  <section class="sec"><div class="two"><button class="btn" data-act="sheet" data-s="pay" data-tenant="${t.id}" data-kind="${l.rent.debt || !l.jek.debt ? 'rent' : 'jek'}">To'lov qo'shish</button>${t.phone ? `<a class="btn alt" href="tel:${esc(t.phone.replace(/[^\d+]/g, ''))}">${ic('phone')}Qo'ng'iroq</a>` : `<button class="btn alt" data-act="sheet" data-s="tenant" data-id="${t.id}">Telefon qo'shish</button>`}</div></section>
  <section class="sec"><h2>Shartlar</h2><button class="tot" style="width:100%;min-height:48px" data-act="sheet" data-s="rent" data-id="${t.id}"><span>Oylik ijara</span><b class="link" style="min-height:0">${money(C.rentAt(t, today()), t.cur)} ${ic('edit')}</b></button><div class="tot"><span>To'lov kuni</span><b>har oy ${t.payDay}-kuni</b></div><div class="tot"><span>Kirgan sana</span><b>${dName(t.start)}</b></div>${t.end ? `<div class="tot"><span>Ketgan sana</span><b>${dName(t.end)}</b></div>` : ''}${t.deposit ? `<div class="tot"><span>Garov puli</span><b>${money(t.deposit, t.cur)}</b></div>` : ''}${t.phone ? `<div class="tot"><span>Telefon</span><b>${esc(t.phone)}</b></div>` : ''}${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}</section>
  <section class="sec"><h2>Oyma-oy ijara</h2><ul class="list">${rs.slice(0, lim).map(c => line(c, t.cur, c.opening ? 'Eski qarz' : mName(c.month), c.opening ? '' : `data-act="sheet" data-s="charge" data-id="${t.id}" data-due="${c.due}"`)).join('') || '<li class="note">Hisob hali boshlanmagan.</li>'}</ul></section>
  ${js.length ? `<section class="sec"><h2>JEK ulushi</h2><ul class="list">${js.slice(0, lim).map(c => line(c, 'UZS', c.opening ? 'Eski JEK qarzi' : esc(c.name) + ', ' + mOnly(c.month), c.opening ? '' : `data-act="sheet" data-s="bill" data-id="${c.billId}"`)).join('')}</ul></section>` : ''}
  <section class="sec"><h2>To'lovlar</h2>${pays.length ? `<ul class="list">${pays.slice(0, lim).map(p => `<li><button class="row" data-act="sheet" data-s="pay" data-id="${p.id}"><span class="t"><b>${p.kind === 'rent' ? 'Ijara' : 'JEK'}</b><span>${dName(p.date)}, ${HOW[p.how].toLowerCase()}${p.note ? ', ' + esc(p.note) : ''}</span></span><span class="r num">${money(p.amount, p.cur)}</span></button></li>`).join('')}</ul>` : '<p class="mute">Hali to\'lov yozilmagan.</p>'}
  ${!S.all && Math.max(pays.length, rs.length, js.length) > 6 ? `<button class="btn alt" data-act="all">Hammasini ko'rsatish</button>` : ''}</section>
  <section class="sec"><button class="btn alt" data-act="sheet" data-s="leave" data-id="${t.id}">${t.end ? 'Ketgan sanani o\'zgartirish' : 'Ko\'chib ketdi'}</button></section>`;
}
function vHouse(h) {
  const ts = sorted(live('tenants').filter(t => t.homeId === h.id && isLive(t)));
  return `<header class="top"><div class="bar"><button class="ib" data-act="back" aria-label="Orqaga">${ic('left')}</button><button class="ib" data-act="sheet" data-s="home" data-id="${h.id}" aria-label="Tahrirlash">${ic('edit')}</button></div><h1>${esc(h.name)}</h1>${h.address ? `<p>${esc(h.address)}</p>` : ''}</header>
  <section class="sec"><div class="head"><h2>Kvartirantlar</h2><button class="link" data-act="sheet" data-s="tenant" data-home="${h.id}">${ic('plus')}Qo'shish</button></div>${ts.length ? `<ul class="list">${ts.map(rowTenant).join('')}</ul>` : '<p class="mute">Uy hozir bo\'sh.</p>'}</section>
  <section class="sec"><div class="head"><h2>JEK xizmatlari</h2><button class="link" data-act="sheet" data-s="service" data-home="${h.id}">${ic('plus')}Qo'shish</button></div><ul class="list">${h.services.map(s => `<li><button class="row" data-act="sheet" data-s="service" data-home="${h.id}" data-id="${s.id}"><span class="ico">${ic(s.icon)}</span><span class="t"><b>${esc(s.name)}</b><span>${PAYER[s.payer][0]}</span></span><span class="r">${s.price ? `<b class="num">${qty(s.price)} so'm</b><span class="mute">${s.kind === 'meter' ? '1 ' + esc(s.unit) : 'oyiga'}</span>` : '<span class="mute">narxsiz</span>'}</span></button></li>`).join('') || '<li class="note">Xizmat qo\'shilmagan.</li>'}</ul></section>`;
}
function vJek() {
  const j = C.jekMonth(S.d, S.month), homes = live('homes');
  return topBar('JEK to\'lovlari', '', monthBar() + `<div class="stats"><div><span>To'langan</span><b>${money(j.paid, 'UZS')}</b></div><div><span>To'lanmagan</span><b class="${j.left ? 'bad' : ''}">${money(j.left, 'UZS')}</b></div></div>`) + homes.map(h => {
    const bills = live('bills').filter(b => b.homeId === h.id && b.month === S.month), rest = h.services.filter(s => !bills.some(b => b.serviceId === s.id)), sum = bills.reduce((s, b) => s + b.amount, 0);
    return `<section class="sec"><div class="head"><h2>${esc(h.name)}</h2><b class="num">${sum ? money(sum, 'UZS') : ''}</b></div><ul class="list">${bills.map(b => { const s = h.services.find(x => x.id === b.serviceId) || {}; return `<li class="row"><span class="ico">${ic(s.icon)}</span><button class="t" data-act="sheet" data-s="bill" data-id="${b.id}"><b>${esc(b.name)}</b><span class="num" style="color:var(--ink)">${money(b.amount, 'UZS')}</span><span>${b.curr != null && b.prev != null ? `${qty(b.prev)} → ${qty(b.curr)} ${esc(s.unit)}, ` : ''}${{ recover: 'kvartirantdan olinadi', direct: 'kvartirant to\'laydi', owner: 'mening hisobimdan' }[b.payer]}</span></button><button class="chk" data-act="paid" data-id="${b.id}" aria-pressed="${b.paid}" aria-label="${esc(b.name)}: to'langan"><span>${ic('check')}</span></button></li>`; }).join('')}${rest.map(s => `<li><button class="row" data-act="sheet" data-s="bill" data-home="${h.id}" data-service="${s.id}"><span class="ico">${ic(s.icon)}</span><span class="t"><b>${esc(s.name)}</b><span>hisob kiritilmagan</span></span><span class="link">Kiritish</span></button></li>`).join('')}</ul>${h.services.length ? '' : `<button class="btn alt" data-act="sheet" data-s="service" data-home="${h.id}">${ic('plus')}Xizmat qo'shish</button>`}</section>`;
  }).join('') + (homes.length ? '<p class="note sec">Doiracha belgilansa, hisob JEKka to\'langan hisoblanadi.</p>' : `<section class="sec"><div class="empty"><p>JEK hisobini yuritish uchun avval uy qo'shing.</p><button class="btn" data-act="sheet" data-s="home">Uy qo'shish</button></div></section>`);
}
function vReport() {
  const y = S.pick.slice(0, 4), months = Array.from({ length: 12 }, (_, i) => y + '-' + String(i + 1).padStart(2, '0')), data = months.map(m => C.received(S.d, m)), max = Math.max(1, ...data.map(d => d.total));
  const year = S.span === 'year', per = year ? y : S.pick, r = C.received(S.d, per), out = C.jekOut(S.d, per), label = year ? y + '-yil' : cap(mOnly(S.pick));
  const ppl = live('tenants').map(t => ({ t, v: r.by[t.id] || { rent: 0, jek: 0, total: 0 } })).filter(x => x.v.total || (!year && C.activeIn(x.t, S.pick))).sort((a, b) => b.v.total - a.v.total), top = Math.max(1, ...ppl.map(x => x.v.total));
  const svc = {}; for (const b of live('bills')) if (b.month.startsWith(per)) svc[b.name] = (svc[b.name] || 0) + b.amount;
  const hs = live('homes').map(h => ({ h, v: ppl.filter(x => x.t.homeId === h.id).reduce((s, x) => s + x.v.total, 0) })).filter(x => x.v);
  return topBar('Hisobot', '', `<div class="mon"><button class="ib" data-act="year" data-n="-12" aria-label="Oldingi yil">${ic('left')}</button><span>${y}-yil</span><button class="ib" data-act="year" data-n="12" aria-label="Keyingi yil" ${y >= today().slice(0, 4) ? 'disabled' : ''}>${ic('right')}</button></div>`) + `<section class="sec"><div class="seg"><button data-act="span" data-v="month" aria-pressed="${!year}">${cap(mOnly(S.pick))}</button><button data-act="span" data-v="year" aria-pressed="${year}">Butun yil</button></div>
  <p class="mute" style="margin-top:18px">${label}da tushdi</p><h2 style="font-size:32px">${money(r.total, 'UZS')}</h2>
  <div class="bars">${data.map((d, i) => `<button data-act="pick" data-m="${months[i]}" aria-pressed="${!year && months[i] === S.pick}" aria-label="${mName(months[i])}: ${money(d.total, 'UZS')}">${d.jek ? `<i class="j" style="height:${Math.max(2, Math.round(d.jek / max * 172))}px"></i>` : ''}${d.rent ? `<i style="height:${Math.max(2, Math.round(d.rent / max * 172))}px"></i>` : ''}</button>`).join('')}</div>
  <div class="mlab" aria-hidden="true">${months.map(m => m === S.pick && !year ? `<b>${+m.slice(5)}</b>` : `<span>${+m.slice(5)}</span>`).join('')}</div><p class="leg"><span><i></i>Ijara</span><span><i class="j"></i>JEK uchun</span></p></section>
  <section class="sec"><h2>Kimdan qancha tushdi</h2>${ppl.length ? `<ul class="list">${ppl.map(({ t, v }) => `<li><button class="row" style="display:block" data-act="page" data-p="tenant" data-id="${t.id}"><span style="display:flex;justify-content:space-between;gap:12px"><b>${esc(t.name)}</b><b class="num">${money(v.total, 'UZS')}</b></span><span class="meter" aria-hidden="true">${v.rent ? `<i style="width:${v.rent / top * 100}%"></i>` : ''}${v.jek ? `<i class="j" style="width:${v.jek / top * 100}%"></i>` : ''}</span><span class="small mute">${v.total ? `Ijara ${money(v.rent, 'UZS')}${v.jek ? `, JEK ${money(v.jek, 'UZS')}` : ''}` : 'To\'lov tushmagan'}</span></button></li>`).join('')}</ul>` : '<p class="mute">Bu davrda to\'lov yozilmagan.</p>'}</section>
  ${hs.length > 1 ? `<section class="sec"><h2>Uylar bo'yicha</h2>${hs.map(x => `<div class="tot"><span>${esc(x.h.name)}</span><b>${money(x.v, 'UZS')}</b></div>`).join('')}</section>` : ''}
  <section class="sec"><h2>JEK hisoblari</h2>${Object.keys(svc).length ? Object.entries(svc).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<div class="tot"><span>${esc(n)}</span><b>${money(v, 'UZS')}</b></div>`).join('') + `<div class="tot end"><span>Jami</span><b>${money(Object.values(svc).reduce((a, b) => a + b, 0), 'UZS')}</b></div>` : '<p class="mute">Bu davrda hisob kiritilmagan.</p>'}</section>
  <section class="sec"><h2>Qo'lda qolgani</h2><div class="tot"><span>Kvartirantlardan tushdi</span><b>${money(r.total, 'UZS')}</b></div><div class="tot"><span>O'zim JEKka to'ladim</span><b>${money(-out, 'UZS')}</b></div><div class="tot end"><span>Qoldi</span><b>${money(r.total - out, 'UZS')}</b></div></section>`;
}
function vAuth() {
  const s = S.setup;
  return `<section class="auth"><h1>Mening uyim</h1><p style="margin-top:8px">${s ? S.canSetup ? 'Birinchi ochilish: o\'rnatish kodini kiriting va parol qo\'ying.' : 'Serverda SETUP_CODE o\'zgaruvchisi yo\'q. Uni qo\'shib, ilovani qayta ishga tushiring.' : 'Davom etish uchun parolni kiriting.'}</p>${s && !S.canSetup ? '' : `<form data-form="${s ? 'setup' : 'login'}">${s ? '<div class="f"><label for="a-code">O\'rnatish kodi</label><input id="a-code" name="code" autocomplete="off" required></div>' : '<input type="text" name="username" value="mening-uyim" autocomplete="username" hidden>'}<div class="f"><label for="a-pw">Parol</label><input id="a-pw" name="password" type="password" autocomplete="${s ? 'new' : 'current'}-password" ${s ? 'minlength="8"' : ''} required>${s ? '<span class="small">Kamida 8 ta belgi</span>' : ''}</div><p class="err" role="alert"></p><button class="btn" type="submit">${s ? 'Boshlash' : 'Kirish'}</button></form>`}</section>`;
}
const TABS = [['home', 'home', 'Asosiy'], ['people', 'people', 'Odamlar'], ['add', 'plus', 'To\'lov'], ['jek', 'bill', 'JEK'], ['report', 'chart', 'Hisobot']];
function draw(top) {
  const y = scrollY, act = document.activeElement, key = act && act.dataset && act.dataset.act ? JSON.stringify(act.dataset) : ''; let h;
  if (!S.auth) h = vAuth(); else {
    const rec = S.page && by(S.page.p === 'home' ? 'homes' : 'tenants', S.page.id); if (S.page && !rec) S.page = null;
    h = rec ? (S.page.p === 'home' ? vHouse : vTenant)(rec) : { home: vHome, people: vPeople, jek: vJek, report: vReport }[S.tab]();
  }
  app.innerHTML = uz(h); tabs.hidden = !S.auth;
  tabs.innerHTML = uz('<div>' + TABS.map(([t, i, n]) => t === 'add' ? `<button class="add" data-act="sheet" data-s="pay"><span>${ic(i)}</span>${n}</button>` : `<button data-act="tab" data-t="${t}" ${S.tab === t ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('') + '</div>');
  scrollTo(0, top ? 0 : y); remember();
  if (key) { const e = Array.from(document.querySelectorAll('[data-act]')).find(x => JSON.stringify(x.dataset) === key); if (e && !e.disabled) e.focus({ preventScroll: true }); }
}

/* ---------- Shakllar ---------- */
const fld = (label, inner, hint) => `<div class="f"><label${/id="(f-[\w-]+)"/.test(inner) ? ` for="${/id="(f-[\w-]+)"/.exec(inner)[1]}"` : ''}>${label}</label>${inner}${hint ? `<small>${hint}</small>` : ''}</div>`;
const inp = (k, o = '') => `<input id="f-${k}" data-k="${k}" value="${esc(F[k])}" ${o}>`;
const sumInp = (k, cur, big) => `<input id="f-${k}" data-k="${k}" data-cur="${cur}" class="${big ? 'sumin' : ''}" value="${esc(F[k])}" inputmode="${cur === 'USD' || cur === 'NUM' ? 'decimal' : 'numeric'}" autocomplete="off" placeholder="0">`;
const segm = (k, o, label) => `<div class="f" role="group" aria-label="${label}"><span class="lab">${label}</span><div class="seg">${o.map(([v, n]) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${F[k] === v}">${n}</button>`).join('')}</div></div>`;
const selc = (k, o) => `<select id="f-${k}" data-k="${k}">${o.map(([v, n]) => `<option value="${esc(v)}" ${String(F[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const picks = (k, o, label) => `<div class="f" role="group" aria-label="${label}"><span class="lab">${label}</span><div class="pick">${o.map(([v, n, h]) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${F[k] === v}"><span>${n}<small>${h}</small></span>${ic('check')}</button>`).join('')}</div></div>`;
const parse = (s, cur) => { s = String(s == null ? '' : s).replace(/[\s\u00a0]/g, ''); if (!s) return null; if (cur === 'UZS') return /^\d+$/.test(s) ? Number(s) : NaN; s = s.replace(',', '.'); if (!/^\d+(\.\d*)?$/.test(s)) return NaN; return cur === 'USD' ? /^\d+(\.\d{0,2})?$/.test(s) ? Math.round(Number(s) * 100) : NaN : Number(s); };
const qty = n => { const [a, b] = String(n).split('.'); return group(+a) + (b ? ',' + b : ''); };
const show = (n, cur) => n == null ? '' : cur === 'USD' ? group(Math.floor(n / 100)) + (n % 100 ? ',' + String(n % 100).padStart(2, '0') : '') : cur === 'NUM' ? String(n).replace('.', ',') : group(n);
const pretty = (s, cur) => { if (cur === 'UZS') { const d = s.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13); return d ? group(d) : ''; } return s.replace(/[^\d.,]/g, '').slice(0, 14); };
const must = (ok, m) => { if (!ok) throw new Error(m); };
const sumOf = (k, cur, what, zero) => { const v = parse(F[k], cur); must(v != null || zero, what + 'ni kiriting'); must(!Number.isNaN(v), what + ' noto\'g\'ri yozilgan'); must(zero || v > 0, what + ' noldan katta bo\'lsin'); return v || 0; };
const dateOf = (k, what) => { must(/^\d{4}-\d\d-\d\d$/.test(F[k] || ''), what + 'ni tanlang'); return F[k]; };
const delBtn = m => `<button type="button" class="btn del" data-del="${F.sure ? 2 : 1}">${F.sure ? 'Ha, o\'chirilsin' : m || 'O\'chirish'}</button>`;

const SHEETS = {
  pay: {
    init(a) {
      const p = a.id && by('payments', a.id); if (p) return { id: p.id, tenantId: p.tenantId, kind: p.kind, amount: show(p.amount, p.cur), cur: p.cur, rate: p.rate ? show(p.rate, 'NUM') : show(rate() || null, 'NUM'), date: p.date, how: p.how, note: p.note, typed: true };
      const ts = sorted(live('tenants').filter(isLive)), first = ts.find(t => debtOf(t).rent || debtOf(t).jek) || ts[0];
      const f = { tenantId: a.tenant || (first ? first.id : ''), kind: a.kind || 'rent', cur: 'UZS', rate: show(rate() || null, 'NUM'), date: today(), how: 'cash', note: '', amount: '' }; this.fill(f, true); return f;
    },
    fill(f, reset) { const t = by('tenants', f.tenantId); if (!t || f.typed) return; if (reset) f.cur = f.kind === 'rent' ? t.cur : 'UZS'; const own = f.kind === 'rent' ? t.cur : 'UZS', d = debtOf(t)[f.kind]; f.amount = d ? show(C.convert(d, own, f.cur, parse(f.rate, 'NUM') || 0) || null, f.cur) : ''; },
    html() {
      const ts = sorted(live('tenants').filter(t => isLive(t) || t.id === F.tenantId || debtOf(t).rent || debtOf(t).jek)), t = by('tenants', F.tenantId);
      if (!ts.length) return ['To\'lov', `<p>To'lov yozish uchun avval kvartirant qo'shing.</p><button type="button" class="btn" data-act="sheet" data-s="${live('homes').length ? 'tenant' : 'home'}">${live('homes').length ? 'Kvartirant' : 'Uy'} qo'shish</button>`];
      const own = F.kind === 'rent' ? t.cur : 'UZS', need = F.cur !== 'UZS' || own !== F.cur, l = led(t)[F.kind];
      return [F.id ? 'To\'lovni tahrirlash' : 'To\'lov qo\'shish', fld('Kimdan', selc('tenantId', ts.map(x => [x.id, esc(x.name) + ' · ' + esc(hName(x))]))) + segm('kind', [['rent', 'Ijara'], ['jek', 'JEK']], 'Nima uchun') +
        fld('Summa', sumInp('amount', F.cur, true), F.id ? '' : l.debt ? `Hozirgi qarzi: ${money(l.debt, own)}` : l.advance ? `Qarzi yo'q, avansi ${money(l.advance, own)}` : 'Qarzi yo\'q, to\'lov avans bo\'lib yoziladi') + segm('cur', [['UZS', 'So\'m'], ['USD', 'Dollar']], 'Valyuta') +
        (need ? fld('1 dollar necha so\'m', sumInp('rate', 'NUM'), '<span id="conv"></span>') : '') + fld('Sana', inp('date', 'type="date"')) + segm('how', [['cash', 'Naqd'], ['card', 'Karta'], ['bank', 'Bank']], 'Qanday to\'ladi') + fld('Izoh', inp('note', 'maxlength="200" autocomplete="off"')), 'Saqlash', F.id];
    },
    set(k) { if (k === 'kind' || k === 'tenantId') this.fill(F, true); if (k === 'cur') this.fill(F); },
    sync() { const e = $('#conv'), t = by('tenants', F.tenantId); if (!e || !t) return; const own = F.kind === 'rent' ? t.cur : 'UZS', v = parse(F.amount, F.cur), r = parse(F.rate, 'NUM'), to = own !== F.cur ? own : 'UZS'; e.textContent = v > 0 && r > 0 ? uz(money(C.convert(v, F.cur, to, r), to) + ' bo\'ladi') : ''; },
    save() {
      const t = by('tenants', F.tenantId); must(t, 'Kvartirantni tanlang'); const own = F.kind === 'rent' ? t.cur : 'UZS', amount = sumOf('amount', F.cur, 'Summa'), date = dateOf('date', 'Sana'), need = F.cur !== 'UZS' || own !== F.cur;
      must(date <= today(), 'Sana kelajakda bo\'lmasin'); must(date >= t.trackFrom + '-01', `Bu kvartirant hisobi ${mName(t.trackFrom)}dan yuritiladi. Undan oldingi pulni kvartirant sozlamasida "eski qoldiq" qilib yozing.`); const r = need ? sumOf('rate', 'NUM', 'Kurs') : 0;
      const ops = [{ col: 'payments', rec: { id: F.id || newId(), tenantId: t.id, kind: F.kind, amount, cur: F.cur, rate: r, date, how: F.how, note: F.note.trim() } }];
      if (need && !rate()) ops.push({ col: 'settings', rec: { id: 'main', rate: r } });
      return commit(ops, 'To\'lov saqlandi');
    },
    del() { return commit([{ col: 'payments', rec: { ...by('payments', F.id), deleted: true } }], 'To\'lov o\'chirildi'); }
  },
  tenant: {
    init(a) {
      const t = a.id && by('tenants', a.id), hs = live('homes');
      if (t) return { id: t.id, homeId: t.homeId, name: t.name, phone: t.phone, room: t.room, start: t.start, payDay: String(t.payDay), cur: t.cur, trackFrom: t.trackFrom, openRent: show(Math.abs(t.openRent) || null, t.cur), sRent: t.openRent < 0 ? 'adv' : 'debt', openJek: show(Math.abs(t.openJek) || null, 'UZS'), sJek: t.openJek < 0 ? 'adv' : 'debt', deposit: show(t.deposit || null, t.cur), note: t.note, dayTouched: true };
      return { homeId: a.home || (hs[0] || {}).id || '', name: '', phone: '+998 ', room: '', start: today(), payDay: String(+today().slice(8)), cur: 'UZS', rent: '', trackFrom: C.monthOf(today()), openRent: '', sRent: 'debt', openJek: '', sJek: 'debt', deposit: '', note: '' };
    },
    oldHtml() {
      if (!this.old()) return '';
      const months = []; for (let m = C.monthOf(today()); m >= C.monthOf(F.start) && months.length < 120; m = C.addMonths(m, -1)) months.push([m, mName(m)]);
      return fld('Hisob qaysi oydan yuritilsin', selc('trackFrom', months), 'Undan oldingi oylar hisobga kirmaydi. Eski qarz bo\'lsa, pastda yozing.') + `<div class="two">${fld('Eski ijara qoldig\'i', sumInp('openRent', F.cur))}${fld('Turi', selc('sRent', [['debt', 'Qarz'], ['adv', 'Avans']]))}${fld('Eski JEK qoldig\'i', sumInp('openJek', 'UZS'))}${fld('Turi', selc('sJek', [['debt', 'Qarz'], ['adv', 'Avans']]))}</div>`;
    },
    old() { return /^\d{4}-\d\d-\d\d$/.test(F.start) && C.monthOf(F.start) < C.monthOf(today()); },
    html() {
      const hs = live('homes'); if (!hs.length) return ['Kvartirant', '<p>Avval uy qo\'shing.</p><button type="button" class="btn" data-act="sheet" data-s="home">Uy qo\'shish</button>'];
      const locked = F.id && live('payments').some(p => p.tenantId === F.id && p.kind === 'rent');
      return [F.id ? 'Kvartirantni tahrirlash' : 'Yangi kvartirant', fld('Ismi', inp('name', 'maxlength="80" autocomplete="off" placeholder="Ism familiya"')) + fld('Uy', selc('homeId', hs.map(h => [h.id, esc(h.name)]))) + fld('Xona', inp('room', 'maxlength="60" autocomplete="off" placeholder="masalan, 2-xona"'), 'Butun uy bitta kvartirantda bo\'lsa, bo\'sh qoldiring') + fld('Telefon', inp('phone', 'type="tel" maxlength="40" autocomplete="off"')) +
        (locked ? '' : segm('cur', [['UZS', 'So\'m'], ['USD', 'Dollar']], 'Ijara valyutasi')) + (F.id ? '' : fld('Oylik ijara', sumInp('rent', F.cur, true))) +
        `<div class="two">${fld('Kirgan sana', inp('start', 'type="date"'))}${fld('To\'lov kuni', selc('payDay', Array.from({ length: 31 }, (_, i) => [i + 1, i + 1 + '-kuni'])))}</div><small class="mute">To'lov kuni kirgan kundan farq qilsa, birinchi davr kunlarga bo'lib hisoblanadi.</small>` +
        `<div class="f" id="oldbox">${this.oldHtml()}</div>` +
        fld('Garov puli', sumInp('deposit', F.cur), 'Tushumga qo\'shilmaydi') + fld('Izoh', `<textarea id="f-note" data-k="note" rows="2" maxlength="500">${esc(F.note)}</textarea>`), 'Saqlash', F.id];
    },
    set(k) { if (k === 'payDay') F.dayTouched = true; },
    sync(k) {
      if (k !== 'start' || !/^\d{4}-\d\d-\d\d$/.test(F.start)) return;
      if (!F.dayTouched) $('#f-payDay').value = F.payDay = String(+F.start.slice(8));
      if (F.trackFrom < C.monthOf(F.start)) F.trackFrom = C.monthOf(F.start);
      $('#oldbox').innerHTML = uz(this.oldHtml());
    },
    save() {
      const old = F.id && by('tenants', F.id), name = F.name.trim(); must(name, 'Ismni kiriting'); must(by('homes', F.homeId), 'Uyni tanlang');
      const start = dateOf('start', 'Kirgan sana'), sign = (v, s) => s === 'adv' ? -v || 0 : v, was = this.old();
      must(!old || !old.end || old.end >= start, 'Kirgan sana ketgan sanadan keyin bo\'lib qoldi');
      let rents; if (old) { rents = old.rents.slice().sort((a, b) => a.from < b.from ? -1 : 1).map(x => ({ ...x })); rents[0].from = start; must(!rents.slice(1).some(x => x.from <= start), 'Ijara narxi o\'zgargan sana kirgan sanadan oldin bo\'lib qoldi'); if (old.cur !== F.cur) must(false, 'Valyutani almashtirish uchun yangi kvartirant yozuvi oching'); }
      else rents = [{ from: start, amount: sumOf('rent', F.cur, 'Oylik ijara') }];
      const track = was ? F.trackFrom : C.monthOf(start);
      must(!old || !live('payments').some(p => p.tenantId === F.id && p.date < track + '-01'), 'Tanlangan oydan oldin yozilgan to\'lov bor. Hisobni undan oldingi oydan boshlang.');
      const phone = F.phone.trim(), digits = phone.replace(/\D/g, '');
      return commit([{ col: 'tenants', rec: { id: F.id || newId(), homeId: F.homeId, name, phone: digits.length > 3 ? phone : '', room: F.room.trim(), note: F.note.trim(), start, end: old ? old.end : null, payDay: +F.payDay, cur: F.cur, rents, adjust: old ? old.adjust : {}, trackFrom: track, openRent: was ? sign(sumOf('openRent', F.cur, 'Eski qoldiq', true), F.sRent) : 0, openJek: was ? sign(sumOf('openJek', 'UZS', 'Eski JEK qoldig\'i', true), F.sJek) : 0, deposit: sumOf('deposit', F.cur, 'Garov puli', true) } }], 'Kvartirant saqlandi');
    },
    del() { if (live('payments').some(p => p.tenantId === F.id) || live('bills').some(b => b.split.some(s => s.tenantId === F.id))) return fail('Bu kvartirantda to\'lov yoki JEK hisobi bor. O\'chirish o\'rniga "Ko\'chib ketdi" ni belgilang.'); return commit([{ col: 'tenants', rec: { ...by('tenants', F.id), deleted: true } }], 'Kvartirant o\'chirildi'); }
  },
  rent: {
    init(a) { const t = by('tenants', a.id), n = led(t).rent.list.find(c => c.due > today()); return { id: t.id, cur: t.cur, amount: show(C.rentAt(t, today()), t.cur), from: n ? n.due : today() }; },
    html() { const t = by('tenants', F.id); return ['Oylik ijara narxi', fld('Yangi narx', sumInp('amount', F.cur, true)) + fld('Qaysi sanadan', inp('from', 'type="date"'), 'Shu sanadan keyingi hisoblar yangi narxda yoziladi. Xato narxni tuzatish uchun o\'sha narxning sanasini tanlang.') + `<div>${t.rents.slice().sort((a, b) => a.from < b.from ? 1 : -1).map(r => `<div class="tot"><span>${dName(r.from)} dan</span><b>${money(r.amount, t.cur)}</b></div>`).join('')}</div>`, 'Saqlash']; },
    save() { const t = by('tenants', F.id), from = dateOf('from', 'Sana'), amount = sumOf('amount', F.cur, 'Narx'); must(from >= t.start, 'Sana kirgan sanadan oldin bo\'lmasin'); return commit([{ col: 'tenants', rec: { ...t, rents: t.rents.filter(r => r.from !== from).concat({ from, amount }).sort((a, b) => a.from < b.from ? -1 : 1) } }], 'Narx saqlandi'); }
  },
  charge: {
    init(a) { const t = by('tenants', a.id), c = led(t).rent.list.find(x => x.due === a.due && !x.opening); return { id: t.id, due: a.due, cur: t.cur, base: c.base, amount: show(c.amount, t.cur), note: c.note, changed: c.changed }; },
    html() { return [mName(F.due.slice(0, 7)) + ' ijarasi', fld('Shu oy uchun summa', sumInp('amount', F.cur, true), `Shart bo'yicha ${money(F.base, F.cur)}`) + fld('Sababi', inp('note', 'maxlength="200" autocomplete="off" placeholder="masalan, chegirma"')) + (F.changed ? '<button type="button" class="btn alt" data-reset="1">Shart bo\'yicha summaga qaytarish</button>' : ''), 'Saqlash']; },
    put(v) { const t = by('tenants', F.id), adjust = { ...t.adjust }; if (v) adjust[F.due] = v; else delete adjust[F.due]; return commit([{ col: 'tenants', rec: { ...t, adjust } }], 'Oy summasi saqlandi'); },
    save() { const amount = sumOf('amount', F.cur, 'Summa', true); must(String(F.amount).trim(), 'Summani kiriting'); return this.put(amount === F.base && !F.note.trim() ? null : { amount, note: F.note.trim() }); }
  },
  leave: {
    init(a) { const t = by('tenants', a.id); return { id: t.id, end: t.end || today(), had: !!t.end }; },
    html() { const t = by('tenants', F.id), d = debtText(t); return ['Ko\'chib ketish', `<p>${esc(t.name)}: shu sanadan boshlab yangi ijara hisoblanmaydi. To'lovlar tarixi saqlanadi.</p>${d.length ? `<p class="red">Hozirgi qarzi: ${d.join(' ')}</p>` : ''}${t.deposit ? `<p>Garov puli: ${money(t.deposit, t.cur)}</p>` : ''}` + fld('Ketgan sana', inp('end', 'type="date"')) + (F.had ? '<button type="button" class="btn alt" data-reset="1">Hali yashayapti</button>' : ''), 'Saqlash']; },
    put(end) { return commit([{ col: 'tenants', rec: { ...by('tenants', F.id), end } }], 'Saqlandi'); },
    save() { const end = dateOf('end', 'Sana'); must(end >= by('tenants', F.id).start, 'Ketgan sana kirgan sanadan oldin bo\'lmasin'); return this.put(end); }
  },
  home: {
    init(a) { const h = a.id && by('homes', a.id); return h ? { id: h.id, name: h.name, address: h.address } : { name: '', address: '', payer: 'recover', sv: ['elektr', 'gaz', 'sovuq', 'chiqindi', 'jek'] }; },
    html() { return [F.id ? 'Uyni tahrirlash' : 'Yangi uy', fld('Nomi', inp('name', 'maxlength="80" autocomplete="off" placeholder="masalan, Chilonzor, 2 xona"')) + fld('Manzil', inp('address', 'maxlength="200" autocomplete="off"')) + (F.id ? '' : `<div class="f" role="group" aria-label="JEK xizmatlari"><span class="lab">JEK xizmatlari</span><div class="chips">${SERVICES.map(s => `<button type="button" data-chip="${s.id}" aria-pressed="${F.sv.includes(s.id)}">${s.name}</button>`).join('')}</div><small>Narxlarini uy sahifasida kiritasiz</small></div>` + picks('payer', Object.entries(PAYER).map(([k, v]) => [k, ...v]), 'JEKni odatda kim to\'laydi')), 'Saqlash', F.id]; },
    save() { const name = F.name.trim(); must(name, 'Uy nomini kiriting'); const old = F.id && by('homes', F.id); return commit([{ col: 'homes', rec: { id: F.id || newId(), name, address: F.address.trim(), services: old ? old.services : SERVICES.filter(s => F.sv.includes(s.id)).map(s => ({ ...s, price: 0, payer: F.payer })) } }], 'Uy saqlandi'); },
    del() { if (live('tenants').some(t => t.homeId === F.id) || live('bills').some(b => b.homeId === F.id)) return fail('Bu uyda kvartirant yoki JEK hisobi bor, shuning uchun o\'chirib bo\'lmaydi.'); return commit([{ col: 'homes', rec: { ...by('homes', F.id), deleted: true } }], 'Uy o\'chirildi'); }
  },
  service: {
    init(a) { const h = by('homes', a.home), s = a.id && h.services.find(x => x.id === a.id); return s ? { home: h.id, id: s.id, name: s.name, icon: s.icon, kind: s.kind, unit: s.unit, price: show(s.price || null, 'NUM'), payer: s.payer } : { home: h.id, name: '', icon: 'other', kind: 'manual', unit: '', price: '', payer: h.services[0] ? h.services[0].payer : 'recover' }; },
    html() { const h = by('homes', F.home), free = SERVICES.filter(s => !h.services.some(x => x.name === s.name)); return [F.id ? 'JEK xizmati' : 'Xizmat qo\'shish', (F.id || !free.length ? '' : `<div class="chips">${free.map(s => `<button type="button" data-chip="${s.id}" aria-pressed="${F.name === s.name}">${s.name}</button>`).join('')}</div>`) + fld('Nomi', inp('name', 'maxlength="60" autocomplete="off"')) + segm('kind', [['meter', 'Hisoblagich'], ['fixed', 'Har oy bir xil'], ['manual', 'Har xil']], 'Qanday hisoblanadi') + (F.kind === 'manual' ? '' : `<div class="two">${fld(F.kind === 'meter' ? '1 birlik narxi' : 'Oylik summa', sumInp('price', 'NUM'))}${F.kind === 'meter' ? fld('Birlik', inp('unit', 'maxlength="12" autocomplete="off" placeholder="m³"')) : ''}</div>`) + picks('payer', Object.entries(PAYER).map(([k, v]) => [k, ...v]), 'Kim to\'laydi'), 'Saqlash', F.id]; },
    save() { const h = by('homes', F.home), name = F.name.trim(); must(name, 'Xizmat nomini kiriting'); const s = { id: F.id || newId(), name, icon: F.icon, kind: F.kind, unit: F.kind === 'meter' ? F.unit.trim() : '', price: F.kind === 'manual' ? 0 : sumOf('price', 'NUM', 'Narx', true), payer: F.payer }; return commit([{ col: 'homes', rec: { ...h, services: F.id ? h.services.map(x => x.id === F.id ? s : x) : h.services.concat(s) } }], 'Xizmat saqlandi'); },
    del() { const h = by('homes', F.home); return commit([{ col: 'homes', rec: { ...h, services: h.services.filter(x => x.id !== F.id) } }], 'Xizmat o\'chirildi'); }
  },
  bill: {
    who() { return live('tenants').filter(t => t.homeId === F.homeId && (C.activeIn(t, F.month) || F.parts[t.id] != null)); },
    init(a) {
      const b = a.id && by('bills', a.id);
      if (b) return { id: b.id, homeId: b.homeId, serviceId: b.serviceId, name: b.name, month: b.month, date: b.date, amount: show(b.amount, 'UZS'), prev: show(b.prev, 'NUM'), curr: show(b.curr, 'NUM'), price: show(b.price || null, 'NUM'), payer: b.payer, paid: b.paid ? 'yes' : 'no', paidDate: b.paidDate || today(), parts: Object.fromEntries(b.split.map(s => [s.tenantId, show(s.amount, 'UZS')])), own: true, note: b.note, meter: b.prev != null || b.curr != null };
      const h = by('homes', a.home), s = h.services.find(x => x.id === a.service), last = live('bills').filter(x => x.homeId === h.id && x.serviceId === s.id && x.month < S.month && x.curr != null).sort((x, y) => x.month < y.month ? 1 : -1)[0];
      return { homeId: h.id, serviceId: s.id, name: s.name, month: S.month, date: S.month === C.monthOf(today()) ? today() : C.dueIn(S.month, 31) < today() ? C.dueIn(S.month, 31) : today(), amount: s.kind === 'fixed' && s.price ? show(Math.round(s.price), 'UZS') : '', prev: last ? show(last.curr, 'NUM') : '', curr: '', price: show(s.price || null, 'NUM'), payer: s.payer, paid: 'no', paidDate: today(), parts: {}, own: false, note: '', meter: s.kind === 'meter' };
    },
    html() {
      const who = this.who(); if (!F.own || who.length === 1) this.even();
      return [esc(F.name) + ', ' + mOnly(F.month), `<p class="mute">${esc((by('homes', F.homeId) || {}).name)}</p>` + (F.meter ? `<div class="two">${fld('Oldingi ko\'rsatkich', sumInp('prev', 'NUM'))}${fld('Hozirgi ko\'rsatkich', sumInp('curr', 'NUM'))}</div>${fld('1 birlik narxi', sumInp('price', 'NUM'), '<span id="use"></span>')}` : '') + fld('Summa', sumInp('amount', 'UZS', true), F.meter ? 'Ko\'rsatkichdan o\'zi hisoblanadi, kvitansiyadagi summani qo\'lda yozsangiz ham bo\'ladi' : '') + picks('payer', Object.entries(PAYER).map(([k, v]) => [k, ...v]), 'Kim to\'laydi') +
        (F.payer === 'recover' ? who.length === 1 ? `<p class="mute">Butun summa ${esc(who[0].name)} qarziga yoziladi.</p>` : who.length ? `<div class="f" role="group" aria-label="Kvartirantlar ulushi"><span class="lab">Kvartirantlar ulushi</span>${who.map(t => `<div class="sp"><label for="f-parts-${t.id}">${esc(t.name)}</label><input id="f-parts-${t.id}" data-part="${t.id}" inputmode="numeric" autocomplete="off" value="${esc(F.parts[t.id] || '')}" placeholder="0"></div>`).join('')}<button type="button" class="link" data-even="1">Teng bo'lish</button></div>` : '<p class="red">Bu oyda uyda kvartirant yo\'q. "Mening hisobimdan" ni tanlang.</p>' : '') +
        segm('paid', [['no', 'Hali yo\'q'], ['yes', 'To\'langan']], 'JEKka to\'landimi') + (F.paid === 'yes' ? fld('To\'langan sana', inp('paidDate', 'type="date"')) : '') + fld('Izoh', inp('note', 'maxlength="200" autocomplete="off"')), 'Saqlash', F.id];
    },
    even() { F.parts = Object.fromEntries(C.splitEqual(parse(F.amount, 'UZS') || 0, this.who().map(t => t.id)).map(s => [s.tenantId, s.amount ? show(s.amount, 'UZS') : ''])); },
    set(k) { if (k === 'even') { F.own = false; } },
    sync(k) {
      const u = $('#use'); if (F.meter) { const a = parse(F.prev, 'NUM'), b = parse(F.curr, 'NUM'), p = parse(F.price, 'NUM');
        if (['prev', 'curr', 'price'].includes(k) && a != null && b != null && b >= a && p > 0) { F.amount = show(Math.round(+(b - a).toFixed(3) * p), 'UZS'); $('#f-amount').value = F.amount; k = 'amount'; }
        if (u) u.textContent = a != null && b != null ? uz(b >= a ? `Sarf: ${show(+(b - a).toFixed(3), 'NUM')}` : 'Hozirgi ko\'rsatkich oldingisidan kichik') : ''; }
      if (k === 'amount' && (!F.own || this.who().length === 1)) { this.even(); for (const e of dlg.querySelectorAll('[data-part]')) e.value = F.parts[e.dataset.part] || ''; }
    },
    save() {
      const amount = sumOf('amount', 'UZS', 'Summa'); let split = [];
      if (F.payer === 'recover') { const who = this.who(); must(who.length, 'Bu oyda kvartirant yo\'q. "Mening hisobimdan" ni tanlang.'); split = who.map(t => ({ tenantId: t.id, amount: parse(F.parts[t.id], 'UZS') || 0 })).filter(s => s.amount); const sum = split.reduce((s, x) => s + x.amount, 0); must(sum === amount, `Ulushlar yig'indisi ${money(sum, 'UZS')}, hisob esa ${money(amount, 'UZS')}. Ularni tenglang.`); }
      const n = k => { const v = parse(F[k], 'NUM'); must(!Number.isNaN(v), 'Ko\'rsatkich noto\'g\'ri yozilgan'); return v; };
      const prev = F.meter ? n('prev') : null, curr = F.meter ? n('curr') : null; must(prev == null || curr == null || curr >= prev, 'Hozirgi ko\'rsatkich oldingisidan kichik');
      const paidDate = F.paid === 'yes' ? dateOf('paidDate', 'To\'langan sana') : null; must(!paidDate || paidDate <= today(), 'To\'langan sana kelajakda bo\'lmasin');
      return commit([{ col: 'bills', rec: { id: F.id || newId(), homeId: F.homeId, serviceId: F.serviceId, name: F.name, month: F.month, date: F.date, amount, payer: F.payer, split, prev, curr, price: n('price') || 0, paid: F.paid === 'yes', paidDate, note: F.note.trim() } }], 'JEK hisobi saqlandi');
    },
    del() { return commit([{ col: 'bills', rec: { ...by('bills', F.id), deleted: true } }], 'Hisob o\'chirildi'); }
  },
  settings: {
    init() { return { rate: show(rate() || null, 'NUM') }; },
    html() { return ['Sozlamalar', fld('1 dollar necha so\'m', sumInp('rate', 'NUM'), 'Yangi to\'lovlarda shu kurs taklif qilinadi. Eski to\'lovlar o\'z kursida qoladi.') + '<button class="btn" type="submit">Kursni saqlash</button>' + (DEMO ? `<div class="f"><span class="lab">Sinov ma'lumotlari</span><small>Bu nusxadagi yozuvlar faqat shu telefonda turadi. Haqiqiy kvartirantlarni kiritmang.</small></div><button type="button" class="btn alt" data-demo="empty">${F.sure ? 'Ha, hammasi tozalansin' : 'Bo\'sh ilovani ko\'rish'}</button><button type="button" class="btn alt" data-demo="sample">Namunani qaytarish</button>` : `${window.PWA ? PWA.html() : ''}<div class="f"><span class="lab">Yuklab olish</span><div class="two"><a class="btn alt" href="/api/export/payments.csv">To'lovlar (Excel)</a><a class="btn alt" href="/api/export/jek.csv">JEK (Excel)</a></div><a class="btn alt" href="/api/export/backup.json">Zaxira nusxa</a></div><button type="button" class="btn alt" data-act="sheet" data-s="password">Parolni almashtirish</button><button type="button" class="btn alt" data-act="logout">Chiqish</button>`)]; },
    save() { return commit([{ col: 'settings', rec: { id: 'main', rate: sumOf('rate', 'NUM', 'Kurs', true) } }], 'Kurs saqlandi'); }
  },
  password: {
    init() { return { old: '', password: '' }; },
    html() { return ['Parolni almashtirish', fld('Hozirgi parol', inp('old', 'type="password" autocomplete="current-password"')) + fld('Yangi parol', inp('password', 'type="password" autocomplete="new-password" minlength="8"'), 'Kamida 8 ta belgi. Boshqa qurilmalarda qayta kirish kerak bo\'ladi.'), 'Saqlash']; },
    async save() { try { await api('password', { old: F.old, password: F.password }); closeSheet(); toast('Parol almashtirildi'); } catch (e) { fail(e.message); } }
  }
};
function openSheet(name, args, f) { sheet = { name, args }; F = f || SHEETS[name].init(args); drawSheet(); if (!dlg.open) { dlg.showModal(); document.body.classList.add('lock'); } dlg.scrollTop = 0; }
function drawSheet() {
  const y = dlg.scrollTop, a = document.activeElement, id = dlg.contains(a) ? a.id || (a.dataset.set ? `${a.dataset.set}=${a.dataset.v}` : '') : '';
  const [title, body, go, canDel] = SHEETS[sheet.name].html();
  dlg.innerHTML = uz(`<form novalidate data-form="sheet"><div class="sh"><h2 id="sheet-t">${title}</h2><button type="button" class="ib" data-act="close" aria-label="Yopish">${ic('x')}</button></div>${body}<p class="err" role="alert"></p>${go ? `<button class="btn" type="submit">${go}</button>` : ''}${canDel ? delBtn() : ''}</form>`);
  dlg.scrollTop = y; if (id) { const [k, v] = id.split('='), e = v == null ? document.getElementById(id) : dlg.querySelector(`[data-set="${k}"][data-v="${v}"]`); if (e) e.focus({ preventScroll: true }); }
  if (SHEETS[sheet.name].sync) SHEETS[sheet.name].sync(); remember();
}
function closeSheet() { sheet = F = null; if (dlg.open) dlg.close(); document.body.classList.remove('lock'); remember(); }
const setF = (k, v) => { F[k] = v; F.sure = false; const s = SHEETS[sheet.name]; if (s.set) s.set(k); drawSheet(); };

/* ---------- Harakatlar ---------- */
const ACT = {
  tab(d) { S.tab = d.t; S.page = null; draw(true); }, back() { S.page = S.page && S.page.from || null; draw(true); },
  page(d) { const from = S.page && S.page.id !== d.id ? { p: S.page.p, id: S.page.id } : null; S.page = { p: d.p, id: d.id, from }; S.all = false; draw(true); },
  month(d) { S.month = C.addMonths(S.month, +d.n); draw(); }, year(d) { S.pick = C.addMonths(S.pick, +d.n); draw(); },
  pick(d) { S.pick = d.m; S.span = 'month'; draw(); }, span(d) { S.span = d.v; draw(); }, gone(d) { S.gone = !!d.v; draw(); }, all() { S.all = true; draw(); },
  sheet(d) { openSheet(d.s, { ...d }); }, close() { closeSheet(); },
  paid(d) { const b = by('bills', d.id), paid = !b.paid; commit([{ col: 'bills', rec: { ...b, paid, paidDate: paid ? today() : null } }], paid ? 'To\'langan deb belgilandi' : 'Belgi olib tashlandi'); },
  install() { PWA.install(); },
  async logout() { try { await api('logout', {}); } catch (e) { return fail(e.message); } S.auth = false; S.setup = false; S.d = null; closeSheet(); draw(true); }
};
document.addEventListener('click', e => {
  if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top) closeSheet(); return; }
  const b = e.target.closest('button,a'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.act) return ACT[d.act](d);
  if (!sheet) return; const sh = SHEETS[sheet.name];
  if (d.set) return setF(d.set, d.v);
  if (d.even) { F.own = false; return drawSheet(); }
  if (d.chip) { if (sheet.name === 'home') F.sv = F.sv.includes(d.chip) ? F.sv.filter(x => x !== d.chip) : F.sv.concat(d.chip); else { const s = SERVICES.find(x => x.id === d.chip); Object.assign(F, { name: s.name, icon: s.icon, kind: s.kind, unit: s.unit }); } return drawSheet(); }
  if (d.del) { if (d.del === '1') { F.sure = true; return drawSheet(); } return sh.del(); }
  if (d.reset) return sh.put(null);
  if (d.demo) { if (d.demo === 'empty' && !F.sure) { F.sure = true; return drawSheet(); } S.d = d.demo === 'empty' ? empty() : sampleData(today()); leds = new Map(); keep(); S.page = null; closeSheet(); draw(true); }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset; if (!sheet || !(d.k || d.part)) return;
  if (d.cur || d.part) { const end = t.selectionStart === t.value.length, v = pretty(t.value, d.cur || 'UZS'); if (end || d.cur === 'NUM' || d.cur === 'USD') { if (t.value !== v) t.value = v; } }
  if (d.part) { F.parts[d.part] = t.value; F.own = true; } else { if (d.k === 'amount') F.typed = !!t.value; F[d.k] = t.value; }
  if (t.tagName !== 'SELECT' && SHEETS[sheet.name].sync) SHEETS[sheet.name].sync(d.k); remember();
});
document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (!sheet || !d.k) return; if (t.tagName === 'SELECT') setF(d.k, t.value); else if (d.cur === 'UZS' && t.value !== pretty(t.value, 'UZS')) F[d.k] = t.value = pretty(t.value, 'UZS'); remember(); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, kind = f.dataset.form;
  if (kind === 'sheet') { try { await SHEETS[sheet.name].save(); } catch (x) { fail(x.message); } return; }
  const btn = f.querySelector('[type=submit]'); btn.disabled = true;
  try { const v = Object.fromEntries(new FormData(f)), r = await api(kind, v); S.auth = true; S.d = Object.assign(empty(), r.data); leds = new Map(); S.tab = 'home'; S.page = null; draw(true); } catch (x) { fail(x.message); btn.disabled = false; }
});
dlg.addEventListener('close', () => { if (sheet) closeSheet(); });

/* Sahifa yangilansa, yozilayotgan shakl joyida qoladi (parollardan tashqari) */
const remember = () => { if (hot && hot.snapshot) hot.snapshot(() => { const safe = sheet && sheet.name !== 'password'; return { tab: S.tab, page: S.page, month: S.month, pick: S.pick, span: S.span, sheet: safe ? sheet : null, F: safe ? F : null }; }); };
/* Ilova uzoq ochiq tursa, kun almashganda va qaytib kirilganda yangilanadi */
let day = today();
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !S.auth || !S.d) return;
  if (day !== today()) { if (S.month === C.monthOf(day)) S.month = C.monthOf(today()); if (S.pick === C.monthOf(day)) S.pick = C.monthOf(today()); day = today(); leds = new Map(); }
  if (!DEMO && !sheet) try { const r = await api('state'); if (busy || sheet) return; if (r.auth) { S.d = Object.assign(empty(), r.data); leds = new Map(); } else { S.auth = false; S.d = null; } } catch { return; }
  if (!sheet) draw();
});
async function boot(saved) {
  if (DEMO) { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {} S.d = d && COLS.every(c => Array.isArray(d[c])) ? d : sampleData(today()); }
  else try { const r = await api('state'); S.auth = r.auth; S.setup = !!r.setup; S.canSetup = !!r.canSetup; if (r.auth) S.d = Object.assign(empty(), r.data); }
    catch (e) { app.innerHTML = `<p class="boot">${esc(e.message)}<br><button class="btn" style="margin-top:16px">Qayta ochish</button></p>`; app.querySelector('button').onclick = () => location.reload(); return; }
  if (saved && saved.tab && S.auth) { for (const k of ['tab', 'page', 'month', 'pick', 'span']) if (saved[k]) S[k] = saved[k]; }
  draw();
  if (saved && saved.sheet && saved.F && S.auth && saved.sheet.name !== 'password' && Object.hasOwn(SHEETS, saved.sheet.name)) try { openSheet(saved.sheet.name, saved.sheet.args, saved.F); } catch { closeSheet(); }
}
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
