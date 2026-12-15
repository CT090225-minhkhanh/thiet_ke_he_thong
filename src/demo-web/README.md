# Bản demo web – Đề 28: Cổng việc làm sinh viên có chatbot AI

Bản demo trình diễn các ca sử dụng ở [Chương 3](../../docs/chuong-3-xac-dinh-yeu-cau/) cho đủ 5 nhóm người dùng: Khách, Ứng viên, Nhà tuyển dụng, Cán bộ hỗ trợ việc làm, Quản trị viên. Giao diện theo bản mẫu Figma ở [mục 5.8](../../docs/chuong-5-thiet-ke/5.8-ban-mau-giao-dien.md).

![Trang tìm việc](anh/01-tim-viec.png)

## Cách chạy

Không cần cài đặt gì, không cần mạng.

- **Cách 1:** bấm đúp `index.html` để mở bằng trình duyệt (Chrome, Edge, Firefox).
- **Cách 2:** chạy máy chủ tĩnh rồi mở `http://localhost:8080`:
  ```bash
  cd src/demo-web
  python3 -m http.server 8080     # hoặc: npx serve .
  ```
- **Đưa lên mạng:** thư mục này là trang tĩnh, có thể bật GitHub Pages (Settings → Pages, chọn nhánh `main`, thư mục gốc) rồi mở `…/src/demo-web/`.

Trên trang có **thanh demo** màu tối: đăng nhập nhanh theo vai trò, đổi trạng thái Dịch vụ AI (Bình thường / Chậm / Lỗi), mở hộp thư email mô phỏng, xem lời nhắc gửi AI, đặt lại dữ liệu. Trang **Hướng dẫn demo** (`#/gioi-thieu`) có kịch bản trình diễn khoảng 10 phút và bảng UC → màn hình.

### Tài khoản demo (mật khẩu chung `Demo1234`)

| Vai trò | Email | Ghi chú |
|---|---|---|
| Ứng viên | `an.nguyen@sv.demo` | Có 2 CV, 2 đơn (1 đơn đang Mời phỏng vấn) |
| Ứng viên | `binh.tran@sv.demo` | Ngành ATTT |
| Ứng viên | `cuong.le@sv.demo` | Chưa xác thực email (minh hoạ UC01.1) |
| Nhà tuyển dụng | `hr@saoviet.demo` | Công ty Sao Việt (đã duyệt) |
| Nhà tuyển dụng | `tuyendung@minhan.demo` | Công ty Minh An (đã duyệt) |
| Nhà tuyển dụng | `hr@huongduong.demo` | Công ty Hướng Dương (chờ duyệt, minh hoạ BR8) |
| Cán bộ hỗ trợ việc làm | `canbo@hocvien.demo` | |
| Quản trị viên | `admin@hocvien.demo` | |

## Ca sử dụng có trong demo

| UC | Chức năng | Màn hình |
|---|---|---|
| UC01, UC01.1 | Đăng ký Ứng viên / Nhà tuyển dụng, xác thực email | `#/dang-nhap?tab=dang-ky`, `#/hop-thu` |
| UC02 | Đăng nhập, tạm khoá 15 phút sau 5 lần sai | `#/dang-nhap` |
| UC03, UC03.1, UC03.2 | Hồ sơ, kỹ năng, tạo CV từ mẫu, tải CV PDF | `#/ho-so` |
| UC04, UC04.1, UC04.2 | Tìm kiếm không dấu, lọc cơ bản và nâng cao, sắp xếp, lưu tin | `#/`, `#/tin-da-luu` |
| UC05 | Chi tiết tin, tin tương tự, trang công ty | `#/tin/:id`, `#/cong-ty/:id` |
| UC06, UC06.1 | Ứng tuyển: chọn CV (mặc định chọn sẵn), thư giới thiệu, đồng ý chia sẻ | Nút "Ứng tuyển ngay" |
| UC07, UC07.1 | Theo dõi đơn (tiến trình, lịch phỏng vấn, lịch sử), rút đơn | `#/don-cua-toi` |
| UC08 | Hồ sơ công ty | `#/ntd/cong-ty` |
| UC09 | Tạo tin, lưu nháp, gửi duyệt, sửa, đóng, sao chép, xoá | `#/ntd/tin` |
| UC10, UC10.1 | Xử lý hồ sơ: lọc, xem CV, đổi trạng thái (đơn lẻ, hàng loạt), hẹn phỏng vấn, ghi chú nội bộ | `#/ntd/tin/:id` |
| UC11 | Hàng chờ duyệt tin, công ty, nhà tuyển dụng; danh sách kiểm tra; từ chối có lý do | `#/can-bo/duyet` |
| UC12, UC12.1 | Chatbot: câu hỏi gợi ý, nguồn tri thức, thẻ gợi ý tin, đánh giá, lỗi và quá thời gian | Nút "Hỏi trợ lý" |
| UC13 | Quản lý tri thức chatbot, câu hỏi chưa trả lời được | `#/can-bo/tri-thuc` |
| UC14 | Thống kê theo khoảng thời gian và ngành, xuất CSV mở bằng Excel | `#/can-bo/thong-ke` |
| UC15 | Tạo tài khoản Cán bộ/Quản trị, vô hiệu hoá, mở khoá | `#/qtv/tai-khoan` |
| UC16 | Thông báo trong hệ thống (chuông) và email qua hàng đợi | `#/thong-bao`, `#/hop-thu` |

