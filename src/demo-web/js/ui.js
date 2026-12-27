/*
 * Tầng trình bày: khung trang, điều hướng theo vai trò, bộ định tuyến, hộp thoại và khung chat.
 * Tầng này chỉ hiển thị và nhận thao tác; mọi kiểm tra nghiệp vụ gọi xuống App.taoHeThong (services.js).
 */
(function (root) {
  var App = root.App;
  var ht = App.ketNoi();
  var N = ht.nhan;

  var UI = (App.UI = { ht: ht, trang: [], hanhDong: {}, form: {}, thayDoi: {} });

  // ---------- Tiện ích hiển thị ----------
  UI.h = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  var h = UI.h;
  UI.ngay = function (t) { return t ? new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''; };
  UI.ngayGio = function (t) { return t ? new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : ''; };
  UI.luong = function (t) { return t.luong_min == null ? 'Thoả thuận' : t.luong_min + '–' + t.luong_max + ' triệu/tháng'; };
  UI.conLai = function (han) {
    var n = Math.ceil((han - Date.now()) / 86400000);
    return n < 0 ? 'Đã hết hạn' : n === 0 ? 'Hết hạn hôm nay' : 'Còn ' + n + ' ngày';
  };
  var MAU_NHAN = {
    DA_DUYET: 'tot', DANG_TUYEN: 'tot', DAT: 'tot', HOAT_DONG: 'tot',
    CHO_DUYET: 'cho', DA_NOP: 'chinh', DANG_XEM_XET: 'cho', MOI_PHONG_VAN: 'chinh', CHUA_XAC_THUC: 'cho', NHAP: '',
    BI_TU_CHOI: 'loi', KHONG_DAT: 'loi', TAM_KHOA: 'loi', VO_HIEU: 'loi', BI_KHOA: 'loi', HET_HAN: '', DA_DONG: '', DA_RUT: ''
  };
  UI.nhanTT = function (nhom, ma) { return '<span class="nhan ' + (MAU_NHAN[ma] || '') + '">' + h(N[nhom][ma] || ma) + '</span>'; };
  UI.kyNang = function (ds) { return (ds || []).map(function (k) { return '<span class="the-ky-nang">' + h(k) + '</span>'; }).join(''); };
  UI.tuyChon = function (ds, chon, nhanRong) {
    return (nhanRong != null ? '<option value="">' + h(nhanRong) + '</option>' : '') + ds.map(function (x) {
      var gt = typeof x === 'string' ? x : x[0], nhan = typeof x === 'string' ? x : x[1];
      return '<option value="' + h(gt) + '"' + (String(gt) === String(chon) ? ' selected' : '') + '>' + h(nhan) + '</option>';
    }).join('');
  };
  UI.toast = function (thongDiep, kieu) {
    var vung = document.getElementById('vung-toast');
    var el = document.createElement('div');
    el.className = 'toast ' + (kieu || '');
    el.textContent = thongDiep;
    vung.appendChild(el);
    setTimeout(function () { el.remove(); }, kieu === 'loi' ? 6000 : 3500);
  };
  UI.hopThoai = function (html) {
    document.getElementById('vung-hop-thoai').innerHTML = '<div class="lop-phu" data-act="dong-hop-thoai-nen"><div class="hop-thoai" role="dialog" aria-modal="true">' + html + '</div></div>';
    var o = document.querySelector('.hop-thoai input, .hop-thoai textarea, .hop-thoai select, .hop-thoai button');
    if (o) o.focus();
  };
  UI.dongHopThoai = function () { document.getElementById('vung-hop-thoai').innerHTML = ''; };
  UI.xacNhan = function (tieuDe, noiDung, nhanNut, hanhDong, kieuNut, oLyDo) {
    UI._xacNhan = hanhDong;
    UI.hopThoai('<h2>' + h(tieuDe) + '</h2><p class="mo">' + noiDung + '</p>' +
      (oLyDo ? '<label class="truong">' + h(oLyDo) + '<textarea id="ly-do-xac-nhan"></textarea></label>' : '') +
      '<div class="chan"><button class="nut phu" data-act="dong-hop-thoai">Huỷ</button><button class="nut ' + (kieuNut || '') + '" data-act="xac-nhan-ok">' + h(nhanNut) + '</button></div>');
  };
  UI.hanhDong['xac-nhan-ok'] = function () {
    var o = document.getElementById('ly-do-xac-nhan');
    var fn = UI._xacNhan;
    fn(o ? o.value : undefined);
    UI.dongHopThoai();
  };
  UI.hanhDong['dong-hop-thoai'] = UI.dongHopThoai;
  UI.hanhDong['dong-hop-thoai-nen'] = function (el, e) { if (e.target === el) UI.dongHopThoai(); };

  // ---------- Bộ định tuyến ----------
  UI.dangKyTrang = function (mau, ham, tuyChon) { UI.trang.push(Object.assign({ mau: mau, ham: ham }, tuyChon || {})); };
  UI.duongDan = function () {
    var hash = location.hash.slice(1) || '/';
    var i = hash.indexOf('?');
    return { path: i < 0 ? hash : hash.slice(0, i), query: new URLSearchParams(i < 0 ? '' : hash.slice(i + 1)) };
  };
  UI.di = function (hash) { if (location.hash === hash) UI.ve(); else location.hash = hash; };
  UI.ve = function () {
    var dd = UI.duongDan();
    var main = document.getElementById('noi-dung');
    var html = '', sau = null;
    try {
      var tim = null, khop = null;
      UI.trang.some(function (r) { khop = dd.path.match(r.mau); if (khop) { tim = r; return true; } return false; });
      if (!tim) html = '<div class="the"><h2>Không tìm thấy trang</h2><p><a href="#/">Về trang tìm việc</a></p></div>';
      else {
        var kq = tim.ham(khop.slice(1), dd.query);
        if (typeof kq === 'string') html = kq; else { html = kq.html; sau = kq.sau; }
      }
    } catch (e) {
      if (e.ma === 'CHUA_DANG_NHAP') { location.hash = '#/dang-nhap?sau=' + encodeURIComponent(location.hash || '#/'); return; }
      if (!(e instanceof App.LoiNghiepVu)) console.error(e);
      html = '<div class="the"><h2>Không mở được trang</h2><p class="mo">' + h(e.message) + '</p><a class="nut phu" href="#/">Về trang tìm việc</a></div>';
    }
    main.innerHTML = html;
    if (sau) sau();
    UI.veDauTrang();
    UI.veThanhDemo();
    UI.veChat();
  };

  // ---------- Thanh demo (chỉ phục vụ trình diễn, không phải chức năng của hệ thống) ----------
  var TAI_KHOAN_DEMO = [
    ['', '— Đăng nhập nhanh —'], ['an.nguyen@sv.demo', 'Ứng viên: Nguyễn Văn An'], ['binh.tran@sv.demo', 'Ứng viên: Trần Thị Bình'],
    ['hr@saoviet.demo', 'NTD: Sao Việt'], ['tuyendung@minhan.demo', 'NTD: Minh An'], ['hr@huongduong.demo', 'NTD: Hướng Dương (chờ duyệt)'],
    ['canbo@hocvien.demo', 'Cán bộ hỗ trợ việc làm'], ['admin@hocvien.demo', 'Quản trị viên']
  ];
  UI.taiKhoanDemo = TAI_KHOAN_DEMO;
  UI.veThanhDemo = function () {
    var tk = ht.TaiKhoan.hienTai();
    var chuaGui = ht.ThongBao.hopThu().length;
    document.getElementById('thanh-demo').className = 'thanh-demo';
    document.getElementById('thanh-demo').innerHTML =
      '<b>BẢN DEMO</b><span>Dữ liệu giả lập, chatbot trả lời theo tri thức có sẵn (không gọi AI thật)</span>' +
      '<div class="phai">' +
      '<select data-change="dang-nhap-nhanh" aria-label="Đăng nhập nhanh">' + UI.tuyChon(TAI_KHOAN_DEMO, tk ? tk.email : '') + '</select>' +
      '<label>Dịch vụ AI: <select data-change="che-do-ai">' + UI.tuyChon([['BINH_THUONG', 'Bình thường'], ['CHAM', 'Chậm (> 8 giây)'], ['LOI', 'Lỗi']], ht.MoPhong.cheDoAI()) + '</select></label>' +
      '<a href="#/hop-thu">Hộp thư email (' + chuaGui + ')</a>' +
      '<a href="#/loi-nhac-ai">Lời nhắc gửi AI</a>' +
      (ht.csdl ? '<a href="csdl" target="_blank">Xem CSDL</a>' : '') +
      '<a href="#/gioi-thieu">Hướng dẫn demo</a>' +
      '<button data-act="dat-lai">Đặt lại dữ liệu</button></div>';
  };
  UI.thayDoi['dang-nhap-nhanh'] = function (el) {
    if (!el.value) { ht.TaiKhoan.dangXuat(); UI.di('#/'); return; }
    var tk = ht.MoPhong.dangNhapNhanh(el.value);
    UI.toast('Đã đăng nhập: ' + tk.ho_ten + ' (' + N.vaiTro[tk.vai_tro] + ')', 'tot');
    UI.chat.mo = false;
    UI.di(ht.TaiKhoan.trangChuTheoVaiTro(tk));
  };
  UI.thayDoi['che-do-ai'] = function (el) {
    ht.MoPhong.datCheDoAI(el.value);
    UI.toast(el.value === 'BINH_THUONG' ? 'Dịch vụ AI hoạt động bình thường' : el.value === 'CHAM' ? 'Mô phỏng Dịch vụ AI chậm quá 8 giây' : 'Mô phỏng Dịch vụ AI trả lỗi');
  };
  UI.hanhDong['dat-lai'] = function () {
    UI.xacNhan('Đặt lại dữ liệu demo?', 'Mọi thay đổi trong buổi demo sẽ mất, dữ liệu mẫu được tạo lại từ đầu.', 'Đặt lại', function () {
      ht.MoPhong.datLaiDuLieu(); UI.chat.mo = false; UI.toast('Đã đặt lại dữ liệu mẫu', 'tot'); UI.di('#/');
    }, 'nguy');
  };

  // ---------- Đầu trang theo vai trò ----------
  var MENU = {
    KHACH: [['#/', 'Tìm việc làm'], ['#/cong-ty', 'Doanh nghiệp'], ['#/gioi-thieu', 'Hướng dẫn demo']],
    UNG_VIEN: [['#/', 'Tìm việc làm'], ['#/don-cua-toi', 'Đơn ứng tuyển của tôi'], ['#/tin-da-luu', 'Tin đã lưu'], ['#/ho-so', 'Hồ sơ của tôi']],
    NHA_TUYEN_DUNG: [['#/ntd/tin', 'Tin tuyển dụng'], ['#/ntd/ung-vien', 'Ứng viên'], ['#/ntd/cong-ty', 'Hồ sơ công ty']],
    CAN_BO: [['#/can-bo/duyet', 'Chờ duyệt'], ['#/can-bo/tri-thuc', 'Tri thức chatbot'], ['#/can-bo/thong-ke', 'Thống kê'], ['#/nhat-ky', 'Nhật ký']],
    QUAN_TRI: [['#/qtv/tai-khoan', 'Tài khoản'], ['#/nhat-ky', 'Nhật ký']]
  };
  UI.veDauTrang = function () {
    var tk = ht.TaiKhoan.hienTai();
    var menu = MENU[tk ? tk.vai_tro : 'KHACH'];
    var path = '#' + UI.duongDan().path;
    var dangChon = menu.reduce(function (best, m) { return path.indexOf(m[0]) === 0 && m[0].length > best.length ? m[0] : best; }, '');
    var phai;
    if (!tk) phai = '<a class="nut phu" href="#/dang-nhap">Đăng nhập</a><a class="nut" href="#/dang-nhap?tab=dang-ky">Đăng ký</a>';
    else {
      var chu = tk.ho_ten.split(' ').slice(-2).map(function (x) { return x[0]; }).join('').toUpperCase();
      phai = '<a class="chuong" href="#/thong-bao" aria-label="Thông báo">Thông báo · ' + ht.ThongBao.soChuaDoc() + '</a>' +
        '<div class="hang" style="gap:8px"><div class="avatar" aria-hidden="true">' + h(chu) + '</div><div><div style="font-size:14px;font-weight:600">' + h(tk.ho_ten) +
        '</div><div class="ten-vai-tro">' + h(N.vaiTro[tk.vai_tro]) + '</div></div></div><button class="nut phu nho" data-act="dang-xuat">Đăng xuất</button>';
    }
    document.getElementById('dau-trang').innerHTML = '<div class="trong"><a class="logo" href="' + (tk ? ht.TaiKhoan.trangChuTheoVaiTro(tk) : '#/') +
      '" style="text-decoration:none"><b>CỔNG VIỆC LÀM</b><span>' + (tk && tk.vai_tro === 'NHA_TUYEN_DUNG' ? 'Dành cho nhà tuyển dụng' : tk && (tk.vai_tro === 'CAN_BO' || tk.vai_tro === 'QUAN_TRI') ? 'Trang quản lý' : 'Dành cho sinh viên') +
      '</span></a><nav class="menu" aria-label="Điều hướng chính">' + menu.map(function (m) {
        return '<a href="' + m[0] + '"' + (m[0] === dangChon ? ' class="dang-chon" aria-current="page"' : '') + '>' + h(m[1]) + '</a>';
      }).join('') + '</nav><div class="nguoi-dung">' + phai + '</div></div>';
  };
  UI.hanhDong['dang-xuat'] = function () { ht.TaiKhoan.dangXuat(); UI.chat.mo = false; UI.toast('Đã đăng xuất'); UI.di('#/'); };

  // ---------- Khung chat (UC12, UC12.1; giao diện theo Hình 5.24–5.29) ----------
  UI.chat = { mo: false, dangCho: false, cauHoiCho: '' };
  function veNoiDungBot(s) {
    var dong = String(s).split('\n'), html = '', trongDs = false;
    dong.forEach(function (d) {
      if (/^\s*-\s+/.test(d)) { if (!trongDs) { html += '<ul>'; trongDs = true; } html += '<li>' + h(d.replace(/^\s*-\s+/, '')) + '</li>'; }
      else { if (trongDs) { html += '</ul>'; trongDs = false; } if (d.trim()) html += '<p>' + h(d) + '</p>'; }
    });
    if (trongDs) html += '</ul>';
    return html;
  }
  function veTinNhanBot(m) {
    var html = '<div class="bong-bot"><div class="ten-bot">Trợ lý việc làm</div><div class="noi-dung">' + veNoiDungBot(m.noi_dung) + '</div>';
    if (m.loai === 'TRA_LOI' || m.loai === 'TU_CHOI') html += '<div class="nhan-tu-dong">Trả lời tự động, có thể chưa chính xác.</div>';
    (m.nguon_ten || []).forEach(function (n) { html += '<span class="chip-nguon">📖 Nguồn: ' + h(n) + '</span>'; });
    (m.goi_y || []).forEach(function (g) {
      html += '<div class="the-goi-y"><span>' + h(g.nhan) + ' – ' + g.so_tin + ' tin</span><button class="nut phu nho" data-act="chat-xem-tin" data-loc="' + h(JSON.stringify(g.bo_loc)) + '">Xem tin</button></div>';
    });
    if (m.loai === 'KHONG_TRA_LOI_DUOC' || m.loai === 'LOI' || m.loai === 'HET_GIO') {
      html += '<div class="hang" style="margin-top:8px">' + (m.cau_hoi_goc ? '<button class="nut nho" data-act="chat-thu-lai" data-q="' + h(m.cau_hoi_goc) + '">Thử lại</button>' : '') +
        '<button class="nut lien-ket" data-act="chat-hoi" data-q="Liên hệ cán bộ">Liên hệ cán bộ</button></div>';
    }
    if (m.loai === 'TRA_LOI') {
      html += '<div class="danh-gia">Câu trả lời hữu ích?<button aria-label="Hữu ích" class="' + (m.danh_gia === 1 ? 'chon' : '') + '" data-act="chat-danh-gia" data-id="' + m.id + '" data-diem="1">👍</button>' +
        '<button aria-label="Chưa hữu ích" class="' + (m.danh_gia === -1 ? 'chon' : '') + '" data-act="chat-danh-gia" data-id="' + m.id + '" data-diem="-1">👎</button></div>';
    }
    return html + '</div>';
  }
  UI.veChat = function () {
    var vung = document.getElementById('vung-chat');
    var tk = ht.TaiKhoan.hienTai();
    // UC12: tác nhân là Khách và Ứng viên
    if (tk && tk.vai_tro !== 'UNG_VIEN') { vung.innerHTML = ''; return; }
    if (!UI.chat.mo) { vung.innerHTML = '<button class="nut-chat" data-act="mo-chat">💬 Hỏi trợ lý</button>'; return; }
    var ds = ht.Chatbot.moPhien().tin_nhan;
    var html = '';
    if (!ds.length) {
      html += '<div class="bong-bot"><div class="ten-bot">Trợ lý việc làm</div><div class="noi-dung"><p>Chào bạn! Mình là trợ lý việc làm của Học viện.</p>' +
        '<p>Mình có thể giúp bạn tìm việc, thực tập, viết CV, chuẩn bị phỏng vấn và cách dùng cổng việc làm.</p></div>' +
        '<div class="nhan-tu-dong">Trả lời tự động, chỉ mang tính tham khảo.</div><div class="chip-goi-y">' +
        ht.Chatbot.cauHoiGoiY.map(function (q) { return '<button data-act="chat-hoi" data-q="' + h(q) + '">' + h(q) + '</button>'; }).join('') + '</div></div>';
    }
    var cuoi = ds[ds.length - 1];
    ds.forEach(function (m) {
      if (m.nguoi_gui === 'NGUOI_DUNG') {
        html += '<div class="bong-nguoi">' + h(m.noi_dung) + '</div>';
        if (m.da_an && m.da_an.length) html += '<div class="ghi-chu-an">Đã ẩn ' + h(m.da_an.join(', ')) + ' trước khi gửi cho trợ lý</div>';
      } else html += veTinNhanBot(m);
    });
    if (UI.chat.dangCho) html += '<div class="dang-go" aria-label="Trợ lý đang trả lời"><span></span><span></span><span></span></div>';
    var cham = cuoi && cuoi.loai === 'HET_GIO' && !UI.chat.dangCho;
    vung.innerHTML = '<section class="khung-chat" aria-label="Trợ lý việc làm"><div class="dau"><div><b>Trợ lý việc làm</b><div class="trang-thai-chat">Đang hoạt động</div></div>' +
      '<button class="dong" data-act="dong-chat" aria-label="Đóng khung chat">×</button></div>' +
      '<div class="tin-nhan" id="ds-tin-nhan">' + html + '</div>' +
      (cham ? '<div class="bang-cham">Dịch vụ AI đang chậm, vui lòng thử lại sau.</div>' : '') +
      '<div class="o-nhap-chat"><form data-form="chat-gui"><input type="text" name="q" maxlength="500" autocomplete="off" placeholder="Nhập câu hỏi của bạn…" aria-label="Câu hỏi" value="' + h(UI.chat.cauHoiCho) + '">' +
      '<button class="nut" type="submit" aria-label="Gửi"' + (UI.chat.dangCho ? ' disabled' : '') + '>↑</button></form>' +
      '<div class="nhac">Không nhập thông tin cá nhân như số điện thoại, CCCD.</div></div></section>';
    var dsEl = document.getElementById('ds-tin-nhan');
    dsEl.scrollTop = dsEl.scrollHeight;
    if (!UI.chat.dangCho) { var inp = vung.querySelector('input[name=q]'); if (inp && document.activeElement === document.body) inp.focus(); }
  };
  function guiCauHoi(q) {
    if (UI.chat.dangCho || !q || !q.trim()) return;
    UI.chat.dangCho = true; UI.chat.cauHoiCho = '';
    var p = ht.Chatbot.hoi(q);
    UI.veChat();
    p.then(function (kq) {
      UI.chat.dangCho = false;
      if (kq.tra_loi.loai === 'HET_GIO') UI.chat.cauHoiCho = kq.tra_loi.cau_hoi_goc; // NF3: giữ nguyên câu hỏi
      UI.veChat();
    }, function (e) { UI.chat.dangCho = false; UI.toast(e.message, 'loi'); UI.veChat(); });
  }
  UI.form['chat-gui'] = function (dl) { guiCauHoi(dl.q); };
  UI.hanhDong['mo-chat'] = function () { UI.chat.mo = true; UI.veChat(); };
  UI.hanhDong['dong-chat'] = function () { UI.chat.mo = false; UI.veChat(); };
  UI.hanhDong['chat-hoi'] = function (el) { guiCauHoi(el.dataset.q); };
  UI.hanhDong['chat-thu-lai'] = function (el) { guiCauHoi(el.dataset.q); };
  UI.hanhDong['chat-danh-gia'] = function (el) { ht.Chatbot.danhGia(el.dataset.id, Number(el.dataset.diem)); UI.veChat(); UI.toast('Cảm ơn bạn đã đánh giá'); };
  UI.hanhDong['chat-xem-tin'] = function (el) {
    var loc = JSON.parse(el.dataset.loc), q = new URLSearchParams();
    Object.keys(loc).forEach(function (k) { if (loc[k]) q.set(k, loc[k]); });
    if (window.innerWidth < 600) UI.chat.mo = false;
    UI.di('#/?' + q.toString());
  };

  // ---------- Đọc dữ liệu form ----------
  UI.docForm = function (form) {
    var dl = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled) return;
      if (el.name.slice(-2) === '[]') {
        var k = el.name.slice(0, -2);
        dl[k] = dl[k] || [];
        if (el.type !== 'checkbox' || el.checked) dl[k].push(el.value);
      } else if (el.type === 'checkbox') dl[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) dl[el.name] = el.value; }
      else if (el.type === 'file') dl[el.name] = el.files && el.files[0] ? { ten: el.files[0].name, kich_thuoc: el.files[0].size, loai: el.files[0].type } : null;
      else dl[el.name] = el.value;
    });
    return dl;
  };
  function chayAnToan(fn) {
    try { fn(); } catch (e) {
      if (e && e.ma === 'CHUA_DANG_NHAP') { UI.di('#/dang-nhap?sau=' + encodeURIComponent(location.hash)); return; }
      if (!(e instanceof App.LoiNghiepVu)) console.error(e);
      UI.toast(e.message, 'loi');
    }
  }

  // ---------- Khởi động ----------
  UI.khoiDong = function () {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el) return;
      var fn = UI.hanhDong[el.dataset.act];
      if (!fn) return;
      if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
      chayAnToan(function () { fn(el, e); });
    });
    document.addEventListener('submit', function (e) {
      var f = e.target.closest('form[data-form]');
      if (!f) return;
      e.preventDefault();
      var fn = UI.form[f.dataset.form];
      if (fn) chayAnToan(function () { fn(UI.docForm(f), f); });
    });
    document.addEventListener('change', function (e) {
      var el = e.target.closest('[data-change]');
      if (el && UI.thayDoi[el.dataset.change]) chayAnToan(function () { UI.thayDoi[el.dataset.change](el, e); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (document.querySelector('.lop-phu')) UI.dongHopThoai(); else if (UI.chat.mo) { UI.chat.mo = false; UI.veChat(); } }
    });
    window.addEventListener('hashchange', function () { UI.dongHopThoai(); UI.ve(); window.scrollTo(0, 0); });
    // Tác vụ nền gửi email (UC16 bước 5–6). Bản thật chạy mỗi 30 giây; demo chạy mỗi 3 giây.
    // Khi có máy chủ thì máy chủ tự chạy tác vụ này.
    if (!ht.csdl) setInterval(function () { if (ht.ThongBao.xuLyHangDoiEmail()) UI.veThanhDemo(); }, 3000);
    UI.ve();
  };
})(window);
