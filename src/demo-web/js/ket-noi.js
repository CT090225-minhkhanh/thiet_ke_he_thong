/*
 * Chọn nơi lưu dữ liệu khi mở trang:
 * - Mở qua máy chủ (npm start): mọi hàm nghiệp vụ chạy trên máy chủ, dữ liệu nằm trong PostgreSQL.
 * - Bấm đúp index.html hoặc đặt trên hosting tĩnh: chạy ngay trong trình duyệt với localStorage như trước.
 * Giao diện gọi ht.<Nhóm>.<hàm>() giống nhau ở cả hai trường hợp. Các lời gọi dùng XMLHttpRequest đồng bộ
 * vì tầng trình bày vẽ trang đồng bộ; trên máy cá nhân mỗi lời gọi chỉ mất vài mili giây.
 */
(function (root) {
  var App = root.App;
  // Chạy tại chỗ vì không cần dữ liệu
  var HAM_TAI_CHO = { TaiKhoan: ['trangChuTheoVaiTro'] };

  function giaiMa(xhr) {
    var kq;
    try { kq = JSON.parse(xhr.responseText); } catch (e) { throw new App.LoiNghiepVu('Máy chủ trả lời không hợp lệ.', 'MAY_CHU'); }
    if (kq.loi) throw new App.LoiNghiepVu(kq.loi.message, kq.loi.ma);
    return kq.kq;
  }
  function goi(nhom, ham, thamSo, batDongBo) {
    var xhr = new XMLHttpRequest();
    var MAT_KET_NOI = 'Mất kết nối máy chủ. Kiểm tra cửa sổ đang chạy máy chủ rồi thử lại.';
    xhr.open('POST', 'api/' + nhom + '/' + ham, !!batDongBo);
    xhr.setRequestHeader('Content-Type', 'application/json');
    var than = JSON.stringify(thamSo);
    if (batDongBo) {
      return new Promise(function (resolve, reject) {
        xhr.onload = function () { try { resolve(giaiMa(xhr)); } catch (e) { reject(e); } };
        xhr.onerror = function () { reject(new App.LoiNghiepVu(MAT_KET_NOI, 'MAY_CHU')); };
        xhr.send(than);
      });
    }
    try { xhr.send(than); } catch (e) { throw new App.LoiNghiepVu(MAT_KET_NOI, 'MAY_CHU'); }
    return giaiMa(xhr);
  }

  function coMayChu() {
    if (!/^http/.test(location.protocol)) return null;
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'api/trang-thai', false);
      xhr.send();
      return xhr.status === 200 ? JSON.parse(xhr.responseText).csdl || null : null;
    } catch (e) { return null; }
  }

  App.ketNoi = function () {
    var csdl = coMayChu();
    if (!csdl) return App.taoHeThong(new App.KhoDuLieu());
    // Lấy hằng số và nhãn từ bản tại chỗ, thay mọi hàm nghiệp vụ bằng lời gọi tới máy chủ
    var ht = App.taoHeThong(new App.KhoDuLieu(App.boNhoTam()));
    Object.keys(ht).forEach(function (nhom) {
      if (nhom === 'kho' || nhom === 'nhan' || typeof ht[nhom] !== 'object') return;
      Object.keys(ht[nhom]).forEach(function (ham) {
        if (typeof ht[nhom][ham] !== 'function' || (HAM_TAI_CHO[nhom] || []).indexOf(ham) >= 0) return;
        ht[nhom][ham] = function () { return goi(nhom, ham, Array.prototype.slice.call(arguments), ham === 'hoi'); };
      });
    });
    delete ht.kho;
    ht.csdl = csdl;
    return ht;
  };
})(window);
