/*
 * Dữ liệu mẫu (giả lập) cho bản demo. Không dùng thông tin thật của sinh viên hay doanh nghiệp.
 * Ngày tháng tính tương đối theo thời điểm khởi tạo để tin không bao giờ hết hạn khi trình diễn.
 */
(function (root) {
  var App = (root.App = root.App || {});

  App.DanhMuc = {
    nganhNghe: ['Công nghệ thông tin', 'An toàn thông tin', 'Điện tử viễn thông', 'Kế toán', 'Marketing'],
    diaDiem: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng'],
    hinhThuc: ['Toàn thời gian', 'Bán thời gian', 'Thực tập', 'Làm từ xa'],
    capBac: ['Thực tập sinh', 'Mới tốt nghiệp', 'Dưới 1 năm', '1–3 năm'],
    kyNang: ['Java', 'SQL', 'React', 'Node.js', 'HTML/CSS', 'JavaScript', 'Python', 'Kiểm thử', 'Linux',
      'Mạng máy tính', 'Pentest', 'SOC', 'Excel', 'Kế toán thuế', 'Tiếng Anh', 'Giao tiếp', 'SEO', 'Hỗ trợ kỹ thuật'],
    mauCV: [
      { id: 'mau-1', ten: 'Mẫu Cơ bản (1 cột)' },
      { id: 'mau-2', ten: 'Mẫu Hiện đại (2 cột)' },
      { id: 'mau-3', ten: 'Mẫu Kỹ thuật (nhấn mạnh dự án)' }
    ]
  };

  // "Băm" mật khẩu mô phỏng (bản thật dùng bcrypt cost 12, xem 5.3). Chỉ để CSDL không lưu mật khẩu rõ.
  App.bamMatKhau = function (mk) {
    var h = 5381;
    for (var i = 0; i < mk.length; i++) h = ((h << 5) + h + mk.charCodeAt(i)) >>> 0;
    return '$demo$' + h.toString(16);
  };

  App.taoDuLieuMau = function (now) {
    now = now || Date.now();
    var NGAY = 86400000;
    function d(n, gio) { return now + n * NGAY + (gio || 0) * 3600000; }
    function ngay(n) { var t = new Date(d(n)); t.setHours(23, 59, 0, 0); return t.getTime(); }
    var mk = App.bamMatKhau('Demo1234');

    var TaiKhoan = [
      { id: 'tk-uv1', email: 'an.nguyen@sv.demo', ho_ten: 'Nguyễn Văn An', vai_tro: 'UNG_VIEN' },
      { id: 'tk-uv2', email: 'binh.tran@sv.demo', ho_ten: 'Trần Thị Bình', vai_tro: 'UNG_VIEN' },
      { id: 'tk-uv3', email: 'cuong.le@sv.demo', ho_ten: 'Lê Minh Cường', vai_tro: 'UNG_VIEN' },
      { id: 'tk-uv4', email: 'dung.pham@sv.demo', ho_ten: 'Phạm Thu Dung', vai_tro: 'UNG_VIEN' },
      { id: 'tk-ntd1', email: 'hr@saoviet.demo', ho_ten: 'Hoàng Thu Hà', vai_tro: 'NHA_TUYEN_DUNG' },
      { id: 'tk-ntd2', email: 'tuyendung@minhan.demo', ho_ten: 'Đỗ Quang Huy', vai_tro: 'NHA_TUYEN_DUNG' },
      { id: 'tk-ntd3', email: 'hr@huongduong.demo', ho_ten: 'Vũ Thị Lan', vai_tro: 'NHA_TUYEN_DUNG' },
      { id: 'tk-cb1', email: 'canbo@hocvien.demo', ho_ten: 'Ngô Thị Mai', vai_tro: 'CAN_BO' },
      { id: 'tk-qtv1', email: 'admin@hocvien.demo', ho_ten: 'Bùi Văn Nam', vai_tro: 'QUAN_TRI' },
      { id: 'tk-ntd4', email: 'hr@thinhphat.demo', ho_ten: 'Đặng Minh Khoa', vai_tro: 'NHA_TUYEN_DUNG' },
      { id: 'tk-ntd5', email: 'hr@bienxanh.demo', ho_ten: 'Lý Thanh Tâm', vai_tro: 'NHA_TUYEN_DUNG' }
    ].map(function (t, i) {
      return Object.assign(t, { mat_khau_bam: mk, trang_thai: 'HOAT_DONG', so_lan_sai: 0, khoa_den: null,
        tao_luc: d(i < 4 ? -25 + i * 4 : -60 + i), dang_nhap_cuoi: null });
    });
    // Tài khoản ứng viên 3 chưa xác thực email để minh hoạ luồng UC01.1
    TaiKhoan[2].trang_thai = 'CHUA_XAC_THUC';

    var UngVien = [
      { tai_khoan_id: 'tk-uv1', ho_ten: 'Nguyễn Văn An', ma_sv: 'CT060101', nganh_hoc: 'Công nghệ thông tin', nam_tot_nghiep: 2028,
        sdt: '0912345678', gioi_thieu: 'Sinh viên năm 3 ngành CNTT, thích phát triển web và làm việc nhóm.',
        hoc_van: 'Học viện Kỹ thuật mật mã, 2024–2028, GPA 3.2/4', kinh_nghiem: 'Dự án môn học: website bán sách (React, Node.js).',
        ky_nang: ['React', 'JavaScript', 'HTML/CSS', 'Node.js', 'Tiếng Anh'], vi_tri_mong_muon: 'Thực tập Frontend', dia_diem_mong_muon: 'Hà Nội', cap_nhat: d(-5) },
      { tai_khoan_id: 'tk-uv2', ho_ten: 'Trần Thị Bình', ma_sv: 'AT050212', nganh_hoc: 'An toàn thông tin', nam_tot_nghiep: 2026,
        sdt: '0987654321', gioi_thieu: 'Sinh viên năm cuối ATTT, quan tâm SOC và kiểm thử xâm nhập.', hoc_van: 'Học viện Kỹ thuật mật mã, 2022–2026',
        kinh_nghiem: 'CTF cấp trường, giải Ba.', ky_nang: ['Linux', 'Mạng máy tính', 'Pentest', 'Python'], vi_tri_mong_muon: 'Chuyên viên SOC', dia_diem_mong_muon: 'Hà Nội', cap_nhat: d(-10) },
      { tai_khoan_id: 'tk-uv3', ho_ten: 'Lê Minh Cường', ma_sv: 'CT070333', nganh_hoc: 'Công nghệ thông tin', nam_tot_nghiep: 2029,
        sdt: '', gioi_thieu: '', hoc_van: '', kinh_nghiem: '', ky_nang: [], vi_tri_mong_muon: '', dia_diem_mong_muon: '', cap_nhat: d(-1) },
      { tai_khoan_id: 'tk-uv4', ho_ten: 'Phạm Thu Dung', ma_sv: 'DT050444', nganh_hoc: 'Điện tử viễn thông', nam_tot_nghiep: 2026,
        sdt: '0901112233', gioi_thieu: 'Yêu thích kiểm thử phần mềm và tự động hoá.', hoc_van: 'Học viện Kỹ thuật mật mã, 2022–2026',
        kinh_nghiem: 'Thực tập 3 tháng kiểm thử thủ công.', ky_nang: ['Kiểm thử', 'SQL', 'Tiếng Anh'], vi_tri_mong_muon: 'Kiểm thử phần mềm', dia_diem_mong_muon: 'Hà Nội', cap_nhat: d(-3) }
    ];

    var HoSoCV = [
      { id: 'cv-1', ung_vien_id: 'tk-uv1', ten: 'CV Frontend 2026', nguon: 'MAU', mau_id: 'mau-2', ten_tep: 'cv-frontend-2026.pdf', kich_thuoc: 182000, mac_dinh: true, cap_nhat: d(-5) },
      { id: 'cv-2', ung_vien_id: 'tk-uv1', ten: 'CV tiếng Anh', nguon: 'TAI_LEN', ten_tep: 'NguyenVanAn_CV_EN.pdf', kich_thuoc: 420000, mac_dinh: false, cap_nhat: d(-20) },
      { id: 'cv-3', ung_vien_id: 'tk-uv2', ten: 'CV An toàn thông tin', nguon: 'TAI_LEN', ten_tep: 'TranThiBinh_CV.pdf', kich_thuoc: 350000, mac_dinh: true, cap_nhat: d(-10) },
      { id: 'cv-4', ung_vien_id: 'tk-uv4', ten: 'CV Kiểm thử', nguon: 'MAU', mau_id: 'mau-1', ten_tep: 'cv-kiem-thu.pdf', kich_thuoc: 160000, mac_dinh: true, cap_nhat: d(-3) }
    ];

    var CongTy = [
      { id: 'ct-1', ten: 'Công ty Công nghệ Sao Việt', ma_so_thue: '0101234567', dia_chi: '12 Duy Tân, Cầu Giấy, Hà Nội', linh_vuc: 'Phần mềm', quy_mo: '100–499', website: 'https://saoviet.demo', gioi_thieu: 'Phát triển phần mềm doanh nghiệp và ứng dụng web.', trang_thai_duyet: 'DA_DUYET' },
      { id: 'ct-2', ten: 'Công ty Giải pháp Minh An', ma_so_thue: '0107654321', dia_chi: '88 Láng Hạ, Đống Đa, Hà Nội', linh_vuc: 'Kiểm thử và bảo mật', quy_mo: '50–99', website: 'https://minhan.demo', gioi_thieu: 'Dịch vụ kiểm thử phần mềm và an ninh mạng.', trang_thai_duyet: 'DA_DUYET' },
      { id: 'ct-3', ten: 'Công ty Công nghệ Hướng Dương', ma_so_thue: '0312223334', dia_chi: '45 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', linh_vuc: 'Hỗ trợ kỹ thuật', quy_mo: '10–49', website: 'https://huongduong.demo', gioi_thieu: 'Dịch vụ hỗ trợ CNTT cho doanh nghiệp vừa và nhỏ.', trang_thai_duyet: 'CHO_DUYET' },
      { id: 'ct-4', ten: 'Ngân hàng số Thịnh Phát', ma_so_thue: '0109998887', dia_chi: '1 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội', linh_vuc: 'Tài chính', quy_mo: '1000+', website: 'https://thinhphat.demo', gioi_thieu: 'Ngân hàng số cho người trẻ.', trang_thai_duyet: 'DA_DUYET' },
      { id: 'ct-5', ten: 'Công ty Viễn thông Biển Xanh', ma_so_thue: '0401112223', dia_chi: '20 Bạch Đằng, Hải Châu, Đà Nẵng', linh_vuc: 'Viễn thông', quy_mo: '500–999', website: 'https://bienxanh.demo', gioi_thieu: 'Hạ tầng viễn thông miền Trung.', trang_thai_duyet: 'DA_DUYET' }
    ];

    var NhaTuyenDung = [
      { tai_khoan_id: 'tk-ntd1', cong_ty_id: 'ct-1', ho_ten: 'Hoàng Thu Hà', chuc_vu: 'Trưởng nhóm tuyển dụng', sdt: '0241111111', trang_thai_duyet: 'DA_DUYET' },
      { tai_khoan_id: 'tk-ntd2', cong_ty_id: 'ct-2', ho_ten: 'Đỗ Quang Huy', chuc_vu: 'HR', sdt: '0242222222', trang_thai_duyet: 'DA_DUYET' },
      { tai_khoan_id: 'tk-ntd3', cong_ty_id: 'ct-3', ho_ten: 'Vũ Thị Lan', chuc_vu: 'Giám đốc', sdt: '0283333333', trang_thai_duyet: 'CHO_DUYET' },
      { tai_khoan_id: 'tk-ntd4', cong_ty_id: 'ct-4', ho_ten: 'Đặng Minh Khoa', chuc_vu: 'Chuyên viên nhân sự', sdt: '0244444444', trang_thai_duyet: 'DA_DUYET' },
      { tai_khoan_id: 'tk-ntd5', cong_ty_id: 'ct-5', ho_ten: 'Lý Thanh Tâm', chuc_vu: 'Trưởng phòng nhân sự', sdt: '0236555555', trang_thai_duyet: 'DA_DUYET' }
    ];

    var CanBo = [{ tai_khoan_id: 'tk-cb1', ho_ten: 'Ngô Thị Mai', don_vi: 'Trung tâm hỗ trợ sinh viên' }];

    function tin(id, ct, tieu_de, nganh, ky_nang, dia_diem, hinh_thuc, cap_bac, lmin, lmax, han, trang_thai, tao, extra) {
      return Object.assign({ id: id, cong_ty_id: ct, tieu_de: tieu_de, nganh: nganh, ky_nang: ky_nang,
        mo_ta: 'Tham gia đội ' + tieu_de.toLowerCase() + ' của công ty, làm việc cùng người hướng dẫn trong các dự án thật.',
        yeu_cau: 'Sinh viên hoặc mới tốt nghiệp ngành ' + nganh + '. Có kiến thức ' + ky_nang.join(', ') + '. Chủ động, ham học hỏi.',
        quyen_loi: 'Hỗ trợ ' + (lmin ? lmin + '–' + lmax + ' triệu/tháng' : 'theo thoả thuận') + ', có người hướng dẫn, cơ hội lên nhân viên chính thức.',
        dia_diem: dia_diem, hinh_thuc: hinh_thuc, cap_bac: cap_bac, luong_min: lmin, luong_max: lmax, so_luong: 3,
        han_nop: ngay(han), trang_thai: trang_thai, ly_do: null, ngay_duyet: trang_thai === 'DANG_TUYEN' ? d(tao + 1) : null,
        nguoi_tao: ct.replace('ct-', 'tk-ntd'), nguoi_duyet: trang_thai === 'DANG_TUYEN' ? 'tk-cb1' : null,
        tao_luc: d(tao), lich_su: [] }, extra || {});
    }
    var TinTuyenDung = [
      tin('tin-1', 'ct-1', 'Thực tập sinh Frontend', 'Công nghệ thông tin', ['React', 'JavaScript', 'HTML/CSS'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 3, 5, 12, 'DANG_TUYEN', -10),
      tin('tin-2', 'ct-1', 'Lập trình viên Web (Fresher)', 'Công nghệ thông tin', ['React', 'Node.js'], 'Hà Nội', 'Toàn thời gian', 'Mới tốt nghiệp', 8, 12, 25, 'DANG_TUYEN', -8),
      tin('tin-3', 'ct-1', 'Thực tập sinh Java Backend', 'Công nghệ thông tin', ['Java', 'SQL'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 3, 5, 20, 'DANG_TUYEN', -6),
      tin('tin-4', 'ct-2', 'Thực tập sinh Kiểm thử phần mềm', 'Công nghệ thông tin', ['Kiểm thử', 'SQL'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', null, null, 9, 'DANG_TUYEN', -12),
      tin('tin-5', 'ct-2', 'Chuyên viên giám sát an ninh mạng (SOC)', 'An toàn thông tin', ['SOC', 'Linux', 'Mạng máy tính'], 'Hà Nội', 'Toàn thời gian', 'Mới tốt nghiệp', 12, 18, 30, 'DANG_TUYEN', -9),
      tin('tin-6', 'ct-2', 'Thực tập sinh Pentest', 'An toàn thông tin', ['Pentest', 'Linux', 'Python'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 4, 6, 18, 'DANG_TUYEN', -4),
      tin('tin-7', 'ct-4', 'Thực tập sinh Kế toán', 'Kế toán', ['Excel', 'Kế toán thuế'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 3, 4, 15, 'DANG_TUYEN', -7),
      tin('tin-8', 'ct-4', 'Lập trình viên Python (dữ liệu)', 'Công nghệ thông tin', ['Python', 'SQL'], 'TP. Hồ Chí Minh', 'Toàn thời gian', '1–3 năm', 18, 25, 40, 'DANG_TUYEN', -5),
      tin('tin-9', 'ct-4', 'Cộng tác viên Marketing số', 'Marketing', ['SEO', 'Giao tiếp'], 'TP. Hồ Chí Minh', 'Bán thời gian', 'Thực tập sinh', 4, 6, 21, 'DANG_TUYEN', -3),
      tin('tin-10', 'ct-5', 'Kỹ sư mạng viễn thông', 'Điện tử viễn thông', ['Mạng máy tính', 'Linux'], 'Đà Nẵng', 'Toàn thời gian', 'Mới tốt nghiệp', 10, 14, 35, 'DANG_TUYEN', -6),
      tin('tin-11', 'ct-5', 'Nhân viên Hỗ trợ kỹ thuật', 'Điện tử viễn thông', ['Hỗ trợ kỹ thuật', 'Giao tiếp'], 'Đà Nẵng', 'Bán thời gian', 'Dưới 1 năm', 4, 6, 15, 'DANG_TUYEN', -2),
      tin('tin-12', 'ct-1', 'Thực tập sinh Frontend (làm từ xa)', 'Công nghệ thông tin', ['React', 'JavaScript'], 'Hà Nội', 'Làm từ xa', 'Thực tập sinh', 3, 4, 28, 'DANG_TUYEN', -1),
      // Các trạng thái khác của vòng đời tin
      tin('tin-13', 'ct-1', 'Thực tập sinh DevOps', 'Công nghệ thông tin', ['Linux', 'Node.js'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 4, 6, 30, 'CHO_DUYET', -1),
      tin('tin-14', 'ct-2', 'Kỹ sư kiểm thử tự động', 'Công nghệ thông tin', ['Kiểm thử', 'Python'], 'Hà Nội', 'Toàn thời gian', '1–3 năm', 15, 20, 25, 'CHO_DUYET', 0),
      tin('tin-15', 'ct-1', 'Thực tập sinh UI/UX', 'Công nghệ thông tin', ['HTML/CSS'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 3, 4, 20, 'NHAP', 0),
      tin('tin-16', 'ct-2', 'Thực tập sinh Kiểm thử (đợt 1)', 'Công nghệ thông tin', ['Kiểm thử'], 'Hà Nội', 'Thực tập', 'Thực tập sinh', 3, 4, -3, 'HET_HAN', -40),
      tin('tin-17', 'ct-1', 'Lập trình viên Java (đợt trước)', 'Công nghệ thông tin', ['Java'], 'Hà Nội', 'Toàn thời gian', 'Mới tốt nghiệp', 10, 15, 5, 'DA_DONG', -50)
    ];
    // Tin ở công ty chưa duyệt (không được hiện công khai dù có trạng thái Đang tuyển: minh hoạ BR4)
    TinTuyenDung.push(tin('tin-18', 'ct-3', 'Nhân viên Hỗ trợ kỹ thuật IT', 'Công nghệ thông tin', ['Hỗ trợ kỹ thuật'], 'TP. Hồ Chí Minh', 'Toàn thời gian', 'Mới tốt nghiệp', 7, 9, 20, 'NHAP', 0));

    var DonUngTuyen = [], LichSuTrangThaiDon = [], LichPhongVan = [], GhiChuNoiBo = [];
    function don(id, uv, tinId, cv, ngayNop, chuoi, thu) {
      var t = d(ngayNop);
      DonUngTuyen.push({ id: id, ung_vien_id: uv, tin_id: tinId, cv_id: cv, thu_gioi_thieu: thu || '', dong_y_luc: t, nop_luc: t,
        trang_thai: chuoi[chuoi.length - 1], lan_nop: 1, da_xem: chuoi.length > 1, phien_ban: chuoi.length, cap_nhat: t + (chuoi.length - 1) * NGAY });
      var cu = null;
      chuoi.forEach(function (tt, i) {
        LichSuTrangThaiDon.push({ id: id + '-ls' + i, don_id: id, cu: cu, moi: tt, nguoi: i === 0 ? uv : (tinId === 'tin-5' || tinId === 'tin-4' ? 'tk-ntd2' : 'tk-ntd1'),
          luc: t + i * NGAY, ghi_chu: tt === 'MOI_PHONG_VAN' ? 'Mời bạn tham gia phỏng vấn, chi tiết lịch bên dưới.' : '' });
        cu = tt;
      });
    }
    don('don-1', 'tk-uv1', 'tin-2', 'cv-1', -6, ['DA_NOP', 'DANG_XEM_XET', 'MOI_PHONG_VAN'], 'Em mong muốn được làm việc với đội web của công ty.');
    LichPhongVan.push({ don_id: 'don-1', thoi_gian: d(3, 9), hinh_thuc: 'TRUC_TUYEN', dia_diem: 'https://meet.demo/sao-viet-pv', ghi_chu: 'Chuẩn bị giới thiệu một dự án đã làm.' });
    don('don-2', 'tk-uv1', 'tin-4', 'cv-1', -4, ['DA_NOP', 'DANG_XEM_XET']);
    don('don-3', 'tk-uv2', 'tin-5', 'cv-3', -5, ['DA_NOP']);
    don('don-4', 'tk-uv4', 'tin-4', 'cv-4', -3, ['DA_NOP']);
    don('don-5', 'tk-uv2', 'tin-6', 'cv-3', -2, ['DA_NOP']);
    don('don-6', 'tk-uv4', 'tin-1', 'cv-4', -7, ['DA_NOP', 'DANG_XEM_XET', 'KHONG_DAT']);
    don('don-7', 'tk-uv4', 'tin-3', 'cv-4', -2, ['DA_NOP']);
    don('don-8', 'tk-uv2', 'tin-17', 'cv-3', -26, ['DA_NOP', 'DANG_XEM_XET', 'MOI_PHONG_VAN', 'DAT']);
    GhiChuNoiBo.push({ id: 'gc-1', don_id: 'don-1', noi_dung: 'Ứng viên có dự án React khá tốt, hỏi thêm về Git.', nguoi: 'tk-ntd1', luc: d(-3) });
    DonUngTuyen.filter(function (x) { return x.trang_thai === 'DA_NOP'; }).forEach(function (x) { x.da_xem = false; });

    var TinDaLuu = [{ ung_vien_id: 'tk-uv1', tin_id: 'tin-1', luc: d(-2) }, { ung_vien_id: 'tk-uv1', tin_id: 'tin-12', luc: d(-1) }];

    var ThongBao = [
      { id: 'tb-1', nguoi_nhan: 'tk-uv1', tieu_de: 'Bạn được mời phỏng vấn', noi_dung: 'Đơn "Lập trình viên Web (Fresher)" đã chuyển sang Mời phỏng vấn.', lien_ket: '#/don-cua-toi/don-1', da_doc: false, luc: d(-4) },
      { id: 'tb-2', nguoi_nhan: 'tk-uv1', tieu_de: 'Đơn đang được xem xét', noi_dung: 'Đơn "Thực tập sinh Kiểm thử phần mềm" đã chuyển sang Đang xem xét.', lien_ket: '#/don-cua-toi/don-2', da_doc: false, luc: d(-3) },
      { id: 'tb-3', nguoi_nhan: 'tk-ntd1', tieu_de: 'Có đơn ứng tuyển mới', noi_dung: 'Phạm Thu Dung vừa nộp đơn vào "Thực tập sinh Java Backend".', lien_ket: '#/ntd/tin/tin-3', da_doc: false, luc: d(-2) },
      { id: 'tb-4', nguoi_nhan: 'tk-ntd2', tieu_de: 'Có đơn ứng tuyển mới', noi_dung: 'Trần Thị Bình vừa nộp đơn vào "Thực tập sinh Pentest".', lien_ket: '#/ntd/tin/tin-6', da_doc: false, luc: d(-2) }
    ];

    var TriThucChatbot = [
      { chu_de: 'Cẩm nang nghề nghiệp', cau_hoi_mau: ['Học CNTT năm 3 nên tìm thực tập gì?', 'Sinh viên IT nên thực tập vị trí nào?'],
        noi_dung: '- Frontend: thử sức nếu bạn biết HTML, CSS và JavaScript.\n- Kiểm thử: phù hợp nếu bạn thích tư duy logic và tìm lỗi.\n- Backend: hợp với bạn đã vững một ngôn ngữ như Java hoặc Node.js và SQL.\n- Ưu tiên nơi có người hướng dẫn và lịch làm phù hợp việc học.',
        tu_khoa: ['thực tập', 'năm 3', 'cntt', 'it', 'vị trí', 'nên làm gì', 'sinh viên'] },
      { chu_de: 'Viết CV', cau_hoi_mau: ['Viết CV thế nào?', 'CV sinh viên cần những gì?'],
        noi_dung: '- Giữ CV trong 1 trang, có mục tiêu nghề nghiệp ngắn gọn.\n- Ghi dự án môn học hoặc cá nhân: bạn làm phần nào, dùng công nghệ gì, kết quả ra sao.\n- Liệt kê kỹ năng đúng với tin tuyển dụng bạn nộp.\n- Xuất ra PDF, đặt tên tệp rõ ràng (Ho_Ten_Vi_tri.pdf).',
        tu_khoa: ['cv', 'viết cv', 'hồ sơ', 'resume', 'lý lịch', 'mẫu cv'] },
      { chu_de: 'Chuẩn bị phỏng vấn', cau_hoi_mau: ['Chuẩn bị phỏng vấn', 'Phỏng vấn thực tập hỏi gì?'],
        noi_dung: '- Tìm hiểu công ty và vị trí trước buổi phỏng vấn.\n- Chuẩn bị giới thiệu bản thân trong 1–2 phút và kể lại 1 dự án đã làm.\n- Ôn kiến thức nền tảng theo yêu cầu của tin.\n- Chuẩn bị 1–2 câu hỏi cho nhà tuyển dụng.',
        tu_khoa: ['phỏng vấn', 'interview', 'chuẩn bị', 'hỏi gì'] },
      { chu_de: 'Mức lương tham khảo', cau_hoi_mau: ['Mức lương ngành IT', 'Thực tập IT được bao nhiêu tiền?'],
        noi_dung: '- Thực tập sinh IT tại Hà Nội thường được hỗ trợ khoảng 3–6 triệu/tháng.\n- Fresher thường khoảng 8–15 triệu/tháng tuỳ công ty và kỹ năng.\n- Số liệu chỉ để tham khảo; xem mức lương cụ thể trong từng tin tuyển dụng.',
        tu_khoa: ['lương', 'mức lương', 'thu nhập', 'bao nhiêu tiền', 'trợ cấp', 'salary'] },
      { chu_de: 'Hướng dẫn ứng tuyển', cau_hoi_mau: ['Làm sao để nộp đơn?', 'Cách ứng tuyển trên cổng việc làm'],
        noi_dung: '- Đăng nhập bằng tài khoản Ứng viên và tạo ít nhất 1 CV trong "Hồ sơ của tôi".\n- Mở tin, bấm "Ứng tuyển", chọn CV, tích đồng ý chia sẻ hồ sơ rồi bấm "Nộp đơn".\n- Theo dõi kết quả ở mục "Đơn ứng tuyển của tôi".',
        tu_khoa: ['nộp đơn', 'ứng tuyển', 'apply', 'cách nộp', 'đăng ký tuyển'] },
      { chu_de: 'Rút đơn ứng tuyển', cau_hoi_mau: ['Rút đơn được không?', 'Làm sao huỷ đơn ứng tuyển?'],
        noi_dung: '- Bạn rút được đơn khi đơn còn ở trạng thái Đã nộp hoặc Đang xem xét.\n- Vào "Đơn ứng tuyển của tôi", mở đơn và bấm "Rút đơn".\n- Sau khi rút, bạn chỉ được nộp lại vào tin đó một lần.',
        tu_khoa: ['rút đơn', 'huỷ đơn', 'hủy đơn', 'rút hồ sơ'] },
      { chu_de: 'Ngành An toàn thông tin', cau_hoi_mau: ['Sinh viên ATTT nên tìm việc gì?', 'Việc làm an toàn thông tin'],
        noi_dung: '- Vị trí phổ biến cho người mới: giám sát an ninh mạng (SOC), kiểm thử xâm nhập (pentest), quản trị hệ thống.\n- Nên có nền tảng Linux, mạng máy tính và một ngôn ngữ kịch bản như Python.\n- Tham gia CTF giúp CV nổi bật hơn.',
        tu_khoa: ['an toàn thông tin', 'attt', 'bảo mật', 'security', 'soc', 'pentest'] },
      { chu_de: 'Tài khoản và đăng nhập', cau_hoi_mau: ['Quên mật khẩu thì làm sao?', 'Tài khoản bị khoá'],
        noi_dung: '- Đăng nhập sai 5 lần liên tiếp thì tài khoản bị tạm khoá 15 phút, sau đó tự mở.\n- Nếu chưa nhận email kích hoạt, kiểm tra thư rác hoặc liên hệ Trung tâm hỗ trợ sinh viên.',
        tu_khoa: ['mật khẩu', 'đăng nhập', 'tài khoản', 'bị khoá', 'bị khóa', 'kích hoạt'] },
      { chu_de: 'Liên hệ Trung tâm hỗ trợ', cau_hoi_mau: ['Liên hệ cán bộ', 'Trung tâm hỗ trợ việc làm ở đâu?'],
        noi_dung: '- Trung tâm hỗ trợ sinh viên: phòng 101, nhà A (dữ liệu giả lập cho demo).\n- Giờ làm việc: 8h–17h, thứ Hai đến thứ Sáu.',
        tu_khoa: ['liên hệ', 'cán bộ', 'trung tâm', 'hỗ trợ', 'văn phòng'] }
    ].map(function (k, i) {
      return Object.assign(k, { id: 'tt-' + (i + 1), trang_thai: 'DANG_DUNG', nguoi_cap_nhat: 'tk-cb1', cap_nhat: d(-30 + i) });
    });

    // Lịch sử chat mẫu để trang thống kê có số liệu
    var PhienChat = [{ id: 'pc-mau', tai_khoan_id: null, bat_dau: d(-3), ket_thuc: d(-3) }];
    var TinNhan = [];
    [['Viết CV thế nào?', 'tt-2'], ['Mức lương ngành IT', 'tt-4'], ['Công ty nào có ký túc xá cho thực tập sinh?', null],
      ['Chuẩn bị phỏng vấn', 'tt-3'], ['Học bổng doanh nghiệp đăng ký ở đâu?', null], ['Sinh viên ATTT nên tìm việc gì?', 'tt-7']]
      .forEach(function (q, i) {
        TinNhan.push({ id: 'tn-mau-' + i + 'a', phien_id: 'pc-mau', nguoi_gui: 'NGUOI_DUNG', noi_dung: q[0], nguon: [], chua_tra_loi: !q[1], da_xu_ly: false, luc: d(-3 + i * 0.3) });
        TinNhan.push({ id: 'tn-mau-' + i + 'b', phien_id: 'pc-mau', nguoi_gui: 'CHATBOT', noi_dung: q[1] ? '(câu trả lời mẫu)' : 'Xin lỗi, mình chưa trả lời được câu này.', nguon: q[1] ? [q[1]] : [], luc: d(-3 + i * 0.3) });
      });

    var NhatKy = [
      { id: 'nk-1', ai: 'tk-cb1', hanh_dong: 'DUYET_CONG_TY', doi_tuong: 'ct-1', chi_tiet: 'Duyệt công ty Công nghệ Sao Việt', luc: d(-40) },
      { id: 'nk-2', ai: 'tk-cb1', hanh_dong: 'DUYET_TIN', doi_tuong: 'tin-2', chi_tiet: 'Duyệt tin Lập trình viên Web (Fresher)', luc: d(-7) }
    ];

    return {
      TaiKhoan: TaiKhoan, UngVien: UngVien, HoSoCV: HoSoCV, CongTy: CongTy, NhaTuyenDung: NhaTuyenDung, CanBo: CanBo,
      TinTuyenDung: TinTuyenDung, DonUngTuyen: DonUngTuyen, LichSuTrangThaiDon: LichSuTrangThaiDon, LichPhongVan: LichPhongVan,
      GhiChuNoiBo: GhiChuNoiBo, TinDaLuu: TinDaLuu, ThongBao: ThongBao, HangDoiEmail: [], TriThucChatbot: TriThucChatbot,
      PhienChat: PhienChat, TinNhan: TinNhan, NhatKy: NhatKy,
      CaiDat: { ai_che_do: 'BINH_THUONG' } // BINH_THUONG | CHAM | LOI : mô phỏng Dịch vụ AI để trình diễn luồng ngoại lệ
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
