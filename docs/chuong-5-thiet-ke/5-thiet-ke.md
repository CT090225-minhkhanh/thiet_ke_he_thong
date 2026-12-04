# Chương 5. Thiết kế

Chương này chuyển mô hình phân tích (Chương 4) thành mô hình thiết kế. Lựa chọn công nghệ dùng làm ví dụ triển khai: **React** cho giao diện web, **NestJS (TypeScript)** cho API, **PostgreSQL** với **Prisma** cho lưu trữ, **JWT + bcrypt** cho an ninh. NestJS được chọn vì cấu trúc module, controller, service và provider khớp trực tiếp với các hệ thống con và lớp thiết kế dưới đây.

## 5.1. Các hệ thống con và các giao diện

Mỗi hệ thống con «subsystem» hiện thực hoá (realization) một hoặc nhiều giao diện. Hệ thống con khác chỉ được phụ thuộc vào giao diện, không phụ thuộc vào lớp bên trong.

| Hệ thống con | Giao diện cung cấp | Lớp control phân tích được ánh xạ vào | UC |
|---|---|---|---|
| Tài khoản & phân quyền | `IXacThuc`, `IQuanLyTaiKhoan` | DieuKhienDangKy, DieuKhienXacThuc, DieuKhienTaiKhoan | UC01, UC01.1, UC02, UC15 |
| Hồ sơ ứng viên | `IHoSoUngVien` | DieuKhienHoSo | UC03, UC03.1, UC03.2 |
| Tuyển dụng | `ITinTuyenDung`, `IDuyet` | DieuKhienTimKiem, DieuKhienTinTuyenDung, DieuKhienCongTy, DieuKhienDuyet | UC04, UC04.1, UC04.2, UC05, UC08, UC09, UC11 |
| Ứng tuyển | `IUngTuyen` | DieuKhienUngTuyen, DieuKhienTheoDoiDon, DieuKhienXuLyHoSo | UC06, UC06.1, UC07, UC07.1, UC10, UC10.1 |
| Chatbot | `IChatbot`, `ITriThuc` | DieuKhienHoiDap, DieuKhienTriThuc | UC12, UC12.1, UC13 |
| Thông báo | `IThongBao` | DieuKhienThongBao | UC16 |
| Thống kê & quản trị | `IThongKe` | DieuKhienThongKe | UC14 |

![Hệ thống con](../../diagrams/png/chuong-5/tk-01-he-thong-con.png)

*Hình 5.1. Hệ thống con và giao diện*

## 5.2. Các gói thiết kế và quan hệ giữa chúng

| Gói | Nội dung | Phụ thuộc vào |
|---|---|---|
| `presentation/web` | Trang và thành phần React | `application/controller` (qua HTTPS/JSON) |
| `application/controller` | REST controller, DTO, kiểm tra dữ liệu vào, guard phân quyền | `service`, `infrastructure/security` |
| `application/service` | Lớp service hiện thực hoá giao diện hệ thống con, chứa quy tắc nghiệp vụ | `domain`, các interface `IKhoTep`, `ICongAI`, `ICongEmail` |
| `domain/entity` | Lớp thực thể, enum trạng thái, máy trạng thái | (không phụ thuộc gói nào) |
| `domain/repository` | Interface kho lưu trữ | `domain/entity` |
| `infrastructure/*` | Prisma repository, lưu tệp, adapter AI, adapter Email, JWT/bcrypt | hiện thực hoá interface của `domain` và `service` |

Không có phụ thuộc vòng: `domain` không phụ thuộc gì; `infrastructure` phụ thuộc ngược lên interface (nguyên lý đảo ngược phụ thuộc), còn `service` chỉ biết interface chứ không biết lớp hạ tầng cụ thể.

![Gói thiết kế](../../diagrams/png/chuong-5/tk-02-goi-thiet-ke.png)

*Hình 5.2. Biểu đồ gói thiết kế*

## 5.3. Các cơ chế thiết kế và cơ chế triển khai tương ứng

