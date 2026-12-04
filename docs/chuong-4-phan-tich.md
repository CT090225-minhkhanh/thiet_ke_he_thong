# Chương 4. Phân tích

## 4.1. Phân tích kiến trúc

### 4.1.1. Kiến trúc hệ thống


Hệ thống theo kiến trúc client–server phân tầng. Mỗi tầng chỉ phụ thuộc vào tầng ngay dưới, không có phụ thuộc vòng.

| Tầng | Trách nhiệm | Thành phần chính |
|---|---|---|
| Trình bày | Giao diện web responsive cho từng nhóm người dùng; chỉ hiển thị và nhận thao tác, không chứa quy tắc nghiệp vụ | Giao diện Ứng viên/Khách, Nhà tuyển dụng, Cán bộ/Quản trị, Khung chat |
| Nghiệp vụ | Thực hiện ca sử dụng, kiểm tra quy tắc BR1–BR14, phân quyền | 7 hệ thống con: Tài khoản & phân quyền, Hồ sơ ứng viên, Tuyển dụng, Ứng tuyển, Chatbot, Thông báo, Thống kê & quản trị |
| Truy cập dữ liệu | Đọc/ghi CSDL quan hệ và kho tệp CV, che giấu chi tiết lưu trữ khỏi tầng nghiệp vụ | Kho lưu trữ (repository), Kho tệp CV |
| Dịch vụ ngoài | Bọc lời gọi tới hệ thống bên ngoài, xử lý thời gian chờ và lỗi | Cổng Dịch vụ AI, Cổng Dịch vụ Email |

![Kiến trúc phân tầng](../diagrams/png/chuong-4/kt-01-phan-tang.png)

*Hình 4.1. Biểu đồ gói các tầng «layer»*

### 4.1.2. Mô hình miền

Mô hình miền gồm các lớp khái niệm tìm được từ cụm danh từ trong đặc tả ca sử dụng và [từ điển thuật ngữ](chuong-1-gioi-thieu.md). Theo Module 7, mô hình miền **chỉ có thuộc tính và quan hệ, không có thao tác**.

![Mô hình miền](../diagrams/png/chuong-4/mien-01-mo-hinh-mien.png)

*Hình 4.2. Mô hình miền*

#### Giải thích các quan hệ chính

| Quan hệ | Loại | Bội số | Lý do |
|---|---|---|---|
| TaiKhoan – UngVien / NhaTuyenDung / CanBo | Kết hợp | 1 – 0..1 | Mỗi tài khoản có đúng một vai trò, nên gắn với nhiều nhất một trong ba lớp này |
| UngVien ◆— HoSoUngVien | Hợp thành | 1 – 1 | Hồ sơ không tồn tại khi ứng viên bị xoá |
| UngVien ◆— CV | Hợp thành | 1 – 0..5 | CV thuộc riêng một ứng viên; tối đa 5 CV (BR11) |
| HoSoUngVien – KyNang | Kết hợp n–n | 0..* – 0..* | Một ứng viên nhiều kỹ năng, một kỹ năng của nhiều ứng viên; sẽ có bảng trung gian ở 5.7 |
| CongTy ◇— NhaTuyenDung | Kết tập | 1 – 1..* | Nhà tuyển dụng thuộc công ty, nhưng tài khoản của họ tồn tại độc lập |
| CongTy ◆— TinTuyenDung | Hợp thành | 1 – 0..* | Tin không tồn tại nếu công ty bị xoá |
| TinTuyenDung – KyNang | Kết hợp n–n | 0..* – 0..* | Kỹ năng yêu cầu của tin |
| UngVien – DonUngTuyen – TinTuyenDung | Kết hợp | 1 – 0..* – 1 | Mỗi đơn là một lần ứng viên nộp vào một tin; BR1 giới hạn đơn còn hiệu lực |
| DonUngTuyen – CV | Kết hợp | 0..* – 1 | Đơn tham chiếu CV đã chọn lúc nộp |
| DonUngTuyen ◆— LichSuTrangThaiDon | Hợp thành | 1 – 1..* | Đơn luôn có ít nhất bản ghi "Đã nộp" |
| DonUngTuyen ◆— LichPhongVan | Hợp thành | 1 – 0..1 | Chỉ có lịch khi được mời phỏng vấn |
| PhienChat ◆— TinNhan | Hợp thành | 1 – 1..* | Tin nhắn thuộc một phiên |
| TaiKhoan – PhienChat | Kết hợp | 0..1 – 0..* | Phiên của Khách không gắn tài khoản |
| TinNhan – TriThucChatbot | Kết hợp n–n | 0..* – 0..* | Một câu trả lời có thể dẫn nhiều mục tri thức làm nguồn |

