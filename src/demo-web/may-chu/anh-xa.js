/*
 * Ánh xạ giữa đối tượng mà tầng nghiệp vụ (js/services.js) dùng và các hàng trong bảng của ERD (mục 5.7).
 * - tachHang(db): đối tượng nghiệp vụ -> hàng của từng bảng, tên cột đúng như Hình 5.15.
 * - ghepDoiTuong(hang): chiều ngược lại.
 * Khoá trong CSDL là số (BIGSERIAL); tầng nghiệp vụ dùng dạng có tiền tố, ví dụ "tin-12" <-> 12.
 */
'use strict';

// Cố định để "Đặt lại dữ liệu" nhận ra đúng phiên mẫu cũ thay vì xoá đi tạo lại
const PHIEN_CHAT_MAU = '00000000-0000-4000-8000-000000000001';
// Thứ tự này đã xếp theo khoá ngoại: bảng cha đứng trước bảng con. Khi xoá thì đi ngược lại.
const BANG = {
  TaiKhoan: ['id'], UngVien: ['tai_khoan_id'], CanBo: ['tai_khoan_id'], CongTy: ['id'], NhaTuyenDung: ['tai_khoan_id'],
  NganhNghe: ['id'], KyNang: ['id'], TinTuyenDung: ['id'], HoSoCV: ['id'], UngVien_KyNang: ['ung_vien_id', 'ky_nang_id'],
  TinTuyenDung_KyNang: ['tin_id', 'ky_nang_id'], TinDaLuu: ['ung_vien_id', 'tin_id'], DonUngTuyen: ['id'], LichPhongVan: ['don_id'],
  GhiChuNoiBo: ['id'], LichSuTrangThaiDon: ['id'], ThongBao: ['id'], HangDoiEmail: ['id'], NhatKy: ['id'], PhienChat: ['id'],
  TinNhan: ['id'], TriThucChatbot: ['id'], TinNhan_TriThuc: ['tin_nhan_id', 'tri_thuc_id']
};
const TIEN_TO = {
  TaiKhoan: 'tk', CongTy: 'ct', TinTuyenDung: 'tin', HoSoCV: 'cv', DonUngTuyen: 'don', GhiChuNoiBo: 'gc', LichSuTrangThaiDon: 'ls',
  ThongBao: 'tb', HangDoiEmail: 'em', NhatKy: 'nk', PhienChat: 'pc', TinNhan: 'tn', TriThucChatbot: 'tt'
};
const BANG_THEO_TIEN_TO = Object.fromEntries(Object.entries(TIEN_TO).map(([b, t]) => [t, b]));
const TRIEU = 1000000;
const LIEN_KET_THU = '\n\nLiên kết: ';

const so = (id) => (id == null ? null : Number(String(id).slice(String(id).indexOf('-') + 1)));
const ma = (tienTo, n) => (n == null ? null : tienTo + '-' + n);
const gio = (ms) => (ms == null ? null : new Date(ms).toISOString());
const ms = (s) => (s == null ? null : Date.parse(s));
const rong = (s) => (s === '' || s === undefined ? null : s); // chuỗi rỗng lưu thành NULL
const chu = (s) => (s == null ? '' : s);
const dong = (trieu) => (trieu == null ? null : Math.round(trieu * TRIEU));
const trieu = (d) => (d == null ? null : d / TRIEU);
function ngay(t) { // hạn nộp là DATE: hết hạn lúc 23:59 của ngày đó
  const d = new Date(t), hai = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate());
}

function loaiSuKien(tieuDe) {
  if (tieuDe === 'Nộp đơn thành công') return 'NOP_DON';
  if (tieuDe === 'Có đơn ứng tuyển mới') return 'DON_MOI';
  if (tieuDe === 'Ứng viên rút đơn') return 'RUT_DON';
  if (/^Tin /.test(tieuDe)) return 'DUYET_TIN';
  if (/^Công ty /.test(tieuDe)) return 'DUYET_CONG_TY';
  if (/^Tài khoản nhà tuyển dụng /.test(tieuDe)) return 'DUYET_NHA_TUYEN_DUNG';
  if (/^Tài khoản /.test(tieuDe)) return 'TRANG_THAI_TAI_KHOAN';
  return 'DOI_TRANG_THAI_DON';
}

