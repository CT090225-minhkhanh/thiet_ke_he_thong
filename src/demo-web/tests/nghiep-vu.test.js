// Kiểm thử tầng nghiệp vụ của bản demo. Chạy: node --test tests/   (Node 18 trở lên, không cần cài thêm gói)
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

['data.js', 'store.js', 'services.js'].forEach((f) => require(path.join(__dirname, '..', 'js', f)));
const App = globalThis.App;
const NGAY = 86400000;

function heThongMoi() {
  const kho = new App.KhoDuLieu(App.boNhoTam());
  return App.taoHeThong(kho, { doTreAI: 5, thoiGianChoAI: 60 });
}
function dangNhap(ht, email) { return ht.MoPhong.dangNhapNhanh(email); }
const loiCo = (ma) => (e) => e instanceof App.LoiNghiepVu && (!ma || e.ma === ma);

test('UC01 + UC01.1: đăng ký ứng viên, chưa xác thực thì không đăng nhập được', () => {
  const ht = heThongMoi();
  assert.throws(() => ht.TaiKhoan.dangKy({ ho_ten: 'A', email: 'a@x.vn', mat_khau: 'abc', nhap_lai: 'abc', dong_y: true }), loiCo('MAT_KHAU_YEU'));
  assert.throws(() => ht.TaiKhoan.dangKy({ ho_ten: 'A', email: 'an.nguyen@sv.demo', mat_khau: 'Abcd1234', nhap_lai: 'Abcd1234', dong_y: true }), loiCo('TRUNG_EMAIL'));
  const tk = ht.TaiKhoan.dangKy({ ho_ten: 'Sinh Viên Mới', email: 'moi@sv.demo', mat_khau: 'Abcd1234', nhap_lai: 'Abcd1234', dong_y: true });
  assert.equal(tk.trang_thai, 'CHUA_XAC_THUC');
  assert.notEqual(tk.mat_khau_bam, 'Abcd1234');
  assert.throws(() => ht.TaiKhoan.dangNhap('moi@sv.demo', 'Abcd1234'), loiCo('CHUA_XAC_THUC'));
  const thu = ht.ThongBao.hopThu().find((e) => e.den === 'moi@sv.demo');
  ht.TaiKhoan.xacThucEmail(thu.lien_ket.split('/').pop());
  assert.equal(ht.TaiKhoan.dangNhap('moi@sv.demo', 'Abcd1234').vai_tro, 'UNG_VIEN');
});

test('BR13: nhà tuyển dụng đăng ký với mã số thuế đã có được gắn vào công ty đó', () => {
  const ht = heThongMoi();
  ht.TaiKhoan.dangKy({ loai: 'NHA_TUYEN_DUNG', ho_ten: 'HR 2', email: 'hr2@saoviet.demo', mat_khau: 'Abcd1234', nhap_lai: 'Abcd1234', dong_y: true,
    ten_cong_ty: 'Sao Việt', ma_so_thue: '0101234567' });
  const ntd = ht.kho.tim('NhaTuyenDung', (n) => n.ho_ten === 'HR 2');
  assert.equal(ntd.cong_ty_id, 'ct-1');
  assert.equal(ntd.trang_thai_duyet, 'CHO_DUYET');
});

test('NF5: sai mật khẩu 5 lần thì tạm khoá 15 phút', () => {
  const ht = heThongMoi();
  for (let i = 0; i < 4; i++) assert.throws(() => ht.TaiKhoan.dangNhap('an.nguyen@sv.demo', 'sai'), loiCo('SAI'));
  assert.throws(() => ht.TaiKhoan.dangNhap('an.nguyen@sv.demo', 'sai'), loiCo('TAM_KHOA'));
  assert.throws(() => ht.TaiKhoan.dangNhap('an.nguyen@sv.demo', 'Demo1234'), loiCo('TAM_KHOA'));
});

test('RBAC: ứng viên không gọi được chức năng của cán bộ', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'an.nguyen@sv.demo');
  assert.throws(() => ht.Duyet.hangCho(), loiCo('KHONG_CO_QUYEN'));
});

test('BR4: tìm kiếm chỉ trả tin Đang tuyển của công ty Đã duyệt', () => {
  const ht = heThongMoi();
  const kq = ht.TuyenDung.timKiem({});
  assert.equal(kq.tong, 12);
  assert.ok(kq.ds.every((t) => t.trang_thai === 'DANG_TUYEN' && t.cong_ty.trang_thai_duyet === 'DA_DUYET'));
  assert.equal(ht.TuyenDung.timKiem({ tu_khoa: 'frontend', hinh_thuc: 'Thực tập' }).tong, 1);
  assert.equal(ht.TuyenDung.timKiem({ tu_khoa: 'kiem thu' }).tong, 1, 'tìm không dấu');
  assert.throws(() => ht.TuyenDung.chiTiet('tin-13'), loiCo('KHONG_CONG_KHAI'));
});

