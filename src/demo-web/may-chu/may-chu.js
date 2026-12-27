/*
 * Máy chủ chạy trên máy cá nhân cho bản demo: phục vụ trang web và API nghiệp vụ, dữ liệu lưu trong PostgreSQL.
 * Chạy: npm install (một lần) rồi npm start, mở http://localhost:8080
 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const App = require('./nghiep-vu');
const { moCSDL } = require('./csdl');
const { KhoPG } = require('./kho-pg');
const { trangCSDL } = require('./trang-csdl');

const GOC = path.join(__dirname, '..');
const KIEU_TEP = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
const TEP_CONG_KHAI = /^\/(index\.html|(css|js|anh)\/[\w-]+\.(css|js|png))$/;

// Chỉ những hàm giao diện cần mới gọi được qua mạng. Quyền theo vai trò vẫn do tầng nghiệp vụ kiểm tra.
const HAM_CONG_KHAI = {
  TaiKhoan: ['hienTai', 'dangKy', 'xacThucEmail', 'timTheoMaXacThuc', 'guiLaiXacThuc', 'dangNhap', 'dangXuat'],
  QuanTri: ['dsTaiKhoan', 'taoTaiKhoan', 'doiTrangThai', 'nhatKy'],
  HoSo: ['cuaToi', 'capNhat', 'dsCV', 'taoCVTuMau', 'taiCVLen', 'datMacDinh', 'xoaCV'],
  TuyenDung: ['timKiem', 'chiTiet', 'daLuu', 'batTatLuuTin', 'dsTinDaLuu', 'congTy', 'dsCongTy', 'congTyCuaToi', 'capNhatCongTy', 'dsTinCuaToi', 'tinCuaToi',
    'taoTin', 'suaTin', 'guiDuyetTin', 'dongTin', 'xoaTin', 'saoChepTin'],
  Duyet: ['hangCho', 'duyetTin', 'tuChoiTin', 'duyetCongTy', 'duyetNhaTuyenDung'],
  UngTuyen: ['kiemTra', 'nopDon', 'donCuaToi', 'chiTietDonCuaToi', 'rutDon', 'dsDonTheoTin', 'chiTietDonNTD', 'capNhatTrangThai', 'capNhatHangLoat', 'themGhiChu'],
  ThongBao: ['cuaToi', 'soChuaDoc', 'danhDauDaDoc', 'hopThu'],
  Chatbot: ['moPhien', 'nhatKyLoiNhac', 'hoi', 'danhGia', 'dsTriThuc', 'luuTriThuc', 'doiTrangThaiTriThuc', 'cauHoiChuaTraLoi', 'danhDauDaXuLy'],
  ThongKe: ['tinh'],
  MoPhong: ['cheDoAI', 'datCheDoAI', 'datLaiDuLieu', 'dangNhapNhanh']
};
const COT_BI_MAT = new Set(['mat_khau_bam', 'ma_xac_thuc']); // không bao giờ gửi về trình duyệt

function loiCSDL(e) {
  // ON DELETE RESTRICT: PostgreSQL 18 báo 23001, bản cũ hơn báo 23503
  if (/^(23001|23503)$/.test(e.code) && /cv_id/.test(e.constraint || e.message)) return 'CV này đang gắn với một đơn ứng tuyển nên không xoá được (BR11).';
  if (e.code === '23505') return 'Dữ liệu bị trùng với bản ghi đã có trong CSDL.';
  if (e.code === '22001') return 'Nội dung nhập dài quá giới hạn cho phép.';
  if (e.code === '22003') return 'Số nhập vào quá lớn.';
  if (/^(22|23)/.test(e.code || '')) return 'Dữ liệu không hợp lệ nên CSDL từ chối lưu.';
  return null;
}

async function taoMayChu({ url, thuMuc, chuKyEmail = 3000, tuyChon } = {}) {
  const csdl = await moCSDL({ url, thuMuc });
  const khoPG = new KhoPG(csdl);
  if (csdl.moiTao) await khoPG.datLaiDuLieu();

  const phien = new Map(); // mã phiên trong cookie -> dữ liệu phiên (tài khoản đang đăng nhập, phiên chat)
  const nhatKyLoiNhac = [];
  const heThong = (kho) => App.taoHeThong(kho, Object.assign({ nhatKyLoiNhac }, tuyChon));

  async function goi(nhom, ham, thamSo, storage) {
    let kho, choKetQua, loi;
    await khoPG.khoa(async () => {
      kho = await khoPG.nap(storage);
      try {
        const kq = heThong(kho)[nhom][ham](...thamSo);
        // Chatbot chờ Dịch vụ AI tới 8 giây: không giữ khoá trong lúc chờ để người khác vẫn dùng được
        choKetQua = Promise.resolve(kq);
        choKetQua.catch(() => {});
      } catch (e) {
        if (!(e instanceof App.LoiNghiepVu)) throw e;
        loi = e; // vẫn ghi CSDL, ví dụ số lần đăng nhập sai
      }
      await khoPG.ghi(kho);
    });
    if (loi) throw loi;
    if (ham !== 'hoi') return choKetQua;
    const kq = await choKetQua;
    await khoPG.khoa(() => khoPG.ghi(kho));
    return kq;
  }

  function layPhien(req, res) {
    let ma = (/(?:^|;\s*)phien=([\w-]+)/.exec(req.headers.cookie || '') || [])[1];
    if (!ma || !phien.has(ma)) {
      ma = randomUUID();
      phien.set(ma, App.boNhoTam());
      res.setHeader('Set-Cookie', `phien=${ma}; HttpOnly; SameSite=Strict; Path=/`);
    }
    return phien.get(ma);
  }

  function traJSON(res, ma, dl) {
    res.writeHead(ma, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(dl, (k, v) => (COT_BI_MAT.has(k) ? undefined : v)));
  }

  async function docThan(req) {
    let than = '';
    for await (const phan of req.setEncoding('utf8')) {
      than += phan;
      if (than.length > 200000) throw new App.LoiNghiepVu('Dữ liệu gửi lên quá lớn.');
    }
    const thamSo = JSON.parse(than);
    if (!Array.isArray(thamSo)) throw new SyntaxError('Tham số phải là một mảng');
    return thamSo;
  }

  async function xuLyAPI(req, res, duongDan) {
    if (duongDan === '/api/trang-thai') return traJSON(res, 200, { csdl: csdl.ten });
    const [, , nhom, ham] = duongDan.split('/');
    if (!Object.hasOwn(HAM_CONG_KHAI, nhom) || !HAM_CONG_KHAI[nhom].includes(ham)) return traJSON(res, 404, { loi: { message: 'Không có chức năng này.' } });
    // Bắt buộc JSON để trang web khác không gửi form tới máy chủ được
    if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) return traJSON(res, 405, { loi: { message: 'Chỉ nhận POST dạng JSON.' } });
    const storage = layPhien(req, res);
    try {
      traJSON(res, 200, { kq: await goi(nhom, ham, await docThan(req), storage) });
    } catch (e) {
      if (e instanceof App.LoiNghiepVu) return traJSON(res, 400, { loi: { message: e.message, ma: e.ma } });
      if (e instanceof SyntaxError) return traJSON(res, 400, { loi: { message: 'Dữ liệu gửi lên không hợp lệ.' } });
      const thongDiep = loiCSDL(e);
      if (!thongDiep) console.error(e);
      traJSON(res, thongDiep ? 400 : 500, { loi: { message: thongDiep || 'Máy chủ gặp lỗi, xem chi tiết ở cửa sổ đang chạy máy chủ.', ma: 'CSDL' } });
    }
  }

  async function xuLy(req, res) {
    const duongDan = new URL(req.url, 'http://localhost').pathname;
    if (duongDan.startsWith('/api/')) return xuLyAPI(req, res, duongDan);
    if (duongDan === '/csdl') {
      const html = await trangCSDL(csdl, new URL(req.url, 'http://localhost').searchParams.get('bang'));
      res.writeHead(200, { 'Content-Type': KIEU_TEP['.html'], 'Cache-Control': 'no-store' });
      return res.end(html);
    }
    const tep = duongDan === '/' ? '/index.html' : duongDan;
    if (!TEP_CONG_KHAI.test(tep) || !fs.existsSync(path.join(GOC, tep))) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': KIEU_TEP[path.extname(tep)], 'Cache-Control': 'no-cache' });
    fs.createReadStream(path.join(GOC, tep)).pipe(res);
  }

  // Tiến trình nền (mục 5.4): gửi email trong hàng đợi. Thiết kế là 30 giây, demo chạy 3 giây cho dễ thấy.
  const nenEmail = setInterval(async () => {
    try {
      const { rows } = await csdl.query(`SELECT 1 FROM "HangDoiEmail" WHERE trang_thai = 'CHO_GUI' LIMIT 1`);
      if (rows.length) await goi('ThongBao', 'xuLyHangDoiEmail', [], App.boNhoTam());
    } catch (e) { console.error('Tác vụ gửi email lỗi:', e.message); }
  }, chuKyEmail);

  return {
    csdl,
    xuLy: (req, res) => xuLy(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end('Máy chủ gặp lỗi'); }),
    dong: async () => { clearInterval(nenEmail); await khoPG.khoa(() => csdl.dong()); }
  };
}

module.exports = { taoMayChu, HAM_CONG_KHAI };

if (require.main === module) {
  const cong = Number(process.env.PORT) || 8080;
  let mayChu = null;
  const web = http.createServer((req, res) => {
    if (mayChu) return mayChu.xuLy(req, res);
    res.writeHead(503); res.end('Đang khởi động, vui lòng tải lại sau vài giây.');
  });
  web.on('error', (e) => {
    console.error(e.code === 'EADDRINUSE' ? `Cổng ${cong} đang được dùng. Có thể demo đã chạy sẵn: thử mở http://localhost:${cong}` : e.message);
    process.exit(1);
  });
  // Giữ cổng trước rồi mới mở CSDL, để hai máy chủ không cùng mở một thư mục dữ liệu. Chỉ nghe trên máy này.
  web.listen(cong, '127.0.0.1', async () => {
    try {
      mayChu = await taoMayChu({ url: process.env.DATABASE_URL, thuMuc: path.join(__dirname, 'du-lieu') });
      console.log(`CSDL: ${mayChu.csdl.ten}${mayChu.csdl.moiTao ? ' (vừa tạo, đã nạp dữ liệu mẫu)' : ''}`);
      console.log(`Mở demo:  http://localhost:${cong}\nXem CSDL: http://localhost:${cong}/csdl\nDừng: Ctrl+C`);
    } catch (e) { console.error('Không mở được CSDL:', e.message); process.exit(1); }
  });
  const dung = async () => { if (mayChu) await mayChu.dong(); process.exit(0); };
  process.on('SIGINT', dung);
  process.on('SIGTERM', dung);
}