## 4.2. Phân tích ca sử dụng

Mục này hiện thực hoá 4 ca sử dụng trọng tâm (UC06, UC09, UC10, UC12) bằng biểu đồ tuần tự pha phân tích, sau đó mô tả các cơ chế phân tích.

**Quy tắc tìm lớp phân tích:** mỗi ca sử dụng có một lớp «control»; mỗi cặp tác nhân – ca sử dụng có ít nhất một lớp «boundary»; mỗi hệ thống ngoài có một lớp «boundary» riêng; lớp «entity» lấy từ mô hình miền (4.1.2). Biểu đồ tuần tự pha phân tích chỉ dùng ba loại lớp này, thông điệp viết bằng lời, chưa phải phương thức thật.

### 4.2.1. Hiện thực hoá các ca sử dụng

#### a) UC06 Ứng tuyển

| Loại | Lớp | Trách nhiệm |
|---|---|---|
| «boundary» | GiaoDienChiTietTin | Hiển thị tin, nhận lệnh "Ứng tuyển" |
| «boundary» | FormUngTuyen | Hiển thị CV, nhận thư giới thiệu và xác nhận đồng ý |
| «control» | DieuKhienUngTuyen | Điều phối nộp đơn; kiểm tra BR1, BR2; tạo đơn và lịch sử |
| «control» | DieuKhienThongBao | Dùng chung (UC16): tạo thông báo, xếp email |
| «entity» | TinTuyenDung, CV, DonUngTuyen, LichSuTrangThaiDon | Dữ liệu tin, CV, đơn và lịch sử trạng thái |

![Tuần tự UC06](../diagrams/png/chuong-4/ptuc-06-ung-tuyen.png)

*Hình 4.3. Biểu đồ tuần tự pha phân tích UC06*


#### b) UC09 Quản lý tin tuyển dụng

| Loại | Lớp | Trách nhiệm |
|---|---|---|
| «boundary» | GiaoDienQuanLyTin | Danh sách tin của công ty, số đơn mỗi tin |
| «boundary» | FormTinTuyenDung | Nhập và sửa nội dung tin |
| «control» | DieuKhienTinTuyenDung | Tạo, sửa, gửi duyệt, đóng, sao chép, xoá; kiểm tra BR8, BR9, BR10 |
| «entity» | NhaTuyenDung, CongTy, TinTuyenDung, NganhNghe, KyNang | Dữ liệu nhà tuyển dụng, công ty, tin và danh mục |

Biểu đồ dưới đây thể hiện luồng chính (tạo tin rồi gửi duyệt) và luồng thay thế A1 (lưu nháp), A2 (dữ liệu lỗi), A3 (công ty chưa duyệt).

![Tuần tự UC09](../diagrams/png/chuong-4/ptuc-09-quan-ly-tin.png)

*Hình 4.4. Biểu đồ tuần tự pha phân tích UC09*


#### c) UC10 Xử lý hồ sơ ứng viên

