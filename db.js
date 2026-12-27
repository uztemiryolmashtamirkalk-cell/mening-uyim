'use strict';
const { Pool } = require('pg');
const { COLS } = require('./validate');

function open(url) {
  const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 8000 });
  pool.on('error', e => console.error('Baza ulanishi uzildi:', e.message));
  const q = (text, args) => pool.query(text, args);
  return {
    async init() {
      await q(`CREATE TABLE IF NOT EXISTS records (
        col text NOT NULL, id text NOT NULL, rec jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (col, id))`);
      /* Har bir o'zgarish tarixi: xato tahrirni qaytarish uchun */
      await q('CREATE TABLE IF NOT EXISTS history (n bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), col text NOT NULL, id text NOT NULL, rec jsonb NOT NULL)');
      await q('CREATE TABLE IF NOT EXISTS owner (id int PRIMARY KEY CHECK (id = 1), pass text NOT NULL)');
      await q('CREATE TABLE IF NOT EXISTS sessions (token text PRIMARY KEY, expires timestamptz NOT NULL)');
      await q('DELETE FROM sessions WHERE expires < now()');
    },
    ping: () => q('SELECT 1'),
    async load(all) {
      const d = Object.fromEntries(COLS.map(c => [c, []]));
      const r = await q('SELECT col, rec FROM records ORDER BY col, id');
      for (const x of r.rows) if (d[x.col] && (all || !x.rec.deleted)) d[x.col].push(x.rec);
      return d;
    },
    async save(ops) {
      const c = await pool.connect();
      try {
        await c.query('BEGIN');
        for (const { col, rec } of ops) {
          const v = [col, rec.id, JSON.stringify(rec)];
          await c.query('INSERT INTO records (col, id, rec) VALUES ($1, $2, $3) ON CONFLICT (col, id) DO UPDATE SET rec = EXCLUDED.rec, updated_at = now()', v);
          await c.query('INSERT INTO history (col, id, rec) VALUES ($1, $2, $3)', v);
        }
        await c.query('COMMIT');
      } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
    },
    async pass() { const r = await q('SELECT pass FROM owner WHERE id = 1'); return r.rows[0] ? r.rows[0].pass : null; },
    async firstPass(p) { return (await q('INSERT INTO owner (id, pass) VALUES (1, $1) ON CONFLICT DO NOTHING', [p])).rowCount === 1; },
    async newPass(p) { await q('UPDATE owner SET pass = $1 WHERE id = 1', [p]); await q('DELETE FROM sessions'); },
    addSession: (t, days) => q("INSERT INTO sessions (token, expires) VALUES ($1, now() + $2 * interval '1 day')", [t, days]),
    async hasSession(t) { return (await q('SELECT 1 FROM sessions WHERE token = $1 AND expires > now()', [t])).rowCount === 1; },
    dropSession: t => q('DELETE FROM sessions WHERE token = $1', [t]),
    close: () => pool.end()
  };
}
module.exports = { open };