| Cơ chế phân tích | Cơ chế thiết kế | Cơ chế triển khai |
|---|---|---|
| Persistency | Mẫu Repository; giao dịch bao trọn một thao tác nghiệp vụ; khoá lạc quan bằng cột `phien_ban` | PostgreSQL 16 + Prisma ORM; `prisma.$transaction` |
| Security | Xác thực bằng token, phân quyền theo vai trò (RBAC) bằng guard, băm mật khẩu, kiểm tra quyền sở hữu dữ liệu ở service | JWT (hết hạn 30 phút), NestJS Guards + decorator `@VaiTro()`, bcrypt cost 12, HTTPS |
| Communication (AI) | Mẫu Adapter qua interface `ICongAI`; gọi có thời gian chờ; không truyền dữ liệu cá nhân | HTTPS REST tới API mô hình ngôn ngữ, `AbortController` 8 giây |
| Communication (Email) | Mẫu Adapter qua `ICongEmail`; gửi bất đồng bộ qua hàng đợi trong CSDL | Bảng `HangDoiEmail` + worker 30 giây; Nodemailer qua SMTP/TLS |
| Messaging | Mẫu Observer / sự kiện miền: service phát sự kiện, Thông báo xử lý | `EventEmitter2` của NestJS; ghi bảng `ThongBao` |
| Search | Truy vấn có chỉ mục, phân trang, bỏ dấu tiếng Việt | Cột `tim_kiem TSVECTOR` + chỉ mục GIN, extension `unaccent`; chỉ mục B-tree trên `(trang_thai, han_nop)` |
| File storage | Lưu tệp ngoài CSDL, CSDL chỉ giữ đường dẫn; tải qua API có kiểm tra quyền | Volume Docker, tên tệp UUID; endpoint stream tệp sau khi kiểm tra quyền |
| Audit | Ghi nhật ký tập trung khi có thao tác nhạy cảm | Bảng `NhatKy` (JSONB), `NhatKyService` |
| Knowledge retrieval | Truy xuất tri thức rồi đưa vào lời nhắc (RAG) | Full-text search trên `TriThucChatbot.tim_kiem`; hướng nâng cao: vector với pgvector |

## 5.4. Mô hình tiến trình của hệ thống

- **Tiến trình API:** một tiến trình Node.js xử lý đồng thời nhiều request bằng event loop. Lời gọi CSDL và Dịch vụ AI là bất đồng bộ nên không chặn request khác.
- **Gọi Dịch vụ AI:** bất đồng bộ, tối đa 8 giây; quá hạn thì huỷ và trả câu trả lời mặc định (NF3).
- **Tiến trình nền (worker):** chạy riêng, gồm 3 tác vụ lặp: gửi email trong hàng đợi mỗi 30 giây; 00:00 hằng ngày chuyển tin quá hạn sang Hết hạn; 02:00 hằng ngày sao lưu CSDL và xoá phiên chat của Khách quá 30 ngày.
- Hai tiến trình chỉ trao đổi qua CSDL (bảng `HangDoiEmail`, `TinTuyenDung`), không gọi trực tiếp nhau.

![Mô hình tiến trình](../../diagrams/png/chuong-5/tk-05-tien-trinh.png)

*Hình 5.3. Mô hình tiến trình*

![Biểu đồ thành phần](../../diagrams/png/chuong-5/tk-04-thanh-phan.png)

*Hình 5.4. Biểu đồ thành phần*

![Biểu đồ triển khai](../../diagrams/png/chuong-5/tk-03-trien-khai.png)

*Hình 5.5. Biểu đồ triển khai*

## 5.5. Các biểu đồ tuần tự pha thiết kế

Khác pha phân tích, các biểu đồ dưới đây dùng lớp thiết kế thật (Controller, Service, Repository, Adapter), phương thức có tham số và kiểu trả về, và gọi sang hệ thống con khác qua giao diện.

![UC06](../../diagrams/png/chuong-5/tktt-06-ung-tuyen.png)

*Hình 5.6. Tuần tự pha thiết kế UC06 Ứng tuyển*

![UC09](../../diagrams/png/chuong-5/tktt-09-quan-ly-tin.png)

*Hình 5.7. Tuần tự pha thiết kế UC09 Gửi duyệt tin*

![UC10](../../diagrams/png/chuong-5/tktt-10-xu-ly-ho-so.png)

*Hình 5.8. Tuần tự pha thiết kế UC10 Cập nhật trạng thái đơn*

![UC12](../../diagrams/png/chuong-5/tktt-12-chatbot.png)

*Hình 5.9. Tuần tự pha thiết kế UC12 Hỏi đáp với chatbot*

### Ánh xạ lớp phân tích sang lớp thiết kế

| Lớp phân tích | Lớp thiết kế |
|---|---|
| FormUngTuyen, GiaoDienChiTietTin… («boundary» người dùng) | Thành phần React + REST Controller tương ứng |
| GiaoTiepDichVuAI | `ICongAI` + `LLMHttpAdapter` |
| GiaoTiepDichVuEmail | `ICongEmail` + `SmtpMailAdapter` |
| DieuKhienUngTuyen | `UngTuyenService` |
| DieuKhienXuLyHoSo | `XuLyHoSoService` + `MayTrangThaiDon` |
| DieuKhienTinTuyenDung | `TinTuyenDungService` |
| DieuKhienHoiDap | `ChatbotService` + `BoLocDuLieuCaNhan` |
| DieuKhienThongBao | `ThongBaoService` (hiện thực `IThongBao`) |
| Các «entity» | Lớp thực thể + Repository tương ứng |

## 5.6. Các biểu đồ lớp ngữ cảnh cho các hệ thống con

Mỗi biểu đồ gồm: giao diện của hệ thống con, các lớp bên trong hiện thực hoá nó, và các lớp bên ngoài phụ thuộc vào giao diện. Bản này có 3 hệ thống con chứa 4 UC trọng tâm; 4 hệ thống con còn lại theo cùng mẫu.

