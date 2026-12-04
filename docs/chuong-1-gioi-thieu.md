# Chương 1. Giới thiệu

## 1.1. Mục đích tài liệu

Tài liệu này trình bày kết quả xác định yêu cầu, phân tích và thiết kế hệ thống Tìm việc làm, đăng ký hồ sơ ứng tuyển có tích hợp chatbot AI (Đề 28) của học phần Phân tích thiết kế hệ thống tại Học viện Kỹ thuật mật mã. Tài liệu là cơ sở thống nhất về nghiệp vụ, chức năng và kiến trúc kỹ thuật cho quá trình phát triển hệ thống.

Nhóm áp dụng phương pháp phân tích và thiết kế hướng đối tượng, dùng ngôn ngữ mô hình hoá UML và quy trình phát triển RUP để xác định các tác nhân, yêu cầu chức năng, yêu cầu phi chức năng, quy trình nghiệp vụ và quan hệ giữa các thành phần của hệ thống.

Tài liệu cũng mô tả giải pháp tích hợp chatbot AI giúp người dùng giải đáp các câu hỏi thường gặp và gợi ý bộ lọc tìm việc, dựa trên kho tri thức do cán bộ của trường quản lý. Kết quả phân tích và thiết kế là căn cứ để xây dựng cơ sở dữ liệu, thiết kế giao diện và triển khai hệ thống ở các giai đoạn sau.

## 1.2. Phạm vi tài liệu

Tài liệu mô tả việc xác định yêu cầu, phân tích và thiết kế hệ thống, tương ứng với các luồng công việc Yêu cầu, Phân tích và Thiết kế trong RUP. Hệ thống phục vụ việc kết nối giữa sinh viên, cựu sinh viên của Học viện với các doanh nghiệp tuyển dụng qua một nền tảng trực tuyến tập trung.

Tài liệu gồm năm chương:

- **Chương 1. Giới thiệu:** mục đích, phạm vi tài liệu và từ điển thuật ngữ.
- **Chương 2. Tổng quan về hệ thống:** khảo sát các hệ thống tương tự, mục tiêu và phạm vi hệ thống.
- **Chương 3. Xác định yêu cầu:** quy trình nghiệp vụ, mô hình ca sử dụng và đặc tả bổ sung.
- **Chương 4. Phân tích:** phân tích kiến trúc, mô hình miền, hiện thực hoá ca sử dụng và cơ chế phân tích.
- **Chương 5. Thiết kế:** hệ thống con, gói thiết kế, cơ chế thiết kế, mô hình tiến trình, thiết kế cơ sở dữ liệu và bản mẫu giao diện.

Tài liệu dừng ở mức phân tích và thiết kế, không bao gồm cài đặt mã nguồn và kiểm thử chi tiết.

**Đối tượng đọc**

- **Giảng viên:** đánh giá cách nhóm áp dụng phân tích, thiết kế hướng đối tượng, UML và RUP.
- **Nhóm phát triển:** dùng làm cơ sở thống nhất yêu cầu, định hướng thiết kế, chia việc và triển khai hệ thống.

## 1.3. Từ điển thuật ngữ

Từ điển này là **nguồn tên chuẩn** cho toàn bộ tài liệu. Mọi chương (use case, lớp phân tích, bảng CSDL, màn hình, code) phải dùng đúng tên ở cột "Tên trong mô hình". Theo Module 6, mỗi thuật ngữ nghiệp vụ có kèm ví dụ thuộc tính, vì các cụm danh từ ở đây sẽ là nguồn tìm lớp khái niệm cho mô hình miền ở Chương 4.

Quy ước tên trong mô hình: lớp và bảng viết PascalCase không dấu (ví dụ `DonUngTuyen`), thuộc tính viết snake_case không dấu (ví dụ `han_nop`).

### 1.3.1. Thuật ngữ nghiệp vụ

#### a) Người dùng và vai trò

