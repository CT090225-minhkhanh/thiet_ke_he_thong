// Kiểm thử phần CSDL: lược đồ khớp ERD, ánh xạ không mất dữ liệu, ghi và đọc lại qua máy chủ.
// Mặc định chạy trên PGlite. Muốn chạy trên PostgreSQL thật (CSDL RỖNG, sẽ bị ghi): đặt biến TEST_DATABASE_URL.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const App = require('../may-chu/nghiep-vu');
const { BANG, tachHang, ghepDoiTuong, chuanHoaDuLieuMau } = require('../may-chu/anh-xa');
const { taoMayChu } = require('../may-chu/may-chu');

const NGAY = 86400000;
const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'csdl-demo-'));
let mayChu, web, goc;

async function moMayChu() {
  mayChu = await taoMayChu({ url: process.env.TEST_DATABASE_URL, thuMuc, chuKyEmail: 100, tuyChon: { doTreAI: 20, thoiGianChoAI: 100 } });
  web = http.createServer(mayChu.xuLy);
  await new Promise((r) => web.listen(0, '127.0.0.1', r));
  goc = 'http://127.0.0.1:' + web.address().port;
}
async function dongMayChu() { web.closeAllConnections(); await new Promise((r) => web.close(r)); await mayChu.dong(); }
const sql = async (cau, ts) => (await mayChu.csdl.query(cau, ts)).rows;

