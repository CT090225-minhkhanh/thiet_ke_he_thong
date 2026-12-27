-- Cột bổ sung ngoài ERD: giao diện demo cần những dữ liệu này nhưng Hình 5.15 chưa vẽ.
-- Để riêng một tệp cho dễ đối chiếu với tài liệu.
ALTER TABLE "TaiKhoan"
  ADD COLUMN ho_ten         VARCHAR(100),          -- chỉ dùng cho Quản trị viên (vai trò này không có bảng riêng)
  ADD COLUMN ma_xac_thuc    VARCHAR(64),           -- UC01.1: mã trong liên kết kích hoạt
  ADD COLUMN dang_nhap_cuoi TIMESTAMPTZ;           -- UC15: cột "Đăng nhập cuối"
ALTER TABLE "CongTy"       ADD COLUMN gioi_thieu TEXT;                                 -- UC08: phần giới thiệu công ty
ALTER TABLE "TinTuyenDung"
  ADD COLUMN ngay_tao TIMESTAMPTZ NOT NULL DEFAULT now(),                              -- UC14: đếm tin mới theo thời gian
  ADD COLUMN lich_su  JSONB       NOT NULL DEFAULT '[]';                               -- UC11: lịch sử gửi duyệt
ALTER TABLE "DonUngTuyen"  ADD COLUMN da_xem   BOOLEAN     NOT NULL DEFAULT FALSE;     -- UC10: nhãn "đơn mới"
ALTER TABLE "HangDoiEmail" ADD COLUMN ngay_tao TIMESTAMPTZ NOT NULL DEFAULT now();     -- UC16: thời điểm trong hộp thư
ALTER TABLE "TinNhan"      ADD COLUMN hien_thi JSONB;                                  -- UC12: loại câu trả lời, nhãn "đã ẩn", tên nguồn