| Thuật ngữ | Tiếng Anh | Định nghĩa | Ví dụ thuộc tính | Tên trong mô hình |
|---|---|---|---|---|
| Khách | Guest | Người truy cập hệ thống khi chưa đăng nhập. Được xem tin, tìm việc, hỏi chatbot, đăng ký tài khoản. | (không lưu thông tin cá nhân; chỉ có mã phiên trình duyệt) | actor `Khach` |
| Người dùng | Registered user | Người đã có tài khoản trong hệ thống, với đúng một vai trò. Là actor cha của Ứng viên, Nhà tuyển dụng, Cán bộ hỗ trợ việc làm và Quản trị viên. | email, vai trò, trạng thái tài khoản | actor `NguoiDung` |
| Tài khoản | Account | Thông tin đăng nhập của một người dùng. | email, mật khẩu đã băm, vai trò, trạng thái, số lần đăng nhập sai, thời điểm tạo | `TaiKhoan` |
| Vai trò | Role | Nhóm quyền gán cho tài khoản: Ứng viên, Nhà tuyển dụng, Cán bộ hỗ trợ việc làm, Quản trị viên. | mã vai trò, tên vai trò | `vai_tro` |
| Trạng thái tài khoản | Account status | Một trong: **Chưa xác thực** (chưa bấm liên kết email), **Hoạt động**, **Tạm khoá** (đăng nhập sai quá số lần cho phép, tự mở sau thời gian quy định), **Vô hiệu hoá** (do Quản trị viên khoá). | | `trang_thai` |
| Ứng viên | Candidate | Sinh viên hoặc cựu sinh viên đã có tài khoản vai trò Ứng viên, dùng hệ thống để lập hồ sơ và nộp đơn ứng tuyển. | họ tên, mã sinh viên, ngành học, năm tốt nghiệp, số điện thoại | actor `UngVien`, lớp `UngVien` |
| Nhà tuyển dụng | Recruiter / Employer | Người đại diện một công ty, có tài khoản vai trò Nhà tuyển dụng, đăng tin và xử lý đơn ứng tuyển. Một công ty có thể có nhiều nhà tuyển dụng. | họ tên, chức vụ, số điện thoại, công ty | actor `NhaTuyenDung`, lớp `NhaTuyenDung` |
| Cán bộ hỗ trợ việc làm (gọi tắt: Cán bộ) | Career officer | Cán bộ phòng Công tác sinh viên hoặc Trung tâm hỗ trợ sinh viên của Học viện. Duyệt công ty, duyệt tin, quản lý tri thức chatbot, xem thống kê. | họ tên, đơn vị công tác | actor `CanBo`, lớp `CanBo` |
| Quản trị viên | Administrator | Người vận hành kỹ thuật hệ thống, quản lý tài khoản và phân quyền. Không can thiệp vào nghiệp vụ tuyển dụng. | họ tên | actor `QuanTriVien` |
| Dịch vụ AI | AI service | Hệ thống bên ngoài cung cấp mô hình ngôn ngữ qua API, được chatbot gọi để sinh câu trả lời. Là **tác nhân phụ**. | địa chỉ API, tên mô hình, thời gian chờ tối đa | actor `DichVuAI` |
| Dịch vụ Email | Email service | Hệ thống bên ngoài gửi email (xác thực tài khoản, thông báo). Là **tác nhân phụ**. | máy chủ SMTP hoặc API, địa chỉ gửi | actor `DichVuEmail` |

#### b) Hồ sơ ứng viên

| Thuật ngữ | Tiếng Anh | Định nghĩa | Ví dụ thuộc tính | Tên trong mô hình |
|---|---|---|---|---|
| Hồ sơ ứng viên | Candidate profile | Tập thông tin nghề nghiệp của một ứng viên: giới thiệu bản thân, học vấn, kinh nghiệm, kỹ năng, mong muốn công việc. Mỗi ứng viên có đúng một hồ sơ. | giới thiệu, học vấn, kinh nghiệm, vị trí mong muốn, địa điểm mong muốn, ngày cập nhật | `HoSoUngVien` |
| CV | Curriculum vitae / Resume | Một bản lý lịch dùng để nộp kèm đơn ứng tuyển. Một ứng viên có thể có nhiều CV, trong đó có một CV mặc định. CV được tạo theo mẫu của hệ thống hoặc tải lên dạng PDF. | tên CV, nguồn (mẫu / tải lên), đường dẫn tệp, kích thước, là CV mặc định, ngày cập nhật | `CV` (bảng `HoSoCV`) |
| Mẫu CV | CV template | Bố cục có sẵn để ứng viên điền thông tin từ hồ sơ và xuất ra CV. | tên mẫu, ảnh xem trước | `MauCV` |
| Kỹ năng | Skill | Một năng lực chuyên môn hoặc mềm, dùng chung cho hồ sơ ứng viên và yêu cầu của tin tuyển dụng. | tên kỹ năng, nhóm (chuyên môn / ngoại ngữ / mềm) | `KyNang` |

