/*
 * Tầng truy cập dữ liệu (mẫu Repository, mục 5.3).
 * Khi chạy bằng npm start, dữ liệu nằm trong PostgreSQL và lớp này được thay bằng may-chu/kho-pg.js.
 * Khi mở index.html trực tiếp, "CSDL" là một đối tượng JSON lưu trong localStorage (hoặc trong bộ nhớ khi chạy test). Giao dịch được mô phỏng bằng chụp và khôi phục.
 */
(function (root) {
  var App = (root.App = root.App || {});
  var KHOA = 'congvieclam-demo-v1';

  function boNhoTam() {
    var m = {};
    return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } };
  }

  function KhoDuLieu(storage) {
    this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : boNhoTam());
    var raw = this.storage.getItem(KHOA);
    this.db = raw ? JSON.parse(raw) : null;
    if (!this.db) this.datLai();
    this._dem = Date.now() % 100000;
  }

  KhoDuLieu.prototype.datLai = function (now) {
    this.db = App.taoDuLieuMau(now);
    this.luu();
  };
  KhoDuLieu.prototype.luu = function () { this.storage.setItem(KHOA, JSON.stringify(this.db)); };
  KhoDuLieu.prototype.taoId = function (tienTo) { this._dem += 1; return tienTo + '-' + Date.now().toString(36) + this._dem.toString(36); };

  KhoDuLieu.prototype.tatCa = function (bang) { return this.db[bang]; };
  KhoDuLieu.prototype.loc = function (bang, dk) { return this.db[bang].filter(dk); };
  KhoDuLieu.prototype.tim = function (bang, dk) { return this.db[bang].find(dk) || null; };
  KhoDuLieu.prototype.theoId = function (bang, id, khoa) {
    khoa = khoa || 'id';
    return this.db[bang].find(function (x) { return x[khoa] === id; }) || null;
  };
  KhoDuLieu.prototype.them = function (bang, banGhi) { this.db[bang].push(banGhi); return banGhi; };
  KhoDuLieu.prototype.xoa = function (bang, dk) { this.db[bang] = this.db[bang].filter(function (x) { return !dk(x); }); };
  KhoDuLieu.prototype.caiDat = function () { return this.db.CaiDat; };

  // Giao dịch: một thao tác nghiệp vụ hoặc thành công trọn vẹn, hoặc không thay đổi gì (tương tự prisma.$transaction)
  KhoDuLieu.prototype.giaoDich = function (fn) {
    var banChup = JSON.stringify(this.db);
    try {
      var kq = fn();
      this.luu();
      return kq;
    } catch (e) {
      this.db = JSON.parse(banChup);
      this.luu();
      throw e;
    }
  };

  App.KhoDuLieu = KhoDuLieu;
  App.boNhoTam = boNhoTam;
})(typeof window !== 'undefined' ? window : globalThis);
