/*
 * Repository trên PostgreSQL (mục 5.3). Tầng nghiệp vụ js/services.js được giữ nguyên, nên mỗi yêu cầu chạy theo ba bước:
 *   1. nạp dữ liệu từ các bảng vào một kho trong bộ nhớ,
 *   2. chạy hàm nghiệp vụ trên kho đó,
 *   3. so sánh trước và sau, ghi phần thay đổi (INSERT/UPDATE/DELETE) xuống CSDL trong MỘT giao dịch.
 * PostgreSQL là nơi lưu duy nhất: sửa dữ liệu bằng SQL rồi tải lại trang là thấy ngay.
 * Cách này hợp với dữ liệu nhỏ của bản demo; hệ thống thật truy vấn từng bảng qua Prisma như thiết kế.
 */
'use strict';
const { randomUUID } = require('node:crypto');
const App = require('./nghiep-vu');
const { BANG, TIEN_TO, tachHang, ghepDoiTuong, chuanHoaDuLieuMau } = require('./anh-xa');

const COT_ID_TU_TANG = Object.keys(BANG).filter((b) => BANG[b][0] === 'id' && b !== 'PhienChat');
const SQL_NAP = 'SELECT json_build_object(' + Object.entries(BANG).map(([b, khoa]) =>
  `'${b}', (SELECT coalesce(json_agg(to_jsonb(t) - 'tim_kiem' ORDER BY ${khoa.map((k) => 't.' + k).join(', ')}), '[]') FROM "${b}" t)`).join(',\n') + ') AS du_lieu';

/** Kho trong bộ nhớ cho một yêu cầu; cùng giao diện với App.KhoDuLieu nên services.js không cần biết đang chạy trên CSDL nào. */
class KhoYeuCau extends App.KhoDuLieu {
  constructor(dong, db, phien) {
    super({ getItem: () => JSON.stringify({}) }); // không đọc dữ liệu mẫu, db gán ngay bên dưới
    this.storage = phien; // phiên đăng nhập và phiên chat của trình duyệt đang gọi
    this.dong = dong;
    this.db = db;
    this.goc = tachHang(db);
  }
  luu() {} // ghi xuống CSDL ở KhoPG.ghi
  taoId(tienTo) {
    if (tienTo === 'pc' || tienTo === 'xt') return tienTo + '-' + randomUUID();
    this.dong.demId[tienTo] = (this.dong.demId[tienTo] || 0) + 1;
    return tienTo + '-' + this.dong.demId[tienTo];
  }
  datLai(now) {
    this.db = chuanHoaDuLieuMau(App.taoDuLieuMau(now), App.DanhMuc);
    this.db.CaiDat = this.dong.caiDat;
    this.dong.caiDat.ai_che_do = 'BINH_THUONG';
  }
}

class KhoPG {
  constructor(csdl) {
    this.csdl = csdl;
    this.demId = {}; // số lớn nhất đã cấp của từng bảng
    this.caiDat = { ai_che_do: 'BINH_THUONG' }; // cài đặt mô phỏng cho buổi trình diễn, không thuộc CSDL
    this.hangCho = Promise.resolve();
  }

  /** Các thao tác đọc-ghi chạy lần lượt để hai người dùng không ghi đè nhau. */
  khoa(fn) {
    const kq = this.hangCho.then(fn);
    this.hangCho = kq.catch(() => {});
    return kq;
  }

  async nap(phien) {
    const { rows } = await this.csdl.query(SQL_NAP);
    const hang = rows[0].du_lieu;
    COT_ID_TU_TANG.forEach((b) => {
      const tt = TIEN_TO[b];
      if (tt && hang[b].length) this.demId[tt] = Math.max(this.demId[tt] || 0, hang[b][hang[b].length - 1].id);
    });
    const db = ghepDoiTuong(hang);
    db.CaiDat = this.caiDat;
    return new KhoYeuCau(this, db, phien);
  }

  /** Ghi phần khác nhau giữa lúc nạp và hiện tại. Sai ràng buộc nào thì cả giao dịch bị huỷ. */
  async ghi(kho) {
    const moi = tachHang(kho.db);
    const viec = { xoa: [], them: [], sua: [] };
    for (const [bang, khoa] of Object.entries(BANG)) {
      const maHang = (h) => khoa.map((k) => h[k]).join('|');
      const cu = new Map(kho.goc[bang].map((h) => [maHang(h), h]));
      const them = [];
      for (const h of moi[bang]) {
        const truoc = cu.get(maHang(h));
        cu.delete(maHang(h));
        if (!truoc) { them.push(h); continue; }
        const cot = Object.keys(h).filter((c) => JSON.stringify(h[c]) !== JSON.stringify(truoc[c]));
        if (cot.length) viec.sua.push({ bang, khoa, cot, h });
      }
      if (them.length) viec.them.push({ bang, them });
      for (const h of cu.values()) viec.xoa.unshift({ bang, khoa, h });
    }
    if (!viec.xoa.length && !viec.them.length && !viec.sua.length) return;

    await this.csdl.giaoDich(async (query) => {
      for (const { bang, khoa, h } of viec.xoa) {
        await query(`DELETE FROM "${bang}" t USING json_populate_record(NULL::"${bang}", $1::json) r WHERE ${khoa.map((k) => `t.${k} = r.${k}`).join(' AND ')}`, [JSON.stringify(h)]);
      }
      for (const { bang, them } of viec.them) {
        const cot = Object.keys(them[0]).join(', ');
        await query(`INSERT INTO "${bang}" (${cot}) SELECT ${cot} FROM json_populate_recordset(NULL::"${bang}", $1::json)`, [JSON.stringify(them)]);
        if (COT_ID_TU_TANG.includes(bang)) await query(`SELECT setval(pg_get_serial_sequence('"${bang}"', 'id'), (SELECT max(id) FROM "${bang}"))`);
      }
      for (const { bang, khoa, cot, h } of viec.sua) {
        await query(`UPDATE "${bang}" t SET ${cot.map((c) => `${c} = r.${c}`).join(', ')} FROM json_populate_record(NULL::"${bang}", $1::json) r WHERE ${khoa.map((k) => `t.${k} = r.${k}`).join(' AND ')}`, [JSON.stringify(h)]);
      }
    });
    kho.goc = moi;
  }

  datLaiDuLieu() {
    return this.khoa(async () => {
      const kho = await this.nap(App.boNhoTam());
      kho.datLai();
      await this.ghi(kho);
    });
  }
}

module.exports = { KhoPG };