#### c) Tuyển dụng

| Thuật ngữ | Tiếng Anh | Định nghĩa | Ví dụ thuộc tính | Tên trong mô hình |
|---|---|---|---|---|
| Công ty | Company | Doanh nghiệp hoặc tổ chức có nhu cầu tuyển dụng, được Cán bộ duyệt trước khi đăng tin. | tên, mã số thuế, địa chỉ, lĩnh vực, quy mô, website, logo, trạng thái duyệt | `CongTy` |
| Trạng thái duyệt công ty | Company approval status | Một trong: **Chờ duyệt**, **Đã duyệt**, **Bị từ chối**, **Bị khoá**. | | `trang_thai_duyet` |
| Ngành nghề | Job category | Nhóm lĩnh vực công việc dùng để phân loại và lọc tin. | tên ngành (ví dụ Công nghệ thông tin, An toàn thông tin, Kế toán) | `NganhNghe` |
| Tin tuyển dụng (gọi tắt: Tin) | Job posting | Thông báo tuyển một vị trí do nhà tuyển dụng đăng thay mặt công ty. Chỉ hiển thị công khai khi công ty và tin đều đã được duyệt. | tiêu đề, mô tả, yêu cầu, quyền lợi, ngành nghề, địa điểm, hình thức làm việc, cấp bậc kinh nghiệm, lương tối thiểu, lương tối đa, số lượng cần tuyển, hạn nộp, trạng thái | `TinTuyenDung` |
| Hình thức làm việc | Employment type | Một trong: Toàn thời gian, Bán thời gian, Thực tập, Làm từ xa. | | `hinh_thuc` |
| Hạn nộp | Application deadline | Ngày cuối cùng tin nhận đơn. Sau ngày này tin tự chuyển sang Hết hạn. | | `han_nop` |
| Trạng thái tin | Posting status | Một trong: **Nháp**, **Chờ duyệt**, **Đang tuyển**, **Bị từ chối**, **Hết hạn**, **Đã đóng**. | | `trang_thai` |
| Tin đã lưu | Saved job | Tin mà ứng viên đánh dấu để xem lại sau. | ứng viên, tin, thời điểm lưu | `TinDaLuu` |
| Bộ lọc tìm việc | Job search filter | Tập tiêu chí dùng để tìm tin: từ khoá, ngành nghề, địa điểm, hình thức làm việc, cấp bậc kinh nghiệm, khoảng lương, kỹ năng. | | `BoLocTimViec` |

#### d) Ứng tuyển

| Thuật ngữ | Tiếng Anh | Định nghĩa | Ví dụ thuộc tính | Tên trong mô hình |
|---|---|---|---|---|
| Đơn ứng tuyển (gọi tắt: Đơn) | Application | Bản ghi một lần ứng viên nộp một CV vào một tin. Mỗi ứng viên chỉ có một đơn còn hiệu lực cho mỗi tin. | ứng viên, tin, CV đã chọn, thư giới thiệu, đồng ý chia sẻ hồ sơ, thời điểm nộp, trạng thái | `DonUngTuyen` |
| Thư giới thiệu | Cover letter | Đoạn văn ngắn (tuỳ chọn) ứng viên viết kèm đơn. | nội dung (tối đa 2.000 ký tự) | `thu_gioi_thieu` |
| Trạng thái đơn | Application status | Một trong: **Đã nộp**, **Đang xem xét**, **Mời phỏng vấn**, **Đạt**, **Không đạt**, **Đã rút**. Đạt, Không đạt, Đã rút là trạng thái kết thúc. | | `trang_thai` |
| Lịch sử trạng thái đơn | Application status history | Nhật ký mỗi lần trạng thái đơn thay đổi. | trạng thái cũ, trạng thái mới, người thay đổi, thời điểm, ghi chú | `LichSuTrangThaiDon` |
| Lịch phỏng vấn | Interview schedule | Thông tin hẹn phỏng vấn nhà tuyển dụng gửi ứng viên khi chuyển đơn sang Mời phỏng vấn. | thời gian, hình thức (trực tiếp / trực tuyến), địa điểm hoặc liên kết, ghi chú | `LichPhongVan` |
| Thông báo | Notification | Tin nhắn hệ thống gửi tới một tài khoản khi có sự kiện liên quan (đơn đổi trạng thái, tin được duyệt…). Hiển thị trong hệ thống và có thể gửi kèm email. | người nhận, tiêu đề, nội dung, liên kết, đã đọc, thời điểm | `ThongBao` |

