'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { promisify } = require('node:util');
const { checkOps } = require('./validate');
const scrypt = promisify(crypto.scrypt);

const DAYS = 180, COOKIE = 'uyim', MAX_BODY = 512 * 1024;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const SAFE = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000', 'X-Robots-Tag': 'noindex, nofollow'
};
class Bad extends Error { constructor(status, msg) { super(msg); this.status = status; } }

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
async function hashPass(p) { const salt = crypto.randomBytes(16); return salt.toString('hex') + ':' + (await scrypt(p, salt, 64)).toString('hex'); }
async function okPass(p, stored) { const [s, h] = stored.split(':'); return crypto.timingSafeEqual(await scrypt(p, Buffer.from(s, 'hex'), 64), Buffer.from(h, 'hex')); }
const passOf = v => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new Bad(400, "Parol kamida 8 ta belgi bo'lsin"); return v; };

function loadStatic(dir) {
  const files = new Map();
  for (const f of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) if (f.isFile()) {
    const full = path.join(f.parentPath, f.name), body = fs.readFileSync(full);
    files.set('/' + path.relative(dir, full).split(path.sep).join('/'), { body, type: TYPES[path.extname(f.name)] || 'application/octet-stream', tag: '"' + sha(body.toString('base64')).slice(0, 24) + '"' });
  }
  files.set('/', files.get('/index.html'));
  return files;
}

/* Excel uchun CSV: BOM va nuqtali vergul; formulaga o'xshash matn oddiy matn bo'lib qoladi */
const cell = v => { let s = v == null ? '' : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = rows => '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n') + '\r\n';
const usd = n => String(n / 100).replace('.', ',');
const EXPORT = {
  'payments.csv'(d) {
    const T = new Map(d.tenants.map(t => [t.id, t])), H = new Map(d.homes.map(h => [h.id, h]));
    const how = { cash: 'Naqd', card: 'Karta', bank: 'Bank' };
    return csv([['Sana', 'Kvartirant', 'Uy', 'Xona', 'Nima uchun', 'Summa', 'Valyuta', 'Kurs', "Qanday to'ladi", 'Izoh']].concat(d.payments.filter(p => !p.deleted).sort((a, b) => a.date < b.date ? -1 : 1).map(p => {
      const t = T.get(p.tenantId) || {}, h = H.get(t.homeId) || {};
      return [p.date, t.name, h.name, t.room, p.kind === 'rent' ? 'Ijara' : 'JEK', p.cur === 'USD' ? usd(p.amount) : p.amount, p.cur, p.rate ? String(p.rate).replace('.', ',') : '', how[p.how], p.note];
    })));
  },
  'jek.csv'(d) {
    const H = new Map(d.homes.map(h => [h.id, h])), who = { recover: 'Kvartirantdan olinadi', direct: "Kvartirant o'zi to'laydi", owner: 'Mening hisobimdan' };
    const n = v => v == null ? '' : String(v).replace('.', ',');
    return csv([['Oy', 'Uy', 'Xizmat', 'Oldingi', 'Hozirgi', 'Narx', "Summa, so'm", "Kim to'laydi", "To'langan", "To'langan sana", 'Izoh']].concat(d.bills.filter(b => !b.deleted).sort((a, b) => a.month < b.month ? -1 : 1).map(b =>
      [b.month, (H.get(b.homeId) || {}).name, b.name, n(b.prev), n(b.curr), n(b.price), b.amount, who[b.payer], b.paid ? 'Ha' : "Yo'q", b.paidDate, b.note])));
  },
  'backup.json': d => JSON.stringify(d, null, 1)
};