function tachHang(db) {
  const h = Object.fromEntries(Object.keys(BANG).map((b) => [b, []]));
  const idNganh = new Map(db.NganhNghe.map((x) => [x.ten, x.id]));
  const idKyNang = new Map(db.KyNang.map((x) => [x.ten, x.id]));
  const nganhNghe = (ten) => {
    if (!idNganh.has(ten)) throw new Error('Ngành nghề không có trong danh mục: ' + ten);
    return idNganh.get(ten);
  };
  const themKyNang = (bang, cot, id, ds) => new Set(ds || []).forEach((k) => { if (idKyNang.has(k)) h[bang].push({ [cot]: id, ky_nang_id: idKyNang.get(k) }); });

  h.NganhNghe = db.NganhNghe.map((x) => ({ ...x }));
  h.KyNang = db.KyNang.map((x) => ({ ...x }));
  db.TaiKhoan.forEach((t) => h.TaiKhoan.push({ id: so(t.id), email: t.email, mat_khau_bam: chu(t.mat_khau_bam), vai_tro: t.vai_tro, trang_thai: t.trang_thai,
    so_lan_sai: t.so_lan_sai, khoa_den: gio(t.khoa_den), ngay_tao: gio(t.tao_luc),
    ho_ten: t.vai_tro === 'QUAN_TRI' ? t.ho_ten : null, ma_xac_thuc: rong(t.ma_xac_thuc) || null, dang_nhap_cuoi: gio(t.dang_nhap_cuoi) }));
  db.UngVien.forEach((u) => {
    h.UngVien.push({ tai_khoan_id: so(u.tai_khoan_id), ho_ten: u.ho_ten, ma_sinh_vien: rong(u.ma_sv), nganh_hoc: rong(u.nganh_hoc), nam_tot_nghiep: rong(u.nam_tot_nghiep),
      so_dien_thoai: rong(u.sdt), gioi_thieu: rong(u.gioi_thieu), hoc_van: rong(u.hoc_van), kinh_nghiem: rong(u.kinh_nghiem),
      vi_tri_mong_muon: rong(u.vi_tri_mong_muon), dia_diem_mong_muon: rong(u.dia_diem_mong_muon), dong_y_chinh_sach_luc: gio(u.dong_y_luc), ngay_cap_nhat: gio(u.cap_nhat) });
    themKyNang('UngVien_KyNang', 'ung_vien_id', so(u.tai_khoan_id), u.ky_nang);
  });
  db.CanBo.forEach((c) => h.CanBo.push({ tai_khoan_id: so(c.tai_khoan_id), ho_ten: c.ho_ten, don_vi: rong(c.don_vi) }));
  db.CongTy.forEach((c) => h.CongTy.push({ id: so(c.id), ten: c.ten, ma_so_thue: c.ma_so_thue, dia_chi: rong(c.dia_chi), linh_vuc: rong(c.linh_vuc), quy_mo: rong(c.quy_mo),
    website: rong(c.website), logo: rong(c.logo), trang_thai_duyet: c.trang_thai_duyet, ly_do: rong(c.ly_do), gioi_thieu: rong(c.gioi_thieu) }));
  db.NhaTuyenDung.forEach((n) => h.NhaTuyenDung.push({ tai_khoan_id: so(n.tai_khoan_id), cong_ty_id: so(n.cong_ty_id), ho_ten: n.ho_ten, chuc_vu: rong(n.chuc_vu),
    so_dien_thoai: rong(n.sdt), trang_thai_duyet: n.trang_thai_duyet }));
  db.TinTuyenDung.forEach((t) => {
    h.TinTuyenDung.push({ id: so(t.id), cong_ty_id: so(t.cong_ty_id), nguoi_tao_id: so(t.nguoi_tao), nganh_nghe_id: nganhNghe(t.nganh), nguoi_duyet_id: so(t.nguoi_duyet),
      tieu_de: t.tieu_de, mo_ta: rong(t.mo_ta), yeu_cau: rong(t.yeu_cau), quyen_loi: rong(t.quyen_loi), dia_diem: rong(t.dia_diem), hinh_thuc: rong(t.hinh_thuc),
      cap_bac: rong(t.cap_bac), luong_min: dong(t.luong_min), luong_max: dong(t.luong_max), so_luong: t.so_luong, han_nop: ngay(t.han_nop), trang_thai: t.trang_thai,
      ly_do_tu_choi: rong(t.ly_do), ngay_duyet: gio(t.ngay_duyet), ngay_tao: gio(t.tao_luc), lich_su: t.lich_su || [] });
    themKyNang('TinTuyenDung_KyNang', 'tin_id', so(t.id), t.ky_nang);
  });
  db.HoSoCV.forEach((c) => h.HoSoCV.push({ id: so(c.id), ung_vien_id: so(c.ung_vien_id), ten_cv: c.ten, nguon: c.nguon,
    duong_dan_tep: 'cv/' + (c.nguon === 'MAU' ? c.mau_id : 'tai-len') + '/' + c.ten_tep, kich_thuoc: c.kich_thuoc, la_mac_dinh: !!c.mac_dinh, ngay_cap_nhat: gio(c.cap_nhat) }));
  db.TinDaLuu.forEach((s) => h.TinDaLuu.push({ ung_vien_id: so(s.ung_vien_id), tin_id: so(s.tin_id), thoi_diem_luu: gio(s.luc) }));
  db.DonUngTuyen.forEach((d) => h.DonUngTuyen.push({ id: so(d.id), ung_vien_id: so(d.ung_vien_id), tin_id: so(d.tin_id), cv_id: so(d.cv_id), thu_gioi_thieu: rong(d.thu_gioi_thieu),
    dong_y_chia_se_luc: gio(d.dong_y_luc), thoi_diem_nop: gio(d.nop_luc), trang_thai: d.trang_thai, lan_nop: d.lan_nop, phien_ban: d.phien_ban, da_xem: !!d.da_xem }));
  db.LichPhongVan.forEach((l) => h.LichPhongVan.push({ don_id: so(l.don_id), thoi_gian: gio(l.thoi_gian), hinh_thuc: l.hinh_thuc, dia_diem_hoac_lien_ket: l.dia_diem, ghi_chu: rong(l.ghi_chu) }));
  db.GhiChuNoiBo.forEach((g) => h.GhiChuNoiBo.push({ id: so(g.id), don_id: so(g.don_id), nguoi_viet_id: so(g.nguoi), noi_dung: g.noi_dung, thoi_diem: gio(g.luc) }));
  db.LichSuTrangThaiDon.forEach((l) => h.LichSuTrangThaiDon.push({ id: so(l.id), don_id: so(l.don_id), trang_thai_cu: l.cu, trang_thai_moi: l.moi, nguoi_doi_id: so(l.nguoi),
    ghi_chu: rong(l.ghi_chu), thoi_diem: gio(l.luc) }));
  db.ThongBao.forEach((t) => h.ThongBao.push({ id: so(t.id), tai_khoan_id: so(t.nguoi_nhan), loai_su_kien: loaiSuKien(t.tieu_de), tieu_de: t.tieu_de, noi_dung: t.noi_dung,
    lien_ket: rong(t.lien_ket), da_doc: !!t.da_doc, thoi_diem: gio(t.luc) }));
  db.HangDoiEmail.forEach((e) => h.HangDoiEmail.push({ id: so(e.id), thong_bao_id: so(e.thong_bao_id), den_email: e.den, tieu_de: e.tieu_de,
    noi_dung: e.noi_dung + (e.lien_ket ? LIEN_KET_THU + e.lien_ket : ''), trang_thai: e.da_gui ? 'DA_GUI' : 'CHO_GUI', so_lan_thu: e.da_gui ? 1 : 0, ngay_tao: gio(e.luc) }));
  db.NhatKy.forEach((n) => {
    const tienTo = String(n.doi_tuong).split('-')[0];
    h.NhatKy.push({ id: so(n.id), tai_khoan_id: n.ai === 'HE_THONG' ? null : so(n.ai), hanh_dong: n.hanh_dong, doi_tuong: BANG_THEO_TIEN_TO[tienTo], doi_tuong_id: so(n.doi_tuong),
      chi_tiet: { mo_ta: n.chi_tiet }, thoi_diem: gio(n.luc) });
  });
  db.PhienChat.forEach((p) => h.PhienChat.push({ id: p.id.slice(3), tai_khoan_id: so(p.tai_khoan_id), bat_dau: gio(p.bat_dau), ket_thuc: gio(p.ket_thuc) }));
  db.TinNhan.forEach((m) => {
    const hienThi = {};
    ['loai', 'da_an', 'nguon_ten', 'cau_hoi_goc'].forEach((k) => { if (m[k] !== undefined) hienThi[k] = m[k]; });
    h.TinNhan.push({ id: so(m.id), phien_id: m.phien_id.slice(3), nguoi_gui: m.nguoi_gui, noi_dung: m.noi_dung, bo_loc_goi_y: m.goi_y && m.goi_y.length ? m.goi_y : null,
      chua_tra_loi_duoc: !!m.chua_tra_loi, da_xu_ly: m.da_xu_ly === undefined ? null : m.da_xu_ly, danh_gia: m.danh_gia === undefined ? null : m.danh_gia,
      thoi_diem: gio(m.luc), hien_thi: Object.keys(hienThi).length ? hienThi : null });
    new Set(m.nguon || []).forEach((k) => h.TinNhan_TriThuc.push({ tin_nhan_id: so(m.id), tri_thuc_id: so(k) }));
  });
  db.TriThucChatbot.forEach((k) => h.TriThucChatbot.push({ id: so(k.id), chu_de: k.chu_de, cau_hoi_mau: k.cau_hoi_mau, noi_dung_tra_loi: k.noi_dung, tu_khoa: k.tu_khoa,
    trang_thai: k.trang_thai, nguoi_cap_nhat_id: so(k.nguoi_cap_nhat), ngay_cap_nhat: gio(k.cap_nhat) }));
  return h;
}