![Ngữ cảnh Ứng tuyển](../../diagrams/png/chuong-5/lnc-01-ung-tuyen.png)

*Hình 5.10. Lớp ngữ cảnh hệ thống con Ứng tuyển*

![Ngữ cảnh Tuyển dụng](../../diagrams/png/chuong-5/lnc-03-tuyen-dung.png)

*Hình 5.11. Lớp ngữ cảnh hệ thống con Tuyển dụng*

![Ngữ cảnh Chatbot](../../diagrams/png/chuong-5/lnc-02-chatbot.png)

*Hình 5.12. Lớp ngữ cảnh hệ thống con Chatbot*

## 5.7. Thiết kế cơ sở dữ liệu

### a) Ánh xạ từ lớp thực thể sang bảng

- Mỗi lớp thực thể thành một bảng; quan hệ n–n thành bảng trung gian có khoá chính kép: `UngVien_KyNang`, `TinTuyenDung_KyNang`, `TinNhan_TriThuc`, `TinDaLuu`.
- Quan hệ 1–1 giữa TaiKhoan và UngVien/NhaTuyenDung/CanBo dùng chung khoá chính (khoá chính của bảng con cũng là khoá ngoại tới TaiKhoan).
- **HoSoUngVien** (1–1 hợp thành với UngVien trong mô hình miền) được gộp vào bảng `UngVien` vì luôn được đọc cùng nhau.
- **CV** lưu thành bảng `HoSoCV`; tệp nằm ngoài CSDL.
- Thêm bảng phục vụ thiết kế: `GhiChuNoiBo` (UC10 A2), `HangDoiEmail` (cơ chế Messaging), `NhatKy` (Audit).

![ERD](../../diagrams/png/chuong-5/csdl-01-erd.png)

*Hình 5.13. Lược đồ CSDL*

### b) Ràng buộc chính

| Ràng buộc | Thực hiện quy tắc |
|---|---|
| `TaiKhoan.email` UNIQUE | Không trùng email (UC01 A3) |
| `CongTy.ma_so_thue` UNIQUE | BR13 |
| `DonUngTuyen` UNIQUE(`ung_vien_id`, `tin_id`, `lan_nop`), `lan_nop` ∈ {1, 2} | BR1 (một đơn còn hiệu lực, nộp lại tối đa một lần); service kiểm tra thêm đơn lần trước đã ở Đã rút |
| CHECK `luong_min <= luong_max` | BR10 |
| CHECK `trang_thai` thuộc tập giá trị của enum | BR7, vòng đời tin |
| `DonUngTuyen.phien_ban` (khoá lạc quan) | Xung đột cập nhật (UC07.1 A3, UC10 A4) |
| FK `DonUngTuyen.cv_id` ON DELETE RESTRICT | BR11 (không xoá CV gắn với đơn) |
| FK con của `CongTy` ON DELETE CASCADE với `TinTuyenDung` | Quan hệ hợp thành CongTy ◆— TinTuyenDung |

### c) Chuẩn hoá

Lược đồ đạt 3NF: mọi bảng có khoá chính; thuộc tính không khoá phụ thuộc đầy đủ vào khoá (bảng trung gian không có thuộc tính thừa); không có phụ thuộc bắc cầu (tên công ty chỉ nằm ở `CongTy`, tên ngành chỉ nằm ở `NganhNghe`). Ngoại lệ có chủ ý: `TinTuyenDung.tim_kiem` và `TriThucChatbot.tim_kiem` là cột suy diễn để tăng tốc tìm kiếm, cập nhật bằng trigger.

### d) Chỉ mục

| Chỉ mục | Phục vụ |
|---|---|
| GIN trên `TinTuyenDung.tim_kiem` (tạo từ `unaccent(tieu_de ‖ mo_ta ‖ yeu_cau)`) | UC04 tìm theo từ khoá, không phân biệt dấu |
| B-tree (`trang_thai`, `han_nop`) trên `TinTuyenDung` | Lọc tin Đang tuyển còn hạn (BR2, BR4), tác vụ hết hạn |
| B-tree (`nganh_nghe_id`), (`dia_diem`), (`hinh_thuc`) | Bộ lọc cơ bản UC04 |
| B-tree (`tin_id`, `trang_thai`) trên `DonUngTuyen` | Danh sách đơn theo tin (UC10) |
| B-tree (`ung_vien_id`, `thoi_diem_nop` DESC) trên `DonUngTuyen` | UC07 |
| B-tree (`tai_khoan_id`, `da_doc`) trên `ThongBao` | Số thông báo chưa đọc |
| GIN trên `TriThucChatbot.tim_kiem` | Truy xuất tri thức UC12 |
| B-tree (`trang_thai`, `lan_thu_tiep`) trên `HangDoiEmail` | Worker gửi email |

## 5.8. Bản mẫu các giao diện

Xem [5.8-ban-mau-giao-dien.md](5.8-ban-mau-giao-dien.md).
