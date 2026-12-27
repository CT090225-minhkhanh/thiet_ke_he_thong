/*
 * Màn hình của Nhà tuyển dụng (UC08, UC09, UC10, UC10.1), Cán bộ hỗ trợ việc làm (UC11, UC13, UC14),
 * Quản trị viên (UC15) và trang hướng dẫn demo.
 */
(function (root) {
  var App = root.App, UI = App.UI, ht = UI.ht, N = ht.nhan, h = UI.h, DM = App.DanhMuc;
  var trang = UI.dangKyTrang, act = UI.hanhDong, form = UI.form, doi = UI.thayDoi;
  var NGAY = 86400000;
  function ngayInput(t) { var d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function docNgay(s) { if (!s) return null; var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 23, 59).getTime(); }

  // ===================== UC08 Quản lý hồ sơ công ty =====================
  trang(/^\/ntd\/cong-ty$/, function () {
    var x = ht.TuyenDung.congTyCuaToi(), c = x.cong_ty;
    return '<div class="tieu-de-trang"><div><h1>Hồ sơ công ty</h1><p class="mo">Mã số thuế ' + h(c.ma_so_thue) + ' · ' + UI.nhanTT('trangThaiDuyet', c.trang_thai_duyet) +
      ' · Tài khoản của bạn: ' + UI.nhanTT('trangThaiDuyet', x.ntd.trang_thai_duyet) + '</p></div>' + (c.trang_thai_duyet === 'DA_DUYET' ? '<a class="nut phu" href="#/cong-ty/' + c.id + '">Xem trang công khai</a>' : '') + '</div>' +
      (c.trang_thai_duyet !== 'DA_DUYET' ? '<div class="hop-thong-tin cho" style="margin-bottom:16px">Công ty đang <b>' + h(N.trangThaiDuyet[c.trang_thai_duyet]) + '</b>' + (c.ly_do ? '. Lý do: ' + h(c.ly_do) : '') + '. Bạn chỉ gửi được tin đi duyệt khi công ty và tài khoản đã được Cán bộ duyệt (BR8).</div>' : '') +
      '<form class="the" data-form="luu-cong-ty"><div class="form-luoi"><label class="truong">Tên công ty<input type="text" value="' + h(c.ten) + '" disabled></label>' +
      '<label class="truong">Lĩnh vực<input type="text" name="linh_vuc" value="' + h(c.linh_vuc) + '"></label>' +
      '<label class="truong">Quy mô<select name="quy_mo">' + UI.tuyChon(['1–9', '10–49', '50–99', '100–499', '500–999', '1000+'], c.quy_mo, '—') + '</select></label>' +
      '<label class="truong">Website<input type="text" name="website" value="' + h(c.website) + '" placeholder="https://"></label>' +
      '<label class="truong rong">Địa chỉ<input type="text" name="dia_chi" value="' + h(c.dia_chi) + '"></label>' +
      '<label class="truong rong">Giới thiệu<textarea name="gioi_thieu">' + h(c.gioi_thieu) + '</textarea></label>' +
      '<label class="truong">Logo (PNG/JPG ≤ 2 MB)<input type="file" name="logo" accept="image/png,image/jpeg"></label></div>' +
      '<div style="margin-top:14px"><button class="nut" type="submit">Lưu</button></div></form>';
  });
  form['luu-cong-ty'] = function (dl) { ht.TuyenDung.capNhatCongTy(dl); UI.toast('Đã lưu hồ sơ công ty', 'tot'); UI.ve(); };

  // ===================== UC09 Quản lý tin tuyển dụng =====================
  trang(/^\/ntd\/tin$/, function (_, q) {
    var loc = q.get('tt') || '';
    var ds = ht.TuyenDung.dsTinCuaToi(loc);
    var tabs = [['', 'Tất cả']].concat(Object.keys(N.trangThaiTin).map(function (k) { return [k, N.trangThaiTin[k]]; }));
    return '<div class="tieu-de-trang"><div><h1>Tin tuyển dụng</h1><p class="mo">Tạo tin, gửi duyệt, theo dõi số đơn và xử lý hồ sơ ứng viên.</p></div><a class="nut" href="#/ntd/tin-moi">+ Tạo tin mới</a></div>' +
      '<div class="the"><div class="tabs">' + tabs.map(function (t) { return '<a href="#/ntd/tin' + (t[0] ? '?tt=' + t[0] : '') + '" class="' + (t[0] === loc ? 'dang-chon' : '') + '">' + h(t[1]) + '</a>'; }).join('') + '</div>' +
      '<div class="cuon-ngang"><table class="bang"><thead><tr><th>Tiêu đề</th><th>Trạng thái</th><th>Hạn nộp</th><th>Đơn</th><th>Thao tác</th></tr></thead><tbody>' + (ds.length ? ds.map(function (t) {
        var nut = [];
        if (t.tong_don || ['DANG_TUYEN', 'HET_HAN', 'DA_DONG'].indexOf(t.trang_thai) >= 0) nut.push('<a class="nut nho" href="#/ntd/tin/' + t.id + '">Xem ứng viên</a>');
        if (['NHAP', 'BI_TU_CHOI', 'DANG_TUYEN'].indexOf(t.trang_thai) >= 0) nut.push('<a class="nut phu nho" href="#/ntd/tin/' + t.id + '/sua">Sửa</a>');
        if (['NHAP', 'BI_TU_CHOI'].indexOf(t.trang_thai) >= 0) nut.push('<button class="nut phu nho" data-act="gui-duyet" data-id="' + t.id + '">Gửi duyệt</button>');
        if (['DANG_TUYEN', 'HET_HAN'].indexOf(t.trang_thai) >= 0) nut.push('<button class="nut nguy nho" data-act="dong-tin" data-id="' + t.id + '">Đóng tin</button>');
        nut.push('<button class="nut phu nho" data-act="sao-chep-tin" data-id="' + t.id + '">Sao chép</button>');
        if (['NHAP', 'BI_TU_CHOI'].indexOf(t.trang_thai) >= 0) nut.push('<button class="nut nguy nho" data-act="xoa-tin" data-id="' + t.id + '">Xoá</button>');
        return '<tr><td><a href="#/tin/' + t.id + '"><b>' + h(t.tieu_de) + '</b></a><div class="mo nho">' + h(t.dia_diem) + ' · ' + h(t.hinh_thuc) + '</div>' +
          (t.trang_thai === 'BI_TU_CHOI' && t.ly_do ? '<div class="nho" style="color:var(--loi)">Lý do từ chối: ' + h(t.ly_do) + '</div>' : '') + '</td><td>' + UI.nhanTT('trangThaiTin', t.trang_thai) +
          '</td><td class="nho">' + UI.ngay(t.han_nop) + '</td><td><b>' + t.tong_don + '</b>' + (t.don_moi ? ' <span class="nhan chinh">' + t.don_moi + ' mới</span>' : '') + '</td><td><div class="hang" style="gap:6px">' + nut.join('') + '</div></td></tr>';
      }).join('') : '<tr><td colspan="5" class="mo">Không có tin nào.</td></tr>') + '</tbody></table></div></div>';
  });
  function formTin(t, laSua) {
    t = t || { ky_nang: [], so_luong: 1, han_nop: Date.now() + 30 * NGAY };
    var chiSuaHan = laSua && t.trang_thai === 'DANG_TUYEN';
    var dis = chiSuaHan ? ' disabled' : '';
    var thoaThuan = laSua && t.luong_min == null;
    return '<form class="the" data-form="luu-tin-td"><input type="hidden" name="id" value="' + h(t.id || '') + '">' +
      (chiSuaHan ? '<div class="hop-thong-tin cho" style="margin-bottom:14px">Tin đang tuyển chỉ được sửa <b>hạn nộp</b> và <b>số lượng cần tuyển</b>. Muốn sửa nội dung khác, hãy đóng tin rồi sao chép thành tin mới (BR9).</div>' : '') +
      (t.trang_thai === 'BI_TU_CHOI' ? '<div class="hop-thong-tin loi" style="margin-bottom:14px">Lý do từ chối: ' + h(t.ly_do) + '</div>' : '') +
      '<div class="form-luoi"><label class="truong rong">Tiêu đề <span class="bat-buoc">*</span><input type="text" name="tieu_de" value="' + h(t.tieu_de || '') + '"' + dis + '></label>' +
      '<label class="truong">Ngành nghề <span class="bat-buoc">*</span><select name="nganh"' + dis + '>' + UI.tuyChon(DM.nganhNghe, t.nganh, '—') + '</select></label>' +
      '<label class="truong">Địa điểm <span class="bat-buoc">*</span><select name="dia_diem"' + dis + '>' + UI.tuyChon(DM.diaDiem, t.dia_diem, '—') + '</select></label>' +
      '<label class="truong">Hình thức <span class="bat-buoc">*</span><select name="hinh_thuc"' + dis + '>' + UI.tuyChon(DM.hinhThuc, t.hinh_thuc, '—') + '</select></label>' +
      '<label class="truong">Cấp bậc <span class="bat-buoc">*</span><select name="cap_bac"' + dis + '>' + UI.tuyChon(DM.capBac, t.cap_bac, '—') + '</select></label>' +
      '<label class="truong">Lương tối thiểu (triệu)<input type="number" min="0" name="luong_min" value="' + h(t.luong_min == null ? '' : t.luong_min) + '"' + dis + '></label>' +
      '<label class="truong">Lương tối đa (triệu)<input type="number" min="0" name="luong_max" value="' + h(t.luong_max == null ? '' : t.luong_max) + '"' + dis + '></label>' +
      '<label class="o-tich" style="align-self:end"><input type="checkbox" name="thoa_thuan"' + (thoaThuan ? ' checked' : '') + dis + '> Lương thoả thuận</label>' +
      '<label class="truong">Số lượng cần tuyển <span class="bat-buoc">*</span><input type="number" min="1" name="so_luong" value="' + h(t.so_luong) + '"></label>' +
      '<label class="truong">Hạn nộp <span class="bat-buoc">*</span><input type="date" name="han_nop" value="' + ngayInput(t.han_nop) + '"></label>' +
      '<label class="truong rong">Mô tả công việc <span class="bat-buoc">*</span><textarea name="mo_ta"' + dis + '>' + h(t.mo_ta || '') + '</textarea></label>' +
      '<label class="truong rong">Yêu cầu <span class="bat-buoc">*</span><textarea name="yeu_cau"' + dis + '>' + h(t.yeu_cau || '') + '</textarea></label>' +
      '<label class="truong rong">Quyền lợi<textarea name="quyen_loi"' + dis + '>' + h(t.quyen_loi || '') + '</textarea></label></div>' +
      '<h3 style="margin-top:12px">Kỹ năng yêu cầu</h3><div class="hang" style="gap:6px 14px">' + DM.kyNang.map(function (k) {
        return '<label class="o-tich nho"><input type="checkbox" name="ky_nang[]" value="' + h(k) + '"' + (t.ky_nang.indexOf(k) >= 0 ? ' checked' : '') + dis + '>' + h(k) + '</label>';
      }).join('') + '</div><p class="mo nho" style="margin-top:12px">Hạn nộp phải sau ngày gửi duyệt ít nhất 1 ngày và không quá 90 ngày; lương tối thiểu không lớn hơn tối đa (BR10).</p>' +
      '<div class="hang" style="margin-top:8px">' + (chiSuaHan ? '<button class="nut" type="submit" name="hd" value="luu">Lưu thay đổi</button>' :
        '<button class="nut phu" type="submit" data-hd="nhap">Lưu nháp</button><button class="nut" type="submit" data-hd="gui">Gửi duyệt</button>') +
      '<a class="nut phu" href="#/ntd/tin">Huỷ</a></div></form>';
  }
  trang(/^\/ntd\/tin-moi$/, function () { ht.TuyenDung.congTyCuaToi(); return '<h1>Tạo tin tuyển dụng</h1><p class="mo">Tin được Cán bộ duyệt xong mới hiển thị công khai (BR4).</p>' + formTin(null, false); });
  trang(/^\/ntd\/tin\/([\w-]+)\/sua$/, function (m) { return '<h1>Sửa tin tuyển dụng</h1>' + formTin(ht.TuyenDung.tinCuaToi(m[0]), true); });
  var hanhDongTin = 'nhap';
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-hd]'); if (b) hanhDongTin = b.dataset.hd; }, true);
  form['luu-tin-td'] = function (dl) {
    var du = { so_luong: Number(dl.so_luong), han_nop: docNgay(dl.han_nop) };
    if (dl.tieu_de !== undefined) {
      Object.assign(du, { tieu_de: dl.tieu_de, nganh: dl.nganh, dia_diem: dl.dia_diem, hinh_thuc: dl.hinh_thuc, cap_bac: dl.cap_bac, mo_ta: dl.mo_ta, yeu_cau: dl.yeu_cau,
        quyen_loi: dl.quyen_loi, ky_nang: dl.ky_nang || [],
        luong_min: dl.thoa_thuan || dl.luong_min === '' ? null : Number(dl.luong_min), luong_max: dl.thoa_thuan || dl.luong_max === '' ? null : Number(dl.luong_max) });
    }
    if (dl.id) {
      ht.TuyenDung.suaTin(dl.id, du);
      if (dl.tieu_de !== undefined && hanhDongTin === 'gui') { ht.TuyenDung.guiDuyetTin(dl.id); UI.toast('Tin đã được gửi duyệt', 'tot'); }
      else UI.toast('Đã lưu tin', 'tot');
    } else {
      ht.TuyenDung.taoTin(du, hanhDongTin === 'gui');
      UI.toast(hanhDongTin === 'gui' ? 'Tin đã được gửi duyệt, đang chờ Cán bộ duyệt' : 'Đã lưu nháp', 'tot');
    }
    UI.di('#/ntd/tin');
  };
  act['gui-duyet'] = function (el) { ht.TuyenDung.guiDuyetTin(el.dataset.id); UI.toast('Tin đã được gửi duyệt', 'tot'); UI.ve(); };
  act['dong-tin'] = function (el) { UI.xacNhan('Đóng tin?', 'Tin sẽ ngừng nhận đơn và không còn hiển thị công khai.', 'Đóng tin', function () { ht.TuyenDung.dongTin(el.dataset.id); UI.toast('Đã đóng tin'); UI.ve(); }, 'nguy'); };
  act['sao-chep-tin'] = function (el) { var t = ht.TuyenDung.saoChepTin(el.dataset.id); UI.toast('Đã sao chép thành tin nháp mới'); UI.di('#/ntd/tin/' + t.id + '/sua'); };
  act['xoa-tin'] = function (el) { UI.xacNhan('Xoá tin?', 'Tin nháp sẽ bị xoá vĩnh viễn.', 'Xoá', function () { ht.TuyenDung.xoaTin(el.dataset.id); UI.toast('Đã xoá tin'); UI.ve(); }, 'nguy'); };

  // ===================== UC10 Xử lý hồ sơ ứng viên, UC10.1 Hẹn phỏng vấn =====================
  function bangDon(ds, coChon, hrefDon) {
    return '<div class="cuon-ngang"><table class="bang"><thead><tr>' + (coChon ? '<th><input type="checkbox" data-act="chon-het" aria-label="Chọn tất cả"></th>' : '') +
      '<th>Ứng viên</th><th>Ngày nộp</th><th>Trạng thái</th></tr></thead><tbody>' + (ds.length ? ds.map(function (d) {
        return '<tr class="bam ' + (d.chon ? 'chon' : '') + '">' + (coChon ? '<td><input type="checkbox" class="chon-don" value="' + d.id + '" aria-label="Chọn đơn"' + (DON_KET_THUC(d) ? ' disabled' : '') + '></td>' : '') +
          '<td data-act="di" data-href="' + hrefDon(d) + '"><b>' + h(d.ung_vien.ho_ten) + '</b> ' + (d.da_xem ? '' : '<span class="nhan chinh">Mới</span>') + '<div class="mo nho">' + h(d.tin.tieu_de) + '</div><div>' + UI.kyNang(d.ung_vien.ky_nang.slice(0, 3)) + '</div></td>' +
          '<td class="nho" data-act="di" data-href="' + hrefDon(d) + '">' + UI.ngay(d.nop_luc) + '</td><td data-act="di" data-href="' + hrefDon(d) + '">' + UI.nhanTT('trangThaiDon', d.trang_thai) + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="mo">Chưa có đơn phù hợp.</td></tr>') + '</tbody></table></div>';
  }
  function DON_KET_THUC(d) { return ['DAT', 'KHONG_DAT', 'DA_RUT'].indexOf(d.trang_thai) >= 0; }
  function chiTietDonNTD(d) {
    var tiep = d.trang_thai_tiep;
    return '<div class="the"><div class="hang giua"><div><h2 style="margin:0">' + h(d.ung_vien.ho_ten) + '</h2><div class="mo">' + h(d.ung_vien.nganh_hoc) + ' · Tốt nghiệp ' + h(d.ung_vien.nam_tot_nghiep || '—') +
      ' · ' + h(d.ung_vien.sdt) + '</div></div>' + UI.nhanTT('trangThaiDon', d.trang_thai) + '</div>' + UI.tienTrinh(d) +
      '<div class="hang"><button class="nut phu nho" data-act="ntd-xem-cv" data-id="' + d.id + '">📄 Xem CV: ' + h(d.cv ? d.cv.ten : '') + '</button><span class="mo nho">Nộp ' + UI.ngayGio(d.nop_luc) + ' · Mã đơn ' + h(d.id) + '</span></div>' +
      '<p style="margin-top:10px"><b>Giới thiệu.</b> ' + h(d.ung_vien.gioi_thieu || '—') + '</p><p><b>Kỹ năng.</b> ' + UI.kyNang(d.ung_vien.ky_nang) + '</p>' +
      (d.thu_gioi_thieu ? '<p><b>Thư giới thiệu.</b> ' + h(d.thu_gioi_thieu) + '</p>' : '') + UI.lichPV(d.trang_thai === 'MOI_PHONG_VAN' || d.trang_thai === 'DAT' ? d.lich_phong_van : null) +
      (tiep.length ? '<form data-form="cap-nhat-don" style="margin-top:16px;border-top:1px solid #EEF1F5;padding-top:14px"><input type="hidden" name="id" value="' + d.id + '"><input type="hidden" name="phien_ban" value="' + d.phien_ban + '">' +
        '<h3>Cập nhật trạng thái</h3><div class="form-luoi"><label class="truong">Trạng thái mới (chỉ gồm chuyển đổi hợp lệ, BR7)<select name="moi" data-change="chon-tt-moi">' +
        UI.tuyChon(tiep.map(function (s) { return [s, N.trangThaiDon[s]]; }), '', '— Chọn —') + '</select></label></div>' +
        '<div id="o-lich-pv" class="an form-luoi" style="margin-top:10px"><label class="truong">Thời gian phỏng vấn<input type="datetime-local" name="pv_thoi_gian"></label>' +
        '<label class="truong">Hình thức<select name="pv_hinh_thuc">' + UI.tuyChon([['TRUC_TIEP', 'Trực tiếp'], ['TRUC_TUYEN', 'Trực tuyến']], 'TRUC_TUYEN') + '</select></label>' +
        '<label class="truong rong">Địa điểm hoặc liên kết<input type="text" name="pv_dia_diem" placeholder="Phòng họp hoặc https://meet…"></label></div>' +
        '<label class="truong" style="margin-top:10px">Lời nhắn gửi ứng viên (có mẫu soạn sẵn)<textarea name="loi_nhan" id="loi-nhan-don" style="min-height:70px"></textarea></label>' +
        '<button class="nut" type="submit" style="margin-top:10px">Cập nhật</button></form>'
        : '<div class="hop-thong-tin" style="margin-top:14px">Đơn đã ở trạng thái kết thúc, không đổi được nữa.</div>') +
      '<h3 style="margin-top:16px">Lịch sử trạng thái</h3>' + UI.dongThoiGian(d.lich_su) +
      '<h3 style="margin-top:12px">Ghi chú nội bộ <span class="mo nho">(ứng viên không thấy)</span></h3>' + d.ghi_chu_noi_bo.map(function (g) {
        return '<div class="hop-thong-tin cho nho" style="margin-bottom:6px">' + h(g.noi_dung) + '<div class="mo">' + h(g.ten_nguoi) + ' · ' + UI.ngayGio(g.luc) + '</div></div>';
      }).join('') + '<form data-form="ghi-chu" class="hang" style="margin-top:6px"><input type="hidden" name="id" value="' + d.id + '"><input type="text" name="noi_dung" placeholder="Thêm ghi chú…" style="flex:1"><button class="nut phu nho" type="submit">Lưu</button></form></div>';
  }
  trang(/^\/ntd\/tin\/([\w-]+)(?:\/don\/([\w-]+))?$/, function (m, q) {
    var t = ht.TuyenDung.tinCuaToi(m[0]);
    var loc = { trang_thai: q.get('tt') || '', ky_nang: q.get('kn') || '' };
    var ds = ht.UngTuyen.dsDonTheoTin(t.id, loc);
    var chon = m[1] ? ht.UngTuyen.chiTietDonNTD(m[1]) : null;
    ds.forEach(function (d) { d.chon = chon && d.id === chon.id; });
    var qs = q.toString() ? '?' + q.toString() : '';
    return '<p><a href="#/ntd/tin">← Tin tuyển dụng</a></p><div class="tieu-de-trang"><div><h1>' + h(t.tieu_de) + '</h1><p class="mo">' + UI.nhanTT('trangThaiTin', t.trang_thai) + ' · Hạn nộp ' + UI.ngay(t.han_nop) + ' · ' + ds.length + ' đơn</p></div></div>' +
      '<div class="luoi luoi-ds-ct"><div class="the"><form class="hang" data-form="loc-don" style="margin-bottom:10px"><input type="hidden" name="tin" value="' + t.id + '">' +
      '<select name="tt" style="flex:1">' + UI.tuyChon(Object.keys(N.trangThaiDon).map(function (k) { return [k, N.trangThaiDon[k]]; }), loc.trang_thai, 'Mọi trạng thái') + '</select>' +
      '<select name="kn" style="flex:1">' + UI.tuyChon(DM.kyNang, loc.ky_nang, 'Mọi kỹ năng') + '</select><button class="nut phu nho" type="submit">Lọc</button></form>' +
      bangDon(ds, true, function (d) { return '#/ntd/tin/' + t.id + '/don/' + d.id + qs; }) +
      '<div class="hang" style="margin-top:12px;border-top:1px solid #EEF1F5;padding-top:12px"><span class="nho mo">Với các đơn đã chọn:</span><select id="tt-hang-loat" style="width:auto">' +
      UI.tuyChon([['DANG_XEM_XET', 'Đang xem xét'], ['KHONG_DAT', 'Không đạt']], '') + '</select><button class="nut phu nho" data-act="hang-loat">Đổi trạng thái hàng loạt</button></div></div>' +
      (chon ? chiTietDonNTD(chon) : '<div class="the mo">Chọn một ứng viên để xem hồ sơ và cập nhật trạng thái.</div>') + '</div>';
  });
  trang(/^\/ntd\/ung-vien$/, function () {
    var tins = ht.TuyenDung.dsTinCuaToi();
    var ds = [];
    tins.forEach(function (t) { ds = ds.concat(ht.UngTuyen.dsDonTheoTin(t.id)); });
    ds.sort(function (a, b) { return b.nop_luc - a.nop_luc; });
    return '<h1>Ứng viên</h1><p class="mo">Tất cả đơn nộp vào các tin của công ty bạn (BR3: không thấy đơn của công ty khác).</p><div class="the" style="margin-top:14px">' +
      bangDon(ds, false, function (d) { return '#/ntd/tin/' + d.tin_id + '/don/' + d.id; }) + '</div>';
  });
  form['loc-don'] = function (dl) { var q = new URLSearchParams(); if (dl.tt) q.set('tt', dl.tt); if (dl.kn) q.set('kn', dl.kn); UI.di('#/ntd/tin/' + dl.tin + (q.toString() ? '?' + q : '')); };
  doi['chon-tt-moi'] = function (el) {
    document.getElementById('o-lich-pv').classList.toggle('an', el.value !== 'MOI_PHONG_VAN');
    document.getElementById('loi-nhan-don').value = ht.UngTuyen.mauLoiNhan[el.value] || '';
  };
  form['cap-nhat-don'] = function (dl) {
    if (!dl.moi) { UI.toast('Chọn trạng thái mới', 'loi'); return; }
    var lich = dl.moi === 'MOI_PHONG_VAN' ? { thoi_gian: dl.pv_thoi_gian ? new Date(dl.pv_thoi_gian).getTime() : null, hinh_thuc: dl.pv_hinh_thuc, dia_diem: dl.pv_dia_diem } : null;
    ht.UngTuyen.capNhatTrangThai(dl.id, dl.moi, dl.loi_nhan, lich, Number(dl.phien_ban));
    UI.toast('Đã cập nhật trạng thái. Ứng viên đã nhận thông báo (BR6).', 'tot');
    UI.ve();
  };
  form['ghi-chu'] = function (dl) { ht.UngTuyen.themGhiChu(dl.id, dl.noi_dung); UI.ve(); };
  act['ntd-xem-cv'] = function (el) { var d = ht.UngTuyen.chiTietDonNTD(el.dataset.id); UI.xemCV(d.cv || { ten: '(CV đã xoá)', ten_tep: '' }, d.ung_vien); };
  act['chon-het'] = function (el) { document.querySelectorAll('.chon-don:not(:disabled)').forEach(function (c) { c.checked = el.checked; }); };
  act['hang-loat'] = function () {
    var ids = Array.prototype.map.call(document.querySelectorAll('.chon-don:checked'), function (c) { return c.value; });
    if (!ids.length) { UI.toast('Chưa chọn đơn nào', 'loi'); return; }
    var moi = document.getElementById('tt-hang-loat').value;
    var kq = ht.UngTuyen.capNhatHangLoat(ids, moi, ht.UngTuyen.mauLoiNhan[moi]);
    UI.toast('Đã cập nhật ' + kq.thanh_cong + ' đơn' + (kq.loi.length ? '; ' + kq.loi.length + ' đơn không đổi được: ' + kq.loi.join('; ') : ''), kq.loi.length ? 'loi' : 'tot');
    UI.ve();
  };

  // ===================== UC11 Duyệt doanh nghiệp và tin tuyển dụng =====================
  var DS_KIEM_TRA = ['Không thu phí ứng viên', 'Mức lương hợp lý', 'Không phân biệt đối xử', 'Thông tin liên hệ rõ ràng'];
  trang(/^\/can-bo\/duyet$/, function (_, q) {
    var hc = ht.Duyet.hangCho();
    var tab = q.get('tab') || 'tin', chonId = q.get('id');
    var tabs = [['tin', 'Tin tuyển dụng', hc.tin.length], ['cong-ty', 'Công ty', hc.cong_ty.length], ['ntd', 'Nhà tuyển dụng', hc.nha_tuyen_dung.length], ['da-xu-ly', 'Đã xử lý gần đây', hc.tin_da_xu_ly.length]];
    var ds = { tin: hc.tin, 'cong-ty': hc.cong_ty, ntd: hc.nha_tuyen_dung, 'da-xu-ly': hc.tin_da_xu_ly }[tab];
    function idCua(x) { return x.id || x.tai_khoan_id; }
    var chon = ds.find(function (x) { return idCua(x) === chonId; }) || (tab !== 'da-xu-ly' ? ds[0] : null);
    var trai = '<div class="the"><div class="tabs">' + tabs.map(function (t) {
      return '<a href="#/can-bo/duyet?tab=' + t[0] + '" class="' + (t[0] === tab ? 'dang-chon' : '') + '">' + h(t[1]) + ' (' + t[2] + ')</a>';
    }).join('') + '</div>' + (ds.length ? ds.map(function (x) {
      var ten = tab === 'tin' || tab === 'da-xu-ly' ? x.tieu_de : tab === 'cong-ty' ? x.ten : x.ho_ten;
      var phu = tab === 'tin' || tab === 'da-xu-ly' ? x.cong_ty.ten : tab === 'cong-ty' ? 'MST ' + x.ma_so_thue : x.cong_ty.ten + ' · ' + x.email;
      return '<div class="bam" data-act="di" data-href="#/can-bo/duyet?tab=' + tab + '&id=' + idCua(x) + '" style="padding:10px;border-radius:10px;cursor:pointer;' + (chon && idCua(chon) === idCua(x) ? 'background:var(--chinh-nhat)' : '') + '">' +
        '<b>' + h(ten) + '</b>' + (x.canh_bao && x.canh_bao.length ? ' <span class="nhan loi">Cần kiểm tra</span>' : '') + (tab === 'da-xu-ly' ? ' ' + UI.nhanTT('trangThaiTin', x.trang_thai) : '') +
        '<div class="mo nho">' + h(phu) + ' · gửi ' + UI.ngay(x.tao_luc) + '</div></div>';
    }).join('') : '<p class="mo">Không còn mục nào chờ duyệt. 🎉</p>') + '</div>';
    var phai = '<div class="the mo">Chọn một mục để xem chi tiết.</div>';
    if (chon && tab === 'tin') {
      phai = '<div class="the"><div class="hang giua"><h2 style="margin:0">' + h(chon.tieu_de) + '</h2>' + UI.nhanTT('trangThaiTin', chon.trang_thai) + '</div><p class="mo">' + h(chon.cong_ty.ten) + ' · công ty ' +
        UI.nhanTT('trangThaiDuyet', chon.cong_ty.trang_thai_duyet) + '</p>' + (chon.canh_bao.length ? '<div class="hop-thong-tin loi nho">⚠ ' + h(chon.canh_bao.join(' · ')) + '</div>' : '') +
        '<div class="form-luoi" style="margin:12px 0">' + [['Lương', UI.luong(chon)], ['Địa điểm', chon.dia_diem], ['Hình thức', chon.hinh_thuc], ['Hạn nộp', UI.ngay(chon.han_nop)], ['Số lượng', chon.so_luong]]
          .map(function (x) { return '<div><div class="mo nho">' + x[0] + '</div><b>' + h(x[1]) + '</b></div>'; }).join('') + '</div>' +
        '<p><b>Mô tả.</b> ' + h(chon.mo_ta) + '</p><p><b>Yêu cầu.</b> ' + h(chon.yeu_cau) + '</p><p><b>Quyền lợi.</b> ' + h(chon.quyen_loi) + '</p><p>' + UI.kyNang(chon.ky_nang) + '</p>' +
        '<h3 style="margin-top:12px">Danh sách kiểm tra gợi ý</h3>' + DS_KIEM_TRA.map(function (k) { return '<label class="o-tich nho"><input type="checkbox"> ' + h(k) + '</label>'; }).join('') +
        (chon.lich_su && chon.lich_su.length ? '<h3 style="margin-top:12px">Lịch sử gửi duyệt</h3><ul class="nho">' + chon.lich_su.map(function (l) { return '<li>' + h(N.trangThaiTin[l.moi]) + ' · ' + UI.ngayGio(l.luc) + (l.ghi_chu ? ' · ' + h(l.ghi_chu) : '') + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="hang" style="margin-top:14px"><button class="nut tot" data-act="duyet-tin" data-id="' + chon.id + '">Duyệt</button><button class="nut nguy" data-act="tu-choi-tin" data-id="' + chon.id + '">Từ chối</button></div></div>';
    } else if (chon && tab === 'cong-ty') {
      phai = '<div class="the"><h2>' + h(chon.ten) + '</h2><p class="mo">Mã số thuế ' + h(chon.ma_so_thue) + ' · ' + h(chon.linh_vuc || '—') + ' · ' + h(chon.dia_chi || '—') + '</p><p>' + h(chon.gioi_thieu || '') + '</p>' +
        '<p class="nho">Người đăng ký: ' + chon.nguoi_dang_ky.map(function (n) { return h(n.ho_ten) + ' (' + h(n.chuc_vu || '—') + ')'; }).join(', ') + '</p>' +
        '<div class="hang"><button class="nut tot" data-act="duyet-ct" data-id="' + chon.id + '">Duyệt công ty</button><button class="nut nguy" data-act="tu-choi-ct" data-id="' + chon.id + '">Từ chối</button></div></div>';
    } else if (chon && tab === 'ntd') {
      phai = '<div class="the"><h2>' + h(chon.ho_ten) + '</h2><p class="mo">' + h(chon.email) + ' · ' + h(chon.chuc_vu || '—') + '</p><p>Công ty: <b>' + h(chon.cong_ty.ten) + '</b> ' + UI.nhanTT('trangThaiDuyet', chon.cong_ty.trang_thai_duyet) + '</p>' +
        '<div class="hang"><button class="nut tot" data-act="duyet-ntd" data-id="' + chon.tai_khoan_id + '">Duyệt</button><button class="nut nguy" data-act="tu-choi-ntd" data-id="' + chon.tai_khoan_id + '">Từ chối</button></div></div>';
    } else if (chon && tab === 'da-xu-ly') {
      phai = '<div class="the"><h2>' + h(chon.tieu_de) + '</h2>' + UI.nhanTT('trangThaiTin', chon.trang_thai) + (chon.ly_do ? '<p style="margin-top:8px">Lý do: ' + h(chon.ly_do) + '</p>' : '') + '<p style="margin-top:8px"><a href="#/tin/' + chon.id + '">Xem tin →</a></p></div>';
    }
    return '<div class="tieu-de-trang"><div><h1>Chờ duyệt</h1><p class="mo">Mục gửi sớm nhất ở trên. Từ chối phải nhập lý do, lý do được gửi kèm thông báo (BR12).</p></div></div><div class="luoi luoi-ds-ct">' + trai + phai + '</div>';
  });
  function sauDuyet(msg) { UI.toast(msg, 'tot'); var q = UI.duongDan().query; q.delete('id'); UI.di('#/can-bo/duyet?' + q.toString()); }
  act['duyet-tin'] = function (el) { ht.Duyet.duyetTin(el.dataset.id); sauDuyet('Đã duyệt. Tin bắt đầu hiển thị công khai.'); };
  act['tu-choi-tin'] = function (el) { UI.xacNhan('Từ chối tin?', 'Nhà tuyển dụng sẽ nhận thông báo kèm lý do.', 'Từ chối', function (lyDo) { ht.Duyet.tuChoiTin(el.dataset.id, lyDo); sauDuyet('Đã từ chối tin'); }, 'nguy', 'Lý do từ chối (bắt buộc)'); };
  act['duyet-ct'] = function (el) { ht.Duyet.duyetCongTy(el.dataset.id, true); sauDuyet('Đã duyệt công ty'); };
  act['tu-choi-ct'] = function (el) { UI.xacNhan('Từ chối công ty?', 'Nhà tuyển dụng sẽ nhận thông báo kèm lý do.', 'Từ chối', function (lyDo) { ht.Duyet.duyetCongTy(el.dataset.id, false, lyDo); sauDuyet('Đã từ chối công ty'); }, 'nguy', 'Lý do từ chối (bắt buộc)'); };
  act['duyet-ntd'] = function (el) { ht.Duyet.duyetNhaTuyenDung(el.dataset.id, true); sauDuyet('Đã duyệt nhà tuyển dụng'); };
  act['tu-choi-ntd'] = function (el) { UI.xacNhan('Từ chối nhà tuyển dụng?', '', 'Từ chối', function (lyDo) { ht.Duyet.duyetNhaTuyenDung(el.dataset.id, false, lyDo); sauDuyet('Đã từ chối'); }, 'nguy', 'Lý do từ chối (bắt buộc)'); };

  // ===================== UC13 Quản lý tri thức chatbot =====================
  trang(/^\/can-bo\/tri-thuc$/, function (_, q) {
    var tu = q.get('q') || '', suaId = q.get('sua'), tuCauHoi = q.get('tu');
    var ds = ht.Chatbot.dsTriThuc({ tu_khoa: tu });
    var chua = ht.Chatbot.cauHoiChuaTraLoi();
    var k = suaId ? ds.find(function (x) { return x.id === suaId; }) || ht.Chatbot.dsTriThuc().find(function (x) { return x.id === suaId; }) : null;
    k = k || { chu_de: '', cau_hoi_mau: tuCauHoi ? [tuCauHoi] : [], noi_dung: '', tu_khoa: [], trang_thai: 'DANG_DUNG' };
    return '<div class="tieu-de-trang"><div><h1>Tri thức chatbot</h1><p class="mo">Nguồn duy nhất chatbot được dựa vào để trả lời. Thêm hoặc sửa có hiệu lực ngay, không cần sửa mã nguồn (NF4).</p></div></div>' +
      '<div class="luoi luoi-chinh-phu"><div><div class="the"><form class="hang" data-form="tim-tri-thuc" style="margin-bottom:12px"><input type="search" name="q" value="' + h(tu) + '" placeholder="Tìm theo từ khoá…" style="flex:1"><button class="nut phu" type="submit">Tìm</button></form>' +
      '<div class="cuon-ngang"><table class="bang"><thead><tr><th>Chủ đề và câu hỏi mẫu</th><th>Trạng thái</th><th>Cập nhật</th><th></th></tr></thead><tbody>' + ds.map(function (x) {
        return '<tr><td><b>' + h(x.chu_de) + '</b><div class="mo nho">' + h(x.cau_hoi_mau.join(' · ')) + '</div></td><td>' + (x.trang_thai === 'DANG_DUNG' ? '<span class="nhan tot">Đang dùng</span>' : '<span class="nhan">Ẩn</span>') +
          '</td><td class="nho">' + UI.ngay(x.cap_nhat) + '<div class="mo">' + h(x.ten_nguoi) + '</div></td><td><div class="hang" style="gap:6px"><a class="nut phu nho" href="#/can-bo/tri-thuc?sua=' + x.id + '">Sửa</a>' +
          '<button class="nut phu nho" data-act="an-hien-tt" data-id="' + x.id + '">' + (x.trang_thai === 'DANG_DUNG' ? 'Ẩn' : 'Dùng lại') + '</button></div></td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="the"><h2>Câu hỏi chatbot chưa trả lời được (' + chua.length + ')</h2><p class="mo nho">Ghi lại tự động để cán bộ bổ sung tri thức.</p>' + (chua.length ? chua.map(function (m) {
        return '<div class="hang giua" style="padding:8px 0;border-bottom:1px solid #EEF1F5"><div>' + h(m.noi_dung) + '<div class="mo nho">' + UI.ngayGio(m.luc) + '</div></div><div class="hang" style="gap:6px">' +
          '<a class="nut phu nho" href="#/can-bo/tri-thuc?tu=' + encodeURIComponent(m.noi_dung) + '">Thêm tri thức</a><button class="nut phu nho" data-act="da-xu-ly-cau-hoi" data-id="' + m.id + '">Đã xử lý</button></div></div>';
      }).join('') : '<p class="mo">Không có.</p>') + '</div></div>' +
      '<form class="the cot" style="gap:10px" data-form="luu-tri-thuc"><h2>' + (k.id ? 'Sửa mục tri thức' : 'Thêm mục tri thức') + '</h2><input type="hidden" name="id" value="' + h(k.id || '') + '">' +
      '<label class="truong">Chủ đề <span class="bat-buoc">*</span><input type="text" name="chu_de" value="' + h(k.chu_de) + '"></label>' +
      '<label class="truong">Câu hỏi mẫu (mỗi dòng một câu) <span class="bat-buoc">*</span><textarea name="cau_hoi_mau" style="min-height:70px">' + h(k.cau_hoi_mau.join('\n')) + '</textarea></label>' +
      '<label class="truong">Nội dung trả lời (≤ 3.000 ký tự; dòng bắt đầu bằng "- " hiện thành gạch đầu dòng) <span class="bat-buoc">*</span><textarea name="noi_dung" maxlength="3000" style="min-height:140px">' + h(k.noi_dung) + '</textarea></label>' +
      '<label class="truong">Từ khoá (cách nhau bởi dấu phẩy)<input type="text" name="tu_khoa" value="' + h(k.tu_khoa.join(', ')) + '"></label>' +
      '<label class="truong">Trạng thái<select name="trang_thai">' + UI.tuyChon([['DANG_DUNG', 'Đang dùng'], ['AN', 'Ẩn']], k.trang_thai) + '</select></label>' +
      '<div class="hang"><button class="nut" type="submit">Lưu</button>' + (k.id || tuCauHoi ? '<a class="nut phu" href="#/can-bo/tri-thuc">Huỷ</a>' : '') + '</div>' +
      '<p class="mo nho">Mẹo demo: thêm mục mới rồi đăng xuất, mở "Hỏi trợ lý" và hỏi ngay để thấy chatbot dùng tri thức mới.</p></form></div>';
  });
  form['tim-tri-thuc'] = function (dl) { UI.di('#/can-bo/tri-thuc' + (dl.q ? '?q=' + encodeURIComponent(dl.q) : '')); };
  form['luu-tri-thuc'] = function (dl) {
    ht.Chatbot.luuTriThuc({ id: dl.id || null, chu_de: dl.chu_de, cau_hoi_mau: dl.cau_hoi_mau.split('\n'), noi_dung: dl.noi_dung, tu_khoa: dl.tu_khoa.split(','), trang_thai: dl.trang_thai });
    UI.toast('Đã lưu. Chatbot dùng được ngay.', 'tot');
    UI.di('#/can-bo/tri-thuc');
  };
  act['an-hien-tt'] = function (el) { ht.Chatbot.doiTrangThaiTriThuc(el.dataset.id); UI.ve(); };
  act['da-xu-ly-cau-hoi'] = function (el) { ht.Chatbot.danhDauDaXuLy(el.dataset.id); UI.ve(); };

  // ===================== UC14 Xem thống kê tuyển dụng =====================
  var thongKeGanNhat = null;
  trang(/^\/can-bo\/thong-ke$/, function (_, q) {
    var soNgay = Number(q.get('ngay') || 30), nganh = q.get('nganh') || '';
    var tk = ht.ThongKe.tinh({ tu: Date.now() - soNgay * NGAY, nganh: nganh });
    thongKeGanNhat = tk;
    function bieuDo(ds, nhan, gt) {
      var max = Math.max.apply(null, ds.map(gt).concat([1]));
      return '<div class="bieu-do">' + ds.map(function (x) {
        return '<div class="dong"><span>' + h(nhan(x)) + '</span><div class="thanh"><span style="width:' + (gt(x) * 100 / max) + '%"></span></div><span class="so">' + gt(x) + '</span></div>';
      }).join('') + '</div>';
    }
    return '<div class="tieu-de-trang"><div><h1>Thống kê tuyển dụng</h1><p class="mo">Từ ' + UI.ngay(tk.tu) + ' đến ' + UI.ngay(tk.den) + '</p></div>' +
      '<form class="hang" data-form="loc-thong-ke"><select name="ngay" style="width:auto">' + UI.tuyChon([['7', '7 ngày'], ['30', '30 ngày'], ['90', '90 ngày']], String(soNgay)) + '</select>' +
      '<select name="nganh" style="width:auto">' + UI.tuyChon(DM.nganhNghe, nganh, 'Mọi ngành') + '</select><button class="nut phu" type="submit">Xem</button>' +
      '<button class="nut" type="button" data-act="xuat-csv">Xuất Excel (CSV)</button></form></div>' +
      '<div class="chi-so">' + [['Tin mới', tk.tin_moi], ['Tin đang tuyển', tk.tin_dang_tuyen], ['Đơn ứng tuyển', tk.tong_don], ['Tỉ lệ Đạt', tk.ti_le_dat == null ? '—' : tk.ti_le_dat + '%'],
        ['Ứng viên mới', tk.ung_vien_moi], ['Câu hỏi chatbot', tk.cau_hoi_chatbot], ['Chưa trả lời được', tk.ti_le_chua_tra_loi + '%']]
        .map(function (x) { return '<div class="o"><div class="so">' + h(x[1]) + '</div><div class="ten">' + h(x[0]) + '</div></div>'; }).join('') + '</div>' +
      '<div class="luoi luoi-2" style="margin-top:16px"><div class="the"><h2>Đơn ứng tuyển theo ngành</h2>' + bieuDo(tk.theo_nganh, function (x) { return x.nganh; }, function (x) { return x.so_don; }) +
      '<h2 style="margin-top:18px">Tin đang tuyển theo ngành</h2>' + bieuDo(tk.theo_nganh, function (x) { return x.nganh; }, function (x) { return x.dang_tuyen; }) + '</div>' +
      '<div class="the"><h2>Đơn theo trạng thái</h2>' + bieuDo(tk.don_theo_trang_thai, function (x) { return x.ten; }, function (x) { return x.so; }) + '</div></div>' +
      '<div class="the" style="margin-top:16px"><h2>Doanh nghiệp có nhiều tin nhất</h2><table class="bang"><thead><tr><th>Doanh nghiệp</th><th>Tổng tin</th><th>Đang tuyển</th><th>Đơn trong kỳ</th></tr></thead><tbody>' +
      tk.top_cong_ty.map(function (c) { return '<tr><td>' + h(c.ten) + '</td><td>' + c.so_tin + '</td><td>' + c.dang_tuyen + '</td><td>' + c.so_don + '</td></tr>'; }).join('') + '</tbody></table></div>';
  });
  form['loc-thong-ke'] = function (dl) { UI.di('#/can-bo/thong-ke?ngay=' + dl.ngay + (dl.nganh ? '&nganh=' + encodeURIComponent(dl.nganh) : '')); };
  act['xuat-csv'] = function () {
    var tk = thongKeGanNhat, dong = [['Chỉ số', 'Giá trị'], ['Tin mới', tk.tin_moi], ['Tin đang tuyển', tk.tin_dang_tuyen], ['Đơn ứng tuyển', tk.tong_don], ['Tỉ lệ Đạt (%)', tk.ti_le_dat],
      ['Ứng viên mới', tk.ung_vien_moi], ['Câu hỏi chatbot', tk.cau_hoi_chatbot], ['Tỉ lệ chưa trả lời được (%)', tk.ti_le_chua_tra_loi], [], ['Ngành', 'Tin mới', 'Đang tuyển', 'Số đơn']];
    tk.theo_nganh.forEach(function (x) { dong.push([x.nganh, x.tin_moi, x.dang_tuyen, x.so_don]); });
    dong.push([], ['Doanh nghiệp', 'Tổng tin', 'Đang tuyển', 'Đơn']);
    tk.top_cong_ty.forEach(function (c) { dong.push([c.ten, c.so_tin, c.dang_tuyen, c.so_don]); });
    var csv = '﻿' + dong.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'thong-ke-tuyen-dung.csv';
    a.click();
  };

  // ===================== UC15 Quản lý tài khoản, Nhật ký (NF7) =====================
  trang(/^\/qtv\/tai-khoan$/, function (_, q) {
    var loc = { tu_khoa: q.get('q') || '', vai_tro: q.get('vt') || '', trang_thai: q.get('tt') || '' };
    var ds = ht.QuanTri.dsTaiKhoan(loc), toi = ht.TaiKhoan.hienTai();
    return '<div class="tieu-de-trang"><div><h1>Tài khoản người dùng</h1><p class="mo">' + ds.length + ' tài khoản</p></div><button class="nut" data-act="mo-tao-tk">+ Tạo tài khoản</button></div>' +
      '<div class="the"><form class="hang" data-form="loc-tk" style="margin-bottom:12px"><input type="search" name="q" value="' + h(loc.tu_khoa) + '" placeholder="Tìm theo email hoặc họ tên" style="flex:2">' +
      '<select name="vt" style="flex:1">' + UI.tuyChon(Object.keys(N.vaiTro).map(function (k) { return [k, N.vaiTro[k]]; }), loc.vai_tro, 'Mọi vai trò') + '</select>' +
      '<select name="tt" style="flex:1">' + UI.tuyChon(Object.keys(N.trangThaiTaiKhoan).map(function (k) { return [k, N.trangThaiTaiKhoan[k]]; }), loc.trang_thai, 'Mọi trạng thái') + '</select><button class="nut phu" type="submit">Lọc</button></form>' +
      '<div class="cuon-ngang"><table class="bang"><thead><tr><th>Email</th><th>Họ tên</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th>Đăng nhập gần nhất</th><th></th></tr></thead><tbody>' + ds.map(function (t) {
        var nut = t.id === toi.id ? '<span class="mo nho">(bạn)</span>' : t.trang_thai === 'VO_HIEU' || t.trang_thai === 'TAM_KHOA'
          ? '<button class="nut phu nho" data-act="mo-khoa-tk" data-id="' + t.id + '">Mở khoá</button>' : '<button class="nut nguy nho" data-act="khoa-tk" data-id="' + t.id + '">Vô hiệu hoá</button>';
        return '<tr><td class="nho">' + h(t.email) + '</td><td>' + h(t.ho_ten) + '</td><td class="nho">' + h(N.vaiTro[t.vai_tro]) + '</td><td>' + UI.nhanTT('trangThaiTaiKhoan', t.trang_thai) +
          '</td><td class="nho">' + UI.ngay(t.tao_luc) + '</td><td class="nho">' + (t.dang_nhap_cuoi ? UI.ngayGio(t.dang_nhap_cuoi) : '—') + '</td><td>' + nut + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  });
  form['loc-tk'] = function (dl) { var q = new URLSearchParams(); if (dl.q) q.set('q', dl.q); if (dl.vt) q.set('vt', dl.vt); if (dl.tt) q.set('tt', dl.tt); UI.di('#/qtv/tai-khoan?' + q); };
  act['mo-tao-tk'] = function () {
    UI.hopThoai('<form data-form="tao-tk" class="cot" style="gap:10px"><h2>Tạo tài khoản</h2><label class="truong">Họ tên<input type="text" name="ho_ten"></label><label class="truong">Email<input type="email" name="email"></label>' +
      '<label class="truong">Vai trò<select name="vai_tro">' + UI.tuyChon([['CAN_BO', 'Cán bộ hỗ trợ việc làm'], ['QUAN_TRI', 'Quản trị viên']], 'CAN_BO') + '</select></label>' +
      '<label class="truong">Đơn vị công tác<input type="text" name="don_vi" value="Trung tâm hỗ trợ sinh viên"></label><p class="mo nho">Hệ thống gửi email chứa liên kết đặt mật khẩu lần đầu.</p>' +
      '<div class="chan"><button type="button" class="nut phu" data-act="dong-hop-thoai">Huỷ</button><button class="nut" type="submit">Lưu</button></div></form>');
  };
  form['tao-tk'] = function (dl) { ht.QuanTri.taoTaiKhoan(dl); UI.dongHopThoai(); UI.toast('Đã tạo tài khoản. Email đặt mật khẩu nằm trong "Hộp thư email".', 'tot'); UI.ve(); };
  act['khoa-tk'] = function (el) { UI.xacNhan('Vô hiệu hoá tài khoản?', 'Người dùng sẽ không đăng nhập được nữa.', 'Vô hiệu hoá', function () { ht.QuanTri.doiTrangThai(el.dataset.id, 'VO_HIEU'); UI.toast('Đã vô hiệu hoá'); UI.ve(); }, 'nguy'); };
  act['mo-khoa-tk'] = function (el) { ht.QuanTri.doiTrangThai(el.dataset.id, 'HOAT_DONG'); UI.toast('Đã mở khoá', 'tot'); UI.ve(); };
  trang(/^\/nhat-ky$/, function () {
    var ds = ht.QuanTri.nhatKy();
    return '<h1>Nhật ký thao tác</h1><p class="mo">Ghi lại mọi thay đổi trạng thái đơn, duyệt/từ chối/khoá, thay đổi tài khoản: ai, làm gì, lúc nào (NF7).</p><div class="the cuon-ngang" style="margin-top:14px"><table class="bang"><thead><tr><th>Thời điểm</th><th>Người thực hiện</th><th>Hành động</th><th>Chi tiết</th></tr></thead><tbody>' +
      ds.map(function (n) { return '<tr><td class="nho">' + UI.ngayGio(n.luc) + '</td><td>' + h(n.ten_nguoi) + '</td><td><code class="nho">' + h(n.hanh_dong) + '</code></td><td class="nho">' + h(n.chi_tiet) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  });

  // ===================== Hướng dẫn demo =====================
  var BANG_UC = [
    ['UC01, UC01.1', 'Đăng ký tài khoản, xác thực email', 'Khách', '#/dang-nhap?tab=dang-ky'],
    ['UC02', 'Đăng nhập (tạm khoá sau 5 lần sai)', 'Mọi người dùng', '#/dang-nhap'],
    ['UC03, UC03.1, UC03.2', 'Hồ sơ ứng viên, tạo CV từ mẫu, tải CV lên', 'Ứng viên', '#/ho-so'],
    ['UC04, UC04.1, UC04.2', 'Tìm kiếm, lọc nâng cao, lưu tin', 'Khách, Ứng viên', '#/'],
    ['UC05', 'Xem chi tiết tin, tin tương tự', 'Khách, Ứng viên', '#/tin/tin-1'],
    ['UC06, UC06.1', 'Ứng tuyển, chọn CV', 'Ứng viên', '#/tin/tin-1'],
    ['UC07, UC07.1', 'Theo dõi đơn, rút đơn', 'Ứng viên', '#/don-cua-toi'],
    ['UC08', 'Quản lý hồ sơ công ty', 'Nhà tuyển dụng', '#/ntd/cong-ty'],
    ['UC09', 'Quản lý tin tuyển dụng', 'Nhà tuyển dụng', '#/ntd/tin'],
    ['UC10, UC10.1', 'Xử lý hồ sơ, hẹn phỏng vấn', 'Nhà tuyển dụng', '#/ntd/tin/tin-2'],
    ['UC11', 'Duyệt doanh nghiệp và tin', 'Cán bộ', '#/can-bo/duyet'],
    ['UC12, UC12.1', 'Hỏi đáp chatbot, gợi ý bộ lọc tìm việc', 'Khách, Ứng viên', '#/'],
    ['UC13', 'Quản lý tri thức chatbot', 'Cán bộ', '#/can-bo/tri-thuc'],
    ['UC14', 'Thống kê tuyển dụng', 'Cán bộ', '#/can-bo/thong-ke'],
    ['UC15', 'Quản lý tài khoản người dùng', 'Quản trị viên', '#/qtv/tai-khoan'],
    ['UC16', 'Gửi thông báo (trong hệ thống + email)', 'Hệ thống', '#/hop-thu']
  ];
  trang(/^\/gioi-thieu$/, function () {
    return '<h1>Hướng dẫn demo</h1><p class="mo">Bản demo minh hoạ các ca sử dụng ở Chương 3 của tài liệu Đề 28. Toàn bộ dữ liệu là giả lập, lưu trong ' + (ht.csdl ? 'PostgreSQL trên máy này' : 'trình duyệt') + '; bấm "Đặt lại dữ liệu" để làm lại từ đầu.</p>' +
      '<div class="luoi luoi-2" style="margin-top:16px"><div class="the"><h2>Kịch bản trình diễn gợi ý (khoảng 10 phút)</h2><ol class="cot" style="padding-left:18px;gap:6px">' +
      '<li><b>Khách</b> tìm "frontend", lọc Thực tập, mở tin. Mở <b>Hỏi trợ lý</b>, bấm "Tìm thực tập Frontend": xem câu trả lời có nguồn và thẻ gợi ý tin (UC12, UC12.1).</li>' +
      '<li>Hỏi kèm số điện thoại để thấy hệ thống tự ẩn trước khi gửi AI; mở "Lời nhắc gửi AI" để chứng minh (NF6). Hỏi "Xếp hạng ứng viên giúp tôi" để thấy chatbot từ chối (NF8).</li>' +
      '<li>Chuyển "Dịch vụ AI" sang <b>Chậm</b> rồi hỏi lại: sau 8 giây hiện báo lỗi lịch sự, câu hỏi vẫn giữ trong ô nhập (NF3).</li>' +
      '<li>Đăng nhập <b>Ứng viên An</b>, ứng tuyển "Thực tập sinh Frontend": thử bấm Nộp khi chưa tích đồng ý; nộp xong thử nộp lại (BR1). Xem "Đơn ứng tuyển của tôi", rút đơn (BR5).</li>' +
      '<li>Đăng nhập <b>NTD Sao Việt</b>: mở tin "Lập trình viên Web", chọn đơn, đổi trạng thái (chỉ hiện chuyển đổi hợp lệ, BR7), mời phỏng vấn có lịch (UC10.1). Tạo tin mới với lương min > max để thấy BR10.</li>' +
      '<li>Đăng nhập <b>Cán bộ</b>: duyệt tin "Thực tập sinh DevOps", từ chối một tin không nhập lý do (BR12), duyệt công ty Hướng Dương. Thêm tri thức mới rồi hỏi chatbot ngay (NF4). Xem Thống kê.</li>' +
      '<li>Đăng nhập <b>Quản trị viên</b>: tạo tài khoản cán bộ, thử tự khoá mình (BR14), xem Nhật ký (NF7). Mở "Hộp thư email" để thấy mọi email đã gửi (UC16).</li></ol></div>' +
      '<div class="the"><h2>Tài khoản demo</h2><p class="mo nho">Mật khẩu chung <code>Demo1234</code>; hoặc dùng ô "Đăng nhập nhanh" trên thanh demo.</p><table class="bang">' +
      UI.taiKhoanDemo.slice(1).map(function (x) { return '<tr><td>' + h(x[1]) + '</td><td><code>' + h(x[0]) + '</code></td></tr>'; }).join('') + '</table></div></div>' +
      '<div class="the" style="margin-top:16px"><h2>Ca sử dụng có trong demo</h2><div class="cuon-ngang"><table class="bang"><thead><tr><th>Mã</th><th>Chức năng</th><th>Tác nhân</th><th></th></tr></thead><tbody>' +
      BANG_UC.map(function (u) { return '<tr><td><b>' + h(u[0]) + '</b></td><td>' + h(u[1]) + '</td><td class="nho">' + h(u[2]) + '</td><td><a href="' + u[3] + '">Mở →</a></td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="the" style="margin-top:16px"><h2>Phần mô phỏng</h2><ul>' +
      (ht.csdl ? '<li>CSDL là PostgreSQL thật, chạy trên máy này, theo lược đồ ở mục 5.7 (<a href="csdl" target="_blank">xem các bảng</a>). Máy chủ là Node.js gọn thay cho NestJS + Prisma.</li>'
        : '<li>Đang chạy không có máy chủ: dữ liệu lưu trong localStorage của trình duyệt. Muốn dùng PostgreSQL thì chạy <code>npm start</code>, xem README.</li>') +
      '<li>Dịch vụ AI là bộ mô phỏng: câu trả lời ghép từ các mục tri thức truy xuất được, không gọi mô hình ngôn ngữ thật. Luồng lọc dữ liệu cá nhân, thời gian chờ 8 giây, kiểm tra câu trả lời vẫn chạy như thiết kế.</li>' +
      '<li>Dịch vụ Email là hộp thư mô phỏng. Mật khẩu được băm bằng hàm đơn giản thay cho bcrypt. Tệp CV và logo chỉ lưu tên và dung lượng.</li></ul></div>';
  });
})(window);