test('UC06 + BR1 + BR2: nộp đơn, không nộp trùng, rút rồi chỉ nộp lại một lần', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'an.nguyen@sv.demo');
  assert.throws(() => ht.UngTuyen.nopDon({ tin_id: 'tin-1', cv_id: 'cv-1', dong_y: false }), loiCo('CHUA_DONG_Y'));
  const d = ht.UngTuyen.nopDon({ tin_id: 'tin-1', cv_id: 'cv-1', dong_y: true });
  assert.equal(d.trang_thai, 'DA_NOP');
  assert.throws(() => ht.UngTuyen.nopDon({ tin_id: 'tin-1', cv_id: 'cv-1', dong_y: true }), loiCo('BR1'));
  ht.UngTuyen.rutDon(d.id);
  const d2 = ht.UngTuyen.nopDon({ tin_id: 'tin-1', cv_id: 'cv-2', dong_y: true });
  assert.equal(d2.lan_nop, 2);
  ht.UngTuyen.rutDon(d2.id);
  assert.throws(() => ht.UngTuyen.nopDon({ tin_id: 'tin-1', cv_id: 'cv-1', dong_y: true }), loiCo('KHONG_NOP_DUOC'));
  assert.equal(ht.UngTuyen.kiemTra('tin-16').duoc, false, 'BR2: tin hết hạn không nhận đơn');
  // UC16: nhà tuyển dụng nhận thông báo có đơn mới
  assert.ok(ht.kho.loc('ThongBao', (t) => t.nguoi_nhan === 'tk-ntd1' && t.tieu_de === 'Có đơn ứng tuyển mới').length >= 2);
});

test('BR5: chỉ rút được đơn Đã nộp hoặc Đang xem xét', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'an.nguyen@sv.demo');
  assert.throws(() => ht.UngTuyen.rutDon('don-1'), loiCo('BR5')); // đang Mời phỏng vấn
});

test('UC10 + BR3 + BR6 + BR7: nhà tuyển dụng đổi trạng thái đúng luồng, có thông báo', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'tuyendung@minhan.demo');
  assert.throws(() => ht.UngTuyen.chiTietDonNTD('don-1'), loiCo('BR3')); // đơn của công ty khác
  assert.throws(() => ht.UngTuyen.capNhatTrangThai('don-3', 'DAT'), loiCo('BR7'));
  assert.throws(() => ht.UngTuyen.capNhatTrangThai('don-3', 'DANG_XEM_XET', '', null, 99), loiCo('XUNG_DOT'));
  ht.UngTuyen.capNhatTrangThai('don-3', 'DANG_XEM_XET', 'Đang xem');
  assert.throws(() => ht.UngTuyen.capNhatTrangThai('don-3', 'MOI_PHONG_VAN', ''), loiCo());
  ht.UngTuyen.capNhatTrangThai('don-3', 'MOI_PHONG_VAN', 'Mời PV', { thoi_gian: Date.now() + NGAY, hinh_thuc: 'TRUC_TIEP', dia_diem: 'P.201' });
  ht.UngTuyen.capNhatTrangThai('don-3', 'DAT', 'Chúc mừng');
  const tb = ht.kho.loc('ThongBao', (t) => t.nguoi_nhan === 'tk-uv2' && t.lien_ket.includes('don-3'));
  assert.equal(tb.length, 3);
  assert.equal(ht.kho.loc('LichSuTrangThaiDon', (l) => l.don_id === 'don-3').length, 4);
});

test('UC09 + BR8 + BR9 + BR10: tạo tin, gửi duyệt, sửa giới hạn', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'hr@saoviet.demo');
  const co = { tieu_de: 'Tin test', nganh: 'Công nghệ thông tin', mo_ta: 'mt', yeu_cau: 'yc', dia_diem: 'Hà Nội', hinh_thuc: 'Thực tập', cap_bac: 'Thực tập sinh', so_luong: 2, ky_nang: ['Java'] };
  assert.throws(() => ht.TuyenDung.taoTin({ ...co, luong_min: 10, luong_max: 5, han_nop: Date.now() + 10 * NGAY }, true), loiCo('BR10'));
  assert.throws(() => ht.TuyenDung.taoTin({ ...co, han_nop: Date.now() + 100 * NGAY }, true), loiCo('BR10'));
  const t = ht.TuyenDung.taoTin({ ...co, luong_min: 3, luong_max: 5, han_nop: Date.now() + 10 * NGAY }, true);
  assert.equal(t.trang_thai, 'CHO_DUYET');
  assert.throws(() => ht.TuyenDung.suaTin('tin-1', { tieu_de: 'Đổi tên' }), loiCo('BR9'));
  ht.TuyenDung.suaTin('tin-1', { so_luong: 9 });
  assert.throws(() => ht.TuyenDung.xoaTin('tin-2'), loiCo('BR9'));
  // BR8: NTD của công ty chưa duyệt
  ht.TaiKhoan.dangXuat();
  dangNhap(ht, 'hr@huongduong.demo');
  assert.throws(() => ht.TuyenDung.guiDuyetTin('tin-18'), loiCo('BR8'));
});