#### e) Chatbot

| Thuật ngữ | Tiếng Anh | Định nghĩa | Ví dụ thuộc tính | Tên trong mô hình |
|---|---|---|---|---|
| Chatbot | Chatbot | Thành phần **bên trong** hệ thống trả lời câu hỏi bằng ngôn ngữ tự nhiên, dựa trên tri thức chatbot và Dịch vụ AI. Chatbot **không phải actor**. Chatbot không đánh giá, xếp hạng hay loại ứng viên. | | (hệ thống con `Chatbot`) |
| Phiên chat | Chat session | Một cuộc hội thoại liên tục giữa người dùng (hoặc khách) và chatbot. | tài khoản (có thể trống nếu là khách), thời điểm bắt đầu, thời điểm kết thúc | `PhienChat` |
| Tin nhắn | Chat message | Một lượt nói trong phiên chat, của người dùng hoặc của chatbot. | phiên chat, người gửi (người dùng / chatbot), nội dung, nguồn tri thức đã dùng, thời điểm | `TinNhan` |
| Tri thức chatbot | Chatbot knowledge entry | Một mục kiến thức do Cán bộ soạn, là nguồn duy nhất chatbot được dựa vào để trả lời. | chủ đề, câu hỏi mẫu, nội dung trả lời, từ khoá, trạng thái (đang dùng / ẩn), người cập nhật, ngày cập nhật | `TriThucChatbot` |
| Câu hỏi chưa trả lời được | Unanswered question | Câu hỏi mà chatbot không tìm được tri thức liên quan; được ghi lại để Cán bộ bổ sung tri thức. | nội dung câu hỏi, thời điểm, đã xử lý (có/không) | thuộc tính của `TinNhan` |

### 1.3.2. Thuật ngữ kỹ thuật dùng trong tài liệu

| Thuật ngữ | Tiếng Anh | Định nghĩa |
|---|---|---|
| Tác nhân | Actor | Vai trò của người hoặc hệ thống bên ngoài tương tác với hệ thống. Tác nhân chính khởi động ca sử dụng; tác nhân phụ được hệ thống gọi tới. |
| Ca sử dụng | Use case | Chuỗi hành động hệ thống thực hiện để mang lại một kết quả có giá trị cho tác nhân. Đặt tên bằng động từ. |
| Quan hệ «include» | Include | Ca sử dụng gốc **luôn** gọi ca sử dụng được gộp. Mũi tên đi từ UC gốc tới UC được gộp. |
| Quan hệ «extend» | Extend | Ca sử dụng mở rộng **có thể** chèn thêm hành vi vào UC gốc tại một điểm mở rộng khi điều kiện thoả. Mũi tên đi từ UC mở rộng tới UC gốc. |
| Lớp biên | «boundary» class | Lớp phân tích mô hình hoá giao tiếp giữa hệ thống và tác nhân (giao diện người dùng hoặc giao diện tới hệ thống ngoài). |
| Lớp điều khiển | «control» class | Lớp phân tích điều phối hành vi của một ca sử dụng. |
| Lớp thực thể | «entity» class | Lớp phân tích mô hình hoá thông tin cần lưu trữ lâu dài. |
| Cơ chế phân tích | Analysis mechanism | Vấn đề kỹ thuật xuyên suốt nhiều ca sử dụng (lưu trữ bền vững, an ninh, giao tiếp hệ thống ngoài…), không phải chức năng nghiệp vụ. |