/** Một trình duyệt: giữ cookie phiên, ném lỗi kèm mã giống khi gọi hàm trực tiếp. */
function trinhDuyet() {
  let cookie = '';
  return async (duongDan, ...thamSo) => {
    const res = await fetch(goc + '/api/' + duongDan, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(thamSo) });
    if (res.headers.get('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
    const { kq, loi } = await res.json();
    if (loi) throw Object.assign(new Error(loi.message), { ma: loi.ma });
    return kq;
  };
}

test.before(moMayChu);
test.after(async () => { await dongMayChu(); fs.rmSync(thuMuc, { recursive: true, force: true }); });

test('Lược đồ khớp ERD trong csdl-01-erd.drawio: đủ bảng, đúng tên cột, kiểu, khoá chính, cho phép rỗng', async () => {
  const xml = fs.readFileSync(path.join(__dirname, '../../../diagrams/drawio/chuong-5/csdl-01-erd.drawio'), 'utf8');
  const o = [...xml.matchAll(/<mxCell ([^>]*)>/g)].map((m) => Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((x) => [x[1], x[2]])));
  const bang = new Map(o.filter((x) => (x.style || '').startsWith('swimlane')).map((x) => [x.id, { ten: x.value, cot: [] }]));
  o.filter((x) => bang.has(x.parent)).forEach((x) => {
    const m = /^(PK,FK|PK|FK|UQ)?\s*(\w+) : ([\w()[\]]+)\s*(\(null\))?$/.exec(x.value.replace(/&#160;|&nbsp;/g, ' ').trim());
    assert.ok(m, 'không đọc được cột: ' + x.value);
    bang.get(x.parent).cot.push({ ten: m[2], kieu: m[3], pk: /PK/.test(m[1] || ''), uq: m[1] === 'UQ', rong: !!m[4] });
  });
  assert.deepEqual([...bang.values()].map((b) => b.ten).sort(), Object.keys(BANG).sort());

  const KIEU = { BIGSERIAL: 'int8', BIGINT: 'int8', SERIAL: 'int4', INT: 'int4', SMALLINT: 'int2', TEXT: 'text', 'TEXT[]': '_text', BOOLEAN: 'bool', DATE: 'date',
    TIMESTAMPTZ: 'timestamptz', JSONB: 'jsonb', UUID: 'uuid', TSVECTOR: 'tsvector' };
  for (const b of bang.values()) {
    const thuc = new Map((await sql(`SELECT column_name, udt_name, character_maximum_length AS dai, is_nullable = 'YES' AS rong FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1`, [b.ten])).map((c) => [c.column_name, c]));
    for (const c of b.cot) {
      const t = thuc.get(c.ten), v = /^VARCHAR\((\d+)\)$/.exec(c.kieu);
      assert.ok(t, `thiếu cột ${b.ten}.${c.ten}`);
      assert.equal(t.udt_name, v ? 'varchar' : KIEU[c.kieu], `kiểu của ${b.ten}.${c.ten}`);
      if (v) assert.equal(t.dai, Number(v[1]), `độ dài của ${b.ten}.${c.ten}`);
      assert.equal(t.rong, c.rong, `cho phép rỗng của ${b.ten}.${c.ten}`);
    }
    const khoa = await sql(`SELECT a.attname AS ten FROM pg_index i JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey) WHERE i.indrelid = $1::regclass AND i.indisprimary`, [`"${b.ten}"`]);
    assert.deepEqual(khoa.map((k) => k.ten).sort(), b.cot.filter((c) => c.pk).map((c) => c.ten).sort(), 'khoá chính của ' + b.ten);
    for (const c of b.cot.filter((x) => x.uq)) {
      const uq = await sql(`SELECT 1 FROM pg_index i JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = i.indkey[0] WHERE i.indrelid = $1::regclass AND i.indisunique AND i.indnatts = 1 AND a.attname = $2`, [`"${b.ten}"`, c.ten]);
      assert.equal(uq.length, 1, `UNIQUE của ${b.ten}.${c.ten}`);
    }
  }
});

test('Ánh xạ hai chiều không làm mất dữ liệu mẫu', () => {
  const db = chuanHoaDuLieuMau(App.taoDuLieuMau(), App.DanhMuc);
  const hang = JSON.parse(JSON.stringify(tachHang(db)));
  const lai = ghepDoiTuong(hang);
  assert.deepEqual(JSON.parse(JSON.stringify(tachHang(lai))), hang);
  Object.keys(lai).forEach((bang) => lai[bang].forEach((x, i) => Object.entries(db[bang][i]).forEach(([k, v]) => {
    if (k === 'han_nop') assert.equal(Math.abs(x[k] - v) < 60000, true, bang + '.' + k);
    else if (k === 'ky_nang') assert.deepEqual([...x[k]].sort(), [...v].sort());
    else if (v !== '' && v != null) assert.deepEqual(x[k], v, bang + '.' + k);
  })));
});

test('Nộp đơn: ghi đúng các bảng, tắt máy chủ rồi mở lại vẫn còn', async () => {
  const an = trinhDuyet();
  await an('TaiKhoan/dangNhap', 'an.nguyen@sv.demo', 'Demo1234');
  const don = await an('UngTuyen/nopDon', { tin_id: 'tin-1', cv_id: 'cv-1', thu_gioi_thieu: 'Thư của An', dong_y: true });
  await dongMayChu();
  await moMayChu();
  const id = Number(don.id.split('-')[1]);
  const [d] = await sql(`SELECT trang_thai, thu_gioi_thieu, lan_nop FROM "DonUngTuyen" WHERE id = $1`, [id]);
  assert.deepEqual({ ...d }, { trang_thai: 'DA_NOP', thu_gioi_thieu: 'Thư của An', lan_nop: 1 });
  assert.equal((await sql(`SELECT 1 FROM "LichSuTrangThaiDon" WHERE don_id = $1`, [id])).length, 1);
  assert.equal((await sql(`SELECT 1 FROM "ThongBao" t JOIN "HangDoiEmail" e ON e.thong_bao_id = t.id WHERE t.loai_su_kien IN ('NOP_DON', 'DON_MOI') AND t.thoi_diem > now() - interval '1 minute'`)).length, 2);
  await assert.rejects(an('UngTuyen/donCuaToi'), (e) => e.ma === 'CHUA_DANG_NHAP', 'khởi động lại thì phải đăng nhập lại');
  await an('TaiKhoan/dangNhap', 'an.nguyen@sv.demo', 'Demo1234');
  await assert.rejects(an('UngTuyen/nopDon', { tin_id: 'tin-1', cv_id: 'cv-1', dong_y: true }), (e) => e.ma === 'BR1');
});

test('Hai trình duyệt dùng chung dữ liệu nhưng khác phiên đăng nhập; sửa bằng SQL thì trang thấy ngay', async () => {
  const canBo = trinhDuyet(), khach = trinhDuyet();
  await canBo('TaiKhoan/dangNhap', 'canbo@hocvien.demo', 'Demo1234');
  await canBo('Duyet/duyetTin', 'tin-13');
  assert.equal(await khach('TaiKhoan/hienTai'), null);
  assert.equal((await khach('TuyenDung/timKiem', { tu_khoa: 'devops' })).tong, 1);
  await sql(`UPDATE "TinTuyenDung" SET tieu_de = 'Thực tập sinh Hạ tầng' WHERE id = 13`);
  assert.equal((await khach('TuyenDung/chiTiet', 'tin-13')).tin.tieu_de, 'Thực tập sinh Hạ tầng');
});

test('Đăng nhập sai vẫn được đếm trong CSDL dù thao tác báo lỗi', async () => {
  const a = trinhDuyet();
  await assert.rejects(a('TaiKhoan/dangNhap', 'dung.pham@sv.demo', 'sai'));
  assert.equal((await sql(`SELECT so_lan_sai FROM "TaiKhoan" WHERE email = 'dung.pham@sv.demo'`))[0].so_lan_sai, 1);
});

test('Đăng ký, kích hoạt qua liên kết trong email, email được tác vụ nền gửi', async () => {
  const a = trinhDuyet();
  await a('TaiKhoan/dangKy', { ho_ten: 'Người Mới', email: 'moi@sv.demo', mat_khau: 'Abcd1234', nhap_lai: 'Abcd1234', dong_y: true });
  await new Promise((r) => setTimeout(r, 400));
  const thu = (await a('ThongBao/hopThu')).find((e) => e.den === 'moi@sv.demo');
  assert.equal(thu.da_gui, true);
  await a('TaiKhoan/xacThucEmail', thu.lien_ket.split('/').pop());
  const tk = await a('TaiKhoan/dangNhap', 'moi@sv.demo', 'Abcd1234');
  assert.equal(tk.trang_thai, 'HOAT_DONG');
  assert.equal(tk.mat_khau_bam, undefined, 'không gửi mật khẩu băm về trình duyệt');
});

test('Chatbot: hỏi đáp lưu vào TinNhan kèm nguồn; hai người hỏi cùng lúc không đè nhau', async () => {
  const [k1, k2] = await Promise.all([trinhDuyet()('Chatbot/hoi', 'Viết CV thế nào?'), trinhDuyet()('Chatbot/hoi', 'Mức lương ngành IT')]);
  assert.notEqual(k1.tra_loi.id, k2.tra_loi.id);
  for (const k of [k1, k2]) {
    const id = Number(k.tra_loi.id.split('-')[1]);
    assert.equal((await sql(`SELECT noi_dung FROM "TinNhan" WHERE id = $1`, [id]))[0].noi_dung, k.tra_loi.noi_dung);
    assert.ok((await sql(`SELECT 1 FROM "TinNhan_TriThuc" WHERE tin_nhan_id = $1`, [id])).length >= 1);
  }
});

test('Lương lẻ lưu được; dữ liệu quá dài báo lỗi dễ hiểu và không ghi dở dang; không tự đặt được trạng thái tin', async () => {
  const hr = trinhDuyet();
  await hr('TaiKhoan/dangNhap', 'hr@saoviet.demo', 'Demo1234');
  const tin = { tieu_de: 'Tin lương lẻ', nganh: 'Kế toán', mo_ta: 'm', yeu_cau: 'y', dia_diem: 'Hà Nội', hinh_thuc: 'Thực tập', cap_bac: 'Thực tập sinh', so_luong: 1, luong_min: 3.5, luong_max: 4, han_nop: Date.now() + 9 * NGAY, ky_nang: ['Excel'] };
  const t = await hr('TuyenDung/taoTin', tin, false);
  assert.equal((await hr('TuyenDung/tinCuaToi', t.id)).luong_min, 3.5);
  const truoc = (await sql(`SELECT count(*)::int AS n FROM "TinTuyenDung"`))[0].n;
  await assert.rejects(hr('TuyenDung/taoTin', { ...tin, tieu_de: 'x'.repeat(201) }, false), /quá giới hạn/);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM "TinTuyenDung"`))[0].n, truoc);
  await hr('TuyenDung/suaTin', t.id, { trang_thai: 'DANG_TUYEN', tieu_de: 'Tin đổi tên' });
  assert.equal((await hr('TuyenDung/tinCuaToi', t.id)).trang_thai, 'NHAP');
  await hr('TuyenDung/xoaTin', t.id);
});

test('CSDL tự chặn dữ liệu sai: BR1, BR10, BR11, BR13; cột tim_kiem tìm được không dấu', async () => {
  const chan = (cau, ma) => assert.rejects(sql(cau), (e) => ma.includes(e.code), cau);
  await chan(`INSERT INTO "DonUngTuyen" (ung_vien_id, tin_id, cv_id, dong_y_chia_se_luc, trang_thai, lan_nop) VALUES (1, 2, 1, now(), 'DA_NOP', 1)`, '23505');
  await chan(`UPDATE "TinTuyenDung" SET luong_min = 9000000, luong_max = 1000000 WHERE id = 1`, '23514');
  await chan(`DELETE FROM "HoSoCV" WHERE id = 1`, ['23001', '23503']);
  // Đơn đã kết thúc: quy tắc nghiệp vụ cho xoá CV nhưng khoá ngoại thì không, người dùng phải nhận được lời giải thích
  await sql(`UPDATE "DonUngTuyen" SET trang_thai = 'KHONG_DAT' WHERE cv_id = 1`);
  const an = trinhDuyet();
  await an('TaiKhoan/dangNhap', 'an.nguyen@sv.demo', 'Demo1234');
  await assert.rejects(an('HoSo/xoaCV', 'cv-1'), /BR11/);
  assert.equal((await an('HoSo/dsCV')).length, 2);
  await chan(`INSERT INTO "CongTy" (ten, ma_so_thue, trang_thai_duyet) VALUES ('Trùng', '0101234567', 'CHO_DUYET')`, '23505');
  assert.ok((await sql(`SELECT 1 FROM "TinTuyenDung" WHERE tim_kiem @@ plainto_tsquery('simple', 'kiem thu')`)).length >= 1);
});

test('API chỉ mở các hàm cho phép, trang web không lộ tệp dữ liệu', async () => {
  const a = trinhDuyet();
  await assert.rejects(a('ThongBao/gui', ['tk-1'], 'x', 'y'), /Không có chức năng/);
  await assert.rejects(a('constructor/constructor'), /Không có chức năng/);
  await assert.rejects(a('Duyet/hangCho'), (e) => e.ma === 'CHUA_DANG_NHAP');
  assert.equal((await fetch(goc + '/api/MoPhong/datLaiDuLieu', { method: 'POST', body: '[]' })).status, 405);
  for (const d of ['/may-chu/may-chu.js', '/package.json', '/js/..%2fpackage.json']) assert.equal((await fetch(goc + d)).status, 404, d);
  assert.match(await (await fetch(goc + '/csdl?bang=TinTuyenDung')).text(), /Thực tập sinh Frontend/);
});

test('Đặt lại dữ liệu đưa CSDL về đúng dữ liệu mẫu', async () => {
  await trinhDuyet()('MoPhong/datLaiDuLieu');
  const so = async (b) => (await sql(`SELECT count(*)::int AS n FROM "${b}"`))[0].n;
  const mau = App.taoDuLieuMau();
  for (const b of ['TaiKhoan', 'TinTuyenDung', 'DonUngTuyen', 'TinNhan', 'ThongBao', 'NhatKy']) assert.equal(await so(b), mau[b].length, b);
  const a = trinhDuyet();
  await a('TaiKhoan/dangNhap', 'an.nguyen@sv.demo', 'Demo1234');
  assert.ok((await a('UngTuyen/nopDon', { tin_id: 'tin-1', cv_id: 'cv-1', dong_y: true })).id);
});
