/*
 * Kết nối PostgreSQL. Có hai cách chạy, dùng chung một lược đồ và một mã nguồn:
 * - Mặc định: PGlite, tức PostgreSQL đóng gói sẵn trong thư viện npm. Không phải cài PostgreSQL, dữ liệu nằm trong thư mục may-chu/du-lieu.
 * - Có biến môi trường DATABASE_URL: dùng máy chủ PostgreSQL đã cài trên máy (xem được bằng pgAdmin).
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

async function moCSDL({ url, thuMuc } = {}) {
  const csdl = url ? await moPostgres(url) : await moPGlite(thuMuc);
  const coRoi = await csdl.query(`SELECT to_regclass('"TaiKhoan"') IS NOT NULL AS co`);
  csdl.moiTao = !coRoi.rows[0].co;
  if (csdl.moiTao) {
    const sql = ['01-luoc-do.sql', '02-cot-bo-sung.sql'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
    await csdl.chayTep('BEGIN;\n' + sql + '\nCOMMIT;');
  }
  return csdl;
}

async function moPGlite(thuMuc) {
  const { PGlite } = require('@electric-sql/pglite');
  const { unaccent } = require('@electric-sql/pglite/contrib/unaccent');
  if (thuMuc) fs.mkdirSync(thuMuc, { recursive: true });
  const pg = await PGlite.create(thuMuc || undefined, { extensions: { unaccent } });
  return {
    ten: thuMuc ? 'PostgreSQL nhúng (PGlite), thư mục ' + thuMuc : 'PostgreSQL nhúng (PGlite), trong bộ nhớ',
    query: (sql, thamSo) => pg.query(sql, thamSo),
    chayTep: (sql) => pg.exec(sql),
    giaoDich: (fn) => pg.transaction((tx) => fn((sql, thamSo) => tx.query(sql, thamSo))),
    dong: () => pg.close()
  };
}

async function moPostgres(url) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url });
  pool.on('error', (e) => console.error('Mất kết nối PostgreSQL:', e.message));
  return {
    ten: 'PostgreSQL tại ' + new URL(url).host,
    query: (sql, thamSo) => pool.query(sql, thamSo),
    chayTep: async (sql) => {
      const kn = await pool.connect();
      try { await kn.query(sql); } catch (e) { await kn.query('ROLLBACK'); throw e; } finally { kn.release(); }
    },
    giaoDich: async (fn) => {
      const kn = await pool.connect();
      try {
        await kn.query('BEGIN');
        const kq = await fn((sql, thamSo) => kn.query(sql, thamSo));
        await kn.query('COMMIT');
        return kq;
      } catch (e) { await kn.query('ROLLBACK').catch(() => {}); throw e; } finally { kn.release(); }
    },
    dong: () => pool.end()
  };
}

module.exports = { moCSDL };
