/*
 * Các màn hình của bản demo, mỗi màn hình ghi rõ ca sử dụng (UC) mà nó hiện thực.
 */
(function (root) {
  var App = root.App, UI = App.UI, ht = UI.ht, N = ht.nhan, h = UI.h, DM = App.DanhMuc;
  var trang = UI.dangKyTrang, act = UI.hanhDong, form = UI.form, doi = UI.thayDoi;

  function theTin(t, coLuu) {
    var daLuu = ht.TuyenDung.daLuu(t.id);
    return '<article class="the the-tin"><div><h3><a href="#/tin/' + t.id + '">' + h(t.tieu_de) + '</a></h3><div class="mo">' + h(t.cong_ty.ten) + '</div></div>' +
      '<div>' + (coLuu ? '<button class="nut phu nho" data-act="luu-tin" data-id="' + t.id + '" aria-pressed="' + daLuu + '">' + (daLuu ? '♥ Đã lưu' : '♡ Lưu tin') + '</button>' : '') + '</div>' +
      '<div class="chan"><div class="hang"><span class="mo">' + h(t.dia_diem) + ' · ' + h(t.hinh_thuc) + '</span>' + UI.kyNang(t.ky_nang.slice(0, 3)) + '</div>' +
      '<div class="hang" style="gap:18px"><span class="luong">' + h(UI.luong(t)) + '</span><span class="mo nho">Hạn nộp ' + UI.ngay(t.han_nop) + '</span><a href="#/tin/' + t.id + '"><b>Xem chi tiết →</b></a></div></div></article>';
  }
  function laUngVienHoacKhach() { var tk = ht.TaiKhoan.hienTai(); return !tk || tk.vai_tro === 'UNG_VIEN'; }

  // ===================== UC04 Tìm kiếm việc làm, UC04.1 Lọc nâng cao, UC04.2 Lưu tin =====================
  var TEN_LOC = { tu_khoa: 'Từ khoá', nganh: 'Ngành', dia_diem: 'Địa điểm', hinh_thuc: 'Hình thức', cap_bac: 'Kinh nghiệm', luong_tu: 'Lương từ', ky_nang: 'Kỹ năng' };
  trang(/^\/$/, function (_, q) {
    var loc = { tu_khoa: q.get('tu_khoa') || '', nganh: q.get('nganh') || '', dia_diem: q.get('dia_diem') || '', hinh_thuc: q.get('hinh_thuc') || '',
      cap_bac: q.get('cap_bac') || '', luong_tu: q.get('luong_tu') || '', ky_nang: q.getAll('ky_nang'), sap_xep: q.get('sap_xep') || 'PHU_HOP', trang: Number(q.get('trang') || 1) };
    var kq = ht.TuyenDung.timKiem(loc);
    var chips = Object.keys(TEN_LOC).filter(function (k) { return k === 'ky_nang' ? loc.ky_nang.length : loc[k]; }).map(function (k) {
      return (k === 'ky_nang' ? loc.ky_nang : [loc[k]]).map(function (v) {
        return '<button class="chip-loc" data-act="bo-loc" data-k="' + k + '" data-v="' + h(v) + '" aria-label="Bỏ lọc ' + h(v) + '">' + h(k === 'luong_tu' ? 'Từ ' + v + ' triệu' : v) + ' ×</button>';
      }).join(' ');
    }).join(' ');
    var moNangCao = q.get('nang_cao') === '1' || loc.luong_tu || loc.ky_nang.length;
    var tk = ht.TaiKhoan.hienTai();
    var html = '<div class="tieu-de-trang"><div><h1>Tìm việc làm</h1><p class="mo">Lọc theo ngành, địa điểm, hình thức và kinh nghiệm. Bấm "Lưu tin" để xem lại sau.</p></div></div>' +
      '<form class="the" data-form="tim-kiem" role="search"><div class="o-tim">' +
      '<input type="search" name="tu_khoa" placeholder="Vị trí, kỹ năng hoặc tên công ty…" aria-label="Từ khoá" value="' + h(loc.tu_khoa) + '">' +
      '<select name="nganh" aria-label="Ngành nghề">' + UI.tuyChon(DM.nganhNghe, loc.nganh, 'Ngành nghề') + '</select>' +
      '<select name="dia_diem" aria-label="Địa điểm">' + UI.tuyChon(DM.diaDiem, loc.dia_diem, 'Địa điểm') + '</select>' +
      '<select name="hinh_thuc" aria-label="Hình thức">' + UI.tuyChon(DM.hinhThuc, loc.hinh_thuc, 'Hình thức') + '</select>' +
      '<select name="cap_bac" aria-label="Kinh nghiệm">' + UI.tuyChon(DM.capBac, loc.cap_bac, 'Kinh nghiệm') + '</select>' +
      '<button class="nut" type="submit">Tìm kiếm</button></div>' +
      '<div class="hang" style="margin-top:12px"><span class="mo nho">' + (chips ? 'Đang lọc:' : 'Chưa chọn bộ lọc nào.') + '</span>' + chips +
      (chips ? '<a href="#/" class="nho"><b>Xoá tất cả</b></a>' : '') + '<button type="button" class="nut lien-ket nho" data-act="mo-nang-cao">· Lọc nâng cao ' + (moNangCao ? '▴' : '▾') + '</button></div>' +
      '<div id="loc-nang-cao" class="' + (moNangCao ? '' : 'an') + '" style="margin-top:14px;border-top:1px solid #EEF1F5;padding-top:14px">' +
      '<div class="form-luoi"><label class="truong">Lương tối thiểu từ (triệu/tháng)<input type="number" min="0" name="luong_tu" value="' + h(loc.luong_tu) + '"></label></div>' +
      '<div class="truong" style="margin-top:10px;font-size:13px;font-weight:500">Kỹ năng yêu cầu</div><div class="hang" style="gap:6px 14px;margin-top:4px">' +
      DM.kyNang.map(function (k) { return '<label class="o-tich nho"><input type="checkbox" name="ky_nang[]" value="' + h(k) + '"' + (loc.ky_nang.indexOf(k) >= 0 ? ' checked' : '') + '>' + h(k) + '</label>'; }).join('') +
      '</div></div></form>' +
      '<div class="hang giua" style="margin:22px 0 12px"><h2 style="margin:0">' + kq.tong + ' tin phù hợp</h2><label class="hang mo nho">Sắp xếp:<select data-change="sap-xep" style="width:auto">' +
      UI.tuyChon([['PHU_HOP', 'Phù hợp nhất'], ['MOI_NHAT', 'Mới nhất'], ['LUONG', 'Lương cao nhất'], ['HAN_NOP', 'Sắp hết hạn']], loc.sap_xep) + '</select></label></div>' +
      (kq.ds.length ? kq.ds.map(function (t) { return theTin(t, !tk || tk.vai_tro === 'UNG_VIEN'); }).join('') :
        '<div class="the"><h3>Không có tin phù hợp</h3><p class="mo">Thử bỏ bớt bộ lọc hoặc dùng từ khoá khác. Bạn cũng có thể hỏi trợ lý ở góc phải màn hình.</p></div>');
    if (kq.so_trang > 1) {
      html += '<nav class="phan-trang">';
      for (var i = 1; i <= kq.so_trang; i++) html += '<button class="nut ' + (i === kq.trang ? '' : 'phu') + ' nho" data-act="trang-so" data-trang="' + i + '">' + i + '</button>';
      html += '</nav>';
    }
    return html;
  });
  function datQuery(capNhat) {
    var dd = UI.duongDan(), q = dd.query;
    capNhat(q);
    q.delete('trang');
    UI.di('#/?' + q.toString());
  }
  form['tim-kiem'] = function (dl) {
    var q = new URLSearchParams();
    ['tu_khoa', 'nganh', 'dia_diem', 'hinh_thuc', 'cap_bac', 'luong_tu'].forEach(function (k) { if (dl[k]) q.set(k, dl[k].trim()); });
    (dl.ky_nang || []).forEach(function (k) { q.append('ky_nang', k); });
    var sx = UI.duongDan().query.get('sap_xep'); if (sx) q.set('sap_xep', sx);
    UI.di('#/?' + q.toString());
  };
  act['bo-loc'] = function (el) {
    datQuery(function (q) {
      if (el.dataset.k === 'ky_nang') { var con = q.getAll('ky_nang').filter(function (x) { return x !== el.dataset.v; }); q.delete('ky_nang'); con.forEach(function (x) { q.append('ky_nang', x); }); }
      else q.delete(el.dataset.k);
    });
  };
  act['mo-nang-cao'] = function () { document.getElementById('loc-nang-cao').classList.toggle('an'); };
  act['trang-so'] = function (el) { var q = UI.duongDan().query; q.set('trang', el.dataset.trang); UI.di('#/?' + q.toString()); };
  doi['sap-xep'] = function (el) { datQuery(function (q) { q.set('sap_xep', el.value); }); };
  act['luu-tin'] = function (el) {
    var tk = ht.TaiKhoan.hienTai();
    if (!tk) { UI.toast('Đăng nhập bằng tài khoản Ứng viên để lưu tin.'); UI.di('#/dang-nhap?sau=' + encodeURIComponent(location.hash)); return; }
    var daLuu = ht.TuyenDung.batTatLuuTin(el.dataset.id);
    UI.toast(daLuu ? 'Đã lưu tin' : 'Đã bỏ lưu tin');
    UI.ve();
  };

  // ===================== UC05 Xem chi tiết tin, UC06 Ứng tuyển, UC06.1 Chọn CV =====================
  trang(/^\/tin\/([\w-]+)$/, function (m) {
    var ct = ht.TuyenDung.chiTiet(m[0]), t = ct.tin, tk = ht.TaiKhoan.hienTai();
    var kt = ht.UngTuyen.kiemTra(t.id);
    var nutUngTuyen;
    if (!tk || tk.vai_tro === 'UNG_VIEN') {
      if (kt.duoc) nutUngTuyen = '<button class="nut" data-act="mo-ung-tuyen" data-id="' + t.id + '">Ứng tuyển ngay</button>';
      else if (kt.can_dang_nhap) nutUngTuyen = '<a class="nut" href="#/dang-nhap?sau=' + encodeURIComponent('#/tin/' + t.id) + '">Đăng nhập để ứng tuyển</a>';
      else if (kt.don) nutUngTuyen = '<a class="nut phu" href="#/don-cua-toi/' + kt.don.id + '">Đã ứng tuyển · Xem đơn</a>';
      else nutUngTuyen = '<button class="nut" disabled>Ứng tuyển ngay</button>';
    } else nutUngTuyen = '';
    var daLuu = ht.TuyenDung.daLuu(t.id);
    var html = (ct.cong_khai ? '' : '<div class="hop-thong-tin cho" style="margin-bottom:16px">Tin đang ở trạng thái <b>' + h(N.trangThaiTin[t.trang_thai]) + '</b> nên chưa hiển thị công khai (BR4). Bạn xem được vì là chủ tin hoặc cán bộ duyệt.</div>') +
      '<p><a href="javascript:history.back()">← Quay lại</a></p><div class="luoi luoi-chinh-phu"><div>' +
      '<div class="the"><div class="hang giua"><div><h1>' + h(t.tieu_de) + '</h1><a href="#/cong-ty/' + t.cong_ty.id + '" class="mo">' + h(t.cong_ty.ten) + '</a></div>' +
      '<div class="hang">' + (laUngVienHoacKhach() ? '<button class="nut phu" data-act="luu-tin" data-id="' + t.id + '">' + (daLuu ? '♥ Đã lưu' : '♡ Lưu tin') + '</button>' : '') + nutUngTuyen + '</div></div>' +
      (!kt.duoc && kt.ly_do && !kt.can_dang_nhap && laUngVienHoacKhach() ? '<div class="hop-thong-tin cho" style="margin-top:12px">' + h(kt.ly_do) + (kt.can_cv ? ' <a href="#/ho-so">Tạo CV ngay →</a>' : '') + '</div>' : '') +
      '<div class="form-luoi" style="margin-top:18px">' +
      [['Mức lương', UI.luong(t)], ['Địa điểm', t.dia_diem], ['Hình thức', t.hinh_thuc], ['Cấp bậc', t.cap_bac], ['Số lượng cần tuyển', t.so_luong + ' người'], ['Hạn nộp', UI.ngay(t.han_nop) + ' (' + UI.conLai(t.han_nop) + ')']]
        .map(function (x) { return '<div><div class="mo nho">' + x[0] + '</div><b>' + h(x[1]) + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="the"><h2>Mô tả công việc</h2><p>' + h(t.mo_ta) + '</p><h2 style="margin-top:16px">Yêu cầu</h2><p>' + h(t.yeu_cau) + '</p>' +
      '<h2 style="margin-top:16px">Quyền lợi</h2><p>' + h(t.quyen_loi) + '</p><h3 style="margin-top:16px">Kỹ năng</h3>' + UI.kyNang(t.ky_nang) + '</div></div>' +
      '<aside><div class="the"><h3>' + h(t.cong_ty.ten) + '</h3><p class="mo nho">' + h(t.cong_ty.gioi_thieu) + '</p><p class="nho">' + h(t.cong_ty.dia_chi) + '<br>Quy mô: ' + h(t.cong_ty.quy_mo) +
      ' nhân viên</p><a href="#/cong-ty/' + t.cong_ty.id + '" class="nho">Xem trang công ty →</a></div>' +
      '<div class="the"><h3>Tin tương tự</h3>' + (ct.tuong_tu.length ? ct.tuong_tu.map(function (x) {
        return '<div style="padding:8px 0;border-bottom:1px solid #EEF1F5"><a href="#/tin/' + x.id + '"><b>' + h(x.tieu_de) + '</b></a><div class="mo nho">' + h(x.cong_ty.ten) + ' · ' + h(UI.luong(x)) + '</div></div>';
      }).join('') : '<p class="mo nho">Chưa có tin tương tự.</p>') + '</div></aside></div>';
    return html;
  });
  act['mo-ung-tuyen'] = function (el) {
    var kt = ht.UngTuyen.kiemTra(el.dataset.id);
    if (!kt.duoc) { UI.toast(kt.ly_do, 'loi'); return; }
    var t = ht.TuyenDung.chiTiet(el.dataset.id).tin;
    UI.hopThoai('<form data-form="nop-don"><input type="hidden" name="tin_id" value="' + t.id + '"><h2>Ứng tuyển: ' + h(t.tieu_de) + '</h2>' +
      '<p class="mo nho">' + h(t.cong_ty.ten) + ' · ' + h(t.dia_diem) + ' · Hạn nộp ' + UI.ngay(t.han_nop) + '</p>' +
      (kt.nop_lai ? '<div class="hop-thong-tin cho nho">Bạn đã rút đơn trước đó. Đây là lần nộp lại duy nhất cho tin này (BR1).</div>' : '') +
      '<div class="cot" style="margin-top:12px"><b class="nho">Chọn CV (CV mặc định được chọn sẵn)</b>' + kt.cvs.map(function (c) {
        return '<label class="o-tich" style="border:1px solid var(--vien);border-radius:10px;padding:10px"><input type="radio" name="cv_id" value="' + c.id + '"' + (c.id === kt.cv_mac_dinh ? ' checked' : '') + '><span><b>' + h(c.ten) + '</b>' +
          (c.mac_dinh ? ' <span class="nhan chinh">Mặc định</span>' : '') + '<br><span class="mo nho">' + (c.nguon === 'MAU' ? 'Tạo từ mẫu' : 'Tải lên') + ' · ' + h(c.ten_tep) + ' · cập nhật ' + UI.ngay(c.cap_nhat) + '</span></span></label>';
      }).join('') + '</div>' +
      '<label class="truong" style="margin-top:12px">Thư giới thiệu (không bắt buộc, tối đa 2.000 ký tự)<textarea name="thu_gioi_thieu" maxlength="2000" placeholder="Vài dòng giới thiệu vì sao bạn phù hợp…"></textarea></label>' +
      '<label class="o-tich" style="margin-top:12px"><input type="checkbox" name="dong_y"> <span>Tôi đồng ý chia sẻ hồ sơ và CV với nhà tuyển dụng của tin này. <span class="mo nho">(Bắt buộc, NF6)</span></span></label>' +
      '<div class="chan"><button type="button" class="nut phu" data-act="dong-hop-thoai">Huỷ</button><button class="nut" type="submit">Nộp đơn</button></div></form>');
  };
  form['nop-don'] = function (dl) {
    var d = ht.UngTuyen.nopDon(dl);
    UI.hopThoai('<h2>✅ Nộp đơn thành công</h2><p>Mã đơn của bạn: <b>' + h(d.id) + '</b></p><p class="mo">Hệ thống đã gửi thông báo cho bạn và nhà tuyển dụng (UC16). Bạn có thể theo dõi trạng thái đơn bất cứ lúc nào.</p>' +
      '<div class="chan"><button class="nut phu" data-act="dong-hop-thoai">Đóng</button><a class="nut" href="#/don-cua-toi/' + d.id + '" data-act="dong-va-di" data-href="#/don-cua-toi/' + d.id + '">Theo dõi đơn</a></div>');
    UI.ve();
  };
  act['dong-va-di'] = function (el) { UI.dongHopThoai(); UI.di(el.dataset.href); };

  // ===================== Trang công ty (công khai) =====================
  trang(/^\/cong-ty$/, function () {
    var ds = ht.kho.loc('CongTy', function (c) { return c.trang_thai_duyet === 'DA_DUYET'; });
    return '<h1>Doanh nghiệp</h1><p class="mo">Các doanh nghiệp đã được Trung tâm hỗ trợ sinh viên duyệt.</p><div class="luoi luoi-2" style="margin-top:16px">' + ds.map(function (c) {
      var n = ht.TuyenDung.timKiem({}).ds.filter(function (t) { return t.cong_ty_id === c.id; }).length;
      return '<div class="the"><h3><a href="#/cong-ty/' + c.id + '">' + h(c.ten) + '</a></h3><p class="mo nho">' + h(c.linh_vuc) + ' · ' + h(c.dia_chi) + '</p><p class="nho">' + h(c.gioi_thieu) + '</p><span class="nhan chinh">' + n + ' tin đang tuyển</span></div>';
    }).join('') + '</div>';
  });
  trang(/^\/cong-ty\/([\w-]+)$/, function (m) {
    var c = ht.TuyenDung.congTy(m[0]);
    if (!c || c.trang_thai_duyet !== 'DA_DUYET') throw new App.LoiNghiepVu('Không tìm thấy công ty hoặc công ty chưa được duyệt.');
    var tins = ht.TuyenDung.timKiem({ moi_trang: 100 }).ds.filter(function (t) { return t.cong_ty_id === c.id; });
    return '<div class="the"><h1>' + h(c.ten) + '</h1><p class="mo">' + h(c.linh_vuc) + ' · Quy mô ' + h(c.quy_mo) + ' · ' + h(c.dia_chi) + '</p><p>' + h(c.gioi_thieu) + '</p>' +
      (c.website ? '<a href="' + h(c.website) + '" target="_blank" rel="noopener">' + h(c.website) + '</a>' : '') + '</div><h2 style="margin-top:22px">' + tins.length + ' tin đang tuyển</h2>' +
      tins.map(function (t) { return theTin(t, laUngVienHoacKhach()); }).join('');
  });

  // ===================== UC01 Đăng ký, UC02 Đăng nhập, UC01.1 Xác thực email =====================
  trang(/^\/dang-nhap$/, function (_, q) {
    var tab = q.get('tab') === 'dang-ky' ? 'dang-ky' : 'dang-nhap';
    var sau = q.get('sau') || '';
    var dsDemo = UI.taiKhoanDemo.slice(1).map(function (x) {
      return '<tr><td>' + h(x[1]) + '</td><td><code>' + h(x[0]) + '</code></td><td><button class="nut phu nho" data-act="dien-demo" data-email="' + h(x[0]) + '">Dùng</button></td></tr>';
    }).join('');
    var dn = '<form data-form="dang-nhap" class="cot" style="gap:12px"><input type="hidden" name="sau" value="' + h(sau) + '">' +
      '<label class="truong">Email<input type="email" name="email" required autocomplete="username"></label>' +
      '<label class="truong">Mật khẩu<input type="password" name="mat_khau" required autocomplete="current-password"></label>' +
      '<button class="nut" type="submit" style="justify-content:center">Đăng nhập</button>' +
      '<p class="mo nho">Đăng nhập sai 5 lần liên tiếp thì tài khoản bị tạm khoá 15 phút (NF5). Chưa nhận email kích hoạt? <button type="button" class="nut lien-ket nho" data-act="gui-lai-xac-thuc">Gửi lại</button></p></form>';
    var dk = '<form data-form="dang-ky" class="cot" style="gap:12px">' +
      '<div class="hang"><label class="o-tich"><input type="radio" name="loai" value="UNG_VIEN" checked data-change="loai-dk"> Ứng viên (sinh viên)</label>' +
      '<label class="o-tich"><input type="radio" name="loai" value="NHA_TUYEN_DUNG" data-change="loai-dk"> Nhà tuyển dụng</label></div>' +
      '<div class="form-luoi"><label class="truong">Họ tên <span class="bat-buoc">*</span><input type="text" name="ho_ten" required></label>' +
      '<label class="truong">Email <span class="bat-buoc">*</span><input type="email" name="email" required></label>' +
      '<label class="truong">Mật khẩu <span class="bat-buoc">*</span><input type="password" name="mat_khau" required placeholder="≥ 8 ký tự, có chữ và số"></label>' +
      '<label class="truong">Nhập lại mật khẩu <span class="bat-buoc">*</span><input type="password" name="nhap_lai" required></label>' +
      '<label class="truong" data-cho="UNG_VIEN">Mã sinh viên (tuỳ chọn)<input type="text" name="ma_sv"></label>' +
      '<label class="truong an" data-cho="NHA_TUYEN_DUNG">Tên công ty <span class="bat-buoc">*</span><input type="text" name="ten_cong_ty"></label>' +
      '<label class="truong an" data-cho="NHA_TUYEN_DUNG">Mã số thuế <span class="bat-buoc">*</span><input type="text" name="ma_so_thue" placeholder="10 hoặc 13 chữ số"></label>' +
      '<label class="truong an" data-cho="NHA_TUYEN_DUNG">Chức vụ<input type="text" name="chuc_vu"></label></div>' +
      '<label class="o-tich"><input type="checkbox" name="dong_y"> Tôi đồng ý điều khoản sử dụng và chính sách xử lý dữ liệu cá nhân.</label>' +
      '<button class="nut" type="submit" style="justify-content:center">Đăng ký</button><p class="mo nho">Sau khi đăng ký, mở "Hộp thư email" trên thanh demo để bấm liên kết kích hoạt (UC01.1).</p></form>';
    return '<div class="luoi luoi-2" style="max-width:1000px;margin:0 auto"><div class="the"><div class="tabs"><a href="#/dang-nhap' + (sau ? '?sau=' + encodeURIComponent(sau) : '') + '" class="' + (tab === 'dang-nhap' ? 'dang-chon' : '') + '">Đăng nhập</a>' +
      '<a href="#/dang-nhap?tab=dang-ky" class="' + (tab === 'dang-ky' ? 'dang-chon' : '') + '">Đăng ký</a></div>' + (tab === 'dang-nhap' ? dn : dk) + '</div>' +
      '<div class="the"><h3>Tài khoản demo</h3><p class="mo nho">Mật khẩu chung: <code>Demo1234</code>. Tài khoản <code>cuong.le@sv.demo</code> chưa xác thực email để minh hoạ UC01.1.</p><table class="bang">' + dsDemo + '</table></div></div>';
  });
  act['dien-demo'] = function (el) {
    var f = document.querySelector('form[data-form=dang-nhap]');
    if (!f) { UI.di('#/dang-nhap'); return; }
    f.email.value = el.dataset.email; f.mat_khau.value = 'Demo1234'; f.mat_khau.focus();
  };
  doi['loai-dk'] = function (el) {
    document.querySelectorAll('[data-cho]').forEach(function (x) { x.classList.toggle('an', x.dataset.cho !== el.value); });
  };
  form['dang-nhap'] = function (dl) {
    var tk = ht.TaiKhoan.dangNhap(dl.email, dl.mat_khau);
    UI.toast('Chào ' + tk.ho_ten + '!', 'tot');
    UI.chat.mo = false;
    UI.di(dl.sau && tk.vai_tro === 'UNG_VIEN' ? dl.sau : ht.TaiKhoan.trangChuTheoVaiTro(tk));
  };
  act['gui-lai-xac-thuc'] = function () {
    var f = document.querySelector('form[data-form=dang-nhap]');
    if (!f.email.value) { UI.toast('Nhập email trước rồi bấm Gửi lại.', 'loi'); return; }
    ht.TaiKhoan.guiLaiXacThuc(f.email.value);
    UI.toast('Nếu email tồn tại và chưa kích hoạt, hệ thống đã gửi lại liên kết. Xem "Hộp thư email".');
  };
  form['dang-ky'] = function (dl) {
    var tk = ht.TaiKhoan.dangKy(dl);
    UI.hopThoai('<h2>Đăng ký thành công</h2><p>Vui lòng mở email <b>' + h(tk.email) + '</b> để kích hoạt tài khoản.</p>' +
      (dl.loai === 'NHA_TUYEN_DUNG' ? '<p class="mo">Sau khi kích hoạt, tài khoản nhà tuyển dụng và công ty cần được Cán bộ duyệt trước khi đăng tin (BR8, BR13).</p>' : '') +
      '<div class="chan"><a class="nut" href="#/hop-thu" data-act="dong-va-di" data-href="#/hop-thu">Mở hộp thư mô phỏng</a></div>');
  };
  trang(/^\/xac-thuc\/([\w-]+)$/, function (m) {
    var tk = ht.TaiKhoan.timTheoMaXacThuc(m[0]);
    if (!tk) return '<div class="the" style="max-width:520px;margin:0 auto"><h2>Liên kết không hợp lệ</h2><p class="mo">Liên kết đã được dùng hoặc không tồn tại.</p><a class="nut" href="#/dang-nhap">Đăng nhập</a></div>';
    if (tk.can_dat_mat_khau) {
      return '<form class="the cot" style="max-width:520px;margin:0 auto;gap:12px" data-form="dat-mat-khau"><input type="hidden" name="ma" value="' + h(m[0]) + '"><h2>Đặt mật khẩu lần đầu</h2>' +
        '<p class="mo">Tài khoản ' + h(tk.email) + ' (' + h(N.vaiTro[tk.vai_tro]) + ') do Quản trị viên tạo.</p><label class="truong">Mật khẩu mới<input type="password" name="mk" required></label><button class="nut" type="submit">Lưu mật khẩu</button></form>';
    }
    ht.TaiKhoan.xacThucEmail(m[0]);
    return '<div class="the" style="max-width:520px;margin:0 auto"><h2>✅ Đã kích hoạt tài khoản</h2><p>Tài khoản <b>' + h(tk.email) + '</b> đã chuyển sang trạng thái Hoạt động.</p><a class="nut" href="#/dang-nhap">Đăng nhập</a></div>';
  });
  form['dat-mat-khau'] = function (dl) { ht.TaiKhoan.xacThucEmail(dl.ma, dl.mk); UI.toast('Đã đặt mật khẩu, mời đăng nhập', 'tot'); UI.di('#/dang-nhap'); };

  // ===================== UC03 Quản lý hồ sơ ứng viên, UC03.1 Tạo CV từ mẫu, UC03.2 Tải CV lên =====================
  trang(/^\/ho-so$/, function () {
    var uv = ht.HoSo.cuaToi(), cvs = ht.HoSo.dsCV();
    return '<div class="tieu-de-trang"><div><h1>Hồ sơ của tôi</h1><p class="mo">Cập nhật lần cuối ' + UI.ngayGio(uv.cap_nhat) + '</p></div></div><div class="luoi luoi-chinh-phu">' +
      '<form class="the" data-form="luu-ho-so"><h2>Thông tin cá nhân</h2><div class="form-luoi">' +
      '<label class="truong">Họ tên <span class="bat-buoc">*</span><input type="text" name="ho_ten" value="' + h(uv.ho_ten) + '"></label>' +
      '<label class="truong">Mã sinh viên<input type="text" name="ma_sv" value="' + h(uv.ma_sv) + '"></label>' +
      '<label class="truong">Ngành học<input type="text" name="nganh_hoc" value="' + h(uv.nganh_hoc) + '"></label>' +
      '<label class="truong">Năm tốt nghiệp<input type="number" name="nam_tot_nghiep" value="' + h(uv.nam_tot_nghiep || '') + '"></label>' +
      '<label class="truong">Số điện thoại<input type="text" name="sdt" value="' + h(uv.sdt) + '" placeholder="0912345678"></label>' +
      '<label class="truong">Vị trí mong muốn<input type="text" name="vi_tri_mong_muon" value="' + h(uv.vi_tri_mong_muon) + '"></label>' +
      '<label class="truong">Địa điểm mong muốn<select name="dia_diem_mong_muon">' + UI.tuyChon(DM.diaDiem, uv.dia_diem_mong_muon, '—') + '</select></label>' +
      '<label class="truong rong">Giới thiệu bản thân<textarea name="gioi_thieu">' + h(uv.gioi_thieu) + '</textarea></label>' +
      '<label class="truong rong">Học vấn<textarea name="hoc_van" style="min-height:60px">' + h(uv.hoc_van) + '</textarea></label>' +
      '<label class="truong rong">Kinh nghiệm, dự án<textarea name="kinh_nghiem" style="min-height:60px">' + h(uv.kinh_nghiem) + '</textarea></label></div>' +
      '<h3 style="margin-top:14px">Kỹ năng (chọn từ danh mục)</h3><div class="hang" style="gap:6px 14px">' + DM.kyNang.map(function (k) {
        return '<label class="o-tich nho"><input type="checkbox" name="ky_nang[]" value="' + h(k) + '"' + (uv.ky_nang.indexOf(k) >= 0 ? ' checked' : '') + '>' + h(k) + '</label>';
      }).join('') + '</div><div style="margin-top:16px"><button class="nut" type="submit">Lưu</button></div></form>' +
      '<aside><div class="the"><div class="hang giua"><h2 style="margin:0">CV của tôi</h2><span class="mo nho">' + cvs.length + '/5 (BR11)</span></div>' +
      (cvs.length ? cvs.map(function (c) {
        return '<div style="padding:10px 0;border-bottom:1px solid #EEF1F5"><b>' + h(c.ten) + '</b> ' + (c.mac_dinh ? '<span class="nhan chinh">Mặc định</span>' : '') +
          '<div class="mo nho">' + (c.nguon === 'MAU' ? 'Tạo từ mẫu' : 'Tải lên') + ' · ' + h(c.ten_tep) + ' · ' + Math.round(c.kich_thuoc / 1024) + ' KB · ' + UI.ngay(c.cap_nhat) + '</div>' +
          '<div class="hang" style="margin-top:6px"><button class="nut phu nho" data-act="xem-cv" data-id="' + c.id + '">Xem</button>' +
          (c.mac_dinh ? '' : '<button class="nut phu nho" data-act="cv-mac-dinh" data-id="' + c.id + '">Đặt mặc định</button>') +
          '<button class="nut nguy nho" data-act="xoa-cv" data-id="' + c.id + '">Xoá</button></div></div>';
      }).join('') : '<p class="mo">Bạn chưa có CV nào.</p>') +
      '<form data-form="tao-cv-mau" class="cot" style="margin-top:14px;gap:8px"><h3>Tạo CV từ mẫu (UC03.1)</h3><input type="text" name="ten" placeholder="Tên CV, ví dụ: CV Frontend">' +
      '<select name="mau_id">' + UI.tuyChon(DM.mauCV.map(function (m) { return [m.id, m.ten]; }), '', 'Chọn mẫu') + '</select><button class="nut phu" type="submit">Tạo CV</button></form>' +
      '<form data-form="tai-cv" class="cot" style="margin-top:14px;gap:8px"><h3>Tải CV lên (UC03.2)</h3><input type="text" name="ten" placeholder="Tên CV (tuỳ chọn)">' +
      '<input type="file" name="tep" accept="application/pdf,.pdf"><span class="mo nho">Chỉ nhận PDF, tối đa 5 MB.</span><button class="nut phu" type="submit">Tải lên</button></form></div></aside></div>';
  });
  form['luu-ho-so'] = function (dl) { ht.HoSo.capNhat(dl); UI.toast('Đã lưu', 'tot'); UI.ve(); };
  form['tao-cv-mau'] = function (dl) { ht.HoSo.taoCVTuMau(dl.ten, dl.mau_id); UI.toast('Đã tạo CV từ mẫu', 'tot'); UI.ve(); };
  form['tai-cv'] = function (dl) { ht.HoSo.taiCVLen(dl.ten, dl.tep); UI.toast('Đã tải CV lên', 'tot'); UI.ve(); };
  act['cv-mac-dinh'] = function (el) { ht.HoSo.datMacDinh(el.dataset.id); UI.ve(); };
  act['xoa-cv'] = function (el) { UI.xacNhan('Xoá CV?', 'CV sẽ bị xoá vĩnh viễn.', 'Xoá', function () { try { ht.HoSo.xoaCV(el.dataset.id); UI.toast('Đã xoá CV'); UI.ve(); } catch (e) { UI.toast(e.message, 'loi'); } }, 'nguy'); };
  function xemCV(cv, uv) {
    UI.hopThoai('<h2>' + h(cv.ten) + '</h2><p class="mo nho">' + h(cv.ten_tep) + ' · bản xem trước mô phỏng (demo không lưu tệp thật)</p><div class="xem-cv"><h4>' + h(uv.ho_ten) + '</h4>' +
      '<p class="mo">' + h(uv.vi_tri_mong_muon || '') + (uv.dia_diem_mong_muon ? ' · ' + h(uv.dia_diem_mong_muon) : '') + '</p>' +
      '<p><b>Giới thiệu.</b> ' + h(uv.gioi_thieu || '—') + '</p><p><b>Học vấn.</b> ' + h(uv.hoc_van || '—') + '</p><p><b>Kinh nghiệm.</b> ' + h(uv.kinh_nghiem || '—') + '</p>' +
      '<p><b>Kỹ năng.</b> ' + UI.kyNang(uv.ky_nang) + '</p></div><div class="chan"><button class="nut" data-act="dong-hop-thoai">Đóng</button></div>');
  }
  UI.xemCV = xemCV;
  act['xem-cv'] = function (el) { var cv = ht.HoSo.dsCV().find(function (c) { return c.id === el.dataset.id; }); xemCV(cv, ht.HoSo.cuaToi()); };

  // ===================== UC07 Theo dõi đơn, UC07.1 Rút đơn =====================
  var BUOC_DON = ['DA_NOP', 'DANG_XEM_XET', 'MOI_PHONG_VAN', 'DAT'];
  function tienTrinh(d) {
    var ketThuc = d.trang_thai === 'KHONG_DAT' || d.trang_thai === 'DA_RUT';
    var daQua = d.lich_su.map(function (l) { return l.moi; });
    var buoc = BUOC_DON.slice();
    if (ketThuc) { buoc = BUOC_DON.filter(function (b) { return daQua.indexOf(b) >= 0; }); buoc.push(d.trang_thai); }
    var hien = buoc.indexOf(d.trang_thai);
    return '<div class="tien-trinh">' + buoc.map(function (b, i) {
      return '<div class="buoc ' + (i < hien ? 'xong' : i === hien ? 'xong hien' : '') + '">' + h(N.trangThaiDon[b]) + '</div>';
    }).join('') + '</div>';
  }
  UI.tienTrinh = tienTrinh;
  function lichPV(l) {
    return l ? '<div class="hop-thong-tin" style="margin-top:12px"><b>📅 Lịch phỏng vấn</b><br>' + UI.ngayGio(l.thoi_gian) + ' · ' + h(N.hinhThucPV[l.hinh_thuc]) + '<br>' + h(l.dia_diem) +
      (l.ghi_chu ? '<br><span class="mo">' + h(l.ghi_chu) + '</span>' : '') + '</div>' : '';
  }
  UI.lichPV = lichPV;
  function dongThoiGian(ds) {
    return '<ul class="dong-thoi-gian">' + ds.slice().reverse().map(function (l) {
      return '<li><b>' + h(N.trangThaiDon[l.moi]) + '</b> <span class="mo nho">· ' + UI.ngayGio(l.luc) + ' · ' + h(l.ten_nguoi) + '</span>' + (l.ghi_chu ? '<br><span>' + h(l.ghi_chu) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  UI.dongThoiGian = dongThoiGian;
  trang(/^\/don-cua-toi(?:\/([\w-]+))?$/, function (m, q) {
    var loc = q.get('tt') || '';
    var ds = ht.UngTuyen.donCuaToi(loc);
    var chon = m[0] ? ht.UngTuyen.chiTietDonCuaToi(m[0]) : null;
    var tabs = [['', 'Tất cả']].concat(Object.keys(N.trangThaiDon).map(function (k) { return [k, N.trangThaiDon[k]]; }));
    var trai = '<div class="the"><div class="tabs">' + tabs.map(function (t) {
      return '<a href="#/don-cua-toi' + (m[0] ? '/' + m[0] : '') + (t[0] ? '?tt=' + t[0] : '') + '" class="' + (t[0] === loc ? 'dang-chon' : '') + '">' + h(t[1]) + '</a>';
    }).join('') + '</div>' + (ds.length ? '<div class="cuon-ngang"><table class="bang"><thead><tr><th>Tin</th><th>Ngày nộp</th><th>Trạng thái</th></tr></thead><tbody>' + ds.map(function (d) {
      return '<tr class="bam ' + (chon && chon.id === d.id ? 'chon' : '') + '" data-act="di" data-href="#/don-cua-toi/' + d.id + (loc ? '?tt=' + loc : '') + '"><td><b>' + h(d.tin.tieu_de) + '</b><div class="mo nho">' + h(d.tin.cong_ty.ten) +
        '</div></td><td class="nho">' + UI.ngay(d.nop_luc) + '<div class="mo">cập nhật ' + UI.ngay(d.cap_nhat) + '</div></td><td>' + UI.nhanTT('trangThaiDon', d.trang_thai) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="mo">Chưa có đơn nào' + (loc ? ' ở trạng thái này' : '') + '. <a href="#/">Tìm việc ngay →</a></p>') + '</div>';
    var phai = chon ? '<div class="the"><div class="hang giua"><div><h2 style="margin:0">' + h(chon.tin.tieu_de) + '</h2><div class="mo">' + h(chon.tin.cong_ty.ten) + ' · Mã đơn ' + h(chon.id) + '</div></div>' +
      UI.nhanTT('trangThaiDon', chon.trang_thai) + '</div>' + tienTrinh(chon) + lichPV(chon.trang_thai === 'MOI_PHONG_VAN' ? chon.lich_phong_van : null) +
      '<div class="form-luoi" style="margin-top:14px"><div><div class="mo nho">CV đã nộp</div><b>' + h(chon.cv ? chon.cv.ten : '(đã xoá)') + '</b></div><div><div class="mo nho">Ngày nộp</div><b>' + UI.ngayGio(chon.nop_luc) + '</b></div>' +
      '<div><div class="mo nho">Lần nộp</div><b>' + chon.lan_nop + '</b></div></div>' +
      (chon.thu_gioi_thieu ? '<h3 style="margin-top:14px">Thư giới thiệu</h3><p>' + h(chon.thu_gioi_thieu) + '</p>' : '') +
      '<h3 style="margin-top:14px">Lịch sử trạng thái và lời nhắn</h3>' + dongThoiGian(chon.lich_su) +
      '<div class="hang" style="margin-top:12px"><a class="nut phu" href="#/tin/' + chon.tin.id + '">Xem tin</a>' +
      (chon.duoc_rut ? '<button class="nut nguy" data-act="rut-don" data-id="' + chon.id + '">Rút đơn</button>' : '<span class="mo nho">Chỉ rút được đơn ở trạng thái Đã nộp hoặc Đang xem xét (BR5).</span>') + '</div></div>'
      : '<div class="the mo">Chọn một đơn để xem chi tiết.</div>';
    return '<div class="tieu-de-trang"><div><h1>Đơn ứng tuyển của tôi</h1><p class="mo">Theo dõi trạng thái, lịch phỏng vấn và lời nhắn của nhà tuyển dụng.</p></div></div><div class="luoi luoi-ds-ct">' + trai + phai + '</div>';
  });
  act['di'] = function (el) { UI.di(el.dataset.href); };
  act['rut-don'] = function (el) {
    UI.xacNhan('Rút đơn ứng tuyển?', 'Sau khi rút, bạn chỉ được nộp lại vào tin này <b>một lần</b> (BR1). Nhà tuyển dụng sẽ nhận được thông báo (BR6).', 'Rút đơn', function (lyDo) {
      ht.UngTuyen.rutDon(el.dataset.id, lyDo); UI.toast('Đã rút đơn'); UI.ve();
    }, 'nguy', 'Lý do (tuỳ chọn)');
  };

  // ===================== Tin đã lưu (UC04.2) =====================
  trang(/^\/tin-da-luu$/, function () {
    var ds = ht.TuyenDung.dsTinDaLuu();
    return '<h1>Tin đã lưu</h1><p class="mo">' + ds.length + ' tin</p>' + (ds.length ? ds.map(function (t) {
      return t.con_hien_thi ? theTin(t, true) : '<div class="the hang giua"><div><b>' + h(t.tieu_de) + '</b><div class="mo nho">' + h(t.cong_ty.ten) + ' · Tin đã ' + h(N.trangThaiTin[t.trang_thai].toLowerCase()) + '</div></div><button class="nut phu nho" data-act="luu-tin" data-id="' + t.id + '">Bỏ lưu</button></div>';
    }).join('') : '<div class="the mo">Bạn chưa lưu tin nào. Bấm "Lưu tin" trên trang tìm việc để xem lại sau.</div>');
  });

  // ===================== Thông báo (UC16) =====================
  trang(/^\/thong-bao$/, function () {
    var ds = ht.ThongBao.cuaToi();
    return '<div class="tieu-de-trang"><div><h1>Thông báo</h1><p class="mo">' + ds.filter(function (t) { return !t.da_doc; }).length + ' chưa đọc</p></div><button class="nut phu" data-act="doc-het">Đánh dấu tất cả đã đọc</button></div>' +
      '<div class="the">' + (ds.length ? ds.map(function (t) {
        return '<div class="hang giua bam" style="padding:12px 0;border-bottom:1px solid #EEF1F5;cursor:pointer" data-act="mo-thong-bao" data-id="' + t.id + '" data-href="' + h(t.lien_ket) + '"><div>' +
          (t.da_doc ? '' : '<span class="nhan chinh">Mới</span> ') + '<b>' + h(t.tieu_de) + '</b><div class="nho">' + h(t.noi_dung) + '</div></div><span class="mo nho">' + UI.ngayGio(t.luc) + '</span></div>';
      }).join('') : '<p class="mo">Chưa có thông báo.</p>') + '</div>';
  });
  act['doc-het'] = function () { ht.ThongBao.danhDauDaDoc(); UI.ve(); };
  act['mo-thong-bao'] = function (el) { ht.ThongBao.danhDauDaDoc(el.dataset.id); if (el.dataset.href) UI.di(el.dataset.href); else UI.ve(); };

  // ===================== Hộp thư email mô phỏng (Dịch vụ Email) =====================
  trang(/^\/hop-thu$/, function () {
    var ds = ht.ThongBao.hopThu();
    return '<h1>Hộp thư email mô phỏng</h1><p class="mo">Thay cho Dịch vụ Email bên ngoài: mọi email hệ thống đưa vào hàng đợi (bảng HangDoiEmail) hiện ở đây. Tác vụ nền đánh dấu "Đã gửi" sau vài giây.</p>' +
      '<div class="the cuon-ngang"><table class="bang"><thead><tr><th>Đến</th><th>Tiêu đề và nội dung</th><th>Trạng thái</th><th>Thời điểm</th></tr></thead><tbody>' + (ds.length ? ds.map(function (e) {
        return '<tr><td class="nho">' + h(e.den) + '</td><td><b>' + h(e.tieu_de) + '</b><div class="nho">' + h(e.noi_dung) + '</div>' + (e.lien_ket ? '<a class="nho" href="' + h(e.lien_ket) + '">Mở liên kết trong email →</a>' : '') + '</td><td>' +
          (e.da_gui ? '<span class="nhan tot">Đã gửi</span>' : '<span class="nhan cho">Trong hàng đợi</span>') + '</td><td class="nho">' + UI.ngayGio(e.luc) + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="mo">Chưa có email nào. Hãy thử đăng ký tài khoản, nộp đơn hoặc đổi trạng thái đơn.</td></tr>') + '</tbody></table></div>';
  });

  // ===================== Nhật ký lời nhắc gửi Dịch vụ AI (kiểm tra NF6) =====================
  trang(/^\/loi-nhac-ai$/, function () {
    var ds = ht.Chatbot.nhatKyLoiNhac();
    return '<h1>Lời nhắc gửi Dịch vụ AI</h1><p class="mo">Dùng để kiểm tra NF6: hệ thống lọc email, số điện thoại, số căn cước khỏi câu hỏi trước khi ghép lời nhắc. Chỉ lưu trong phiên trình duyệt hiện tại, 10 lời nhắc gần nhất.</p>' +
      (ds.length ? ds.map(function (x) { return '<div class="the"><div class="mo nho">' + UI.ngayGio(x.luc) + '</div><pre style="white-space:pre-wrap;font-size:13px;margin:6px 0 0">' + h(JSON.stringify(x.loi_nhac, null, 2)) + '</pre></div>'; }).join('')
        : '<div class="the mo">Chưa có lời nhắc nào. Hãy mở "Hỏi trợ lý" và thử hỏi: "Mình học CNTT năm 3, nên tìm thực tập gì? SĐT mình 0912345678".</div>');
  });
})(window);
