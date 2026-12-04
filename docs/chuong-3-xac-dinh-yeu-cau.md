# Chương 3. Xác định yêu cầu

## 3.1. Các quy trình nghiệp vụ

Mục này mô tả 5 quy trình nghiệp vụ chính, mỗi quy trình gồm: hiện trạng (as-is), quy trình mới trên hệ thống (to-be) dạng văn bản, và biểu đồ hoạt động UML có làn bơi. Mô tả hiện trạng là **nhóm giả định** dựa trên cách sinh viên và doanh nghiệp đang trao đổi thông tin việc làm qua website tuyển dụng, nhóm mạng xã hội và email của khoa (xem thêm mục 2.1 Khảo sát hiện trạng). Nhóm chưa phỏng vấn cán bộ để xác nhận.

Tên tác nhân, trạng thái và mã quy tắc (BR) dùng theo [Từ điển thuật ngữ](chuong-1-gioi-thieu.md) và [3.3 Các đặc tả bổ sung](#33-các-đặc-tả-bổ-sung). Mã nguồn biểu đồ ở `diagrams/src/chuong-3/hd-*.puml`.

| Mã | Quy trình | Làn bơi | Ca sử dụng liên quan |
|---|---|---|---|
| QT1 | Đăng ký tài khoản và lập hồ sơ ứng viên | Ứng viên, Hệ thống, Dịch vụ Email | UC01, UC01.1, UC02, UC03, UC03.1, UC03.2 |
| QT2 | Đăng ký doanh nghiệp và được duyệt | Nhà tuyển dụng, Hệ thống, Cán bộ hỗ trợ việc làm | UC01, UC08, UC11, UC16 |
| QT3 | Đăng tin, duyệt tin, hiển thị và hết hạn | Nhà tuyển dụng, Hệ thống, Cán bộ hỗ trợ việc làm | UC09, UC11, UC16 |
| QT4 | Tìm việc, ứng tuyển và nhận kết quả (quy trình chính) | Ứng viên, Hệ thống, Nhà tuyển dụng | UC04, UC05, UC06, UC07, UC10, UC10.1, UC16 |
| QT5 | Hỏi đáp với chatbot | Người dùng, Hệ thống, Dịch vụ AI | UC12, UC12.1, UC13 |

---

### QT1. Đăng ký tài khoản và lập hồ sơ ứng viên

**Hiện trạng (giả định):** Sinh viên tạo tài khoản riêng trên từng website tuyển dụng, mỗi nơi một mẫu CV. CV thường là tệp Word hoặc PDF lưu trên máy, gửi đi qua email. Không có nơi nào gắn hồ sơ với việc sinh viên học ở trường.

**Quy trình mới:**

1. Ứng viên chọn đăng ký loại Ứng viên, nhập họ tên, email, mật khẩu và tích đồng ý chính sách xử lý dữ liệu cá nhân.
2. Hệ thống kiểm tra dữ liệu. Nếu không hợp lệ hoặc email đã được dùng, ứng viên sửa lại.
3. Hệ thống tạo tài khoản ở trạng thái Chưa xác thực cùng một hồ sơ ứng viên rỗng, rồi nhờ Dịch vụ Email gửi liên kết xác thực có hạn 24 giờ.
4. Ứng viên bấm liên kết. Nếu mã đúng và còn hạn, tài khoản chuyển sang Hoạt động; nếu không, hệ thống cho gửi lại.
5. Ứng viên đăng nhập, cập nhật hồ sơ (học vấn, kinh nghiệm, kỹ năng).
6. Ứng viên tạo CV từ mẫu (hệ thống sinh PDF) hoặc tải lên tệp PDF tối đa 5 MB. CV đầu tiên được đặt làm mặc định.

![QT1](../diagrams/png/chuong-3/hd-qt1-dang-ky-ung-vien.png)

*Hình 3.7. Biểu đồ hoạt động QT1*

### QT2. Đăng ký doanh nghiệp và được duyệt

**Hiện trạng (giả định):** Doanh nghiệp gửi thông tin tuyển dụng cho phòng Công tác sinh viên hoặc khoa qua email hay điện thoại. Cán bộ tự kiểm tra doanh nghiệp rồi chuyển tiếp cho sinh viên. Không có danh sách doanh nghiệp đã được xác minh dùng chung.

**Quy trình mới:**

1. Nhà tuyển dụng đăng ký loại Nhà tuyển dụng, nhập thông tin cá nhân và thông tin công ty (tên, mã số thuế, địa chỉ, lĩnh vực).
2. Nếu mã số thuế đã có trong hệ thống, nhà tuyển dụng được gắn vào công ty đó và chờ duyệt gia nhập (BR13). Nếu chưa có, hệ thống tạo công ty mới ở trạng thái Chờ duyệt.
3. Nhà tuyển dụng xác thực email và đăng nhập. Trước khi được duyệt, họ chỉ xem và sửa được hồ sơ công ty.
4. Cán bộ mở hàng chờ duyệt, xem thông tin công ty và tự tra cứu mã số thuế trên cổng thông tin bên ngoài.
5. Nếu hợp lệ, công ty chuyển sang Đã duyệt và nhà tuyển dụng được duyệt. Nếu không, Cán bộ nhập lý do (BR12) và công ty chuyển sang Bị từ chối.
6. Hệ thống gửi thông báo và email kết quả. Bị từ chối thì nhà tuyển dụng sửa thông tin và gửi duyệt lại; được duyệt thì bắt đầu đăng tin (QT3).

![QT2](../diagrams/png/chuong-3/hd-qt2-dang-ky-doanh-nghiep.png)

*Hình 3.8. Biểu đồ hoạt động QT2*

### QT3. Đăng tin, duyệt tin, hiển thị và hết hạn

**Hiện trạng (giả định):** Tin tuyển dụng được dán lên nhóm mạng xã hội hoặc gửi email hàng loạt, không ai kiểm tra nội dung. Tin hết hạn vẫn còn trên mạng, sinh viên không biết tin nào còn nhận hồ sơ.

**Quy trình mới:**

1. Nhà tuyển dụng tạo tin mới. Có thể lưu Nháp, hoặc gửi duyệt.
2. Khi gửi duyệt, hệ thống kiểm tra trường bắt buộc, hạn nộp và khoảng lương (BR10). Nếu công ty chưa Đã duyệt (BR8), tin được lưu Nháp. Nếu đạt, tin chuyển sang Chờ duyệt.
3. Cán bộ xem tin trong hàng chờ, đối chiếu danh sách kiểm tra (không thu phí ứng viên, lương hợp lý, không phân biệt đối xử).
4. Duyệt: tin chuyển sang Đang tuyển và hiển thị công khai (BR4). Từ chối: tin chuyển sang Bị từ chối kèm lý do, nhà tuyển dụng sửa và gửi lại.
5. Trong thời gian Đang tuyển, tin nhận đơn ứng tuyển (QT4).
6. Tin kết thúc theo sự kiện xảy ra trước: nhà tuyển dụng đóng sớm (tin chuyển sang Đã đóng), hoặc tác vụ nền chạy lúc 00:00 hằng ngày phát hiện đã quá hạn nộp (tin chuyển sang Hết hạn). Từ đó tin không còn hiện trong kết quả tìm kiếm và không nhận đơn mới (BR2).

![QT3](../diagrams/png/chuong-3/hd-qt3-vong-doi-tin.png)

*Hình 3.9. Biểu đồ hoạt động QT3*

### QT4. Tìm việc, ứng tuyển và nhận kết quả

Đây là quy trình nghiệp vụ chính của hệ thống.

**Hiện trạng (giả định):** Sinh viên tìm tin ở nhiều nơi, gửi CV qua email hoặc form của từng doanh nghiệp. Sau khi gửi, sinh viên thường không biết hồ sơ đã được xem hay chưa. Doanh nghiệp nhận CV qua hộp thư, khó theo dõi ứng viên nào đang ở bước nào.

**Quy trình mới:**

1. Ứng viên tìm việc theo từ khoá và bộ lọc, hệ thống trả danh sách tin đang tuyển.
2. Ứng viên xem chi tiết tin và bấm "Ứng tuyển".
3. Nếu ứng viên đã có đơn còn hiệu lực cho tin này (BR1), hệ thống hiển thị đơn cũ và dừng. Nếu ứng viên chưa có CV, họ tạo hoặc tải CV (QT1).
4. Ứng viên chọn CV, viết thư giới thiệu (tuỳ chọn) và tích đồng ý chia sẻ hồ sơ.
5. Hệ thống kiểm tra tin còn Đang tuyển và còn hạn (BR2). Nếu đạt, lưu đơn ở trạng thái Đã nộp, ghi lịch sử trạng thái và báo cho cả ứng viên và nhà tuyển dụng.
6. Nhà tuyển dụng xem danh sách đơn, mở hồ sơ và CV, chuyển đơn sang Đang xem xét. Mỗi lần đổi trạng thái, hệ thống ghi lịch sử và báo ứng viên (BR6).
7. Nếu hồ sơ phù hợp, nhà tuyển dụng chuyển sang Mời phỏng vấn và nhập lịch; hệ thống gửi lịch cho ứng viên. Sau phỏng vấn, đơn chuyển sang Đạt hoặc Không đạt. Nếu hồ sơ không phù hợp, đơn chuyển thẳng sang Không đạt.
8. Ứng viên xem kết quả ở mục "Đơn ứng tuyển của tôi".

Ứng viên có thể rút đơn khi đơn đang ở Đã nộp hoặc Đang xem xét (BR5). Nhánh này được mô tả ở UC07.1 và không vẽ lại ở đây để biểu đồ gọn.

![QT4](../diagrams/png/chuong-3/hd-qt4-tim-viec-ung-tuyen.png)

*Hình 3.10. Biểu đồ hoạt động QT4*

### QT5. Hỏi đáp với chatbot

**Hiện trạng (giả định):** Sinh viên hỏi cán bộ qua điện thoại, email hoặc trang mạng xã hội của phòng. Phần lớn là các câu hỏi lặp lại (cách viết CV, cách nộp hồ sơ, lịch ngày hội việc làm), cán bộ phải trả lời thủ công trong giờ hành chính.

**Quy trình mới:**

1. Người dùng (Khách hoặc Ứng viên) mở khung chat. Hệ thống tạo hoặc mở lại phiên chat, hiển thị lời chào và câu hỏi gợi ý.
2. Người dùng nhập câu hỏi. Hệ thống lưu tin nhắn và lọc bỏ thông tin cá nhân (email, số điện thoại, số căn cước) trước khi xử lý (NF6).
3. Hệ thống tìm tối đa 3 mục tri thức liên quan. Nếu không có, hệ thống trả lời mặc định, gợi ý liên hệ Cán bộ và ghi câu hỏi vào danh sách "chưa trả lời được" để Cán bộ bổ sung tri thức (UC13).
4. Nếu có tri thức, hệ thống ghép lời nhắc gồm hướng dẫn, tri thức, câu hỏi đã lọc và vài lượt hội thoại gần nhất, rồi gửi tới Dịch vụ AI.
5. Nếu Dịch vụ AI không phản hồi trong 8 giây, hệ thống báo "Chatbot đang bận" và cho gửi lại. Nếu câu trả lời không đạt kiểm tra, hệ thống thay bằng câu trả lời mặc định.
6. Câu trả lời đạt được hiển thị kèm nhãn "Trả lời tự động" và nguồn tri thức (NF8). Nếu câu hỏi là nhu cầu tìm việc, hệ thống đối chiếu bộ lọc với danh mục và hiển thị thẻ gợi ý.
7. Người dùng hỏi tiếp hoặc dừng. Bấm "Xem kết quả" trên thẻ gợi ý thì hệ thống mở trang tìm việc với bộ lọc điền sẵn.

![QT5](../diagrams/png/chuong-3/hd-qt5-hoi-chatbot.png)

*Hình 3.11. Biểu đồ hoạt động QT5*

## 3.2. Các mô hình ca sử dụng

Mục này gồm: danh sách tác nhân (3.2.1), danh sách ca sử dụng và quan hệ giữa chúng (3.2.2), biểu đồ ca sử dụng tổng quát và chi tiết (3.2.3). Đặc tả từng ca sử dụng theo mẫu của đề ở mục 3.2.4.

Tên tác nhân, ca sử dụng và thuật ngữ dùng đúng theo [Từ điển thuật ngữ](chuong-1-gioi-thieu.md). Mã quy tắc nghiệp vụ (BR) và yêu cầu phi chức năng (NF) tham chiếu tới [3.3 Các đặc tả bổ sung](#33-các-đặc-tả-bổ-sung).

### 3.2.1. Tác nhân

#### a) Tác nhân chính (người)

| Tác nhân | Mô tả | Mục tiêu chính khi dùng hệ thống |
|---|---|---|
| Khách | Người truy cập chưa đăng nhập | Xem tin, tìm việc, hỏi chatbot, đăng ký tài khoản |
| Người dùng | Tác nhân trừu tượng: mọi người đã có tài khoản. Là cha của bốn tác nhân bên dưới | Đăng nhập |
| Ứng viên | Sinh viên, cựu sinh viên đã có tài khoản vai trò Ứng viên | Lập hồ sơ và CV, ứng tuyển, theo dõi đơn |
| Nhà tuyển dụng | Đại diện doanh nghiệp đã được Cán bộ duyệt | Quản lý hồ sơ công ty, đăng tin, xử lý hồ sơ ứng viên |
| Cán bộ hỗ trợ việc làm | Cán bộ phòng Công tác sinh viên / Trung tâm hỗ trợ sinh viên | Duyệt doanh nghiệp và tin, quản lý tri thức chatbot, xem thống kê |
| Quản trị viên | Người vận hành kỹ thuật | Quản lý tài khoản và phân quyền |

#### b) Tác nhân phụ (hệ thống bên ngoài)

| Tác nhân | Mô tả | Được gọi bởi |
|---|---|---|
| Dịch vụ AI | Mô hình ngôn ngữ cung cấp qua API, sinh câu trả lời từ câu hỏi và tri thức đã truy xuất | UC12 |
| Dịch vụ Email | Gửi email xác thực, email đặt lại mật khẩu và email thông báo | UC01.1, UC02, UC15, UC16 |

#### c) Ghi chú ký pháp

- **Tổng quát hoá tác nhân:** Ứng viên, Nhà tuyển dụng, Cán bộ hỗ trợ việc làm, Quản trị viên kế thừa từ Người dùng, nên cùng được dùng UC02 Đăng nhập mà không phải vẽ 4 đường liên kết.
- **Chatbot không phải tác nhân.** Chatbot là một thành phần nằm trong ranh giới hệ thống. Tác nhân ngoài liên quan tới chatbot là Dịch vụ AI.
- **UC02 Đăng nhập** là điều kiện trước của mọi UC do Người dùng thực hiện. Theo Module 3, không vẽ «include» từ mọi UC tới UC02 mà ghi trong mục Pre-Conditions của từng đặc tả.
- Khách và Ứng viên cùng dùng UC04, UC05, UC12 nên mỗi tác nhân có đường liên kết riêng. Không vẽ Ứng viên kế thừa Khách, vì Khách là người chưa đăng nhập.

### 3.2.2. Danh sách ca sử dụng

#### a) Ca sử dụng chính

| Mã | Ca sử dụng | Tác nhân chính | Tác nhân phụ | Quan hệ | Ưu tiên |
|---|---|---|---|---|---|
| UC01 | Đăng ký tài khoản | Khách | | «include» UC01.1 | Cao |
| UC02 | Đăng nhập | Người dùng | Dịch vụ Email | (điều kiện trước của các UC cần đăng nhập) | Cao |
| UC03 | Quản lý hồ sơ ứng viên | Ứng viên | | được «extend» bởi UC03.1, UC03.2 | Cao |
| UC04 | Tìm kiếm việc làm | Khách, Ứng viên | | được «extend» bởi UC04.1, UC04.2 | Cao |
| UC05 | Xem chi tiết tin tuyển dụng | Khách, Ứng viên | | được «extend» bởi UC04.2 | Cao |
| UC06 | **Ứng tuyển** | Ứng viên | | «include» UC06.1, UC16 | **Trọng tâm** |
| UC07 | Theo dõi đơn ứng tuyển | Ứng viên | | được «extend» bởi UC07.1 | Cao |
| UC08 | Quản lý hồ sơ công ty | Nhà tuyển dụng | | | Trung bình |
| UC09 | **Quản lý tin tuyển dụng** | Nhà tuyển dụng | | | **Trọng tâm** |
| UC10 | **Xử lý hồ sơ ứng viên** | Nhà tuyển dụng | | «include» UC16; được «extend» bởi UC10.1 | **Trọng tâm** |
| UC11 | Duyệt doanh nghiệp và tin tuyển dụng | Cán bộ hỗ trợ việc làm | | «include» UC16 | Cao |
| UC12 | **Hỏi đáp với chatbot** | Khách, Ứng viên | Dịch vụ AI | được «extend» bởi UC12.1 | **Trọng tâm** |
| UC13 | Quản lý tri thức chatbot | Cán bộ hỗ trợ việc làm | | | Trung bình |
| UC14 | Xem thống kê tuyển dụng | Cán bộ hỗ trợ việc làm | | | Trung bình |
| UC15 | Quản lý tài khoản người dùng | Quản trị viên | Dịch vụ Email | | Trung bình |

#### b) Ca sử dụng được gộp («include») và mở rộng («extend»)

Mã con `UCxx.y` cho biết UC đó gắn với UC gốc nào. Riêng UC16 được nhiều UC dùng chung nên đánh mã riêng.

| Mã | Ca sử dụng | Quan hệ | Điều kiện / điểm mở rộng | Tác nhân phụ |
|---|---|---|---|---|
| UC01.1 | Xác thực email | UC01 «include» UC01.1 | Luôn thực hiện sau khi tạo tài khoản | Dịch vụ Email |
| UC03.1 | Tạo CV từ mẫu | UC03.1 «extend» UC03 | Điểm mở rộng "Quản lý CV": ứng viên chọn "Tạo CV từ mẫu" | |
| UC03.2 | Tải CV lên | UC03.2 «extend» UC03 | Điểm mở rộng "Quản lý CV": ứng viên chọn "Tải CV lên" | |
| UC04.1 | Lọc nâng cao | UC04.1 «extend» UC04 | Điểm mở rộng "Hiển thị kết quả": người dùng mở bảng lọc nâng cao | |
| UC04.2 | Lưu tin | UC04.2 «extend» UC04, UC05 | Ứng viên bấm biểu tượng "Lưu tin" trên một tin | |
| UC06.1 | Chọn CV | UC06 «include» UC06.1 | Luôn thực hiện khi ứng tuyển | |
| UC07.1 | Rút đơn | UC07.1 «extend» UC07; UC07.1 «include» UC16 | Điểm mở rộng "Xem chi tiết đơn": đơn ở trạng thái Đã nộp hoặc Đang xem xét (BR5) | |
| UC10.1 | Hẹn phỏng vấn | UC10.1 «extend» UC10 | Điểm mở rộng "Cập nhật trạng thái": trạng thái mới là Mời phỏng vấn | |
| UC12.1 | Gợi ý bộ lọc tìm việc | UC12.1 «extend» UC12 | Điểm mở rộng "Sinh câu trả lời": câu hỏi được nhận diện là nhu cầu tìm việc | |
| UC16 | Gửi thông báo | UC06, UC07.1, UC10, UC11 «include» UC16 | Luôn thực hiện khi có sự kiện cần báo (BR6) | Dịch vụ Email |

> **Khác với kế hoạch ban đầu:** kế hoạch chỉ ghi "Gửi thông báo" là «include» của UC10. Vì BR6 yêu cầu mọi thay đổi trạng thái đơn đều sinh thông báo, và việc duyệt ở UC11 cũng cần báo cho nhà tuyển dụng, "Gửi thông báo" được tách thành UC16 dùng chung cho UC06, UC07.1, UC10, UC11. Danh sách UC chính vẫn là UC01–UC15.

### 3.2.3. Biểu đồ ca sử dụng

Mã nguồn PlantUML nằm ở `diagrams/src/chuong-3/`, ảnh xuất ở `diagrams/png/chuong-3/`.

#### a) Biểu đồ ca sử dụng tổng quát (Hình 3.1)

Chỉ thể hiện 15 ca sử dụng chính, tổng quát hoá tác nhân và hai tác nhân phụ. Các quan hệ «include»/«extend» thể hiện ở biểu đồ chi tiết.

![Biểu đồ ca sử dụng tổng quát](../diagrams/png/chuong-3/uc-00-tong-quat.png)

#### b) Biểu đồ ca sử dụng chi tiết

**Hình 3.2: Tài khoản và quản trị** (UC01, UC01.1, UC02, UC15)

![Tài khoản và quản trị](../diagrams/png/chuong-3/uc-01-tai-khoan-quan-tri.png)

**Hình 3.3: Ứng viên tìm việc và ứng tuyển** (UC03–UC07 và các UC con, UC16)

![Ứng viên](../diagrams/png/chuong-3/uc-02-ung-vien.png)

**Hình 3.4: Nhà tuyển dụng** (UC08, UC09, UC10, UC10.1, UC16)

![Nhà tuyển dụng](../diagrams/png/chuong-3/uc-03-nha-tuyen-dung.png)

**Hình 3.5: Cán bộ hỗ trợ việc làm** (UC11, UC13, UC14, UC16)

![Cán bộ](../diagrams/png/chuong-3/uc-04-can-bo.png)

**Hình 3.6: Chatbot AI** (UC12, UC12.1, UC13)

![Chatbot](../diagrams/png/chuong-3/uc-05-chatbot.png)

### 3.2.4. Đặc tả ca sử dụng

Mỗi ca sử dụng chính được đặc tả theo mẫu của đề. Các ca sử dụng con (include/extend) được mô tả ngắn trong bảng ở mục 3.2.2 và trong luồng của ca sử dụng gốc. Luồng thay thế ghi rõ rẽ ra tại bước nào của luồng chính. Mã BR, NF tham chiếu mục 3.3.

#### UC01. Đăng ký tài khoản

| Mục | Nội dung |
|---|---|
| **Use Case** | UC01 – Đăng ký tài khoản |
| **Actor** | Tác nhân chính: Khách.<br>Tác nhân phụ: Dịch vụ Email (thông qua UC01.1). |
| **Brief Description** | Khách tạo tài khoản mới với vai trò Ứng viên hoặc Nhà tuyển dụng. Tài khoản Nhà tuyển dụng kèm thông tin công ty và phải được Cán bộ duyệt (UC11) trước khi đăng tin. |
| **Pre-Conditions** | 1. Khách chưa đăng nhập.<br>2. Khách có một địa chỉ email đang dùng được. |
| **Basic Flows** | 1. Khách chọn "Đăng ký".<br>2. Hệ thống hiển thị form đăng ký và yêu cầu chọn loại tài khoản: Ứng viên hoặc Nhà tuyển dụng.<br>3. Khách chọn "Ứng viên"; nhập họ tên, email, mật khẩu, nhập lại mật khẩu, mã sinh viên (tuỳ chọn); tích "Đồng ý điều khoản sử dụng và chính sách xử lý dữ liệu cá nhân"; bấm "Đăng ký".<br>4. Hệ thống kiểm tra dữ liệu: các trường bắt buộc đủ, email đúng định dạng, mật khẩu đạt quy tắc NF5, hai lần nhập mật khẩu khớp, email chưa được dùng.<br>5. Hệ thống tạo tài khoản vai trò Ứng viên ở trạng thái Chưa xác thực (mật khẩu được băm) và tạo hồ sơ ứng viên rỗng.<br>6. Hệ thống thực hiện **UC01.1 Xác thực email**.<br>7. Hệ thống thông báo "Đăng ký thành công. Vui lòng mở email để kích hoạt tài khoản." |
| **Alternative Flows** | **A1 – Đăng ký Nhà tuyển dụng (tại bước 3):** Khách chọn "Nhà tuyển dụng", nhập thêm họ tên, chức vụ, số điện thoại và thông tin công ty (tên, mã số thuế, địa chỉ, lĩnh vực). Tại bước 5, hệ thống tạo tài khoản vai trò Nhà tuyển dụng; nếu mã số thuế chưa có thì tạo công ty mới ở trạng thái Chờ duyệt, nếu đã có thì gắn nhà tuyển dụng vào công ty đó (BR13). Nhà tuyển dụng ở trạng thái chờ duyệt. Tại bước 7, thông báo thêm "Tài khoản sẽ được Cán bộ duyệt sau khi bạn kích hoạt email."<br>**A2 – Dữ liệu không hợp lệ (tại bước 4):** Hệ thống đánh dấu từng trường lỗi kèm lý do, giữ lại dữ liệu đã nhập (trừ mật khẩu). Quay lại bước 3.<br>**A3 – Email đã được dùng (tại bước 4):** Hệ thống báo "Email này đã được đăng ký", gợi ý "Đăng nhập" hoặc "Quên mật khẩu". Quay lại bước 3. |
| **Post-Conditions** | **Thành công:** có một tài khoản mới ở trạng thái Chưa xác thực; email xác thực đã được gửi hoặc đang trong hàng đợi gửi. Với Nhà tuyển dụng: có công ty ở trạng thái Chờ duyệt (hoặc liên kết tới công ty đã có) và một mục mới trong hàng chờ của UC11.<br>**Thất bại:** không có dữ liệu mới nào được lưu. |
| **Special Requirements** | - Mật khẩu băm bằng bcrypt hoặc Argon2, kết nối HTTPS (NF5).<br>- Lưu thời điểm Khách đồng ý chính sách dữ liệu cá nhân (NF6).<br>- Giới hạn tối đa 5 lần đăng ký trên một địa chỉ IP mỗi giờ để chống tạo tài khoản tự động. |

#### UC02. Đăng nhập

| Mục | Nội dung |
|---|---|
| **Use Case** | UC02 – Đăng nhập |
| **Actor** | Tác nhân chính: Người dùng (Ứng viên, Nhà tuyển dụng, Cán bộ hỗ trợ việc làm, Quản trị viên kế thừa).<br>Tác nhân phụ: Dịch vụ Email (khi quên mật khẩu hoặc cảnh báo khoá tài khoản). |
| **Brief Description** | Người dùng xác thực bằng email và mật khẩu để dùng các chức năng theo vai trò. Ca sử dụng này cũng gồm khôi phục mật khẩu khi quên. |
| **Pre-Conditions** | 1. Người dùng đã có tài khoản.<br>2. Người dùng chưa đăng nhập trên trình duyệt đang dùng. |
| **Basic Flows** | 1. Người dùng chọn "Đăng nhập".<br>2. Hệ thống hiển thị form gồm email và mật khẩu.<br>3. Người dùng nhập email, mật khẩu và bấm "Đăng nhập".<br>4. Hệ thống kiểm tra email và mật khẩu khớp, tài khoản ở trạng thái Hoạt động.<br>5. Hệ thống tạo phiên đăng nhập, đặt lại bộ đếm đăng nhập sai, ghi nhật ký đăng nhập.<br>6. Hệ thống chuyển tới trang chủ theo vai trò: Ứng viên tới trang tìm việc, Nhà tuyển dụng tới trang quản lý tin, Cán bộ tới hàng chờ duyệt, Quản trị viên tới trang quản lý tài khoản. |
| **Alternative Flows** | **A1 – Sai email hoặc mật khẩu (tại bước 4):** Hệ thống tăng bộ đếm đăng nhập sai, báo "Email hoặc mật khẩu không đúng" (không nói rõ sai phần nào). Quay lại bước 2.<br>**A2 – Sai lần thứ 5 liên tiếp (tại bước 4):** Hệ thống chuyển tài khoản sang Tạm khoá 15 phút, báo cho Người dùng thời điểm mở khoá và gửi email cảnh báo qua Dịch vụ Email. Kết thúc.<br>**A3 – Tài khoản Chưa xác thực (tại bước 4):** Hệ thống báo tài khoản chưa kích hoạt và hiển thị nút "Gửi lại email xác thực" (UC01.1). Kết thúc.<br>**A4 – Quên mật khẩu (tại bước 2):** Người dùng bấm "Quên mật khẩu" và nhập email. Hệ thống luôn báo "Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi"; nếu email tồn tại thì gửi liên kết có hiệu lực 30 phút qua Dịch vụ Email. Người dùng bấm liên kết, nhập mật khẩu mới hai lần; hệ thống kiểm tra NF5, lưu mật khẩu mới, huỷ mọi phiên đăng nhập cũ. Quay lại bước 2. |
| **Post-Conditions** | **Thành công:** có một phiên đăng nhập hợp lệ gắn với tài khoản; nhật ký đăng nhập được ghi.<br>**Thất bại:** không có phiên đăng nhập; bộ đếm đăng nhập sai được cập nhật. |
| **Special Requirements** | - Tạm khoá 15 phút sau 5 lần sai liên tiếp; mật khẩu băm; HTTPS (NF5).<br>- Phiên đăng nhập hết hạn sau 30 phút không thao tác.<br>- Thông báo lỗi không tiết lộ email có tồn tại trong hệ thống hay không. |

#### UC03. Quản lý hồ sơ ứng viên

| Mục | Nội dung |
|---|---|
| **Use Case** | UC03 – Quản lý hồ sơ ứng viên |
| **Actor** | Tác nhân chính: Ứng viên. |
| **Brief Description** | Ứng viên xem và cập nhật hồ sơ của mình (thông tin cá nhân, học vấn, kinh nghiệm, kỹ năng, mong muốn công việc), quản lý danh sách CV (đặt mặc định, xoá) và có thể yêu cầu xoá tài khoản. Tạo CV mới được mô tả ở UC03.1 và UC03.2. |
| **Pre-Conditions** | Ứng viên đã đăng nhập. |
| **Basic Flows** | 1. Ứng viên chọn "Hồ sơ của tôi".<br>2. Hệ thống hiển thị hồ sơ hiện tại theo từng phần và danh sách CV (tên, nguồn, ngày cập nhật, CV mặc định). *Điểm mở rộng "Quản lý CV": UC03.1 Tạo CV từ mẫu, UC03.2 Tải CV lên.*<br>3. Ứng viên chọn "Sửa" ở một phần, cập nhật thông tin; với kỹ năng thì chọn từ danh mục kỹ năng có sẵn.<br>4. Ứng viên bấm "Lưu".<br>5. Hệ thống kiểm tra dữ liệu: họ tên không rỗng, số điện thoại đúng định dạng, năm tốt nghiệp hợp lệ.<br>6. Hệ thống lưu thay đổi, cập nhật ngày cập nhật hồ sơ, hiển thị "Đã lưu" và hồ sơ mới. |
| **Alternative Flows** | **A1 – Dữ liệu không hợp lệ (tại bước 5):** Hệ thống đánh dấu trường lỗi. Quay lại bước 3.<br>**A2 – Xoá CV (tại bước 2):** Ứng viên chọn "Xoá" trên một CV. Hệ thống kiểm tra BR11: nếu CV đang gắn với đơn chưa kết thúc thì từ chối và liệt kê các đơn đó; ngược lại hiển thị hộp xác nhận, khi Ứng viên đồng ý thì xoá bản ghi và tệp. Nếu CV bị xoá là mặc định thì CV cập nhật gần nhất còn lại trở thành mặc định. Quay lại bước 2. |
| **Post-Conditions** | **Thành công:** hồ sơ hoặc danh sách CV được cập nhật; ngày cập nhật hồ sơ được ghi nhận.<br>**Thất bại:** hồ sơ giữ nguyên. |
| **Special Requirements** | - Chỉ chủ hồ sơ được xem và sửa hồ sơ của mình; nhà tuyển dụng chỉ thấy hồ sơ qua đơn đã nộp (NF6, BR3).<br>- Hồ sơ chia thành nhiều phần và lưu từng phần, để không mất dữ liệu khi đang nhập dở (NF1).<br>- Xoá tài khoản tuân theo quyền yêu cầu xoá dữ liệu cá nhân (NF6). |

#### UC04. Tìm kiếm việc làm

| Mục | Nội dung |
|---|---|
| **Use Case** | UC04 – Tìm kiếm việc làm |
| **Actor** | Tác nhân chính: Khách, Ứng viên. |
| **Brief Description** | Người dùng tìm các tin đang tuyển theo từ khoá và bộ lọc cơ bản (ngành nghề, địa điểm, hình thức làm việc, cấp bậc kinh nghiệm), xem danh sách kết quả có phân trang và sắp xếp. |
| **Pre-Conditions** | Không bắt buộc đăng nhập. Chỉ các tin thoả BR4 được đưa vào kết quả. |
| **Basic Flows** | 1. Người dùng nhập từ khoá (vị trí, kỹ năng hoặc tên công ty) và/hoặc chọn bộ lọc cơ bản: ngành nghề, địa điểm, hình thức làm việc, cấp bậc kinh nghiệm.<br>2. Người dùng bấm "Tìm kiếm".<br>3. Hệ thống tìm các tin thoả BR4 và khớp điều kiện, sắp xếp theo độ phù hợp rồi theo ngày duyệt mới nhất.<br>4. Hệ thống hiển thị số kết quả và danh sách 20 tin mỗi trang; mỗi tin gồm tiêu đề, tên và logo công ty, địa điểm, mức lương, hạn nộp. *Điểm mở rộng "Hiển thị kết quả": UC04.1 Lọc nâng cao, UC04.2 Lưu tin.*<br>5. Người dùng chọn một tin; hệ thống thực hiện UC05. |
| **Alternative Flows** | **A1 – Không có kết quả (tại bước 3):** Hệ thống báo "Không tìm thấy tin phù hợp", gợi ý bỏ bớt điều kiện và hiển thị các tin mới nhất cùng ngành nghề. Kết thúc.<br>**A2 – Đổi sắp xếp hoặc chuyển trang (tại bước 4):** Người dùng chọn sắp xếp theo mới nhất, lương cao nhất hoặc hạn nộp gần nhất, hoặc chuyển trang. Quay lại bước 3.<br>**A3 – Vào từ chatbot (trước bước 1):** Người dùng bấm "Xem kết quả" ở UC12.1; bộ lọc được điền sẵn. Bắt đầu từ bước 3. |
| **Post-Conditions** | Không thay đổi dữ liệu nghiệp vụ. Hệ thống có thể ghi lượt tìm kiếm ẩn danh (từ khoá, bộ lọc) phục vụ thống kê ở UC14. |
| **Special Requirements** | - Trả kết quả dưới 2 giây với 10.000 tin (NF3).<br>- Tìm không phân biệt chữ hoa, chữ thường và dấu tiếng Việt ("ke toan" khớp "Kế toán").<br>- Địa chỉ trang kết quả chứa điều kiện lọc để người dùng chia sẻ được. |

#### UC05. Xem chi tiết tin tuyển dụng

| Mục | Nội dung |
|---|---|
| **Use Case** | UC05 – Xem chi tiết tin tuyển dụng |
| **Actor** | Tác nhân chính: Khách, Ứng viên. |
| **Brief Description** | Người dùng xem đầy đủ nội dung một tin tuyển dụng và thông tin công ty, từ đó lưu tin hoặc ứng tuyển. |
| **Pre-Conditions** | Người dùng chọn một tin từ UC04, từ tin đã lưu, từ thông báo hoặc mở bằng đường dẫn. |
| **Basic Flows** | 1. Người dùng chọn một tin.<br>2. Hệ thống kiểm tra tin thoả BR4.<br>3. Hệ thống hiển thị đầy đủ: tiêu đề, công ty (logo, giới thiệu ngắn, liên kết trang công ty), mô tả, yêu cầu, quyền lợi, kỹ năng, mức lương, địa điểm, hình thức làm việc, cấp bậc, số lượng cần tuyển, hạn nộp và số ngày còn lại; nút "Ứng tuyển" và "Lưu tin".<br>4. Hệ thống hiển thị tối đa 5 tin tương tự (cùng ngành nghề, đang tuyển).<br>5. Ứng viên bấm "Ứng tuyển"; hệ thống thực hiện UC06. |
| **Alternative Flows** | **A1 – Tin không còn nhận đơn (tại bước 2):** Tin đã Hết hạn hoặc Đã đóng: hệ thống vẫn hiển thị nội dung kèm nhãn "Tin không còn nhận hồ sơ" và ẩn nút "Ứng tuyển". Tin chưa từng công khai, Bị từ chối hoặc công ty Bị khoá: hệ thống báo "Tin không tồn tại". Kết thúc.<br>**A2 – Ứng viên đã nộp đơn cho tin này (tại bước 3):** Nút "Ứng tuyển" được thay bằng "Đã ứng tuyển – xem đơn", dẫn tới UC07.<br>**A3 – Khách bấm Ứng tuyển (tại bước 5):** Hệ thống chuyển tới UC02; đăng nhập xong quay lại trang chi tiết tin. |
| **Post-Conditions** | Lượt xem của tin tăng thêm 1. Không thay đổi dữ liệu khác. |
| **Special Requirements** | Trang chi tiết có đường dẫn cố định để chia sẻ. Thông tin liên hệ cá nhân của nhà tuyển dụng không hiển thị cho Khách. |

#### UC06. Ứng tuyển

| Mục | Nội dung |
|---|---|
| **Use Case** | UC06 – Ứng tuyển *(ca sử dụng trọng tâm)* |
| **Actor** | Tác nhân chính: Ứng viên.<br>Tác nhân phụ: Dịch vụ Email (thông qua UC16). |
| **Brief Description** | Ứng viên nộp một CV kèm thư giới thiệu (tuỳ chọn) vào một tin đang tuyển. Hệ thống tạo đơn ứng tuyển ở trạng thái Đã nộp và báo cho Ứng viên và nhà tuyển dụng của tin. |
| **Pre-Conditions** | 1. Ứng viên đã đăng nhập.<br>2. Tin thoả BR4 và còn hạn nộp (BR2).<br>3. Ứng viên đang xem chi tiết tin (UC05). |
| **Basic Flows** | 1. Ứng viên bấm "Ứng tuyển" trên trang chi tiết tin.<br>2. Hệ thống kiểm tra Ứng viên chưa có đơn còn hiệu lực cho tin này (BR1).<br>3. Hệ thống thực hiện **UC06.1 Chọn CV**: CV mặc định được chọn sẵn, Ứng viên giữ nguyên hoặc chọn CV khác.<br>4. Hệ thống hiển thị form ứng tuyển gồm: tóm tắt tin, CV đã chọn, ô thư giới thiệu, ô tích "Tôi đồng ý chia sẻ hồ sơ và CV với nhà tuyển dụng của tin này".<br>5. Ứng viên nhập thư giới thiệu (tuỳ chọn), tích đồng ý và bấm "Nộp đơn".<br>6. Hệ thống kiểm tra lại: tin vẫn Đang tuyển và còn hạn (BR2), chưa có đơn còn hiệu lực (BR1), CV thuộc về Ứng viên, đã tích đồng ý.<br>7. Hệ thống lưu đơn ứng tuyển ở trạng thái **Đã nộp**, gồm: ứng viên, tin, CV đã chọn, thư giới thiệu, thời điểm đồng ý chia sẻ, thời điểm nộp; đồng thời lưu một bản ghi lịch sử trạng thái (không có → Đã nộp).<br>8. Hệ thống thực hiện **UC16 Gửi thông báo**: báo Ứng viên "Nộp đơn thành công", báo các nhà tuyển dụng của công ty "Có đơn ứng tuyển mới".<br>9. Hệ thống hiển thị trang xác nhận với mã đơn và liên kết "Theo dõi đơn" (UC07). |
| **Alternative Flows** | **A1 – Đã có đơn còn hiệu lực (tại bước 2):** Hệ thống báo "Bạn đã ứng tuyển tin này" kèm trạng thái đơn và liên kết tới UC07. Kết thúc.<br>**A2 – Ứng viên chưa có CV (tại bước 3):** Hệ thống báo "Bạn cần có ít nhất một CV" và đưa ra hai lựa chọn: UC03.1 Tạo CV từ mẫu hoặc UC03.2 Tải CV lên. Tạo xong quay lại bước 3. Nếu Ứng viên bỏ qua thì kết thúc, không tạo đơn.<br>**A3 – Tin vừa ngừng nhận đơn (tại bước 6):** Tin hết hạn hoặc bị đóng trong lúc Ứng viên điền form; hệ thống báo "Tin đã ngừng nhận hồ sơ", không lưu đơn. Kết thúc.<br>**A4 – Nộp trùng (tại bước 6 hoặc 7):** Ứng viên bấm hai lần hoặc nộp ở hai tab; ràng buộc duy nhất trong CSDL chỉ giữ một đơn, lần sau xử lý như A1. |
| **Post-Conditions** | **Thành công:** có đúng một đơn ứng tuyển mới ở trạng thái Đã nộp, một bản ghi lịch sử trạng thái, thông báo cho Ứng viên và nhà tuyển dụng.<br>**Thất bại:** không có đơn mới; dữ liệu khác giữ nguyên. |
| **Special Requirements** | - Từ trang chi tiết tin tới khi nộp xong không quá 3 bước (NF1, TC1).<br>- Phản hồi dưới 2 giây; gửi email chạy nền, không làm Ứng viên phải chờ (NF3).<br>- Đơn đã báo "Nộp thành công" không được mất (NF2). |

#### UC07. Theo dõi đơn ứng tuyển

| Mục | Nội dung |
|---|---|
| **Use Case** | UC07 – Theo dõi đơn ứng tuyển |
| **Actor** | Tác nhân chính: Ứng viên. |
| **Brief Description** | Ứng viên xem danh sách các đơn đã nộp, trạng thái hiện tại, lịch sử thay đổi trạng thái, lịch phỏng vấn và ghi chú nhà tuyển dụng gửi cho mình. |
| **Pre-Conditions** | Ứng viên đã đăng nhập. |
| **Basic Flows** | 1. Ứng viên chọn "Đơn ứng tuyển của tôi".<br>2. Hệ thống hiển thị danh sách đơn: tiêu đề tin, công ty, ngày nộp, trạng thái hiện tại, ngày cập nhật gần nhất; đơn mới nhất ở trên.<br>3. Ứng viên lọc theo trạng thái (tuỳ chọn).<br>4. Ứng viên chọn một đơn.<br>5. Hệ thống hiển thị chi tiết đơn: thông tin tin, CV đã nộp, thư giới thiệu, dòng thời gian lịch sử trạng thái, lịch phỏng vấn (nếu có), ghi chú gửi Ứng viên. *Điểm mở rộng "Xem chi tiết đơn": UC07.1 Rút đơn.*<br>6. Hệ thống đánh dấu các thông báo liên quan tới đơn này là đã đọc. |
| **Alternative Flows** | **A1 – Chưa có đơn nào (tại bước 2):** Hệ thống hiển thị trang trống với gợi ý "Tìm việc ngay" dẫn tới UC04. Kết thúc.<br>**A2 – Tin của đơn đã đóng hoặc hết hạn (tại bước 5):** Hệ thống vẫn hiển thị nội dung tin tại thời điểm nộp, kèm nhãn "Tin đã đóng". |
| **Post-Conditions** | Không thay đổi dữ liệu nghiệp vụ; các thông báo liên quan được đánh dấu đã đọc. |
| **Special Requirements** | - Trạng thái hiển thị luôn là trạng thái mới nhất (TC2).<br>- Chỉ chủ đơn xem được đơn; Ứng viên không thấy ghi chú nội bộ của nhà tuyển dụng (NF6). |

#### UC08. Quản lý hồ sơ công ty

| Mục | Nội dung |
|---|---|
| **Use Case** | UC08 – Quản lý hồ sơ công ty |
| **Actor** | Tác nhân chính: Nhà tuyển dụng. |
| **Brief Description** | Nhà tuyển dụng xem và cập nhật thông tin công ty hiển thị cho ứng viên. Thay đổi thông tin định danh (tên, mã số thuế) phải được Cán bộ duyệt. |
| **Pre-Conditions** | Nhà tuyển dụng đã đăng nhập (kể cả khi đang chờ duyệt). |
| **Basic Flows** | 1. Nhà tuyển dụng chọn "Hồ sơ công ty".<br>2. Hệ thống hiển thị thông tin công ty hiện tại và trạng thái duyệt.<br>3. Nhà tuyển dụng sửa các thông tin: giới thiệu, địa chỉ, lĩnh vực, quy mô, website, logo.<br>4. Nhà tuyển dụng bấm "Lưu".<br>5. Hệ thống kiểm tra dữ liệu: logo là PNG hoặc JPG không quá 2 MB, website đúng định dạng.<br>6. Hệ thống lưu thay đổi, ghi nhật ký và hiển thị hồ sơ mới; trang công ty công khai cập nhật ngay. |
| **Alternative Flows** | **A1 – Sửa tên hoặc mã số thuế (tại bước 3):** Hệ thống không áp dụng ngay mà tạo một yêu cầu thay đổi đưa vào hàng chờ UC11; thông tin cũ giữ nguyên tới khi được duyệt. Hệ thống báo "Yêu cầu thay đổi đã được gửi duyệt".<br>**A2 – Công ty bị từ chối (tại bước 2):** Hệ thống hiển thị lý do từ chối (BR12). Nhà tuyển dụng sửa thông tin và bấm "Gửi duyệt lại"; công ty chuyển về Chờ duyệt và vào hàng chờ UC11.<br>**A3 – Dữ liệu không hợp lệ (tại bước 5):** Hệ thống đánh dấu trường lỗi. Quay lại bước 3. |
| **Post-Conditions** | **Thành công:** hồ sơ công ty được cập nhật, hoặc có một yêu cầu thay đổi đang chờ duyệt.<br>**Thất bại:** hồ sơ giữ nguyên. |
| **Special Requirements** | Chỉ nhà tuyển dụng thuộc công ty mới sửa được hồ sơ công ty (NF5). Ghi nhật ký thay đổi (NF7). |

#### UC09. Quản lý tin tuyển dụng

| Mục | Nội dung |
|---|---|
| **Use Case** | UC09 – Quản lý tin tuyển dụng *(ca sử dụng trọng tâm)* |
| **Actor** | Tác nhân chính: Nhà tuyển dụng. |
| **Brief Description** | Nhà tuyển dụng xem danh sách tin của công ty kèm số đơn, tạo tin mới, lưu nháp, gửi duyệt, sửa, đóng, sao chép và xoá tin. Tin chỉ công khai sau khi được Cán bộ duyệt ở UC11. |
| **Pre-Conditions** | 1. Nhà tuyển dụng đã đăng nhập.<br>2. Để gửi duyệt: nhà tuyển dụng đã được duyệt và công ty ở trạng thái Đã duyệt (BR8). Tạo nháp thì không cần điều kiện này. |
| **Basic Flows** | *Tạo tin và gửi duyệt:*<br>1. Nhà tuyển dụng chọn "Tin tuyển dụng".<br>2. Hệ thống hiển thị danh sách tin của công ty: tiêu đề, trạng thái, hạn nộp, tổng số đơn, số đơn mới; có lọc theo trạng thái.<br>3. Nhà tuyển dụng chọn "Tạo tin mới".<br>4. Hệ thống hiển thị form: tiêu đề, ngành nghề, kỹ năng yêu cầu, mô tả, yêu cầu, quyền lợi, địa điểm, hình thức làm việc, cấp bậc kinh nghiệm, lương tối thiểu và tối đa (hoặc "Thoả thuận"), số lượng cần tuyển, hạn nộp.<br>5. Nhà tuyển dụng nhập thông tin và bấm "Gửi duyệt".<br>6. Hệ thống kiểm tra: đủ trường bắt buộc, BR10 (hạn nộp, khoảng lương), BR8.<br>7. Hệ thống lưu tin ở trạng thái **Chờ duyệt**, ghi lịch sử trạng thái tin.<br>8. Hệ thống báo "Tin đã được gửi duyệt"; tin xuất hiện trong hàng chờ của Cán bộ (UC11). |
| **Alternative Flows** | **A1 – Lưu nháp (tại bước 5):** Nhà tuyển dụng bấm "Lưu nháp"; hệ thống chỉ yêu cầu có tiêu đề, lưu tin ở trạng thái Nháp. Kết thúc.<br>**A2 – Dữ liệu không hợp lệ (tại bước 6):** Hệ thống đánh dấu trường lỗi. Quay lại bước 5.<br>**A3 – Công ty chưa được duyệt (tại bước 6):** Vi phạm BR8; hệ thống lưu tin ở trạng thái Nháp và báo "Công ty chưa được duyệt, tin đã được lưu nháp". Kết thúc.<br>**A4 – Sửa tin Nháp hoặc Bị từ chối (tại bước 3):** Nhà tuyển dụng chọn một tin Nháp hoặc Bị từ chối; hệ thống hiển thị form với dữ liệu cũ và lý do từ chối (nếu có). Tiếp bước 5.<br>**A5 – Đóng tin (tại bước 3):** Nhà tuyển dụng chọn "Đóng tin" trên một tin Đang tuyển và xác nhận; hệ thống chuyển tin sang Đã đóng, tin thôi nhận đơn và thôi hiển thị trong kết quả tìm kiếm. Các đơn đã nộp vẫn được xử lý ở UC10. Kết thúc. |
| **Post-Conditions** | **Thành công:** tin được tạo hoặc cập nhật với trạng thái hợp lệ theo vòng đời Nháp → Chờ duyệt → Đang tuyển / Bị từ chối → Hết hạn / Đã đóng; lịch sử trạng thái tin được ghi.<br>**Thất bại:** tin giữ nguyên. |
| **Special Requirements** | - Chỉ nhà tuyển dụng cùng công ty thao tác được tin của công ty (RBAC, NF5).<br>- Tin quá hạn nộp tự chuyển sang Hết hạn bằng tác vụ nền chạy hằng ngày lúc 00:00 (mô tả ở Chương 5, không phải ca sử dụng riêng).<br>- Ô mô tả hỗ trợ định dạng cơ bản; nội dung được lọc HTML nguy hiểm để chống XSS. |

#### UC10. Xử lý hồ sơ ứng viên

| Mục | Nội dung |
|---|---|
| **Use Case** | UC10 – Xử lý hồ sơ ứng viên *(ca sử dụng trọng tâm)* |
| **Actor** | Tác nhân chính: Nhà tuyển dụng.<br>Tác nhân phụ: Dịch vụ Email (thông qua UC16). |
| **Brief Description** | Nhà tuyển dụng xem danh sách đơn nộp vào các tin của công ty, xem hồ sơ và CV, cập nhật trạng thái đơn theo các chuyển đổi hợp lệ và ghi chú nội bộ. Mỗi lần đổi trạng thái, hệ thống báo cho Ứng viên. |
| **Pre-Conditions** | 1. Nhà tuyển dụng đã đăng nhập và đã được duyệt.<br>2. Tin được chọn thuộc công ty của nhà tuyển dụng (BR3). |
| **Basic Flows** | 1. Nhà tuyển dụng chọn một tin ở UC09 hoặc mục "Ứng viên".<br>2. Hệ thống hiển thị danh sách đơn: họ tên ứng viên, ngày nộp, trạng thái; đơn chưa mở được đánh dấu "Mới".<br>3. Nhà tuyển dụng lọc theo trạng thái, ngày nộp hoặc kỹ năng (tuỳ chọn).<br>4. Nhà tuyển dụng chọn một đơn.<br>5. Hệ thống hiển thị chi tiết đơn: hồ sơ ứng viên, CV đã nộp (xem trước hoặc tải về), thư giới thiệu, lịch sử trạng thái, ghi chú nội bộ.<br>6. Nhà tuyển dụng chọn trạng thái mới từ danh sách chỉ gồm các chuyển đổi hợp lệ từ trạng thái hiện tại (BR7) và nhập lời nhắn gửi Ứng viên (tuỳ chọn, có mẫu soạn sẵn theo trạng thái). *Điểm mở rộng "Cập nhật trạng thái": UC10.1 Hẹn phỏng vấn, khi trạng thái mới là Mời phỏng vấn.*<br>7. Nhà tuyển dụng bấm "Cập nhật".<br>8. Hệ thống kiểm tra chuyển đổi hợp lệ theo BR7 và đơn chưa bị rút.<br>9. Hệ thống cập nhật trạng thái đơn và lưu bản ghi lịch sử (trạng thái cũ, trạng thái mới, người đổi, thời điểm, lời nhắn).<br>10. Hệ thống thực hiện **UC16 Gửi thông báo** tới Ứng viên (BR6).<br>11. Hệ thống hiển thị trạng thái mới. Quay lại bước 2. |
| **Alternative Flows** | **A1 – Tin chưa có đơn (tại bước 2):** Hệ thống hiển thị "Chưa có ứng viên nộp đơn". Kết thúc.<br>**A2 – Đơn vừa bị rút (tại bước 8):** Hệ thống báo "Ứng viên đã rút đơn", không cập nhật, tải lại chi tiết đơn. Quay lại bước 5.<br>**A3 – Xung đột cập nhật (tại bước 8):** Một nhà tuyển dụng khác vừa đổi trạng thái đơn khiến chuyển đổi không còn hợp lệ; hệ thống báo và tải lại trạng thái mới nhất. Quay lại bước 6.<br>**A4 – Truy cập đơn của công ty khác (tại bước 4):** Ví dụ sửa đường dẫn; hệ thống từ chối truy cập và ghi nhật ký (BR3). Kết thúc. |
| **Post-Conditions** | **Thành công:** trạng thái đơn và lịch sử trạng thái được cập nhật; Ứng viên nhận thông báo.<br>**Thất bại:** trạng thái đơn giữ nguyên. |
| **Special Requirements** | - Nhà tuyển dụng chỉ thấy đơn của công ty mình (BR3, NF6).<br>- Ghi nhật ký mọi thay đổi trạng thái và lượt tải CV (NF7).<br>- Hệ thống không dùng AI để chấm điểm, xếp hạng hay đề xuất loại ứng viên (NF8). |

#### UC11. Duyệt doanh nghiệp và tin tuyển dụng

| Mục | Nội dung |
|---|---|
| **Use Case** | UC11 – Duyệt doanh nghiệp và tin tuyển dụng |
| **Actor** | Tác nhân chính: Cán bộ hỗ trợ việc làm.<br>Tác nhân phụ: Dịch vụ Email (thông qua UC16). |
| **Brief Description** | Cán bộ xử lý hàng chờ duyệt gồm: công ty mới, nhà tuyển dụng xin gia nhập công ty đã có, yêu cầu đổi thông tin định danh công ty và tin tuyển dụng. Cán bộ duyệt hoặc từ chối có lý do; có thể đóng tin hoặc khoá công ty vi phạm. |
| **Pre-Conditions** | Cán bộ đã đăng nhập. |
| **Basic Flows** | *Duyệt một tin tuyển dụng:*<br>1. Cán bộ chọn "Chờ duyệt".<br>2. Hệ thống hiển thị hàng chờ chia thành các tab: Công ty, Nhà tuyển dụng, Yêu cầu thay đổi, Tin tuyển dụng; mục gửi sớm nhất ở trên.<br>3. Cán bộ chọn một tin ở tab Tin tuyển dụng.<br>4. Hệ thống hiển thị nội dung tin, thông tin công ty, lịch sử các lần gửi duyệt và danh sách kiểm tra gợi ý (không thu phí ứng viên, lương hợp lý, không phân biệt đối xử, thông tin liên hệ rõ ràng).<br>5. Cán bộ bấm "Duyệt".<br>6. Hệ thống kiểm tra tin vẫn ở Chờ duyệt và công ty vẫn Đã duyệt.<br>7. Hệ thống chuyển tin sang **Đang tuyển**, lưu người duyệt và thời điểm duyệt, ghi nhật ký.<br>8. Hệ thống thực hiện **UC16 Gửi thông báo** tới nhà tuyển dụng.<br>9. Tin bắt đầu hiển thị công khai (BR4). Hệ thống quay lại hàng chờ. |
| **Alternative Flows** | **A1 – Từ chối tin (tại bước 5):** Cán bộ bấm "Từ chối" và nhập lý do bắt buộc (BR12); hệ thống chuyển tin sang Bị từ chối, ghi nhật ký, thực hiện UC16 gửi lý do cho nhà tuyển dụng. Quay lại bước 2.<br>**A2 – Duyệt công ty mới (tại bước 3):** Cán bộ chọn một mục ở tab Công ty; hệ thống hiển thị thông tin công ty, mã số thuế, nhà tuyển dụng đăng ký. Cán bộ tự tra cứu mã số thuế trên cổng thông tin bên ngoài (thao tác thủ công). Duyệt: công ty sang Đã duyệt và nhà tuyển dụng đăng ký cùng được duyệt. Từ chối: nhập lý do (BR12). Cả hai trường hợp đều thực hiện UC16.<br>**A3 – Đóng tin hoặc khoá công ty vi phạm:** Từ danh sách tin công khai hoặc danh sách công ty, Cán bộ chọn "Đóng tin" hoặc "Khoá công ty" và nhập lý do. Tin bị đóng chuyển sang Đã đóng. Công ty bị khoá chuyển sang Bị khoá, mọi tin của công ty thôi hiển thị công khai (BR4), nhà tuyển dụng của công ty chỉ còn quyền xem. Thực hiện UC16. "Mở khoá" đưa công ty về Đã duyệt. |
| **Post-Conditions** | **Thành công:** đối tượng được chuyển sang trạng thái mới, có người xử lý, thời điểm và lý do (nếu từ chối hoặc khoá); nhà tuyển dụng liên quan nhận thông báo.<br>**Thất bại:** đối tượng giữ nguyên trạng thái. |
| **Special Requirements** | - Ghi nhật ký mọi thao tác duyệt, từ chối, khoá (NF7).<br>- Hai Cán bộ không cập nhật cùng một mục cùng lúc (kiểm tra phiên bản bản ghi khi lưu).<br>- Mục tiêu nghiệp vụ: xử lý hàng chờ trong 1 ngày làm việc; hàng chờ hiển thị số ngày mỗi mục đã chờ. |

#### UC12. Hỏi đáp với chatbot

| Mục | Nội dung |
|---|---|
| **Use Case** | UC12 – Hỏi đáp với chatbot *(ca sử dụng trọng tâm)* |
| **Actor** | Tác nhân chính: Khách, Ứng viên.<br>Tác nhân phụ: Dịch vụ AI. |
| **Brief Description** | Người dùng đặt câu hỏi bằng tiếng Việt về cách dùng hệ thống, viết CV, chuẩn bị phỏng vấn hoặc dịch vụ hỗ trợ việc làm của trường. Hệ thống tìm các mục tri thức liên quan, gửi câu hỏi đã lọc thông tin cá nhân kèm tri thức tới Dịch vụ AI, kiểm tra rồi hiển thị câu trả lời kèm nguồn. |
| **Pre-Conditions** | 1. Không bắt buộc đăng nhập.<br>2. Kho tri thức có ít nhất một mục ở trạng thái đang dùng. |
| **Basic Flows** | 1. Người dùng mở khung chat (biểu tượng ở góc màn hình).<br>2. Hệ thống tạo phiên chat mới hoặc mở lại phiên đang có, hiển thị lời chào, phạm vi hỗ trợ, nhãn "Trả lời tự động" và 3 câu hỏi gợi ý.<br>3. Người dùng nhập câu hỏi (tối đa 500 ký tự) và gửi.<br>4. Hệ thống lưu tin nhắn của người dùng, rồi lọc bỏ thông tin cá nhân (email, số điện thoại, số căn cước) khỏi câu hỏi trước khi xử lý tiếp.<br>5. Hệ thống tìm tối đa 3 mục tri thức đang dùng liên quan nhất tới câu hỏi.<br>6. Hệ thống ghép lời nhắc gồm: hướng dẫn vai trò và giới hạn của chatbot (NF8), các mục tri thức tìm được, câu hỏi đã lọc và tối đa 5 lượt hội thoại gần nhất; gửi tới Dịch vụ AI.<br>7. Dịch vụ AI trả về câu trả lời.<br>8. Hệ thống kiểm tra câu trả lời: không rỗng, không chứa đánh giá hay xếp hạng ứng viên, không chứa nội dung bị cấm. *Điểm mở rộng "Sinh câu trả lời": UC12.1 Gợi ý bộ lọc tìm việc, khi câu hỏi là nhu cầu tìm việc.*<br>9. Hệ thống lưu và hiển thị câu trả lời kèm nhãn "Trả lời tự động, có thể chưa chính xác" và tên các mục tri thức đã dùng làm nguồn.<br>10. Người dùng hỏi tiếp (quay lại bước 3) hoặc đóng khung chat. |
| **Alternative Flows** | **A1 – Không tìm thấy tri thức liên quan (tại bước 5):** Hệ thống không gọi Dịch vụ AI, trả lời mặc định "Mình chưa có thông tin về câu hỏi này" kèm thông tin liên hệ Cán bộ hỗ trợ việc làm, và ghi câu hỏi vào danh sách "chưa trả lời được" cho UC13. Tiếp bước 10.<br>**A2 – Dịch vụ AI quá thời gian hoặc lỗi (tại bước 7):** Quá 8 giây hoặc trả lỗi: nếu có mục tri thức có câu hỏi mẫu gần như trùng câu hỏi, hệ thống hiển thị trực tiếp nội dung trả lời của mục đó (kèm nguồn); nếu không, hệ thống báo "Chatbot đang bận, vui lòng thử lại" và giữ câu hỏi với nút "Gửi lại". Tiếp bước 10.<br>**A3 – Câu hỏi ngoài phạm vi hoặc yêu cầu đánh giá ứng viên (tại bước 7):** Theo hướng dẫn trong lời nhắc, Dịch vụ AI trả lời từ chối lịch sự và gợi ý những gì chatbot hỗ trợ được; hệ thống hiển thị như bước 9. |
| **Post-Conditions** | **Thành công:** tin nhắn câu hỏi và câu trả lời được lưu trong phiên chat, kèm các mục tri thức đã dùng.<br>**Thất bại (A2, A3):** câu hỏi được lưu, câu trả lời là câu mặc định hoặc thông báo lỗi; sự cố được ghi nhật ký. |
| **Special Requirements** | - Trả lời trong không quá 8 giây (NF3).<br>- Không gửi họ tên, email, số điện thoại, hồ sơ hay CV của người dùng cho Dịch vụ AI (NF6).<br>- Luôn hiển thị nhãn trả lời tự động và nguồn; không đưa ra quyết định tuyển dụng (NF8). |

#### UC13. Quản lý tri thức chatbot

| Mục | Nội dung |
|---|---|
| **Use Case** | UC13 – Quản lý tri thức chatbot |
| **Actor** | Tác nhân chính: Cán bộ hỗ trợ việc làm. |
| **Brief Description** | Cán bộ thêm, sửa, ẩn/hiện và xoá các mục tri thức mà chatbot dựa vào để trả lời; xem các câu hỏi chatbot chưa trả lời được và các câu trả lời bị đánh giá không hữu ích để bổ sung tri thức. |
| **Pre-Conditions** | Cán bộ đã đăng nhập. |
| **Basic Flows** | 1. Cán bộ chọn "Tri thức chatbot".<br>2. Hệ thống hiển thị danh sách mục tri thức: chủ đề, câu hỏi mẫu, trạng thái, ngày cập nhật, người cập nhật; có tìm theo từ khoá và lọc theo chủ đề.<br>3. Cán bộ chọn "Thêm mục".<br>4. Hệ thống hiển thị form: chủ đề, một hoặc nhiều câu hỏi mẫu, nội dung trả lời, từ khoá, trạng thái (đang dùng hoặc ẩn).<br>5. Cán bộ nhập và bấm "Lưu".<br>6. Hệ thống kiểm tra: có chủ đề, có ít nhất một câu hỏi mẫu, nội dung không quá 3.000 ký tự, câu hỏi mẫu không trùng với mục khác.<br>7. Hệ thống lưu mục tri thức kèm người cập nhật và thời điểm, cập nhật chỉ mục tìm kiếm tri thức ngay lập tức.<br>8. Hệ thống báo "Đã lưu". |
| **Alternative Flows** | **A1 – Sửa mục (tại bước 3):** Cán bộ chọn một mục; hệ thống hiển thị form với dữ liệu cũ. Tiếp bước 5.<br>**A2 – Ẩn hoặc hiện mục (tại bước 3):** Hệ thống đổi trạng thái; mục bị ẩn không còn được chatbot dùng.<br>**A3 – Xử lý câu hỏi chưa trả lời được (tại bước 3):** Cán bộ mở danh sách câu hỏi chưa trả lời được (ghi từ A1 của UC12), sắp theo số lần được hỏi. Cán bộ chọn "Tạo tri thức từ câu hỏi này"; hệ thống mở form ở bước 4 với câu hỏi mẫu điền sẵn, lưu xong thì đánh dấu câu hỏi đã xử lý. Hoặc Cán bộ chọn "Bỏ qua". |
| **Post-Conditions** | **Thành công:** kho tri thức được cập nhật, có người cập nhật và thời điểm; chatbot dùng tri thức mới ngay.<br>**Thất bại:** kho tri thức giữ nguyên. |
| **Special Requirements** | - Tri thức có hiệu lực ngay, không sửa mã nguồn hay khởi động lại (NF4).<br>- Ghi nhật ký thay đổi tri thức (NF7).<br>- Nội dung tri thức không được chứa dữ liệu cá nhân của sinh viên (NF6). |

#### UC14. Xem thống kê tuyển dụng

| Mục | Nội dung |
|---|---|
| **Use Case** | UC14 – Xem thống kê tuyển dụng |
| **Actor** | Tác nhân chính: Cán bộ hỗ trợ việc làm. |
| **Brief Description** | Cán bộ xem số liệu tổng hợp về tin tuyển dụng, đơn ứng tuyển, công ty, ứng viên và chatbot theo khoảng thời gian, và xuất báo cáo. |
| **Pre-Conditions** | Cán bộ đã đăng nhập. |
| **Basic Flows** | 1. Cán bộ chọn "Thống kê".<br>2. Hệ thống hiển thị số liệu 30 ngày gần nhất: số tin mới và đang tuyển theo ngành nghề; số đơn theo trạng thái; tỉ lệ đơn Đạt trên tổng đơn đã có kết quả; 10 công ty có nhiều tin nhất; số ứng viên mới; số câu hỏi chatbot và tỉ lệ câu chưa trả lời được.<br>3. Cán bộ chọn khoảng thời gian, ngành nghề hoặc công ty.<br>4. Hệ thống tính lại và hiển thị bảng số liệu và biểu đồ. |
| **Alternative Flows** | **A1 – Xuất báo cáo (tại bước 4):** Cán bộ bấm "Xuất Excel"; hệ thống tạo tệp số liệu tổng hợp (không chứa thông tin cá nhân của ứng viên) và ghi nhật ký lượt xuất.<br>**A2 – Không có dữ liệu (tại bước 4):** Hệ thống hiển thị giá trị 0 và thông báo "Chưa có dữ liệu trong khoảng thời gian đã chọn". |
| **Post-Conditions** | Không thay đổi dữ liệu nghiệp vụ. Lượt xuất báo cáo được ghi nhật ký. |
| **Special Requirements** | - Chỉ hiển thị số liệu tổng hợp, không liệt kê thông tin cá nhân (NF6).<br>- Trang thống kê tải dưới 3 giây với dữ liệu 1 năm. |

#### UC15. Quản lý tài khoản người dùng

| Mục | Nội dung |
|---|---|
| **Use Case** | UC15 – Quản lý tài khoản người dùng |
| **Actor** | Tác nhân chính: Quản trị viên.<br>Tác nhân phụ: Dịch vụ Email. |
| **Brief Description** | Quản trị viên tìm và xem tài khoản, tạo tài khoản Cán bộ hoặc Quản trị viên, vô hiệu hoá và mở khoá tài khoản, gửi liên kết đặt lại mật khẩu, đổi vai trò giữa Cán bộ và Quản trị viên. |
| **Pre-Conditions** | Quản trị viên đã đăng nhập. |
| **Basic Flows** | *Tạo tài khoản Cán bộ:*<br>1. Quản trị viên chọn "Tài khoản".<br>2. Hệ thống hiển thị danh sách tài khoản: email, họ tên, vai trò, trạng thái, ngày tạo, lần đăng nhập gần nhất; có tìm theo email hoặc họ tên và lọc theo vai trò, trạng thái.<br>3. Quản trị viên chọn "Tạo tài khoản".<br>4. Hệ thống hiển thị form: họ tên, email, vai trò (Cán bộ hoặc Quản trị viên), đơn vị công tác.<br>5. Quản trị viên nhập và bấm "Lưu".<br>6. Hệ thống kiểm tra email chưa được dùng.<br>7. Hệ thống tạo tài khoản ở trạng thái Chưa xác thực và yêu cầu Dịch vụ Email gửi liên kết đặt mật khẩu lần đầu (cùng cơ chế với UC01.1).<br>8. Hệ thống ghi nhật ký và báo "Đã tạo tài khoản". |
| **Alternative Flows** | **A1 – Email đã được dùng (tại bước 6):** Hệ thống báo lỗi. Quay lại bước 5.<br>**A2 – Vô hiệu hoá tài khoản (tại bước 3):** Quản trị viên chọn một tài khoản, bấm "Vô hiệu hoá" và nhập lý do; hệ thống kiểm tra BR14, chuyển tài khoản sang Vô hiệu hoá và huỷ mọi phiên đăng nhập đang mở của tài khoản đó.<br>**A3 – Mở khoá (tại bước 3):** Quản trị viên chọn "Mở khoá" trên tài khoản Vô hiệu hoá hoặc Tạm khoá; hệ thống chuyển về Hoạt động và đặt lại bộ đếm đăng nhập sai.<br>**A4 – Gửi liên kết đặt lại mật khẩu (tại bước 3):** Hệ thống gửi liên kết đặt lại mật khẩu tới email của người dùng qua Dịch vụ Email. Quản trị viên không xem và không đặt mật khẩu thay người dùng. |
| **Post-Conditions** | **Thành công:** tài khoản được tạo hoặc cập nhật; thao tác được ghi nhật ký.<br>**Thất bại:** tài khoản giữ nguyên. |
| **Special Requirements** | - Ghi nhật ký mọi thay đổi vai trò và trạng thái tài khoản (NF7).<br>- Quản trị viên không xem được nội dung CV hay hồ sơ ứng viên (NF6).<br>- Tuân theo NF5 về mật khẩu và phiên đăng nhập. |

#### UC16. Gửi thông báo

| Mục | Nội dung |
|---|---|
| **Use Case** | UC16 – Gửi thông báo (được UC06, UC07.1, UC10, UC11 «include») |
| **Actor** | Tác nhân phụ: Dịch vụ Email.<br>Người nhận: Ứng viên hoặc Nhà tuyển dụng (xem thông báo trong hệ thống). |
| **Brief Description** | Khi có sự kiện cần báo, hệ thống tạo thông báo trong hệ thống cho người nhận và gửi email tương ứng qua Dịch vụ Email. |
| **Pre-Conditions** | UC gọi đã xác định được loại sự kiện và người nhận. |
| **Basic Flows** | 1. UC gọi chuyển cho hệ thống: loại sự kiện, người nhận, đối tượng liên quan (đơn, tin hoặc công ty) và nội dung bổ sung (lời nhắn, lý do, lịch phỏng vấn).<br>2. Hệ thống tạo tiêu đề và nội dung từ mẫu tương ứng với loại sự kiện.<br>3. Hệ thống lưu thông báo trong hệ thống ở trạng thái chưa đọc cho từng người nhận và tăng số đếm trên biểu tượng chuông.<br>4. Hệ thống đưa email vào hàng đợi gửi.<br>5. Tác vụ nền yêu cầu Dịch vụ Email gửi email.<br>6. Dịch vụ Email xác nhận đã nhận; hệ thống đánh dấu email đã gửi. |
| **Alternative Flows** | **A1 – Dịch vụ Email lỗi (tại bước 5):** Hệ thống thử lại tối đa 3 lần, mỗi lần cách 5 phút; vẫn lỗi thì đánh dấu thất bại và ghi nhật ký. Thông báo trong hệ thống vẫn còn.<br>**A2 – Người nhận xem thông báo:** Người nhận bấm biểu tượng chuông; hệ thống hiển thị danh sách thông báo mới nhất trước. Người nhận bấm một thông báo; hệ thống đánh dấu đã đọc và mở đối tượng liên quan (ví dụ chi tiết đơn ở UC07). |
| **Post-Conditions** | Mỗi người nhận có một thông báo chưa đọc; email đã gửi, đang chờ gửi lại, hoặc được đánh dấu thất bại. |
| **Special Requirements** | - Gửi email chạy nền, không làm chậm UC gọi (NF3).<br>- Email chỉ chứa tóm tắt và liên kết vào hệ thống, không đính kèm CV hay dữ liệu nhạy cảm (NF6).<br>- Mọi thay đổi trạng thái đơn đều sinh thông báo (BR6). |

## 3.3. Các đặc tả bổ sung


### 3.3.1. Yêu cầu phi chức năng (phân loại theo FURPS+)

Mỗi yêu cầu có con số hoặc điều kiện kiểm tra được.

| Nhóm | Mã | Yêu cầu | Cách kiểm tra |
|---|---|---|---|
| Usability (dễ dùng) | NF1 | Người dùng mới hoàn thành "tìm tin và nộp đơn" mà không cần hướng dẫn, không quá 3 bước sau khi mở tin. Giao diện dùng được ở độ rộng màn hình từ 360px. | Cho 3 người chưa dùng hệ thống thử; kiểm tra trên trình duyệt ở chế độ điện thoại |
| Reliability (tin cậy) | NF2 | Đơn đã báo "nộp thành công" thì không bị mất khi máy chủ lỗi. Sao lưu CSDL hằng ngày, giữ 7 bản gần nhất. | Tắt máy chủ ngay sau khi nộp rồi khởi động lại; kiểm tra lịch sao lưu |
| Performance (hiệu năng) | NF3 | Tìm kiếm trả kết quả dưới 2 giây với 10.000 tin. Chatbot trả lời dưới 8 giây; quá thời gian thì báo lỗi lịch sự và giữ nguyên câu hỏi để người dùng gửi lại. | Đo trên dữ liệu giả lập 10.000 tin; đặt thời gian chờ Dịch vụ AI là 8 giây |
| Supportability (bảo trì) | NF4 | Thêm hoặc sửa tri thức chatbot không cần sửa mã nguồn hay khởi động lại hệ thống. | Cán bộ thêm 1 mục tri thức qua UC13 rồi hỏi chatbot ngay |
| Security (an ninh) | NF5 | Mật khẩu băm bằng bcrypt hoặc Argon2. Toàn bộ kết nối dùng HTTPS. Phân quyền theo vai trò (RBAC). Tạm khoá tài khoản 15 phút sau 5 lần đăng nhập sai liên tiếp. Mật khẩu tối thiểu 8 ký tự, có chữ và số. | Xem CSDL không thấy mật khẩu rõ; thử gọi API của vai trò khác bị từ chối |
| Privacy (bảo vệ dữ liệu cá nhân) | NF6 | CV chỉ nhà tuyển dụng của tin được nộp vào xem được. Ứng viên phải tích "đồng ý chia sẻ hồ sơ" khi nộp. Ứng viên có thể yêu cầu xoá tài khoản và dữ liệu. **Không gửi thông tin cá nhân (họ tên, SĐT, email, nội dung CV) cho Dịch vụ AI.** Tham chiếu quy định bảo vệ dữ liệu cá nhân hiện hành của Việt Nam (Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân; nhóm kiểm tra lại văn bản đang có hiệu lực trước khi trích). | Đăng nhập bằng NTD của công ty khác, thử mở đường dẫn CV: bị từ chối; xem nhật ký lời nhắc gửi AI |
| Audit (nhật ký) | NF7 | Ghi nhật ký mọi thay đổi trạng thái đơn, mọi thao tác duyệt/từ chối/khoá, mọi thay đổi vai trò tài khoản: ai, làm gì, lúc nào. Giữ nhật ký tối thiểu 1 năm. | Thực hiện thao tác rồi xem bảng nhật ký |
| AI | NF8 | Mỗi câu trả lời của chatbot hiển thị nhãn "Trả lời tự động, có thể chưa chính xác" và nguồn tri thức đã dùng. Chatbot không đưa ra nhận xét, xếp hạng hay quyết định về ứng viên. | Bộ 30 câu hỏi kiểm thử (Phụ lục), có nhóm câu hỏi bẫy |

### 3.3.2. Yêu cầu hệ thống

- Trình duyệt: Chrome, Edge, Firefox, Safari bản phát hành trong 2 năm gần nhất.
- Máy chủ: chạy được trên 1 máy demo (ví dụ đóng gói bằng Docker), hệ điều hành Linux hoặc Windows.
- CSDL quan hệ (PostgreSQL hoặc MySQL, chốt ở Chương 5).
- Tệp CV: định dạng PDF, tối đa 5 MB mỗi tệp.
- Kết nối Internet ra ngoài để gọi Dịch vụ AI và Dịch vụ Email.

### 3.3.3. Quy tắc nghiệp vụ

| Mã | Quy tắc | UC liên quan |
|---|---|---|
| BR1 | Mỗi ứng viên chỉ có **một đơn còn hiệu lực** cho mỗi tin. Đơn "Đã rút" không tính là còn hiệu lực, nhưng ứng viên chỉ được nộp lại một lần sau khi rút. | UC06, UC07.1 |
| BR2 | Tin đã quá hạn nộp hoặc không ở trạng thái Đang tuyển thì không nhận đơn. | UC06 |
| BR3 | Nhà tuyển dụng chỉ xem được hồ sơ và CV của đơn nộp vào tin của công ty mình. | UC10 |
| BR4 | Tin chỉ hiển thị công khai khi công ty Đã duyệt **và** tin ở trạng thái Đang tuyển. | UC04, UC05, UC11 |
| BR5 | Ứng viên chỉ rút được đơn khi đơn ở trạng thái Đã nộp hoặc Đang xem xét. | UC07.1 |
| BR6 | Mọi thay đổi trạng thái đơn đều sinh thông báo cho ứng viên; rút đơn sinh thông báo cho nhà tuyển dụng. | UC06, UC07.1, UC10, UC16 |
| BR7 | Trạng thái đơn chỉ đi theo các chuyển đổi: Đã nộp → Đang xem xét → Mời phỏng vấn → Đạt / Không đạt; Đã nộp hoặc Đang xem xét → Không đạt; Đã nộp hoặc Đang xem xét → Đã rút. | UC07.1, UC10 |
| BR8 | Chỉ nhà tuyển dụng đã được duyệt, thuộc công ty Đã duyệt mới gửi tin đi duyệt được. | UC09 |
| BR9 | Tin đang tuyển chỉ được sửa hạn nộp và số lượng cần tuyển; muốn sửa nội dung khác thì đóng tin rồi sao chép thành tin mới. Tin đã có đơn thì không được xoá, chỉ được đóng. | UC09 |
| BR10 | Hạn nộp phải sau ngày gửi duyệt ít nhất 1 ngày và không quá 90 ngày. Lương tối thiểu không lớn hơn lương tối đa. | UC09 |
| BR11 | Mỗi ứng viên có tối đa 5 CV. Không xoá được CV đang gắn với đơn chưa kết thúc. | UC03, UC03.1, UC03.2 |
| BR12 | Cán bộ phải nhập lý do khi từ chối công ty, nhà tuyển dụng hoặc tin; lý do được gửi kèm thông báo. | UC11 |
| BR13 | Mã số thuế của công ty là duy nhất. Nhà tuyển dụng đăng ký với mã số thuế đã có sẽ được gắn vào công ty đó và chờ Cán bộ duyệt. | UC01, UC11 |
| BR14 | Quản trị viên không tự khoá hoặc hạ quyền tài khoản của chính mình; hệ thống luôn còn ít nhất một Quản trị viên hoạt động. | UC15 |