| Loại | Lớp | Trách nhiệm |
|---|---|---|
| «boundary» | GiaoDienDanhSachDon | Danh sách đơn theo tin, bộ lọc |
| «boundary» | GiaoDienChiTietDon | Hồ sơ, CV, lịch sử; chọn trạng thái mới, nhập lịch phỏng vấn |
| «control» | DieuKhienXuLyHoSo | Kiểm tra quyền BR3; đổi trạng thái theo BR7; lưu lịch phỏng vấn |
| «control» | DieuKhienThongBao | Dùng chung (UC16) |
| «entity» | TinTuyenDung, DonUngTuyen, HoSoUngVien, CV, LichSuTrangThaiDon, LichPhongVan | Dữ liệu đơn và các thông tin kèm theo |

![Tuần tự UC10](../diagrams/png/chuong-4/ptuc-10-xu-ly-ho-so.png)

*Hình 4.5. Biểu đồ tuần tự pha phân tích UC10*


#### d) UC12 Hỏi đáp với chatbot

| Loại | Lớp | Trách nhiệm |
|---|---|---|
| «boundary» | KhungChat | Nhận câu hỏi, hiển thị câu trả lời, nguồn và thẻ gợi ý |
| «boundary» | GiaoTiepDichVuAI | Gửi lời nhắc tới Dịch vụ AI, áp thời gian chờ 8 giây |
| «control» | DieuKhienHoiDap | Lọc dữ liệu cá nhân, truy xuất tri thức, ghép lời nhắc, kiểm tra câu trả lời |
| «control» | DieuKhienTimKiem | Dùng chung với UC04: đếm tin theo bộ lọc gợi ý (UC12.1) |
| «entity» | PhienChat, TinNhan, TriThucChatbot | Phiên, tin nhắn và kho tri thức |

![Tuần tự UC12](../diagrams/png/chuong-4/ptuc-12-chatbot.png)

*Hình 4.6. Biểu đồ tuần tự pha phân tích UC12*


### 4.2.2. Các cơ chế phân tích

Cơ chế phân tích là vấn đề kỹ thuật xuyên suốt nhiều ca sử dụng, không phải chức năng nghiệp vụ.

| Cơ chế phân tích | Đặc điểm | UC dùng |
|---|---|---|
| Lưu trữ bền vững (Persistency) | Khoảng 10.000 tin, 100.000 đơn mỗi năm; đơn và lịch sử giữ tối thiểu 2 năm; đọc nhiều hơn ghi; đơn đã báo thành công không được mất (NF2) | Hầu hết UC |
| An ninh (Security) | Xác thực bằng email và mật khẩu; phân quyền theo vai trò; CV là dữ liệu cá nhân mức nhạy cảm cao, chỉ chủ đơn và nhà tuyển dụng của tin xem được (NF5, NF6, BR3) | Mọi UC cần đăng nhập |
| Giao tiếp hệ thống ngoài (Communication) | Dịch vụ AI: đồng bộ, chờ tối đa 8 giây, lỗi thì trả câu mặc định. Dịch vụ Email: bất đồng bộ qua hàng đợi, thử lại 3 lần | UC12, UC01.1, UC02, UC15, UC16 |
| Thông báo (Messaging) | Sự kiện: nộp đơn, đổi trạng thái, rút đơn, kết quả duyệt; kênh trong hệ thống và email | UC06, UC07.1, UC10, UC11, UC16 |
| Tìm kiếm (Search) | Tối đa 8 tiêu chí lọc; sắp xếp 3 kiểu; phân trang 20 tin; không phân biệt dấu; dưới 2 giây (NF3) | UC04, UC04.1, UC12.1 |
| Lưu trữ tệp (File storage) | PDF tối đa 5 MB, tối đa 5 CV mỗi ứng viên; không có đường dẫn công khai | UC03.1, UC03.2, UC06, UC10 |
| Nhật ký kiểm toán (Audit) | Ghi ai, làm gì, lúc nào cho đổi trạng thái đơn, duyệt, khoá, đổi vai trò, tải CV; giữ 1 năm (NF7) | UC06, UC07.1, UC10, UC11, UC15 |
| Truy xuất tri thức (Knowledge retrieval) | Tìm tối đa 3 mục tri thức liên quan cho mỗi câu hỏi; cập nhật tri thức có hiệu lực ngay (NF4) | UC12, UC13 |