function gomTheo(ds, khoa, giaTri) {
  const m = new Map();
  ds.forEach((x) => { if (!m.has(x[khoa])) m.set(x[khoa], []); m.get(x[khoa]).push(giaTri(x)); });
  return (k) => m.get(k) || [];
}

function ghepDoiTuong(h) {
  const tenNganh = new Map(h.NganhNghe.map((x) => [x.id, x.ten]));
  const tenKyNang = new Map(h.KyNang.map((x) => [x.id, x.ten]));
  const hoTen = new Map([...h.UngVien, ...h.NhaTuyenDung, ...h.CanBo].map((x) => [x.tai_khoan_id, x.ho_ten]));
  const ngayTaoTK = new Map(h.TaiKhoan.map((t) => [t.id, ms(t.ngay_tao)]));
  const ntdCua = gomTheo(h.NhaTuyenDung, 'cong_ty_id', (x) => ngayTaoTK.get(x.tai_khoan_id));
  const kyNangUV = gomTheo(h.UngVien_KyNang, 'ung_vien_id', (x) => tenKyNang.get(x.ky_nang_id));
  const kyNangTin = gomTheo(h.TinTuyenDung_KyNang, 'tin_id', (x) => tenKyNang.get(x.ky_nang_id));
  const nguonCua = gomTheo(h.TinNhan_TriThuc, 'tin_nhan_id', (x) => ma('tt', x.tri_thuc_id));
  const doiTrangThaiLuc = gomTheo(h.LichSuTrangThaiDon, 'don_id', (x) => ms(x.thoi_diem));

  return {
    NganhNghe: h.NganhNghe, KyNang: h.KyNang,
    TaiKhoan: h.TaiKhoan.map((t) => ({ id: ma('tk', t.id), email: t.email, ho_ten: t.ho_ten || hoTen.get(t.id) || t.email, vai_tro: t.vai_tro, mat_khau_bam: t.mat_khau_bam || null,
      trang_thai: t.trang_thai, so_lan_sai: t.so_lan_sai || 0, khoa_den: ms(t.khoa_den), tao_luc: ms(t.ngay_tao), dang_nhap_cuoi: ms(t.dang_nhap_cuoi),
      ma_xac_thuc: t.ma_xac_thuc, can_dat_mat_khau: !t.mat_khau_bam })),
    UngVien: h.UngVien.map((u) => ({ tai_khoan_id: ma('tk', u.tai_khoan_id), ho_ten: u.ho_ten, ma_sv: chu(u.ma_sinh_vien), nganh_hoc: chu(u.nganh_hoc), nam_tot_nghiep: u.nam_tot_nghiep,
      sdt: chu(u.so_dien_thoai), gioi_thieu: chu(u.gioi_thieu), hoc_van: chu(u.hoc_van), kinh_nghiem: chu(u.kinh_nghiem), ky_nang: kyNangUV(u.tai_khoan_id),
      vi_tri_mong_muon: chu(u.vi_tri_mong_muon), dia_diem_mong_muon: chu(u.dia_diem_mong_muon), dong_y_luc: ms(u.dong_y_chinh_sach_luc), cap_nhat: ms(u.ngay_cap_nhat) })),
    CanBo: h.CanBo.map((c) => ({ tai_khoan_id: ma('tk', c.tai_khoan_id), ho_ten: c.ho_ten, don_vi: chu(c.don_vi) })),
    CongTy: h.CongTy.map((c) => ({ id: ma('ct', c.id), ten: c.ten, ma_so_thue: c.ma_so_thue, dia_chi: chu(c.dia_chi), linh_vuc: chu(c.linh_vuc), quy_mo: chu(c.quy_mo),
      website: chu(c.website), logo: chu(c.logo), gioi_thieu: chu(c.gioi_thieu), trang_thai_duyet: c.trang_thai_duyet, ly_do: c.ly_do,
      tao_luc: ntdCua(c.id).length ? Math.min(...ntdCua(c.id)) : null })),
    NhaTuyenDung: h.NhaTuyenDung.map((n) => ({ tai_khoan_id: ma('tk', n.tai_khoan_id), cong_ty_id: ma('ct', n.cong_ty_id), ho_ten: n.ho_ten, chuc_vu: chu(n.chuc_vu),
      sdt: chu(n.so_dien_thoai), trang_thai_duyet: n.trang_thai_duyet, tao_luc: ngayTaoTK.get(n.tai_khoan_id) })),
    TinTuyenDung: h.TinTuyenDung.map((t) => ({ id: ma('tin', t.id), cong_ty_id: ma('ct', t.cong_ty_id), tieu_de: t.tieu_de, nganh: tenNganh.get(t.nganh_nghe_id), ky_nang: kyNangTin(t.id),
      mo_ta: chu(t.mo_ta), yeu_cau: chu(t.yeu_cau), quyen_loi: chu(t.quyen_loi), dia_diem: chu(t.dia_diem), hinh_thuc: chu(t.hinh_thuc), cap_bac: chu(t.cap_bac),
      luong_min: trieu(t.luong_min), luong_max: trieu(t.luong_max), so_luong: t.so_luong, han_nop: ms(t.han_nop + 'T23:59:00'), trang_thai: t.trang_thai, ly_do: t.ly_do_tu_choi,
      ngay_duyet: ms(t.ngay_duyet), tao_luc: ms(t.ngay_tao), nguoi_tao: ma('tk', t.nguoi_tao_id), nguoi_duyet: ma('tk', t.nguoi_duyet_id), lich_su: t.lich_su })),
    HoSoCV: h.HoSoCV.map((c) => {
      const [, thuMuc, ...tep] = c.duong_dan_tep.split('/');
      return { id: ma('cv', c.id), ung_vien_id: ma('tk', c.ung_vien_id), ten: c.ten_cv, nguon: c.nguon, ...(c.nguon === 'MAU' ? { mau_id: thuMuc } : {}), ten_tep: tep.join('/'),
        kich_thuoc: c.kich_thuoc, mac_dinh: c.la_mac_dinh, cap_nhat: ms(c.ngay_cap_nhat) };
    }),
    TinDaLuu: h.TinDaLuu.map((s) => ({ ung_vien_id: ma('tk', s.ung_vien_id), tin_id: ma('tin', s.tin_id), luc: ms(s.thoi_diem_luu) })),
    DonUngTuyen: h.DonUngTuyen.map((d) => ({ id: ma('don', d.id), ung_vien_id: ma('tk', d.ung_vien_id), tin_id: ma('tin', d.tin_id), cv_id: ma('cv', d.cv_id), thu_gioi_thieu: chu(d.thu_gioi_thieu),
      dong_y_luc: ms(d.dong_y_chia_se_luc), nop_luc: ms(d.thoi_diem_nop), trang_thai: d.trang_thai, lan_nop: d.lan_nop, da_xem: d.da_xem, phien_ban: d.phien_ban,
      cap_nhat: Math.max(ms(d.thoi_diem_nop), ...doiTrangThaiLuc(d.id)) })),
    LichPhongVan: h.LichPhongVan.map((l) => ({ don_id: ma('don', l.don_id), thoi_gian: ms(l.thoi_gian), hinh_thuc: l.hinh_thuc, dia_diem: chu(l.dia_diem_hoac_lien_ket), ghi_chu: chu(l.ghi_chu) })),
    GhiChuNoiBo: h.GhiChuNoiBo.map((g) => ({ id: ma('gc', g.id), don_id: ma('don', g.don_id), noi_dung: g.noi_dung, nguoi: ma('tk', g.nguoi_viet_id), luc: ms(g.thoi_diem) })),
    LichSuTrangThaiDon: h.LichSuTrangThaiDon.map((l) => ({ id: ma('ls', l.id), don_id: ma('don', l.don_id), cu: l.trang_thai_cu, moi: l.trang_thai_moi, nguoi: ma('tk', l.nguoi_doi_id),
      luc: ms(l.thoi_diem), ghi_chu: chu(l.ghi_chu) })),
    ThongBao: h.ThongBao.map((t) => ({ id: ma('tb', t.id), nguoi_nhan: ma('tk', t.tai_khoan_id), tieu_de: t.tieu_de, noi_dung: t.noi_dung, lien_ket: chu(t.lien_ket), da_doc: t.da_doc, luc: ms(t.thoi_diem) })),
    HangDoiEmail: h.HangDoiEmail.map((e) => {
      const i = e.noi_dung.lastIndexOf(LIEN_KET_THU);
      return { id: ma('em', e.id), thong_bao_id: ma('tb', e.thong_bao_id), den: e.den_email, tieu_de: e.tieu_de, noi_dung: i < 0 ? e.noi_dung : e.noi_dung.slice(0, i),
        lien_ket: i < 0 ? '' : e.noi_dung.slice(i + LIEN_KET_THU.length), da_gui: e.trang_thai === 'DA_GUI', luc: ms(e.ngay_tao) };
    }),
    NhatKy: h.NhatKy.map((n) => ({ id: ma('nk', n.id), ai: n.tai_khoan_id == null ? 'HE_THONG' : ma('tk', n.tai_khoan_id), hanh_dong: n.hanh_dong,
      doi_tuong: ma(TIEN_TO[n.doi_tuong], n.doi_tuong_id), chi_tiet: chu(n.chi_tiet && n.chi_tiet.mo_ta), luc: ms(n.thoi_diem) })),
    PhienChat: h.PhienChat.map((p) => ({ id: 'pc-' + p.id, tai_khoan_id: ma('tk', p.tai_khoan_id), bat_dau: ms(p.bat_dau), ket_thuc: ms(p.ket_thuc) })),
    TinNhan: h.TinNhan.map((m) => ({ id: ma('tn', m.id), phien_id: 'pc-' + m.phien_id, nguoi_gui: m.nguoi_gui, noi_dung: m.noi_dung, nguon: nguonCua(m.id), goi_y: m.bo_loc_goi_y || [],
      chua_tra_loi: m.chua_tra_loi_duoc, ...(m.da_xu_ly == null ? {} : { da_xu_ly: m.da_xu_ly }), ...(m.danh_gia == null ? {} : { danh_gia: m.danh_gia }), luc: ms(m.thoi_diem), ...(m.hien_thi || {}) })),
    TriThucChatbot: h.TriThucChatbot.map((k) => ({ id: ma('tt', k.id), chu_de: k.chu_de, cau_hoi_mau: k.cau_hoi_mau, noi_dung: k.noi_dung_tra_loi, tu_khoa: k.tu_khoa || [],
      trang_thai: k.trang_thai, nguoi_cap_nhat: ma('tk', k.nguoi_cap_nhat_id), cap_nhat: ms(k.ngay_cap_nhat) }))
  };
}

/** Dữ liệu mẫu dùng khoá dạng chữ ("tk-uv1", "don-1-ls0"): đổi sang dạng tiền tố + số để khớp BIGSERIAL, và thêm hai bảng danh mục. */
function chuanHoaDuLieuMau(db, danhMuc) {
  const doi = new Map();
  Object.entries(TIEN_TO).forEach(([bang, tienTo]) => {
    let n = 0;
    db[bang].forEach((x) => { n += 1; doi.set(x.id, tienTo + '-' + (bang === 'PhienChat' ? PHIEN_CHAT_MAU : n)); });
  });
  const kq = JSON.parse(JSON.stringify(db), (_, v) => (typeof v === 'string' && doi.has(v) ? doi.get(v) : v));
  kq.NganhNghe = danhMuc.nganhNghe.map((ten, i) => ({ id: i + 1, ten }));
  kq.KyNang = danhMuc.kyNang.map((ten, i) => ({ id: i + 1, ten }));
  return kq;
}

module.exports = { BANG, TIEN_TO, tachHang, ghepDoiTuong, chuanHoaDuLieuMau };
