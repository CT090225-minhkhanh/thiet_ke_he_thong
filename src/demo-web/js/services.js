/*
 * Tầng nghiệp vụ: 7 hệ thống con theo mục 5.1 (Tài khoản & phân quyền, Hồ sơ ứng viên, Tuyển dụng, Ứng tuyển,
 * Chatbot, Thông báo, Thống kê & quản trị) và hai cổng dịch vụ ngoài (Dịch vụ AI, Dịch vụ Email) ở dạng mô phỏng.
 * Mọi quy tắc BR1–BR14 và yêu cầu phi chức năng kiểm tra được trong demo đều nằm ở tệp này, không nằm ở giao diện.
 * Tệp không dùng DOM nên chạy được cả trong trình duyệt lẫn trong Node (tests/).
 */
(function (root) {
  var App = (root.App = root.App || {});
  var NGAY = 86400000;

  // ---------- Hằng số và nhãn ----------
  var NHAN = {
    vaiTro: { UNG_VIEN: 'Ứng viên', NHA_TUYEN_DUNG: 'Nhà tuyển dụng', CAN_BO: 'Cán bộ hỗ trợ việc làm', QUAN_TRI: 'Quản trị viên' },
    trangThaiTaiKhoan: { CHUA_XAC_THUC: 'Chưa xác thực', HOAT_DONG: 'Hoạt động', TAM_KHOA: 'Tạm khoá', VO_HIEU: 'Vô hiệu hoá' },
    trangThaiDuyet: { CHO_DUYET: 'Chờ duyệt', DA_DUYET: 'Đã duyệt', BI_TU_CHOI: 'Bị từ chối', BI_KHOA: 'Bị khoá' },
    trangThaiTin: { NHAP: 'Nháp', CHO_DUYET: 'Chờ duyệt', DANG_TUYEN: 'Đang tuyển', BI_TU_CHOI: 'Bị từ chối', HET_HAN: 'Hết hạn', DA_DONG: 'Đã đóng' },
    trangThaiDon: { DA_NOP: 'Đã nộp', DANG_XEM_XET: 'Đang xem xét', MOI_PHONG_VAN: 'Mời phỏng vấn', DAT: 'Đạt', KHONG_DAT: 'Không đạt', DA_RUT: 'Đã rút' },
    hinhThucPV: { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' }
  };
  // BR7: các chuyển đổi trạng thái đơn hợp lệ
  var CHUYEN_DOI_DON = {
    DA_NOP: ['DANG_XEM_XET', 'KHONG_DAT', 'DA_RUT'],
    DANG_XEM_XET: ['MOI_PHONG_VAN', 'KHONG_DAT', 'DA_RUT'],
    MOI_PHONG_VAN: ['DAT', 'KHONG_DAT'],
    DAT: [], KHONG_DAT: [], DA_RUT: []
  };
  var DON_KET_THUC = ['DAT', 'KHONG_DAT', 'DA_RUT'];
  var MAU_LOI_NHAN = {
    DANG_XEM_XET: 'Cảm ơn bạn đã ứng tuyển. Hồ sơ của bạn đang được xem xét.',
    MOI_PHONG_VAN: 'Chúc mừng bạn! Mời bạn tham gia phỏng vấn theo lịch dưới đây.',
    DAT: 'Chúc mừng bạn đã trúng tuyển. Bộ phận nhân sự sẽ liên hệ để hướng dẫn nhận việc.',
    KHONG_DAT: 'Cảm ơn bạn đã quan tâm. Rất tiếc hồ sơ chưa phù hợp với vị trí lần này.'
  };

  function LoiNghiepVu(thongDiep, ma) { this.message = thongDiep; this.ma = ma || 'LOI'; }
  LoiNghiepVu.prototype = Object.create(Error.prototype);
  LoiNghiepVu.prototype.name = 'LoiNghiepVu';
  function loi(thongDiep, ma) { throw new LoiNghiepVu(thongDiep, ma); }

  // Bỏ dấu tiếng Việt để tìm kiếm (tương ứng extension unaccent ở bản PostgreSQL)
  function boDau(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }
  function tachTu(s) { return boDau(s).split(/[^a-z0-9.+#]+/).filter(Boolean); }
  var TU_DUNG = ['la', 'thi', 'ma', 'va', 'cua', 'co', 'khong', 'nhu', 'the', 'nao', 'gi', 'minh', 'toi', 'em', 'ban', 'cho', 'duoc', 'nen', 'o', 'tai', 'voi', 'mot', 'cac', 'nhung', 'de', 'lam', 'sao', 'a', 'oi', 'nhe', 'vay', 'hoi'];

  // ---------- Cổng Dịch vụ Email (mô phỏng, mẫu Adapter ICongEmail) ----------
  function CongEmailMoPhong(kho) { this.kho = kho; }
  CongEmailMoPhong.prototype.gui = function (thu) {
    // Bản thật: Nodemailer qua SMTP/TLS. Demo: đánh dấu đã gửi, thư hiện ở trang "Hộp thư mô phỏng".
    thu.da_gui = true; thu.gui_luc = Date.now();
  };

  // ---------- Cổng Dịch vụ AI (mô phỏng, mẫu Adapter ICongAI) ----------
  // Không gọi mô hình ngôn ngữ thật: câu trả lời được ghép từ các mục tri thức truy xuất được.
  function CongAIMoPhong(kho, tuyChon) {
    this.kho = kho;
    this.doTre = tuyChon.doTreAI;
    this.thoiGianCho = tuyChon.thoiGianChoAI;
  }
  CongAIMoPhong.prototype.sinhTraLoi = function (loiNhac) {
    var cheDo = this.kho.caiDat().ai_che_do;
    var self = this;
    var tre = cheDo === 'CHAM' ? this.thoiGianCho + 1000 : this.doTre;
    var goi = new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (cheDo === 'LOI') return reject(new LoiNghiepVu('Dịch vụ AI trả về lỗi', 'AI_LOI'));
        resolve(self._ghepCauTraLoi(loiNhac));
      }, tre);
    });
    var hetGio = new Promise(function (_, reject) {
      setTimeout(function () { reject(new LoiNghiepVu('Dịch vụ AI không phản hồi trong ' + self.thoiGianCho / 1000 + ' giây', 'AI_HET_GIO')); }, self.thoiGianCho);
    });
    return Promise.race([goi, hetGio]);
  };
  CongAIMoPhong.prototype._ghepCauTraLoi = function (loiNhac) {
    if (!loiNhac.tri_thuc.length) return '';
    var chinh = loiNhac.tri_thuc[0];
    var mo = 'Về "' + chinh.chu_de.toLowerCase() + '", bạn có thể tham khảo:';
    var than = chinh.noi_dung;
    if (loiNhac.tri_thuc[1]) than += '\n\nNgoài ra, mục "' + loiNhac.tri_thuc[1].chu_de + '" có thể hữu ích cho bạn.';
    return mo + '\n' + than;
  };

  // =====================================================================
  function taoHeThong(kho, tuyChon) {
    tuyChon = Object.assign({ doTreAI: 900, thoiGianChoAI: 8000 }, tuyChon || {});
    var phienStorage = kho.storage;
    var KHOA_PHIEN = 'congvieclam-demo-phien';
    var KHOA_CHAT = 'congvieclam-demo-chat';
    var email = new CongEmailMoPhong(kho);
    var ai = new CongAIMoPhong(kho, tuyChon);
    var nhatKyLoiNhac = tuyChon.nhatKyLoiNhac || []; // NF6: xem lại lời nhắc đã gửi AI để kiểm tra không có dữ liệu cá nhân

    function now() { return Date.now(); }
    function id(tienTo) { return kho.taoId(tienTo); }

    // ---------- Phiên đăng nhập và phân quyền (RBAC) ----------
    function nguoiDungHienTai() {
      var tkId = phienStorage.getItem(KHOA_PHIEN);
      if (!tkId) return null;
      var tk = kho.theoId('TaiKhoan', tkId);
      if (!tk || tk.trang_thai !== 'HOAT_DONG') { phienStorage.removeItem(KHOA_PHIEN); return null; }
      return tk;
    }
    function yeuCau() {
      var vaiTro = Array.prototype.slice.call(arguments);
      var tk = nguoiDungHienTai();
      if (!tk) loi('Bạn cần đăng nhập để thực hiện thao tác này.', 'CHUA_DANG_NHAP');
      if (vaiTro.length && vaiTro.indexOf(tk.vai_tro) < 0) loi('Tài khoản ' + NHAN.vaiTro[tk.vai_tro] + ' không có quyền thực hiện thao tác này.', 'KHONG_CO_QUYEN');
      return tk;
    }
    function ghiNhatKy(hanhDong, doiTuong, chiTiet) {
      var tk = nguoiDungHienTai();
      kho.them('NhatKy', { id: id('nk'), ai: tk ? tk.id : 'HE_THONG', hanh_dong: hanhDong, doi_tuong: doiTuong, chi_tiet: chiTiet, luc: now() });
    }
    function tenNguoi(tkId) {
      if (tkId === 'HE_THONG') return 'Hệ thống';
      var tk = kho.theoId('TaiKhoan', tkId);
      return tk ? tk.ho_ten : '(không rõ)';
    }

    // ---------- UC16 Gửi thông báo (hệ thống con Thông báo) ----------
    var ThongBao = {
      gui: function (nguoiNhan, tieuDe, noiDung, lienKet) {
        nguoiNhan.forEach(function (tkId) {
          var tb = kho.them('ThongBao', { id: id('tb'), nguoi_nhan: tkId, tieu_de: tieuDe, noi_dung: noiDung, lien_ket: lienKet || '', da_doc: false, luc: now() });
          var tk = kho.theoId('TaiKhoan', tkId);
          if (tk) kho.them('HangDoiEmail', { id: id('em'), thong_bao_id: tb.id, den: tk.email, tieu_de: '[Cổng việc làm] ' + tieuDe, noi_dung: noiDung, lien_ket: lienKet || '', da_gui: false, luc: now() });
        });
      },
      cuaToi: function () {
        var tk = yeuCau();
        return kho.loc('ThongBao', function (t) { return t.nguoi_nhan === tk.id; }).sort(function (a, b) { return b.luc - a.luc; });
      },
      soChuaDoc: function () {
        var tk = nguoiDungHienTai();
        if (!tk) return 0;
        return kho.loc('ThongBao', function (t) { return t.nguoi_nhan === tk.id && !t.da_doc; }).length;
      },
      danhDauDaDoc: function (tbId) {
        var tk = yeuCau();
        kho.giaoDich(function () {
          kho.loc('ThongBao', function (t) { return t.nguoi_nhan === tk.id && (!tbId || t.id === tbId); }).forEach(function (t) { t.da_doc = true; });
        });
      },
      // Tác vụ nền: lấy thư trong hàng đợi gửi qua Dịch vụ Email (bản thật chạy mỗi 30 giây)
      xuLyHangDoiEmail: function () {
        var cho = kho.loc('HangDoiEmail', function (e) { return !e.da_gui; });
        if (!cho.length) return 0;
        kho.giaoDich(function () { cho.forEach(function (e) { email.gui(e); }); });
        return cho.length;
      },
      hopThu: function () { return kho.tatCa('HangDoiEmail').slice().sort(function (a, b) { return b.luc - a.luc; }); }
    };
    function nhaTuyenDungCuaCongTy(congTyId) {
      return kho.loc('NhaTuyenDung', function (n) { return n.cong_ty_id === congTyId; }).map(function (n) { return n.tai_khoan_id; });
    }

    // ---------- Hệ thống con Tài khoản & phân quyền (UC01, UC01.1, UC02, UC15) ----------
    var KIEU_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function kiemTraMatKhau(mk) {
      if (!mk || mk.length < 8 || !/[A-Za-z]/.test(mk) || !/[0-9]/.test(mk)) loi('Mật khẩu tối thiểu 8 ký tự, có cả chữ và số (NF5).', 'MAT_KHAU_YEU');
    }
    function guiLienKetXacThuc(tk, datMatKhau) {
      tk.ma_xac_thuc = id('xt');
      tk.can_dat_mat_khau = !!datMatKhau;
      kho.them('HangDoiEmail', { id: id('em'), den: tk.email,
        tieu_de: datMatKhau ? '[Cổng việc làm] Đặt mật khẩu cho tài khoản mới' : '[Cổng việc làm] Kích hoạt tài khoản',
        noi_dung: 'Chào ' + tk.ho_ten + ', bấm liên kết dưới đây để ' + (datMatKhau ? 'đặt mật khẩu lần đầu.' : 'kích hoạt tài khoản.'),
        lien_ket: '#/xac-thuc/' + tk.ma_xac_thuc, da_gui: false, luc: now() });
    }

    var TaiKhoan = {
      hienTai: nguoiDungHienTai,
      hoSoVaiTro: function (tk) {
        tk = tk || nguoiDungHienTai();
        if (!tk) return null;
        var bang = { UNG_VIEN: 'UngVien', NHA_TUYEN_DUNG: 'NhaTuyenDung', CAN_BO: 'CanBo' }[tk.vai_tro];
        return bang ? kho.theoId(bang, tk.id, 'tai_khoan_id') : { ho_ten: tk.ho_ten };
      },
      // UC01 Đăng ký tài khoản (Ứng viên hoặc Nhà tuyển dụng)
      dangKy: function (dl) {
        return kho.giaoDich(function () {
          var loai = dl.loai === 'NHA_TUYEN_DUNG' ? 'NHA_TUYEN_DUNG' : 'UNG_VIEN';
          if (!dl.ho_ten || !dl.email || !dl.mat_khau) loi('Vui lòng nhập đủ họ tên, email và mật khẩu.');
          var emailChuan = dl.email.trim().toLowerCase();
          if (!KIEU_EMAIL.test(emailChuan)) loi('Email không đúng định dạng.');
          kiemTraMatKhau(dl.mat_khau);
          if (dl.mat_khau !== dl.nhap_lai) loi('Hai lần nhập mật khẩu không khớp.');
          if (!dl.dong_y) loi('Bạn cần đồng ý điều khoản sử dụng và chính sách xử lý dữ liệu cá nhân.');
          if (kho.tim('TaiKhoan', function (t) { return t.email === emailChuan; })) loi('Email này đã được dùng cho một tài khoản khác.', 'TRUNG_EMAIL');
          var tk = kho.them('TaiKhoan', { id: id('tk'), email: emailChuan, ho_ten: dl.ho_ten.trim(), vai_tro: loai, mat_khau_bam: App.bamMatKhau(dl.mat_khau),
            trang_thai: 'CHUA_XAC_THUC', so_lan_sai: 0, khoa_den: null, tao_luc: now(), dang_nhap_cuoi: null });
          if (loai === 'UNG_VIEN') {
            kho.them('UngVien', { tai_khoan_id: tk.id, ho_ten: tk.ho_ten, ma_sv: dl.ma_sv || '', nganh_hoc: '', nam_tot_nghiep: null, sdt: '',
              gioi_thieu: '', hoc_van: '', kinh_nghiem: '', ky_nang: [], vi_tri_mong_muon: '', dia_diem_mong_muon: '', dong_y_luc: now(), cap_nhat: now() });
          } else {
            if (!dl.ten_cong_ty || !dl.ma_so_thue) loi('Nhà tuyển dụng cần nhập tên công ty và mã số thuế.');
            if (!/^\d{10}(\d{3})?$/.test(dl.ma_so_thue)) loi('Mã số thuế gồm 10 hoặc 13 chữ số.');
            // BR13: mã số thuế đã có thì gắn vào công ty đó
            var ct = kho.tim('CongTy', function (c) { return c.ma_so_thue === dl.ma_so_thue; });
            if (!ct) {
              ct = kho.them('CongTy', { id: id('ct'), ten: dl.ten_cong_ty.trim(), ma_so_thue: dl.ma_so_thue, dia_chi: '', linh_vuc: '', quy_mo: '', website: '',
                gioi_thieu: '', trang_thai_duyet: 'CHO_DUYET', tao_luc: now() });
            }
            kho.them('NhaTuyenDung', { tai_khoan_id: tk.id, cong_ty_id: ct.id, ho_ten: tk.ho_ten, chuc_vu: dl.chuc_vu || '', sdt: '', trang_thai_duyet: 'CHO_DUYET', tao_luc: now() });
          }
          guiLienKetXacThuc(tk, false); // UC01.1 Xác thực email
          return tk;
        });
      },
      // UC01.1 Xác thực email (và đặt mật khẩu lần đầu cho tài khoản do Quản trị viên tạo)
      xacThucEmail: function (ma, matKhauMoi) {
        return kho.giaoDich(function () {
          var tk = kho.tim('TaiKhoan', function (t) { return t.ma_xac_thuc === ma; });
          if (!tk) loi('Liên kết xác thực không hợp lệ hoặc đã được dùng.');
          if (tk.can_dat_mat_khau) { kiemTraMatKhau(matKhauMoi); tk.mat_khau_bam = App.bamMatKhau(matKhauMoi); }
          tk.trang_thai = 'HOAT_DONG';
          tk.ma_xac_thuc = null; tk.can_dat_mat_khau = false;
          return tk;
        });
      },
      timTheoMaXacThuc: function (ma) { return kho.tim('TaiKhoan', function (t) { return t.ma_xac_thuc === ma; }); },
      guiLaiXacThuc: function (emailNhap) {
        kho.giaoDich(function () {
          var tk = kho.tim('TaiKhoan', function (t) { return t.email === String(emailNhap).trim().toLowerCase(); });
          if (tk && tk.trang_thai === 'CHUA_XAC_THUC') guiLienKetXacThuc(tk, tk.can_dat_mat_khau);
        });
      },
      // UC02 Đăng nhập (NF5: tạm khoá 15 phút sau 5 lần sai liên tiếp)
      dangNhap: function (emailNhap, matKhau) {
        var kq = null, loiGap = null;
        kho.giaoDich(function () {
          var tk = kho.tim('TaiKhoan', function (t) { return t.email === String(emailNhap || '').trim().toLowerCase(); });
          if (!tk) { loiGap = new LoiNghiepVu('Email hoặc mật khẩu không đúng.', 'SAI'); return; }
          if (tk.trang_thai === 'TAM_KHOA') {
            if (tk.khoa_den > now()) { loiGap = new LoiNghiepVu('Tài khoản đang tạm khoá do đăng nhập sai nhiều lần. Thử lại sau ' + Math.ceil((tk.khoa_den - now()) / 60000) + ' phút.', 'TAM_KHOA'); return; }
            tk.trang_thai = 'HOAT_DONG'; tk.so_lan_sai = 0; tk.khoa_den = null;
          }
          if (tk.trang_thai === 'VO_HIEU') { loiGap = new LoiNghiepVu('Tài khoản đã bị vô hiệu hoá. Liên hệ Quản trị viên.', 'VO_HIEU'); return; }
          if (tk.mat_khau_bam !== App.bamMatKhau(matKhau || '')) {
            tk.so_lan_sai += 1;
            if (tk.so_lan_sai >= 5) {
              tk.trang_thai = 'TAM_KHOA'; tk.khoa_den = now() + 15 * 60000;
              kho.them('NhatKy', { id: id('nk'), ai: 'HE_THONG', hanh_dong: 'TAM_KHOA_TAI_KHOAN', doi_tuong: tk.id, chi_tiet: 'Sai mật khẩu 5 lần liên tiếp: ' + tk.email, luc: now() });
              loiGap = new LoiNghiepVu('Sai mật khẩu 5 lần liên tiếp. Tài khoản bị tạm khoá 15 phút.', 'TAM_KHOA');
            } else {
              loiGap = new LoiNghiepVu('Email hoặc mật khẩu không đúng. Còn ' + (5 - tk.so_lan_sai) + ' lần thử trước khi bị tạm khoá.', 'SAI');
            }
            return;
          }
          if (tk.trang_thai === 'CHUA_XAC_THUC') { loiGap = new LoiNghiepVu('Tài khoản chưa xác thực email. Mở hộp thư để kích hoạt.', 'CHUA_XAC_THUC'); return; }
          tk.so_lan_sai = 0; tk.dang_nhap_cuoi = now();
          phienStorage.setItem(KHOA_PHIEN, tk.id);
          phienStorage.removeItem(KHOA_CHAT);
          kq = tk;
        });
        if (loiGap) throw loiGap;
        return kq;
      },
      dangXuat: function () { phienStorage.removeItem(KHOA_PHIEN); phienStorage.removeItem(KHOA_CHAT); },
      trangChuTheoVaiTro: function (tk) {
        return { UNG_VIEN: '#/', NHA_TUYEN_DUNG: '#/ntd/tin', CAN_BO: '#/can-bo/duyet', QUAN_TRI: '#/qtv/tai-khoan' }[tk.vai_tro] || '#/';
      }
    };

    // ---------- UC15 Quản lý tài khoản người dùng ----------
    var QuanTri = {
      dsTaiKhoan: function (loc) {
        yeuCau('QUAN_TRI');
        loc = loc || {};
        var tu = boDau(loc.tu_khoa || '');
        return kho.loc('TaiKhoan', function (t) {
          return (!loc.vai_tro || t.vai_tro === loc.vai_tro) && (!loc.trang_thai || t.trang_thai === loc.trang_thai) &&
            (!tu || boDau(t.email + ' ' + t.ho_ten).indexOf(tu) >= 0);
        }).sort(function (a, b) { return b.tao_luc - a.tao_luc; });
      },
      taoTaiKhoan: function (dl) {
        yeuCau('QUAN_TRI');
        return kho.giaoDich(function () {
          if (!dl.ho_ten || !dl.email) loi('Vui lòng nhập họ tên và email.');
          var e = dl.email.trim().toLowerCase();
          if (!KIEU_EMAIL.test(e)) loi('Email không đúng định dạng.');
          if (['CAN_BO', 'QUAN_TRI'].indexOf(dl.vai_tro) < 0) loi('Chỉ tạo được tài khoản Cán bộ hoặc Quản trị viên.');
          if (kho.tim('TaiKhoan', function (t) { return t.email === e; })) loi('Email này đã được dùng.', 'TRUNG_EMAIL');
          var tk = kho.them('TaiKhoan', { id: id('tk'), email: e, ho_ten: dl.ho_ten.trim(), vai_tro: dl.vai_tro, mat_khau_bam: null,
            trang_thai: 'CHUA_XAC_THUC', so_lan_sai: 0, khoa_den: null, tao_luc: now(), dang_nhap_cuoi: null });
          if (dl.vai_tro === 'CAN_BO') kho.them('CanBo', { tai_khoan_id: tk.id, ho_ten: tk.ho_ten, don_vi: dl.don_vi || '' });
          guiLienKetXacThuc(tk, true);
          ghiNhatKy('TAO_TAI_KHOAN', tk.id, 'Tạo tài khoản ' + NHAN.vaiTro[tk.vai_tro] + ' ' + e);
          return tk;
        });
      },
      doiTrangThai: function (tkId, trangThaiMoi) {
        var toi = yeuCau('QUAN_TRI');
        return kho.giaoDich(function () {
          var tk = kho.theoId('TaiKhoan', tkId);
          if (!tk) loi('Không tìm thấy tài khoản.');
          if (['HOAT_DONG', 'VO_HIEU'].indexOf(trangThaiMoi) < 0) loi('Trạng thái không hợp lệ.');
          // BR14: không tự khoá mình, luôn còn ít nhất một Quản trị viên hoạt động
          if (tk.id === toi.id && trangThaiMoi !== 'HOAT_DONG') loi('Quản trị viên không thể tự khoá tài khoản của chính mình (BR14).');
          if (tk.vai_tro === 'QUAN_TRI' && trangThaiMoi === 'VO_HIEU') {
            var conLai = kho.loc('TaiKhoan', function (t) { return t.vai_tro === 'QUAN_TRI' && t.trang_thai === 'HOAT_DONG' && t.id !== tk.id; });
            if (!conLai.length) loi('Hệ thống phải còn ít nhất một Quản trị viên hoạt động (BR14).');
          }
          tk.trang_thai = trangThaiMoi;
          if (trangThaiMoi === 'HOAT_DONG') { tk.so_lan_sai = 0; tk.khoa_den = null; }
          ghiNhatKy(trangThaiMoi === 'VO_HIEU' ? 'VO_HIEU_TAI_KHOAN' : 'MO_KHOA_TAI_KHOAN', tk.id, (trangThaiMoi === 'VO_HIEU' ? 'Vô hiệu hoá ' : 'Mở khoá ') + tk.email);
          ThongBao.gui([tk.id], trangThaiMoi === 'VO_HIEU' ? 'Tài khoản bị vô hiệu hoá' : 'Tài khoản đã được mở khoá', 'Quản trị viên đã cập nhật trạng thái tài khoản của bạn.');
          return tk;
        });
      },
      nhatKy: function () {
        yeuCau('QUAN_TRI', 'CAN_BO');
        return kho.tatCa('NhatKy').slice().sort(function (a, b) { return b.luc - a.luc; }).map(function (n) { return Object.assign({}, n, { ten_nguoi: tenNguoi(n.ai) }); });
      }
    };

    // ---------- Hệ thống con Hồ sơ ứng viên (UC03, UC03.1, UC03.2) ----------
    var HoSo = {
      cuaToi: function () { var tk = yeuCau('UNG_VIEN'); return kho.theoId('UngVien', tk.id, 'tai_khoan_id'); },
      capNhat: function (dl) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          var uv = kho.theoId('UngVien', tk.id, 'tai_khoan_id');
          if (!dl.ho_ten || !dl.ho_ten.trim()) loi('Họ tên không được để trống.');
          if (dl.sdt && !/^0\d{9}$/.test(dl.sdt)) loi('Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.');
          if (dl.nam_tot_nghiep && (dl.nam_tot_nghiep < 2000 || dl.nam_tot_nghiep > 2040)) loi('Năm tốt nghiệp không hợp lệ.');
          ['ho_ten', 'ma_sv', 'nganh_hoc', 'sdt', 'gioi_thieu', 'hoc_van', 'kinh_nghiem', 'vi_tri_mong_muon', 'dia_diem_mong_muon'].forEach(function (k) {
            if (dl[k] !== undefined) uv[k] = String(dl[k]).trim();
          });
          if (dl.nam_tot_nghiep !== undefined) uv.nam_tot_nghiep = dl.nam_tot_nghiep ? Number(dl.nam_tot_nghiep) : null;
          if (dl.ky_nang) uv.ky_nang = dl.ky_nang.filter(function (k) { return App.DanhMuc.kyNang.indexOf(k) >= 0; });
          uv.cap_nhat = now();
          tk.ho_ten = uv.ho_ten;
          return uv;
        });
      },
      dsCV: function () {
        var tk = yeuCau('UNG_VIEN');
        return kho.loc('HoSoCV', function (c) { return c.ung_vien_id === tk.id; }).sort(function (a, b) { return (b.mac_dinh - a.mac_dinh) || (b.cap_nhat - a.cap_nhat); });
      },
      _themCV: function (tk, cv) {
        var hienCo = kho.loc('HoSoCV', function (c) { return c.ung_vien_id === tk.id; });
        if (hienCo.length >= 5) loi('Mỗi ứng viên có tối đa 5 CV (BR11). Hãy xoá bớt CV cũ.', 'QUA_5_CV');
        if (!cv.ten || !cv.ten.trim()) loi('Vui lòng đặt tên cho CV.');
        cv.id = id('cv'); cv.ung_vien_id = tk.id; cv.mac_dinh = hienCo.length === 0; cv.cap_nhat = now();
        return kho.them('HoSoCV', cv);
      },
      // UC03.1 Tạo CV từ mẫu
      taoCVTuMau: function (ten, mauId) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          var mau = App.DanhMuc.mauCV.find(function (m) { return m.id === mauId; });
          if (!mau) loi('Vui lòng chọn mẫu CV.');
          return HoSo._themCV(tk, { ten: ten, nguon: 'MAU', mau_id: mauId, ten_tep: boDau(ten).replace(/[^a-z0-9]+/g, '-') + '.pdf', kich_thuoc: 150000 });
        });
      },
      // UC03.2 Tải CV lên (PDF, tối đa 5 MB)
      taiCVLen: function (ten, tep) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          if (!tep || !tep.ten) loi('Vui lòng chọn tệp CV.');
          if (!/\.pdf$/i.test(tep.ten) && tep.loai !== 'application/pdf') loi('CV phải là tệp PDF.', 'SAI_DINH_DANG');
          if (tep.kich_thuoc > 5 * 1024 * 1024) loi('Tệp CV tối đa 5 MB.', 'QUA_DUNG_LUONG');
          return HoSo._themCV(tk, { ten: ten || tep.ten.replace(/\.pdf$/i, ''), nguon: 'TAI_LEN', ten_tep: tep.ten, kich_thuoc: tep.kich_thuoc });
        });
      },
      datMacDinh: function (cvId) {
        var tk = yeuCau('UNG_VIEN');
        kho.giaoDich(function () {
          var cv = kho.theoId('HoSoCV', cvId);
          if (!cv || cv.ung_vien_id !== tk.id) loi('Không tìm thấy CV.');
          kho.loc('HoSoCV', function (c) { return c.ung_vien_id === tk.id; }).forEach(function (c) { c.mac_dinh = c.id === cvId; });
        });
      },
      xoaCV: function (cvId) {
        var tk = yeuCau('UNG_VIEN');
        kho.giaoDich(function () {
          var cv = kho.theoId('HoSoCV', cvId);
          if (!cv || cv.ung_vien_id !== tk.id) loi('Không tìm thấy CV.');
          var dangDung = kho.tim('DonUngTuyen', function (d) { return d.cv_id === cvId && DON_KET_THUC.indexOf(d.trang_thai) < 0; });
          if (dangDung) loi('Không xoá được CV đang gắn với đơn ứng tuyển chưa kết thúc (BR11).', 'CV_DANG_DUNG');
          kho.xoa('HoSoCV', function (c) { return c.id === cvId; });
          if (cv.mac_dinh) {
            var khac = kho.tim('HoSoCV', function (c) { return c.ung_vien_id === tk.id; });
            if (khac) khac.mac_dinh = true;
          }
        });
      }
    };

    // ---------- Hệ thống con Tuyển dụng (UC04, UC04.1, UC04.2, UC05, UC08, UC09, UC11) ----------
    function capNhatHetHan() {
      var het = kho.loc('TinTuyenDung', function (t) { return t.trang_thai === 'DANG_TUYEN' && t.han_nop < now(); });
      if (het.length) kho.giaoDich(function () { het.forEach(function (t) { t.trang_thai = 'HET_HAN'; }); });
    }
    function congKhai(t) { // BR4
      var ct = kho.theoId('CongTy', t.cong_ty_id);
      return t.trang_thai === 'DANG_TUYEN' && t.han_nop >= now() && ct && ct.trang_thai_duyet === 'DA_DUYET';
    }
    function kemCongTy(t) { return Object.assign({}, t, { cong_ty: kho.theoId('CongTy', t.cong_ty_id) }); }
    function ntdHienTai() {
      var tk = yeuCau('NHA_TUYEN_DUNG');
      return kho.theoId('NhaTuyenDung', tk.id, 'tai_khoan_id');
    }
    function tinCuaToi(tinId) { // BR3: chỉ thao tác trên tin của công ty mình
      var ntd = ntdHienTai();
      var t = kho.theoId('TinTuyenDung', tinId);
      if (!t || t.cong_ty_id !== ntd.cong_ty_id) loi('Tin này không thuộc công ty của bạn.', 'KHONG_CO_QUYEN');
      return t;
    }
    function ghiLichSuTin(t, moi, ghiChu) {
      t.lich_su = t.lich_su || [];
      var tk = nguoiDungHienTai();
      t.lich_su.push({ cu: t.trang_thai, moi: moi, nguoi: tk ? tk.id : 'HE_THONG', luc: now(), ghi_chu: ghiChu || '' });
      t.trang_thai = moi;
    }
    function kiemTraNoiDungTin(dl) {
      ['tieu_de', 'nganh', 'mo_ta', 'yeu_cau', 'dia_diem', 'hinh_thuc', 'cap_bac', 'han_nop'].forEach(function (k) {
        if (!dl[k]) loi('Vui lòng nhập đủ các trường bắt buộc (thiếu: ' + k.replace('_', ' ') + ').');
      });
      if (!(dl.so_luong > 0)) loi('Số lượng cần tuyển phải lớn hơn 0.');
      var coLuong = dl.luong_min != null || dl.luong_max != null;
      if (coLuong) {
        if (dl.luong_min == null || dl.luong_max == null) loi('Nhập cả lương tối thiểu và tối đa, hoặc chọn "Thoả thuận".');
        if (Number(dl.luong_min) > Number(dl.luong_max)) loi('Lương tối thiểu không được lớn hơn lương tối đa (BR10).', 'BR10');
      }
    }
    function kiemTraHanNop(han) { // BR10
      if (han < now() + NGAY) loi('Hạn nộp phải sau ngày gửi duyệt ít nhất 1 ngày (BR10).', 'BR10');
      if (han > now() + 90 * NGAY) loi('Hạn nộp không được quá 90 ngày kể từ ngày gửi duyệt (BR10).', 'BR10');
    }
    function kiemTraDuocGuiDuyet(ntd) { // BR8
      var ct = kho.theoId('CongTy', ntd.cong_ty_id);
      if (!ct || ct.trang_thai_duyet !== 'DA_DUYET' || ntd.trang_thai_duyet !== 'DA_DUYET') loi('Công ty hoặc tài khoản nhà tuyển dụng chưa được Cán bộ duyệt nên chưa gửi tin đi duyệt được (BR8).', 'BR8');
    }

    var TuyenDung = {
      // UC04 Tìm kiếm việc làm + UC04.1 Lọc nâng cao
      timKiem: function (loc) {
        capNhatHetHan();
        loc = loc || {};
        var tuKhoa = tachTu(loc.tu_khoa).filter(function (w) { return TU_DUNG.indexOf(w) < 0; });
        var kq = kho.loc('TinTuyenDung', congKhai).map(function (t) {
          var ct = kho.theoId('CongTy', t.cong_ty_id);
          // So khớp theo từ (không theo chuỗi con) để "java" không khớp "javascript"
          var chu = tachTu([t.tieu_de, ct.ten, t.ky_nang.join(' '), t.nganh].join(' '));
          var tieuDe = tachTu(t.tieu_de + ' ' + t.ky_nang.join(' '));
          var coTu = function (ds, w) { return ds.some(function (x) { return x === w || (w.length >= 5 && x.indexOf(w) === 0); }); };
          var diem = 0, khop = true;
          tuKhoa.forEach(function (w) {
            if (!coTu(chu, w)) khop = false;
            else diem += coTu(tieuDe, w) ? 2 : 1;
          });
          return { tin: t, diem: diem, khop: khop };
        }).filter(function (x) {
          var t = x.tin;
          if (!x.khop) return false;
          if (loc.nganh && t.nganh !== loc.nganh) return false;
          if (loc.dia_diem && t.dia_diem !== loc.dia_diem) return false;
          if (loc.hinh_thuc && t.hinh_thuc !== loc.hinh_thuc) return false;
          if (loc.cap_bac && t.cap_bac !== loc.cap_bac) return false;
          if (loc.luong_tu && !(t.luong_max != null && t.luong_max >= Number(loc.luong_tu))) return false;
          if (loc.ky_nang && loc.ky_nang.length && !loc.ky_nang.every(function (k) { return t.ky_nang.indexOf(k) >= 0; })) return false;
          return true;
        });
        var sx = loc.sap_xep || 'PHU_HOP';
        kq.sort(function (a, b) {
          if (sx === 'LUONG') return (b.tin.luong_max || 0) - (a.tin.luong_max || 0);
          if (sx === 'HAN_NOP') return a.tin.han_nop - b.tin.han_nop;
          if (sx === 'PHU_HOP' && b.diem !== a.diem) return b.diem - a.diem;
          return (b.tin.ngay_duyet || 0) - (a.tin.ngay_duyet || 0);
        });
        var moiTrang = loc.moi_trang || 20, trang = loc.trang || 1;
        return { tong: kq.length, trang: trang, so_trang: Math.max(1, Math.ceil(kq.length / moiTrang)),
          ds: kq.slice((trang - 1) * moiTrang, trang * moiTrang).map(function (x) { return kemCongTy(x.tin); }) };
      },
      // UC05 Xem chi tiết tin tuyển dụng
      chiTiet: function (tinId) {
        capNhatHetHan();
        var t = kho.theoId('TinTuyenDung', tinId);
        if (!t) loi('Không tìm thấy tin tuyển dụng.', 'KHONG_TIM_THAY');
        var tk = nguoiDungHienTai();
        var laChuTin = tk && tk.vai_tro === 'NHA_TUYEN_DUNG' && (kho.theoId('NhaTuyenDung', tk.id, 'tai_khoan_id') || {}).cong_ty_id === t.cong_ty_id;
        var laCanBo = tk && tk.vai_tro === 'CAN_BO';
        if (!congKhai(t) && !laChuTin && !laCanBo) loi('Tin này không còn hiển thị (đã hết hạn, đã đóng hoặc chưa được duyệt).', 'KHONG_CONG_KHAI');
        var tuongTu = kho.loc('TinTuyenDung', function (x) { return x.id !== t.id && x.nganh === t.nganh && congKhai(x); }).slice(0, 5).map(kemCongTy);
        return { tin: kemCongTy(t), cong_khai: congKhai(t), tuong_tu: tuongTu, so_ngay_con: Math.ceil((t.han_nop - now()) / NGAY) };
      },
      // UC04.2 Lưu tin
      daLuu: function (tinId) {
        var tk = nguoiDungHienTai();
        return !!(tk && kho.tim('TinDaLuu', function (s) { return s.ung_vien_id === tk.id && s.tin_id === tinId; }));
      },
      batTatLuuTin: function (tinId) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          if (TuyenDung.daLuu(tinId)) { kho.xoa('TinDaLuu', function (s) { return s.ung_vien_id === tk.id && s.tin_id === tinId; }); return false; }
          kho.them('TinDaLuu', { ung_vien_id: tk.id, tin_id: tinId, luc: now() });
          return true;
        });
      },
      dsTinDaLuu: function () {
        var tk = yeuCau('UNG_VIEN');
        return kho.loc('TinDaLuu', function (s) { return s.ung_vien_id === tk.id; }).sort(function (a, b) { return b.luc - a.luc; })
          .map(function (s) { var t = kho.theoId('TinTuyenDung', s.tin_id); return t ? Object.assign(kemCongTy(t), { con_hien_thi: congKhai(t) }) : null; }).filter(Boolean);
      },
      dsCongTy: function () { return kho.loc('CongTy', function (c) { return c.trang_thai_duyet === 'DA_DUYET'; }); },
      congTy: function (ctId) { return kho.theoId('CongTy', ctId); },

      // UC08 Quản lý hồ sơ công ty
      congTyCuaToi: function () { var ntd = ntdHienTai(); return { cong_ty: kho.theoId('CongTy', ntd.cong_ty_id), ntd: ntd }; },
      capNhatCongTy: function (dl) {
        var ntd = ntdHienTai();
        return kho.giaoDich(function () {
          var ct = kho.theoId('CongTy', ntd.cong_ty_id);
          if (dl.website && !/^https?:\/\/[^\s.]+\.[^\s]+$/.test(dl.website)) loi('Website phải bắt đầu bằng http:// hoặc https://');
          if (dl.logo && (!/\.(png|jpe?g)$/i.test(dl.logo.ten) || dl.logo.kich_thuoc > 2 * 1024 * 1024)) loi('Logo phải là PNG hoặc JPG, không quá 2 MB.');
          ['gioi_thieu', 'dia_chi', 'linh_vuc', 'quy_mo', 'website'].forEach(function (k) { if (dl[k] !== undefined) ct[k] = String(dl[k]).trim(); });
          if (dl.logo) ct.logo = dl.logo.ten;
          ghiNhatKy('SUA_CONG_TY', ct.id, 'Cập nhật hồ sơ công ty ' + ct.ten);
          return ct;
        });
      },

      // UC09 Quản lý tin tuyển dụng
      dsTinCuaToi: function (trangThai) {
        capNhatHetHan();
        var ntd = ntdHienTai();
        return kho.loc('TinTuyenDung', function (t) { return t.cong_ty_id === ntd.cong_ty_id && (!trangThai || t.trang_thai === trangThai); })
          .sort(function (a, b) { return b.tao_luc - a.tao_luc; })
          .map(function (t) {
            var dons = kho.loc('DonUngTuyen', function (d) { return d.tin_id === t.id; });
            return Object.assign({}, t, { tong_don: dons.length, don_moi: dons.filter(function (d) { return !d.da_xem; }).length });
          });
      },
      tinCuaToi: function (tinId) { return tinCuaToi(tinId); },
      // Tạo tin (lưu nháp hoặc gửi duyệt luôn)
      taoTin: function (dl, guiDuyet) {
        var ntd = ntdHienTai();
        return kho.giaoDich(function () {
          kiemTraNoiDungTin(dl);
          if (guiDuyet) { kiemTraDuocGuiDuyet(ntd); kiemTraHanNop(dl.han_nop); }
          var t = kho.them('TinTuyenDung', { id: id('tin'), cong_ty_id: ntd.cong_ty_id, tieu_de: dl.tieu_de.trim(), nganh: dl.nganh, ky_nang: dl.ky_nang || [],
            mo_ta: dl.mo_ta, yeu_cau: dl.yeu_cau, quyen_loi: dl.quyen_loi || '', dia_diem: dl.dia_diem, hinh_thuc: dl.hinh_thuc, cap_bac: dl.cap_bac,
            luong_min: dl.luong_min != null ? Number(dl.luong_min) : null, luong_max: dl.luong_max != null ? Number(dl.luong_max) : null,
            so_luong: Number(dl.so_luong), han_nop: dl.han_nop, trang_thai: 'NHAP', ly_do: null, ngay_duyet: null, tao_luc: now(), nguoi_tao: ntd.tai_khoan_id, lich_su: [] });
          if (guiDuyet) ghiLichSuTin(t, 'CHO_DUYET', 'Gửi duyệt');
          return t;
        });
      },
      // BR9: tin Đang tuyển chỉ sửa được hạn nộp và số lượng
      suaTin: function (tinId, dl) {
        var t0 = tinCuaToi(tinId);
        return kho.giaoDich(function () {
          var t = kho.theoId('TinTuyenDung', t0.id);
          if (t.trang_thai === 'DANG_TUYEN') {
            var thuocTinhKhac = Object.keys(dl).filter(function (k) { return ['han_nop', 'so_luong'].indexOf(k) < 0 && JSON.stringify(dl[k]) !== JSON.stringify(t[k]); });
            if (thuocTinhKhac.length) loi('Tin đang tuyển chỉ được sửa hạn nộp và số lượng cần tuyển. Muốn sửa nội dung khác hãy đóng tin rồi sao chép thành tin mới (BR9).', 'BR9');
            if (dl.han_nop) { kiemTraHanNop(dl.han_nop); t.han_nop = dl.han_nop; }
            if (dl.so_luong) { if (!(dl.so_luong > 0)) loi('Số lượng phải lớn hơn 0.'); t.so_luong = Number(dl.so_luong); }
            ghiNhatKy('SUA_TIN', t.id, 'Sửa hạn nộp/số lượng tin ' + t.tieu_de);
            return t;
          }
          if (['NHAP', 'BI_TU_CHOI'].indexOf(t.trang_thai) < 0) loi('Tin ở trạng thái ' + NHAN.trangThaiTin[t.trang_thai] + ' không sửa được.');
          // Chỉ nhận các trường nội dung: trạng thái, công ty, ngày duyệt không sửa được qua đường này
          var sua = {};
          ['tieu_de', 'nganh', 'ky_nang', 'mo_ta', 'yeu_cau', 'quyen_loi', 'dia_diem', 'hinh_thuc', 'cap_bac', 'luong_min', 'luong_max', 'so_luong', 'han_nop']
            .forEach(function (k) { if (dl[k] !== undefined) sua[k] = dl[k]; });
          kiemTraNoiDungTin(Object.assign({}, t, sua));
          Object.assign(t, sua);
          return t;
        });
      },
      guiDuyetTin: function (tinId) {
        var ntd = ntdHienTai();
        var t0 = tinCuaToi(tinId);
        return kho.giaoDich(function () {
          var t = kho.theoId('TinTuyenDung', t0.id);
          if (['NHAP', 'BI_TU_CHOI'].indexOf(t.trang_thai) < 0) loi('Chỉ gửi duyệt được tin Nháp hoặc Bị từ chối.');
          kiemTraDuocGuiDuyet(ntd);
          kiemTraNoiDungTin(t);
          kiemTraHanNop(t.han_nop);
          t.ly_do = null;
          ghiLichSuTin(t, 'CHO_DUYET', 'Gửi duyệt');
          return t;
        });
      },
      dongTin: function (tinId) {
        var t0 = tinCuaToi(tinId);
        return kho.giaoDich(function () {
          var t = kho.theoId('TinTuyenDung', t0.id);
          if (['DANG_TUYEN', 'HET_HAN'].indexOf(t.trang_thai) < 0) loi('Chỉ đóng được tin Đang tuyển hoặc Hết hạn.');
          ghiLichSuTin(t, 'DA_DONG', 'Nhà tuyển dụng đóng tin');
          ghiNhatKy('DONG_TIN', t.id, 'Đóng tin ' + t.tieu_de);
          return t;
        });
      },
      xoaTin: function (tinId) {
        var t = tinCuaToi(tinId);
        kho.giaoDich(function () {
          if (kho.tim('DonUngTuyen', function (d) { return d.tin_id === t.id; })) loi('Tin đã có đơn ứng tuyển nên không xoá được, chỉ được đóng (BR9).', 'BR9');
          if (['NHAP', 'BI_TU_CHOI'].indexOf(t.trang_thai) < 0) loi('Chỉ xoá được tin Nháp hoặc Bị từ chối.');
          kho.xoa('TinTuyenDung', function (x) { return x.id === t.id; });
        });
      },
      saoChepTin: function (tinId) {
        var t = tinCuaToi(tinId);
        var ntd = ntdHienTai();
        return kho.giaoDich(function () {
          var moi = JSON.parse(JSON.stringify(t));
          Object.assign(moi, { id: id('tin'), tieu_de: t.tieu_de + ' (bản sao)', trang_thai: 'NHAP', ly_do: null, ngay_duyet: null, tao_luc: now(),
            han_nop: now() + 30 * NGAY, nguoi_tao: ntd.tai_khoan_id, lich_su: [] });
          return kho.them('TinTuyenDung', moi);
        });
      }
    };

    // ---------- UC11 Duyệt doanh nghiệp và tin tuyển dụng ----------
    var Duyet = {
      hangCho: function () {
        yeuCau('CAN_BO');
        var cu = function (a, b) { return (a.tao_luc || 0) - (b.tao_luc || 0); };
        return {
          cong_ty: kho.loc('CongTy', function (c) { return c.trang_thai_duyet === 'CHO_DUYET'; }).sort(cu)
            .map(function (c) { return Object.assign({}, c, { nguoi_dang_ky: kho.loc('NhaTuyenDung', function (n) { return n.cong_ty_id === c.id; }) }); }),
          nha_tuyen_dung: kho.loc('NhaTuyenDung', function (n) { return n.trang_thai_duyet === 'CHO_DUYET'; }).sort(cu)
            .map(function (n) { return Object.assign({}, n, { cong_ty: kho.theoId('CongTy', n.cong_ty_id), email: kho.theoId('TaiKhoan', n.tai_khoan_id).email }); }),
          tin: kho.loc('TinTuyenDung', function (t) { return t.trang_thai === 'CHO_DUYET'; }).sort(cu).map(function (t) {
            var k = kemCongTy(t);
            // Gợi ý mức ưu tiên kiểm tra
            var canhBao = [];
            if (t.luong_max && t.luong_max > 50) canhBao.push('Mức lương cao bất thường');
            if (/phí|đặt cọc|nộp tiền/i.test(t.mo_ta + ' ' + t.yeu_cau)) canhBao.push('Có dấu hiệu thu phí ứng viên');
            if (k.cong_ty.trang_thai_duyet !== 'DA_DUYET') canhBao.push('Công ty chưa được duyệt');
            k.canh_bao = canhBao;
            return k;
          }),
          tin_da_xu_ly: kho.loc('TinTuyenDung', function (t) { return t.lich_su && t.lich_su.some(function (l) { return l.cu === 'CHO_DUYET'; }); })
            .sort(function (a, b) { return b.lich_su[b.lich_su.length - 1].luc - a.lich_su[a.lich_su.length - 1].luc; }).slice(0, 10).map(kemCongTy)
        };
      },
      duyetTin: function (tinId) {
        yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          var t = kho.theoId('TinTuyenDung', tinId);
          if (!t || t.trang_thai !== 'CHO_DUYET') loi('Tin không còn ở trạng thái Chờ duyệt.');
          var ct = kho.theoId('CongTy', t.cong_ty_id);
          if (ct.trang_thai_duyet !== 'DA_DUYET') loi('Công ty của tin chưa được duyệt, hãy duyệt công ty trước.');
          if (t.han_nop < now()) loi('Tin đã quá hạn nộp, không duyệt được.');
          ghiLichSuTin(t, 'DANG_TUYEN', 'Duyệt');
          t.ngay_duyet = now(); t.nguoi_duyet = nguoiDungHienTai().id;
          ghiNhatKy('DUYET_TIN', t.id, 'Duyệt tin ' + t.tieu_de);
          ThongBao.gui(nhaTuyenDungCuaCongTy(t.cong_ty_id), 'Tin đã được duyệt', 'Tin "' + t.tieu_de + '" đã được duyệt và đang hiển thị công khai.', '#/ntd/tin');
          return t;
        });
      },
      tuChoiTin: function (tinId, lyDo) {
        yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          if (!lyDo || !lyDo.trim()) loi('Phải nhập lý do khi từ chối (BR12).', 'BR12');
          var t = kho.theoId('TinTuyenDung', tinId);
          if (!t || t.trang_thai !== 'CHO_DUYET') loi('Tin không còn ở trạng thái Chờ duyệt.');
          ghiLichSuTin(t, 'BI_TU_CHOI', lyDo);
          t.ly_do = lyDo.trim();
          ghiNhatKy('TU_CHOI_TIN', t.id, 'Từ chối tin ' + t.tieu_de + ': ' + lyDo);
          ThongBao.gui(nhaTuyenDungCuaCongTy(t.cong_ty_id), 'Tin bị từ chối', 'Tin "' + t.tieu_de + '" bị từ chối. Lý do: ' + lyDo, '#/ntd/tin');
          return t;
        });
      },
      duyetCongTy: function (ctId, dongY, lyDo) {
        yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          var ct = kho.theoId('CongTy', ctId);
          if (!ct || ct.trang_thai_duyet !== 'CHO_DUYET') loi('Công ty không còn ở trạng thái Chờ duyệt.');
          if (!dongY && (!lyDo || !lyDo.trim())) loi('Phải nhập lý do khi từ chối (BR12).', 'BR12');
          ct.trang_thai_duyet = dongY ? 'DA_DUYET' : 'BI_TU_CHOI';
          ct.ly_do = dongY ? null : lyDo.trim();
          ghiNhatKy(dongY ? 'DUYET_CONG_TY' : 'TU_CHOI_CONG_TY', ct.id, (dongY ? 'Duyệt công ty ' : 'Từ chối công ty ') + ct.ten + (dongY ? '' : ': ' + lyDo));
          ThongBao.gui(nhaTuyenDungCuaCongTy(ct.id), dongY ? 'Công ty đã được duyệt' : 'Công ty bị từ chối',
            dongY ? 'Hồ sơ công ty ' + ct.ten + ' đã được duyệt.' : 'Hồ sơ công ty ' + ct.ten + ' bị từ chối. Lý do: ' + lyDo, '#/ntd/cong-ty');
          return ct;
        });
      },
      duyetNhaTuyenDung: function (tkId, dongY, lyDo) {
        yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          var n = kho.theoId('NhaTuyenDung', tkId, 'tai_khoan_id');
          if (!n || n.trang_thai_duyet !== 'CHO_DUYET') loi('Nhà tuyển dụng không còn ở trạng thái Chờ duyệt.');
          if (!dongY && (!lyDo || !lyDo.trim())) loi('Phải nhập lý do khi từ chối (BR12).', 'BR12');
          n.trang_thai_duyet = dongY ? 'DA_DUYET' : 'BI_TU_CHOI';
          ghiNhatKy(dongY ? 'DUYET_NTD' : 'TU_CHOI_NTD', tkId, (dongY ? 'Duyệt nhà tuyển dụng ' : 'Từ chối nhà tuyển dụng ') + n.ho_ten + (dongY ? '' : ': ' + lyDo));
          ThongBao.gui([tkId], dongY ? 'Tài khoản nhà tuyển dụng đã được duyệt' : 'Tài khoản nhà tuyển dụng bị từ chối', dongY ? 'Bạn đã có thể gửi tin đi duyệt.' : 'Lý do: ' + lyDo, '#/ntd/tin');
          return n;
        });
      }
    };

    // ---------- Hệ thống con Ứng tuyển (UC06, UC06.1, UC07, UC07.1, UC10, UC10.1) ----------
    function kemChiTietDon(d) {
      var t = kho.theoId('TinTuyenDung', d.tin_id);
      return Object.assign({}, d, {
        tin: t ? kemCongTy(t) : null,
        cv: kho.theoId('HoSoCV', d.cv_id),
        ung_vien: kho.theoId('UngVien', d.ung_vien_id, 'tai_khoan_id'),
        lich_su: kho.loc('LichSuTrangThaiDon', function (l) { return l.don_id === d.id; }).sort(function (a, b) { return a.luc - b.luc; })
          .map(function (l) { return Object.assign({}, l, { ten_nguoi: tenNguoi(l.nguoi) }); }),
        lich_phong_van: kho.theoId('LichPhongVan', d.id, 'don_id')
      });
    }
    function doiTrangThaiDon(d, moi, loiNhan) {
      kho.them('LichSuTrangThaiDon', { id: id('ls'), don_id: d.id, cu: d.trang_thai, moi: moi, nguoi: nguoiDungHienTai().id, luc: now(), ghi_chu: loiNhan || '' });
      d.trang_thai = moi; d.cap_nhat = now(); d.phien_ban = (d.phien_ban || 1) + 1;
      ghiNhatKy('DOI_TRANG_THAI_DON', d.id, NHAN.trangThaiDon[moi] + ' – đơn ' + d.id);
    }

    var UngTuyen = {
      nhan: NHAN, chuyenDoi: CHUYEN_DOI_DON, mauLoiNhan: MAU_LOI_NHAN,
      // Kiểm tra trước khi mở hộp thoại ứng tuyển (BR1, BR2)
      kiemTra: function (tinId) {
        var tk = nguoiDungHienTai();
        var t = kho.theoId('TinTuyenDung', tinId);
        if (!t || !congKhai(t)) return { duoc: false, ly_do: 'Tin đã hết hạn hoặc không ở trạng thái Đang tuyển nên không nhận đơn (BR2).' };
        if (!tk) return { duoc: false, can_dang_nhap: true, ly_do: 'Đăng nhập bằng tài khoản Ứng viên để ứng tuyển.' };
        if (tk.vai_tro !== 'UNG_VIEN') return { duoc: false, ly_do: 'Chỉ tài khoản Ứng viên mới ứng tuyển được.' };
        var cac = kho.loc('DonUngTuyen', function (d) { return d.ung_vien_id === tk.id && d.tin_id === tinId; });
        var conHieuLuc = cac.find(function (d) { return d.trang_thai !== 'DA_RUT'; });
        if (conHieuLuc) return { duoc: false, don: conHieuLuc, ly_do: 'Bạn đã có đơn còn hiệu lực cho tin này (BR1).' };
        if (cac.length >= 2) return { duoc: false, ly_do: 'Bạn đã rút đơn và nộp lại một lần cho tin này, không nộp thêm được (BR1).' };
        var cvs = kho.loc('HoSoCV', function (c) { return c.ung_vien_id === tk.id; });
        if (!cvs.length) return { duoc: false, can_cv: true, ly_do: 'Bạn chưa có CV nào. Hãy tạo hoặc tải CV lên trong "Hồ sơ của tôi".' };
        return { duoc: true, nop_lai: cac.length === 1, cvs: cvs, cv_mac_dinh: (cvs.find(function (c) { return c.mac_dinh; }) || cvs[0]).id };
      },
      // UC06 Ứng tuyển
      nopDon: function (dl) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          var kt = UngTuyen.kiemTra(dl.tin_id);
          if (!kt.duoc) loi(kt.ly_do, kt.don ? 'BR1' : 'KHONG_NOP_DUOC');
          var cv = kho.theoId('HoSoCV', dl.cv_id);
          if (!cv || cv.ung_vien_id !== tk.id) loi('CV đã chọn không hợp lệ.');
          if (dl.thu_gioi_thieu && dl.thu_gioi_thieu.length > 2000) loi('Thư giới thiệu tối đa 2.000 ký tự.');
          if (!dl.dong_y) loi('Bạn cần tích "Tôi đồng ý chia sẻ hồ sơ và CV với nhà tuyển dụng của tin này" (NF6).', 'CHUA_DONG_Y');
          var t = kho.theoId('TinTuyenDung', dl.tin_id);
          var d = kho.them('DonUngTuyen', { id: id('don'), ung_vien_id: tk.id, tin_id: t.id, cv_id: cv.id, thu_gioi_thieu: (dl.thu_gioi_thieu || '').trim(),
            dong_y_luc: now(), nop_luc: now(), trang_thai: 'DA_NOP', lan_nop: kt.nop_lai ? 2 : 1, da_xem: false, phien_ban: 1, cap_nhat: now() });
          kho.them('LichSuTrangThaiDon', { id: id('ls'), don_id: d.id, cu: null, moi: 'DA_NOP', nguoi: tk.id, luc: now(), ghi_chu: '' });
          ThongBao.gui([tk.id], 'Nộp đơn thành công', 'Bạn đã nộp đơn vào "' + t.tieu_de + '". Mã đơn: ' + d.id + '.', '#/don-cua-toi/' + d.id);
          ThongBao.gui(nhaTuyenDungCuaCongTy(t.cong_ty_id), 'Có đơn ứng tuyển mới', tk.ho_ten + ' vừa nộp đơn vào "' + t.tieu_de + '".', '#/ntd/tin/' + t.id);
          return d;
        });
      },
      // UC07 Theo dõi đơn ứng tuyển
      donCuaToi: function (trangThai) {
        var tk = yeuCau('UNG_VIEN');
        return kho.loc('DonUngTuyen', function (d) { return d.ung_vien_id === tk.id && (!trangThai || d.trang_thai === trangThai); })
          .sort(function (a, b) { return b.nop_luc - a.nop_luc; }).map(kemChiTietDon);
      },
      chiTietDonCuaToi: function (donId) {
        var tk = yeuCau('UNG_VIEN');
        var d = kho.theoId('DonUngTuyen', donId);
        if (!d || d.ung_vien_id !== tk.id) loi('Không tìm thấy đơn.', 'KHONG_TIM_THAY');
        kho.giaoDich(function () { // đánh dấu thông báo liên quan là đã đọc
          kho.loc('ThongBao', function (t) { return t.nguoi_nhan === tk.id && t.lien_ket.indexOf(donId) >= 0; }).forEach(function (t) { t.da_doc = true; });
        });
        var ct = kemChiTietDon(d);
        ct.duoc_rut = ['DA_NOP', 'DANG_XEM_XET'].indexOf(d.trang_thai) >= 0;
        return ct;
      },
      // UC07.1 Rút đơn (BR5, BR6)
      rutDon: function (donId, lyDo) {
        var tk = yeuCau('UNG_VIEN');
        return kho.giaoDich(function () {
          var d = kho.theoId('DonUngTuyen', donId);
          if (!d || d.ung_vien_id !== tk.id) loi('Không tìm thấy đơn.');
          if (['DA_NOP', 'DANG_XEM_XET'].indexOf(d.trang_thai) < 0) loi('Chỉ rút được đơn ở trạng thái Đã nộp hoặc Đang xem xét (BR5).', 'BR5');
          doiTrangThaiDon(d, 'DA_RUT', lyDo || 'Ứng viên rút đơn');
          var t = kho.theoId('TinTuyenDung', d.tin_id);
          ThongBao.gui(nhaTuyenDungCuaCongTy(t.cong_ty_id), 'Ứng viên rút đơn', tk.ho_ten + ' đã rút đơn khỏi "' + t.tieu_de + '".', '#/ntd/tin/' + t.id);
          return d;
        });
      },
      // UC10 Xử lý hồ sơ ứng viên (BR3, BR7)
      dsDonTheoTin: function (tinId, loc) {
        var t = tinCuaToi(tinId);
        loc = loc || {};
        return kho.loc('DonUngTuyen', function (d) {
          if (d.tin_id !== t.id) return false;
          if (loc.trang_thai && d.trang_thai !== loc.trang_thai) return false;
          if (loc.ky_nang) { var uv = kho.theoId('UngVien', d.ung_vien_id, 'tai_khoan_id'); if (uv.ky_nang.indexOf(loc.ky_nang) < 0) return false; }
          return true;
        }).sort(function (a, b) { return b.nop_luc - a.nop_luc; }).map(kemChiTietDon);
      },
      chiTietDonNTD: function (donId) {
        var ntd = ntdHienTai();
        var d = kho.theoId('DonUngTuyen', donId);
        var t = d && kho.theoId('TinTuyenDung', d.tin_id);
        if (!d || t.cong_ty_id !== ntd.cong_ty_id) loi('Bạn chỉ xem được hồ sơ nộp vào tin của công ty mình (BR3).', 'BR3');
        if (!d.da_xem) kho.giaoDich(function () { d.da_xem = true; });
        var ct = kemChiTietDon(d);
        ct.ghi_chu_noi_bo = kho.loc('GhiChuNoiBo', function (g) { return g.don_id === d.id; }).map(function (g) { return Object.assign({}, g, { ten_nguoi: tenNguoi(g.nguoi) }); });
        ct.trang_thai_tiep = CHUYEN_DOI_DON[d.trang_thai].filter(function (s) { return s !== 'DA_RUT'; });
        return ct;
      },
      capNhatTrangThai: function (donId, moi, loiNhan, lich, phienBan) {
        ntdHienTai();
        return kho.giaoDich(function () {
          var d0 = UngTuyen.chiTietDonNTD(donId); // kiểm tra BR3
          var d = kho.theoId('DonUngTuyen', d0.id);
          if (phienBan != null && phienBan !== d.phien_ban) loi('Đơn vừa được người khác cập nhật. Vui lòng tải lại trước khi đổi trạng thái.', 'XUNG_DOT');
          if (d.trang_thai === 'DA_RUT') loi('Ứng viên đã rút đơn này.', 'DA_RUT');
          if (CHUYEN_DOI_DON[d.trang_thai].indexOf(moi) < 0 || moi === 'DA_RUT') {
            loi('Không chuyển được từ "' + NHAN.trangThaiDon[d.trang_thai] + '" sang "' + NHAN.trangThaiDon[moi] + '" (BR7).', 'BR7');
          }
          // UC10.1 Hẹn phỏng vấn
          if (moi === 'MOI_PHONG_VAN') {
            if (!lich || !lich.thoi_gian || !lich.hinh_thuc || !lich.dia_diem) loi('Khi mời phỏng vấn cần nhập thời gian, hình thức và địa điểm hoặc liên kết.');
            if (lich.thoi_gian < now()) loi('Thời gian phỏng vấn phải ở tương lai.');
            kho.xoa('LichPhongVan', function (l) { return l.don_id === d.id; });
            kho.them('LichPhongVan', { don_id: d.id, thoi_gian: lich.thoi_gian, hinh_thuc: lich.hinh_thuc, dia_diem: lich.dia_diem, ghi_chu: lich.ghi_chu || '' });
          }
          doiTrangThaiDon(d, moi, loiNhan);
          var t = kho.theoId('TinTuyenDung', d.tin_id);
          ThongBao.gui([d.ung_vien_id], 'Đơn chuyển sang ' + NHAN.trangThaiDon[moi], 'Đơn "' + t.tieu_de + '": ' + (loiNhan || NHAN.trangThaiDon[moi]) +
            (moi === 'MOI_PHONG_VAN' ? ' Lịch: ' + new Date(lich.thoi_gian).toLocaleString('vi-VN') + ', ' + NHAN.hinhThucPV[lich.hinh_thuc] + ', ' + lich.dia_diem + '.' : ''),
            '#/don-cua-toi/' + d.id);
          return d;
        });
      },
      capNhatHangLoat: function (donIds, moi, loiNhan) {
        var kq = { thanh_cong: 0, loi: [] };
        donIds.forEach(function (dId) {
          try { UngTuyen.capNhatTrangThai(dId, moi, loiNhan); kq.thanh_cong += 1; } catch (e) { kq.loi.push(dId + ': ' + e.message); }
        });
        return kq;
      },
      themGhiChu: function (donId, noiDung) {
        var ntd = ntdHienTai();
        UngTuyen.chiTietDonNTD(donId);
        if (!noiDung || !noiDung.trim()) loi('Ghi chú không được để trống.');
        return kho.giaoDich(function () { return kho.them('GhiChuNoiBo', { id: id('gc'), don_id: donId, noi_dung: noiDung.trim(), nguoi: ntd.tai_khoan_id, luc: now() }); });
      }
    };

    // ---------- Hệ thống con Chatbot (UC12, UC12.1, UC13) ----------
    var MAU_CA_NHAN = [
      { re: /[\w.+-]+@[\w-]+\.[\w.]+/g, ten: 'email' },
      { re: /(\+84|0)(\s?\d){9,10}\b/g, ten: 'số điện thoại' },
      { re: /\b\d{12}\b/g, ten: 'số căn cước' }
    ];
    function locThongTinCaNhan(s) {
      var daAn = [];
      MAU_CA_NHAN.forEach(function (m) {
        s = s.replace(m.re, function () { if (daAn.indexOf(m.ten) < 0) daAn.push(m.ten); return '[đã ẩn]'; });
      });
      return { van_ban: s, da_an: daAn };
    }
    var MAU_DANH_GIA_UNG_VIEN = /(xep hang|cham diem|danh gia (ung vien|cv|ho so)|ung vien nao (tot|gioi|hon)|co (dau|trung tuyen|duoc nhan) khong|nen chon ai|loai ung vien)/;
    var Y_DINH_TIM_VIEC = /(tim viec|tim thuc tap|viec lam|thuc tap|tuyen dung|dang tuyen|co tin|goi y tin|cong viec|tim cho|vi tri nao)/;
    var TU_KHOA_VI_TRI = ['Frontend', 'Backend', 'Kiểm thử', 'Java', 'Python', 'SOC', 'Pentest', 'Kế toán', 'Marketing', 'Mạng', 'Hỗ trợ kỹ thuật', 'DevOps', 'Web'];

    function timTriThuc(cauHoi) {
      var tu = tachTu(cauHoi).filter(function (w) { return TU_DUNG.indexOf(w) < 0; });
      var chuoi = ' ' + boDau(cauHoi) + ' ';
      return kho.loc('TriThucChatbot', function (k) { return k.trang_thai === 'DANG_DUNG'; }).map(function (k) {
        var diem = 0;
        k.tu_khoa.forEach(function (kw) { if (chuoi.indexOf(boDau(kw)) >= 0) diem += 3 * tachTu(kw).length; });
        var mau = tachTu(k.cau_hoi_mau.join(' ') + ' ' + k.chu_de);
        tu.forEach(function (w) { if (mau.indexOf(w) >= 0) diem += 1; });
        k.cau_hoi_mau.forEach(function (q) { if (boDau(q).replace(/[?!.]/g, '').trim() === boDau(cauHoi).replace(/[?!.]/g, '').trim()) diem += 10; });
        return { k: k, diem: diem };
      }).filter(function (x) { return x.diem >= 3; }).sort(function (a, b) { return b.diem - a.diem; }).slice(0, 3).map(function (x) { return x.k; });
    }
    // UC12.1 Gợi ý bộ lọc tìm việc
    function goiYBoLoc(cauHoi) {
      var c = boDau(cauHoi);
      if (!Y_DINH_TIM_VIEC.test(c)) return [];
      var co = { };
      if (/thuc tap/.test(c)) co.hinh_thuc = 'Thực tập';
      else if (/ban thoi gian|part.?time/.test(c)) co.hinh_thuc = 'Bán thời gian';
      else if (/tu xa|remote/.test(c)) co.hinh_thuc = 'Làm từ xa';
      App.DanhMuc.diaDiem.forEach(function (dd) { if (c.indexOf(boDau(dd.replace('TP. ', ''))) >= 0) co.dia_diem = dd; });
      if (/sai gon|hcm/.test(c)) co.dia_diem = 'TP. Hồ Chí Minh';
      var viTri = TU_KHOA_VI_TRI.filter(function (v) { return c.indexOf(boDau(v)) >= 0; });
      if (!viTri.length) {
        if (/attt|an toan thong tin|bao mat/.test(c)) viTri = ['SOC', 'Pentest'];
        else if (/cntt|it\b|cong nghe thong tin|lap trinh/.test(c)) viTri = ['Frontend', 'Kiểm thử', 'Java'];
        else if (/ke toan/.test(c)) viTri = ['Kế toán'];
        else viTri = [''];
      }
      return viTri.map(function (v) {
        var loc = Object.assign({ tu_khoa: v }, co);
        var n = TuyenDung.timKiem(loc).tong;
        var nhan = [co.hinh_thuc === 'Thực tập' ? 'Thực tập' : co.hinh_thuc, v || 'Việc làm phù hợp', co.dia_diem ? 'tại ' + co.dia_diem : ''].filter(Boolean).join(' ');
        return { nhan: nhan, so_tin: n, bo_loc: loc };
      }).filter(function (g) { return g.so_tin > 0; }).slice(0, 3);
    }

    var Chatbot = {
      // UC12 bước 1–2: mở phiên chat
      moPhien: function () {
        var tk = nguoiDungHienTai();
        var pcId = phienStorage.getItem(KHOA_CHAT);
        var pc = pcId && kho.theoId('PhienChat', pcId);
        if (!pc) {
          pc = kho.giaoDich(function () { return kho.them('PhienChat', { id: id('pc'), tai_khoan_id: tk ? tk.id : null, bat_dau: now(), ket_thuc: null }); });
          phienStorage.setItem(KHOA_CHAT, pc.id);
        }
        return { phien: pc, tin_nhan: kho.loc('TinNhan', function (m) { return m.phien_id === pc.id; }) };
      },
      cauHoiGoiY: ['Viết CV thế nào?', 'Tìm thực tập Frontend', 'Chuẩn bị phỏng vấn', 'Mức lương ngành IT'],
      nhatKyLoiNhac: function () { return nhatKyLoiNhac.slice(-10).reverse(); },
      // UC12 bước 3–9: hỏi đáp
      hoi: function (noiDung) {
        var phien = Chatbot.moPhien().phien;
        noiDung = String(noiDung || '').trim();
        if (!noiDung) return Promise.reject(new LoiNghiepVu('Vui lòng nhập câu hỏi.'));
        if (noiDung.length > 500) return Promise.reject(new LoiNghiepVu('Câu hỏi tối đa 500 ký tự.'));
        var loc = locThongTinCaNhan(noiDung);
        var tnNguoi = kho.giaoDich(function () {
          return kho.them('TinNhan', { id: id('tn'), phien_id: phien.id, nguoi_gui: 'NGUOI_DUNG', noi_dung: loc.van_ban, da_an: loc.da_an, nguon: [], luc: now() });
        });
        function traLoi(dl) {
          return kho.giaoDich(function () {
            return kho.them('TinNhan', Object.assign({ id: id('tn'), phien_id: phien.id, nguoi_gui: 'CHATBOT', nguon: [], goi_y: [], luc: now(), danh_gia: 0 }, dl));
          });
        }
        var c = boDau(loc.van_ban);
        // NF8: không nhận xét, xếp hạng hay dự đoán kết quả về ứng viên
        if (MAU_DANH_GIA_UNG_VIEN.test(c)) {
          return Promise.resolve({ hoi: tnNguoi, tra_loi: traLoi({ loai: 'TU_CHOI', noi_dung: 'Mình không đưa ra nhận xét, xếp hạng hay dự đoán kết quả tuyển dụng về ứng viên. Quyết định này thuộc về nhà tuyển dụng. Mình có thể giúp bạn cách viết CV hoặc chuẩn bị phỏng vấn nhé.' }) });
        }
        var triThuc = timTriThuc(loc.van_ban);
        var goiY = goiYBoLoc(loc.van_ban);
        var lichSu = kho.loc('TinNhan', function (m) { return m.phien_id === phien.id && m.id !== tnNguoi.id; }).slice(-10)
          .map(function (m) { return (m.nguoi_gui === 'NGUOI_DUNG' ? 'Người dùng: ' : 'Trợ lý: ') + m.noi_dung.slice(0, 200); });
        var loiNhac = {
          huong_dan: 'Bạn là trợ lý việc làm của Cổng việc làm sinh viên. Chỉ trả lời dựa trên tri thức được cung cấp. Không nhận xét, xếp hạng ứng viên. Trả lời ngắn gọn bằng tiếng Việt.',
          tri_thuc: triThuc.map(function (k) { return { chu_de: k.chu_de, noi_dung: k.noi_dung }; }),
          cau_hoi: loc.van_ban,
          lich_su: lichSu.slice(-5)
        };
        if (!triThuc.length && !goiY.length) {
          // Không có tri thức liên quan: ghi nhận câu hỏi chưa trả lời được để Cán bộ bổ sung (UC13)
          kho.giaoDich(function () { kho.theoId('TinNhan', tnNguoi.id).chua_tra_loi = true; });
          return Promise.resolve({ hoi: tnNguoi, tra_loi: traLoi({ loai: 'KHONG_TRA_LOI_DUOC',
            noi_dung: 'Xin lỗi, mình chưa trả lời được câu này. Bạn thử hỏi cách khác hoặc liên hệ Trung tâm hỗ trợ việc làm.' }) });
        }
        if (!triThuc.length) {
          return Promise.resolve({ hoi: tnNguoi, tra_loi: traLoi({ loai: 'TRA_LOI', noi_dung: 'Mình tìm thấy một số tin đang tuyển phù hợp với nhu cầu của bạn:', nguon: [], nguon_ten: ['Dữ liệu tin tuyển dụng'], goi_y: goiY }) });
        }
        nhatKyLoiNhac.push({ luc: now(), loi_nhac: loiNhac });
        return ai.sinhTraLoi(loiNhac).then(function (vanBan) {
          // Kiểm tra câu trả lời: không rỗng, không chứa đánh giá ứng viên
          if (!vanBan || MAU_DANH_GIA_UNG_VIEN.test(boDau(vanBan))) throw new LoiNghiepVu('Câu trả lời không đạt kiểm tra.', 'AI_LOI');
          return { hoi: tnNguoi, tra_loi: traLoi({ loai: 'TRA_LOI', noi_dung: vanBan, nguon: triThuc.map(function (k) { return k.id; }),
            nguon_ten: triThuc.map(function (k) { return k.chu_de; }), goi_y: goiY }) };
        }, function (e) {
          // NF3: quá 8 giây hoặc lỗi thì báo lịch sự và giữ nguyên câu hỏi để gửi lại
          var tl = traLoi({ loai: e.ma === 'AI_HET_GIO' ? 'HET_GIO' : 'LOI', noi_dung: e.ma === 'AI_HET_GIO' ? 'Dịch vụ AI đang chậm, vui lòng thử lại sau.' : 'Xin lỗi, mình chưa trả lời được câu này. Bạn thử hỏi cách khác hoặc liên hệ Trung tâm hỗ trợ việc làm.', cau_hoi_goc: noiDung });
          return { hoi: tnNguoi, tra_loi: tl };
        });
      },
      danhGia: function (tnId, diem) {
        kho.giaoDich(function () { var m = kho.theoId('TinNhan', tnId); if (m) m.danh_gia = diem; });
      },
      // UC13 Quản lý tri thức chatbot (NF4: có hiệu lực ngay, không cần sửa mã nguồn)
      dsTriThuc: function (loc) {
        yeuCau('CAN_BO');
        loc = loc || {};
        var tu = boDau(loc.tu_khoa || '');
        return kho.loc('TriThucChatbot', function (k) {
          return (!loc.chu_de || k.chu_de === loc.chu_de) && (!tu || boDau(k.chu_de + ' ' + k.cau_hoi_mau.join(' ') + ' ' + k.noi_dung).indexOf(tu) >= 0);
        }).sort(function (a, b) { return b.cap_nhat - a.cap_nhat; }).map(function (k) { return Object.assign({}, k, { ten_nguoi: tenNguoi(k.nguoi_cap_nhat) }); });
      },
      luuTriThuc: function (dl) {
        var tk = yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          var cauHoi = (dl.cau_hoi_mau || []).map(function (q) { return q.trim(); }).filter(Boolean);
          if (!dl.chu_de || !dl.chu_de.trim()) loi('Vui lòng nhập chủ đề.');
          if (!cauHoi.length) loi('Cần ít nhất một câu hỏi mẫu.');
          if (!dl.noi_dung || !dl.noi_dung.trim()) loi('Vui lòng nhập nội dung trả lời.');
          if (dl.noi_dung.length > 3000) loi('Nội dung trả lời tối đa 3.000 ký tự.');
          var trung = kho.tim('TriThucChatbot', function (k) {
            return k.id !== dl.id && k.cau_hoi_mau.some(function (q) { return cauHoi.some(function (c) { return boDau(c) === boDau(q); }); });
          });
          if (trung) loi('Câu hỏi mẫu bị trùng với mục "' + trung.chu_de + '".', 'TRUNG');
          var gt = { chu_de: dl.chu_de.trim(), cau_hoi_mau: cauHoi, noi_dung: dl.noi_dung.trim(),
            tu_khoa: (dl.tu_khoa || []).map(function (x) { return x.trim(); }).filter(Boolean), trang_thai: dl.trang_thai || 'DANG_DUNG', nguoi_cap_nhat: tk.id, cap_nhat: now() };
          var k;
          if (dl.id) { k = kho.theoId('TriThucChatbot', dl.id); if (!k) loi('Không tìm thấy mục tri thức.'); Object.assign(k, gt); }
          else k = kho.them('TriThucChatbot', Object.assign({ id: id('tt') }, gt));
          ghiNhatKy('LUU_TRI_THUC', k.id, 'Lưu tri thức "' + k.chu_de + '"');
          return k;
        });
      },
      doiTrangThaiTriThuc: function (ttId) {
        yeuCau('CAN_BO');
        return kho.giaoDich(function () {
          var k = kho.theoId('TriThucChatbot', ttId);
          k.trang_thai = k.trang_thai === 'DANG_DUNG' ? 'AN' : 'DANG_DUNG';
          k.cap_nhat = now(); k.nguoi_cap_nhat = nguoiDungHienTai().id;
          return k;
        });
      },
      cauHoiChuaTraLoi: function () {
        yeuCau('CAN_BO');
        return kho.loc('TinNhan', function (m) { return m.chua_tra_loi && !m.da_xu_ly; }).sort(function (a, b) { return b.luc - a.luc; });
      },
      danhDauDaXuLy: function (tnId) {
        yeuCau('CAN_BO');
        kho.giaoDich(function () { var m = kho.theoId('TinNhan', tnId); if (m) m.da_xu_ly = true; });
      }
    };

    // ---------- Hệ thống con Thống kê (UC14) ----------
    var ThongKe = {
      tinh: function (loc) {
        yeuCau('CAN_BO');
        capNhatHetHan();
        loc = loc || {};
        var den = loc.den || now(), tu = loc.tu || den - 30 * NGAY;
        var trong = function (t) { return t >= tu && t <= den; };
        var tins = kho.loc('TinTuyenDung', function (t) { return (!loc.nganh || t.nganh === loc.nganh) && (!loc.cong_ty || t.cong_ty_id === loc.cong_ty); });
        var idTin = tins.map(function (t) { return t.id; });
        var dons = kho.loc('DonUngTuyen', function (d) { return idTin.indexOf(d.tin_id) >= 0 && trong(d.nop_luc); });
        var theoNganh = App.DanhMuc.nganhNghe.map(function (n) {
          var tn = tins.filter(function (t) { return t.nganh === n; });
          var ids = tn.map(function (t) { return t.id; });
          return { nganh: n, tin_moi: tn.filter(function (t) { return trong(t.tao_luc); }).length, dang_tuyen: tn.filter(function (t) { return t.trang_thai === 'DANG_TUYEN'; }).length,
            so_don: dons.filter(function (d) { return ids.indexOf(d.tin_id) >= 0; }).length };
        }).filter(function (x) { return !loc.nganh || x.nganh === loc.nganh; });
        var donTheoTT = Object.keys(NHAN.trangThaiDon).map(function (s) { return { trang_thai: s, ten: NHAN.trangThaiDon[s], so: dons.filter(function (d) { return d.trang_thai === s; }).length }; });
        var dat = dons.filter(function (d) { return d.trang_thai === 'DAT'; }).length, khongDat = dons.filter(function (d) { return d.trang_thai === 'KHONG_DAT'; }).length;
        var topCT = kho.tatCa('CongTy').map(function (c) {
          var tc = tins.filter(function (t) { return t.cong_ty_id === c.id; });
          return { ten: c.ten, so_tin: tc.length, dang_tuyen: tc.filter(function (t) { return t.trang_thai === 'DANG_TUYEN'; }).length,
            so_don: dons.filter(function (d) { return tc.some(function (t) { return t.id === d.tin_id; }); }).length };
        }).filter(function (x) { return x.so_tin > 0; }).sort(function (a, b) { return b.so_tin - a.so_tin; }).slice(0, 10);
        var hoi = kho.loc('TinNhan', function (m) { return m.nguoi_gui === 'NGUOI_DUNG' && trong(m.luc); });
        return {
          tu: tu, den: den,
          tin_moi: tins.filter(function (t) { return trong(t.tao_luc); }).length,
          tin_dang_tuyen: tins.filter(function (t) { return t.trang_thai === 'DANG_TUYEN'; }).length,
          tong_don: dons.length,
          ti_le_dat: dat + khongDat ? Math.round(dat * 100 / (dat + khongDat)) : null,
          ung_vien_moi: kho.loc('TaiKhoan', function (t) { return t.vai_tro === 'UNG_VIEN' && trong(t.tao_luc); }).length,
          cau_hoi_chatbot: hoi.length,
          ti_le_chua_tra_loi: hoi.length ? Math.round(hoi.filter(function (m) { return m.chua_tra_loi; }).length * 100 / hoi.length) : 0,
          theo_nganh: theoNganh, don_theo_trang_thai: donTheoTT, top_cong_ty: topCT
        };
      }
    };

    // ---------- Cài đặt mô phỏng cho buổi trình diễn ----------
    var MoPhong = {
      cheDoAI: function () { return kho.caiDat().ai_che_do; },
      datCheDoAI: function (cd) { kho.giaoDich(function () { kho.caiDat().ai_che_do = cd; }); },
      datLaiDuLieu: function () { phienStorage.removeItem(KHOA_PHIEN); phienStorage.removeItem(KHOA_CHAT); nhatKyLoiNhac.length = 0; kho.datLai(); },
      dangNhapNhanh: function (email) { return TaiKhoan.dangNhap(email, 'Demo1234'); }
    };

    return {
      kho: kho, nhan: NHAN, LoiNghiepVu: LoiNghiepVu, boDau: boDau, locThongTinCaNhan: locThongTinCaNhan,
      TaiKhoan: TaiKhoan, QuanTri: QuanTri, HoSo: HoSo, TuyenDung: TuyenDung, Duyet: Duyet, UngTuyen: UngTuyen,
      ThongBao: ThongBao, Chatbot: Chatbot, ThongKe: ThongKe, MoPhong: MoPhong, tenNguoi: tenNguoi
    };
  }

  App.taoHeThong = taoHeThong;
  App.LoiNghiepVu = LoiNghiepVu;
})(typeof window !== 'undefined' ? window : globalThis);