function createApp(db, { setupCode = '', secure = true, publicDir = path.join(__dirname, 'public') } = {}) {
  const files = loadStatic(publicDir), fails = new Map(), WINDOW = 15 * 60e3;
  /* Parol terib topishga qarshi: manzil bo'yicha 8 ta, jami 300 ta xato / 15 daqiqa */
  const guard = req => {
    const now = Date.now(); for (const [k, v] of fails) if (v.until < now) fails.delete(k);
    const keys = [['ip:' + (req.headers['x-real-ip'] || req.socket.remoteAddress), 8], ['all', 300]];
    /* Urinish darhol sanaladi: bir vaqtda yuborilgan so'rovlar chegarani aylanib o'tmaydi */
    for (const [k, max] of keys) if ((fails.get(k) || { n: 0 }).n >= max) throw new Bad(429, "Juda ko'p urinish. 15 daqiqadan keyin qayta kiring.");
    for (const [k] of keys) { const f = fails.get(k) || { n: 0, until: now + WINDOW }; f.n++; fails.set(k, f); }
    return () => { fails.delete(keys[0][0]); const a = fails.get('all'); if (a) a.n--; };
  };
  const tokenOf = req => { const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})(?:;|$)').exec(req.headers.cookie || ''); return m ? m[1] : null; };
  const isIn = async req => { const t = tokenOf(req); return !!t && db.hasSession(sha(t)); };
  const cookie = (v, age) => `${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;
  const signIn = async res => { const t = crypto.randomBytes(32).toString('hex'); await db.addSession(sha(t), DAYS); res.setHeader('Set-Cookie', cookie(t, DAYS * 86400)); };
  const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };

  async function readBody(req) {
    if (req.headers['x-app'] !== 'mening-uyim' || !/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Bad(403, "Ruxsat yo'q");
    const parts = []; let n = 0;
    for await (const c of req) { n += c.length; if (n > MAX_BODY) throw new Bad(413, "So'rov juda katta"); parts.push(c); }
    let b; try { b = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { throw new Bad(400, "Noto'g'ri so'rov"); }
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Bad(400, "Noto'g'ri so'rov");
    return b;
  }

  const POST = {
    async setup(req, res, b) {
      if (!setupCode || await db.pass()) throw new Bad(403, "Parol allaqachon qo'yilgan. Sahifani yangilang.");
      const ok = guard(req); if (!same(b.code, setupCode)) throw new Bad(403, "O'rnatish kodi noto'g'ri");
      const p = passOf(b.password); if (!await db.firstPass(await hashPass(p))) throw new Bad(403, "Parol allaqachon qo'yilgan. Sahifani yangilang.");
      ok(); await signIn(res); return { data: await db.load() };
    },
    async login(req, res, b) {
      const ok = guard(req), stored = await db.pass();
      if (!stored || typeof b.password !== 'string' || b.password.length > 200 || !await okPass(b.password, stored)) throw new Bad(403, "Parol noto'g'ri");
      ok(); await signIn(res); return { data: await db.load() };
    },
    async logout(req, res) { const t = tokenOf(req); if (t) await db.dropSession(sha(t)); res.setHeader('Set-Cookie', cookie('', 0)); return {}; },
    async password(req, res, b) {
      const ok = guard(req); if (typeof b.old !== 'string' || b.old.length > 200 || !await okPass(b.old, await db.pass())) throw new Bad(403, "Hozirgi parol noto'g'ri");
      ok(); await db.newPass(await hashPass(passOf(b.password))); await signIn(res); return {};
    },
    async batch(req, res, b) { const e = checkOps(b.ops); if (e) throw new Bad(400, e); await db.save(b.ops); return {}; }
  };

  async function handle(req, res) {
    for (const k in SAFE) res.setHeader(k, SAFE[k]);
    const url = new URL(req.url, 'http://x').pathname;
    if (url === '/healthz') { await db.ping(); return send(res, 200, { ok: true }); }
    if (url.startsWith('/api/')) {
      const name = url.slice(5);
      if (req.method === 'POST' && Object.hasOwn(POST, name)) {
        if (!['setup', 'login', 'logout'].includes(name) && !await isIn(req)) throw new Bad(401, 'Qayta kiring');
        return send(res, 200, await POST[name](req, res, await readBody(req)));
      }
      if (req.method === 'GET' && name === 'state') {
        if (await isIn(req)) return send(res, 200, { auth: true, data: await db.load() });
        const setup = !await db.pass(); return send(res, 200, { auth: false, setup, canSetup: setup && !!setupCode });
      }
      const file = name.startsWith('export/') ? name.slice(7) : '';
      if (req.method === 'GET' && Object.hasOwn(EXPORT, file)) {
        if (!await isIn(req)) throw new Bad(401, 'Qayta kiring');
        const body = EXPORT[file](await db.load(true));
        res.writeHead(200, { 'Content-Type': (file.endsWith('.csv') ? 'text/csv' : 'application/json') + '; charset=utf-8', 'Content-Disposition': `attachment; filename="mening-uyim-${file}"`, 'Cache-Control': 'no-store' });
        return res.end(body);
      }
      throw new Bad(404, 'Topilmadi');
    }
    const f = files.get(url);
    if (!f || !['GET', 'HEAD'].includes(req.method)) throw new Bad(404, 'Topilmadi');
    const head = { ETag: f.tag, 'Cache-Control': url.startsWith('/fonts/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if (req.headers['if-none-match'] === f.tag) { res.writeHead(304, head); return res.end(); }
    res.writeHead(200, { ...head, 'Content-Type': f.type, 'Content-Length': f.body.length }); res.end(req.method === 'HEAD' ? undefined : f.body);
  }
  return http.createServer((req, res) => handle(req, res).catch(e => {
    if (!(e instanceof Bad)) console.error(e);
    if (res.headersSent) return res.destroy();
    if (e.status === 413) res.setHeader('Connection', 'close');
    send(res, e.status || 500, { error: e instanceof Bad ? e.message : "Serverda xato. Birozdan keyin qayta urinib ko'ring." });
  }));
}

async function main() {
  const url = process.env.DATABASE_URL; if (!url) throw new Error("DATABASE_URL o'zgaruvchisi yo'q");
  const db = require('./db').open(url);
  for (let i = 1; ; i++) try { await db.init(); break; } catch (e) { if (i >= 10) throw e; console.error('Baza hali tayyor emas:', e.message); await new Promise(r => setTimeout(r, 3000)); }
  const app = createApp(db, { setupCode: process.env.SETUP_CODE || '', secure: process.env.INSECURE_COOKIE !== '1' });
  app.listen(process.env.PORT || 3000, () => console.log('Mening uyim ishga tushdi, port', app.address().port));
  process.on('SIGTERM', () => { app.close(() => db.close().finally(() => process.exit(0))); app.closeIdleConnections(); });
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { createApp };