Các quy tắc nghiệp vụ **BR1–BR14** và yêu cầu phi chức năng kiểm tra được trên một máy (NF3 thời gian chờ AI 8 giây, NF4, NF5, NF6, NF7, NF8) đều được cài ở tầng nghiệp vụ và có thông báo lỗi ghi rõ mã quy tắc để dễ chỉ ra khi báo cáo.

<p>
<img src="anh/04-chat-tra-loi.png" width="49%" alt="Chatbot trả lời có nguồn và gợi ý tin">
<img src="anh/07-ntd-xu-ly-ho-so.png" width="49%" alt="Nhà tuyển dụng xử lý hồ sơ">
<img src="anh/09-can-bo-duyet.png" width="49%" alt="Cán bộ duyệt tin">
<img src="anh/10-thong-ke.png" width="49%" alt="Thống kê tuyển dụng">
</p>

## Phần mô phỏng (ghi rõ theo yêu cầu trung thực của kế hoạch)

| Thành phần | Thiết kế (Chương 5) | Bản demo |
|---|---|---|
| Máy chủ, CSDL | NestJS + PostgreSQL + Prisma | Không có máy chủ. Dữ liệu là một đối tượng JSON trong `localStorage`, tên bảng và cột theo mục 5.7; giao dịch mô phỏng bằng chụp và khôi phục |
| Dịch vụ AI | API mô hình ngôn ngữ, RAG | **Không gọi AI thật.** Câu trả lời được ghép từ tối đa 3 mục tri thức truy xuất được. Các bước lọc dữ liệu cá nhân, ghép lời nhắc, thời gian chờ 8 giây, kiểm tra câu trả lời, ghi câu hỏi chưa trả lời được vẫn chạy như thiết kế |
| Dịch vụ Email | SMTP qua hàng đợi | Hộp thư mô phỏng (`#/hop-thu`), tác vụ nền đánh dấu "Đã gửi" mỗi 3 giây |
| Băm mật khẩu | bcrypt cost 12 | Hàm băm đơn giản, chỉ để CSDL không lưu mật khẩu rõ |
| Tệp CV, logo | Lưu tệp trên volume | Chỉ lưu tên và dung lượng tệp; "Xem CV" hiện bản xem trước dựng từ hồ sơ |
| Phân quyền | JWT + Guard | Phiên lưu trong trình duyệt; mọi hàm nghiệp vụ vẫn kiểm tra vai trò (RBAC) và quyền sở hữu dữ liệu |

Toàn bộ dữ liệu là giả lập, không có thông tin thật của sinh viên hay doanh nghiệp.

## Cấu trúc mã nguồn (theo kiến trúc phân tầng ở mục 4.1)

| Tệp | Tầng | Nội dung |
|---|---|---|
| `index.html`, `css/style.css` | Trình bày | Khung trang, quy ước giao diện mục 5.8 |
| `js/ui.js` | Trình bày | Định tuyến, menu theo vai trò, hộp thoại, khung chat |
| `js/trang.js`, `js/trang-quan-ly.js` | Trình bày | Các màn hình, mỗi khối ghi mã UC |
| `js/services.js` | Nghiệp vụ + dịch vụ ngoài | 7 hệ thống con (mục 5.1), BR1–BR14, cổng AI và Email mô phỏng (mẫu Adapter) |
| `js/store.js` | Truy cập dữ liệu | Kho lưu trữ (mẫu Repository), giao dịch |
| `js/data.js` | Dữ liệu mẫu | Tài khoản, công ty, 18 tin, đơn, tri thức chatbot |
| `tests/nghiep-vu.test.js` | Kiểm thử | 16 bài kiểm thử quy tắc nghiệp vụ |

## Kiểm thử

```bash
cd src/demo-web
node --test tests/nghiep-vu.test.js     # Node 18 trở lên, không cần cài gói
```