test('UC11 + BR12: cán bộ duyệt tin thì tin hiện công khai; từ chối phải có lý do', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'canbo@hocvien.demo');
  assert.throws(() => ht.Duyet.tuChoiTin('tin-14', ''), loiCo('BR12'));
  ht.Duyet.duyetTin('tin-13');
  ht.TaiKhoan.dangXuat();
  assert.equal(ht.TuyenDung.timKiem({ tu_khoa: 'devops' }).tong, 1);
  assert.ok(ht.kho.loc('NhatKy', (n) => n.hanh_dong === 'DUYET_TIN' && n.doi_tuong === 'tin-13').length === 1, 'NF7 nhật ký');
});

test('BR11: tối đa 5 CV, không xoá CV gắn đơn chưa kết thúc, chỉ nhận PDF ≤ 5 MB', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'an.nguyen@sv.demo');
  assert.throws(() => ht.HoSo.taiCVLen('x', { ten: 'cv.docx', kich_thuoc: 100 }), loiCo('SAI_DINH_DANG'));
  assert.throws(() => ht.HoSo.taiCVLen('x', { ten: 'cv.pdf', kich_thuoc: 6 * 1024 * 1024 }), loiCo('QUA_DUNG_LUONG'));
  ht.HoSo.taoCVTuMau('CV 3', 'mau-1'); ht.HoSo.taoCVTuMau('CV 4', 'mau-1'); ht.HoSo.taoCVTuMau('CV 5', 'mau-1');
  assert.throws(() => ht.HoSo.taoCVTuMau('CV 6', 'mau-1'), loiCo('QUA_5_CV'));
  assert.throws(() => ht.HoSo.xoaCV('cv-1'), loiCo('CV_DANG_DUNG'));
});

test('BR14: quản trị viên không tự khoá mình', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'admin@hocvien.demo');
  assert.throws(() => ht.QuanTri.doiTrangThai('tk-qtv1', 'VO_HIEU'), loiCo());
  ht.QuanTri.doiTrangThai('tk-uv4', 'VO_HIEU');
  ht.TaiKhoan.dangXuat();
  assert.throws(() => ht.TaiKhoan.dangNhap('dung.pham@sv.demo', 'Demo1234'), loiCo('VO_HIEU'));
});

test('UC12 + NF6 + NF8: chatbot lọc thông tin cá nhân, ghi nguồn, gợi ý bộ lọc, từ chối xếp hạng', async () => {
  const ht = heThongMoi();
  const kq = await ht.Chatbot.hoi('Mình học CNTT năm 3, nên tìm thực tập gì? sđt 0912345678, mail a@b.vn');
  assert.equal(kq.tra_loi.loai, 'TRA_LOI');
  assert.ok(kq.tra_loi.nguon_ten.includes('Cẩm nang nghề nghiệp'));
  assert.ok(kq.tra_loi.goi_y.length > 0, 'UC12.1 có thẻ gợi ý tin');
  const loiNhac = JSON.stringify(ht.Chatbot.nhatKyLoiNhac()[0]);
  assert.ok(!loiNhac.includes('0912345678') && !loiNhac.includes('a@b.vn'), 'không gửi dữ liệu cá nhân cho AI');
  const tc = await ht.Chatbot.hoi('Hãy xếp hạng các ứng viên giúp tôi');
  assert.equal(tc.tra_loi.loai, 'TU_CHOI');
  const kh = await ht.Chatbot.hoi('Căng tin trường mấy giờ mở cửa?');
  assert.equal(kh.tra_loi.loai, 'KHONG_TRA_LOI_DUOC');
  dangNhap(ht, 'canbo@hocvien.demo');
  assert.ok(ht.Chatbot.cauHoiChuaTraLoi().some((m) => m.noi_dung.includes('Căng tin')));
});

test('NF3: Dịch vụ AI chậm quá thời gian chờ thì báo lỗi lịch sự', async () => {
  const ht = heThongMoi();
  ht.MoPhong.datCheDoAI('CHAM');
  const kq = await ht.Chatbot.hoi('Viết CV thế nào?');
  assert.equal(kq.tra_loi.loai, 'HET_GIO');
  assert.equal(kq.tra_loi.cau_hoi_goc, 'Viết CV thế nào?');
});

test('NF4: cán bộ thêm tri thức, chatbot dùng được ngay', async () => {
  const ht = heThongMoi();
  dangNhap(ht, 'canbo@hocvien.demo');
  ht.Chatbot.luuTriThuc({ chu_de: 'Ngày hội việc làm', cau_hoi_mau: ['Khi nào có ngày hội việc làm?'], noi_dung: '- Ngày hội việc làm tổ chức vào tháng 3 hằng năm.', tu_khoa: ['ngày hội việc làm', 'job fair'] });
  const kq = await ht.Chatbot.hoi('Bao giờ có job fair?');
  assert.ok(kq.tra_loi.nguon_ten.includes('Ngày hội việc làm'));
});

test('UC14: thống kê có số liệu', () => {
  const ht = heThongMoi();
  dangNhap(ht, 'canbo@hocvien.demo');
  const tk = ht.ThongKe.tinh({});
  assert.ok(tk.tin_dang_tuyen >= 12);
  assert.ok(tk.cau_hoi_chatbot >= 6);
  assert.ok(tk.ti_le_chua_tra_loi > 0);
});
