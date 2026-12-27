// Trang /csdl: xem trực tiếp nội dung các bảng trong PostgreSQL (chỉ đọc), dùng khi trình bày phần thiết kế CSDL.
'use strict';
const { BANG } = require('./anh-xa');

const h = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const o = (v) => (v == null ? '<i>NULL</i>' : h(typeof v === 'object' ? JSON.stringify(v) : v));

async function trangCSDL(csdl, chon) {
  const ten = Object.keys(BANG);
  const bang = ten.includes(chon) ? chon : ten[0];
  const dem = (await csdl.query(ten.map((b) => `SELECT '${b}' AS ten, count(*)::int AS so FROM "${b}"`).join(' UNION ALL '))).rows;
  const cot = (await csdl.query(`SELECT column_name AS ten, udt_name AS kieu FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position`, [bang])).rows;
  const hang = (await csdl.query(`SELECT to_jsonb(t) AS h FROM "${bang}" t ORDER BY ${BANG[bang].map((k) => k + ' DESC').join(', ')} LIMIT 200`)).rows.map((r) => r.h);
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>CSDL – ${h(bang)}</title><style>
body{margin:0;font:14px/1.45 system-ui,sans-serif;color:#1f2937;display:flex;height:100vh}
nav{width:230px;flex:none;overflow:auto;background:#f3f4f6;padding:14px 10px;box-sizing:border-box}
nav a{display:flex;justify-content:space-between;padding:5px 8px;border-radius:6px;color:inherit;text-decoration:none}
nav a.chon{background:#1d4ed8;color:#fff}main{flex:1;overflow:auto;padding:16px 20px}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 12px;color:#6b7280}
table{border-collapse:collapse}th,td{border:1px solid #e5e7eb;padding:5px 8px;text-align:left;vertical-align:top;max-width:320px;overflow-wrap:break-word}
td{min-width:40px}th{background:#f9fafb;position:sticky;top:-16px;white-space:nowrap}th small{display:block;font-weight:400;color:#6b7280}i{color:#9ca3af}</style></head><body>
<nav><a href="/">← Về trang demo</a>${dem.map((d) => `<a href="/csdl?bang=${d.ten}"${d.ten === bang ? ' class="chon"' : ''}><span>${d.ten}</span><span>${d.so}</span></a>`).join('')}</nav>
<main><h1>${h(bang)}</h1><p>${h(csdl.ten)} · tối đa 200 hàng mới nhất · tải lại trang để cập nhật</p>
<table><thead><tr>${cot.map((c) => `<th>${BANG[bang].includes(c.ten) ? '🔑 ' : ''}${h(c.ten)}<small>${h(c.kieu)}</small></th>`).join('')}</tr></thead>
<tbody>${hang.map((r) => `<tr>${cot.map((c) => `<td>${o(r[c.ten])}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cot.length}">Chưa có dữ liệu</td></tr>`}</tbody></table></main></body></html>`;
}

module.exports = { trangCSDL };
