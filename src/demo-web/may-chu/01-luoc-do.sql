-- Lược đồ CSDL theo đúng ERD ở Hình 5.15 (mục 5.7, diagrams/drawio/chuong-5/csdl-01-erd.drawio).
-- 23 bảng, tên bảng và tên cột giữ nguyên như hình vẽ. Cột nào có "(null)" trên hình thì cho phép rỗng.
-- Cột bổ sung cho bản demo KHÔNG nằm ở đây mà ở 02-cot-bo-sung.sql.

CREATE EXTENSION IF NOT EXISTS unaccent;

-- ========== Tài khoản ==========
CREATE TABLE "TaiKhoan" (
  id            BIGSERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,                       -- UC01 A3
  mat_khau_bam  VARCHAR(255) NOT NULL,
  vai_tro       VARCHAR(20)  NOT NULL CHECK (vai_tro IN ('UNG_VIEN', 'NHA_TUYEN_DUNG', 'CAN_BO', 'QUAN_TRI')),
  trang_thai    VARCHAR(20)  NOT NULL CHECK (trang_thai IN ('CHUA_XAC_THUC', 'HOAT_DONG', 'TAM_KHOA', 'VO_HIEU')),
  so_lan_sai    SMALLINT DEFAULT 0,
  khoa_den      TIMESTAMPTZ,
  ngay_tao      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE "UngVien" (
  tai_khoan_id          BIGINT PRIMARY KEY REFERENCES "TaiKhoan" (id) ON DELETE CASCADE,
  ho_ten                VARCHAR(100) NOT NULL,
  ma_sinh_vien          VARCHAR(20),
  nganh_hoc             VARCHAR(100),
  nam_tot_nghiep        SMALLINT,
  so_dien_thoai         VARCHAR(15),
  gioi_thieu            TEXT,
  hoc_van               TEXT,
  kinh_nghiem           TEXT,
  vi_tri_mong_muon      VARCHAR(150),
  dia_diem_mong_muon    VARCHAR(100),
  dong_y_chinh_sach_luc TIMESTAMPTZ,
  ngay_cap_nhat         TIMESTAMPTZ
);

CREATE TABLE "CanBo" (
  tai_khoan_id  BIGINT PRIMARY KEY REFERENCES "TaiKhoan" (id) ON DELETE CASCADE,
  ho_ten        VARCHAR(100) NOT NULL,
  don_vi        VARCHAR(150)
);

-- ========== Tuyển dụng ==========
CREATE TABLE "CongTy" (
  id               BIGSERIAL PRIMARY KEY,
  ten              VARCHAR(200) NOT NULL,
  ma_so_thue       VARCHAR(14)  NOT NULL UNIQUE,                    -- BR13
  dia_chi          VARCHAR(255),
  linh_vuc         VARCHAR(100),
  quy_mo           VARCHAR(30),
  website          VARCHAR(255),
  logo             VARCHAR(255),
  trang_thai_duyet VARCHAR(20)  NOT NULL CHECK (trang_thai_duyet IN ('CHO_DUYET', 'DA_DUYET', 'BI_TU_CHOI', 'BI_KHOA')),
  ly_do            TEXT
);

CREATE TABLE "NhaTuyenDung" (
  tai_khoan_id     BIGINT PRIMARY KEY REFERENCES "TaiKhoan" (id) ON DELETE CASCADE,
  cong_ty_id       BIGINT NOT NULL REFERENCES "CongTy" (id),
  ho_ten           VARCHAR(100) NOT NULL,
  chuc_vu          VARCHAR(100),
  so_dien_thoai    VARCHAR(15),
  trang_thai_duyet VARCHAR(20)  NOT NULL CHECK (trang_thai_duyet IN ('CHO_DUYET', 'DA_DUYET', 'BI_TU_CHOI', 'BI_KHOA'))
);

CREATE TABLE "NganhNghe" (
  id   SERIAL PRIMARY KEY,
  ten  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE "TinTuyenDung" (
  id             BIGSERIAL PRIMARY KEY,
  cong_ty_id     BIGINT NOT NULL REFERENCES "CongTy" (id) ON DELETE CASCADE,   -- CongTy hợp thành TinTuyenDung
  nguoi_tao_id   BIGINT NOT NULL REFERENCES "NhaTuyenDung" (tai_khoan_id),
  nganh_nghe_id  INT    NOT NULL REFERENCES "NganhNghe" (id),
  nguoi_duyet_id BIGINT REFERENCES "TaiKhoan" (id),
  tieu_de        VARCHAR(200) NOT NULL,
  mo_ta          TEXT,
  yeu_cau        TEXT,
  quyen_loi      TEXT,
  dia_diem       VARCHAR(100),
  hinh_thuc      VARCHAR(20),
  cap_bac        VARCHAR(20),
  luong_min      INT,                                               -- đơn vị: đồng/tháng
  luong_max      INT,
  so_luong       SMALLINT,
  han_nop        DATE,
  trang_thai     VARCHAR(20) NOT NULL CHECK (trang_thai IN ('NHAP', 'CHO_DUYET', 'DANG_TUYEN', 'BI_TU_CHOI', 'HET_HAN', 'DA_DONG')),
  ly_do_tu_choi  TEXT,
  luot_xem       INT DEFAULT 0,
  ngay_duyet     TIMESTAMPTZ,
  tim_kiem       TSVECTOR,
  CONSTRAINT ck_luong CHECK (luong_min <= luong_max)                -- BR10
);

-- ========== Hồ sơ ==========
CREATE TABLE "KyNang" (
  id    SERIAL PRIMARY KEY,
  ten   VARCHAR(80) NOT NULL UNIQUE,
  nhom  VARCHAR(20)
);

CREATE TABLE "HoSoCV" (
  id            BIGSERIAL PRIMARY KEY,
  ung_vien_id   BIGINT NOT NULL REFERENCES "UngVien" (tai_khoan_id) ON DELETE CASCADE,
  ten_cv        VARCHAR(100) NOT NULL,
  nguon         VARCHAR(10)  NOT NULL CHECK (nguon IN ('MAU', 'TAI_LEN')),
  duong_dan_tep VARCHAR(255) NOT NULL,
  kich_thuoc    INT          NOT NULL,
  la_mac_dinh   BOOLEAN      NOT NULL DEFAULT FALSE,
  ngay_cap_nhat TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE "UngVien_KyNang" (
  ung_vien_id BIGINT REFERENCES "UngVien" (tai_khoan_id) ON DELETE CASCADE,
  ky_nang_id  INT    REFERENCES "KyNang" (id),
  PRIMARY KEY (ung_vien_id, ky_nang_id)
);

CREATE TABLE "TinTuyenDung_KyNang" (
  tin_id     BIGINT REFERENCES "TinTuyenDung" (id) ON DELETE CASCADE,
  ky_nang_id INT    REFERENCES "KyNang" (id),
  PRIMARY KEY (tin_id, ky_nang_id)
);

CREATE TABLE "TinDaLuu" (
  ung_vien_id   BIGINT REFERENCES "UngVien" (tai_khoan_id) ON DELETE CASCADE,
  tin_id        BIGINT REFERENCES "TinTuyenDung" (id) ON DELETE CASCADE,
  thoi_diem_luu TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (ung_vien_id, tin_id)
);

-- ========== Ứng tuyển ==========
CREATE TABLE "DonUngTuyen" (
  id                BIGSERIAL PRIMARY KEY,
  ung_vien_id       BIGINT NOT NULL REFERENCES "UngVien" (tai_khoan_id),
  tin_id            BIGINT NOT NULL REFERENCES "TinTuyenDung" (id),
  cv_id             BIGINT NOT NULL REFERENCES "HoSoCV" (id) ON DELETE RESTRICT,  -- BR11
  thu_gioi_thieu    VARCHAR(2000),
  dong_y_chia_se_luc TIMESTAMPTZ NOT NULL,
  thoi_diem_nop     TIMESTAMPTZ NOT NULL DEFAULT now(),
  trang_thai        VARCHAR(20) NOT NULL CHECK (trang_thai IN ('DA_NOP', 'DANG_XEM_XET', 'MOI_PHONG_VAN', 'DAT', 'KHONG_DAT', 'DA_RUT')),
  lan_nop           SMALLINT    NOT NULL DEFAULT 1 CHECK (lan_nop IN (1, 2)),
  phien_ban         INT         NOT NULL DEFAULT 1,                 -- khoá lạc quan (UC10 A3)
  UNIQUE (ung_vien_id, tin_id, lan_nop)                             -- BR1
);

CREATE TABLE "LichPhongVan" (
  don_id                BIGINT PRIMARY KEY REFERENCES "DonUngTuyen" (id) ON DELETE CASCADE,
  thoi_gian             TIMESTAMPTZ NOT NULL,
  thoi_luong_phut       SMALLINT,
  hinh_thuc             VARCHAR(20) NOT NULL CHECK (hinh_thuc IN ('TRUC_TIEP', 'TRUC_TUYEN')),
  dia_diem_hoac_lien_ket VARCHAR(255),
  ghi_chu               TEXT
);

CREATE TABLE "GhiChuNoiBo" (
  id            BIGSERIAL PRIMARY KEY,
  don_id        BIGINT NOT NULL REFERENCES "DonUngTuyen" (id) ON DELETE CASCADE,
  nguoi_viet_id BIGINT NOT NULL REFERENCES "TaiKhoan" (id),
  noi_dung      TEXT NOT NULL,
  thoi_diem     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "LichSuTrangThaiDon" (
  id             BIGSERIAL PRIMARY KEY,
  don_id         BIGINT NOT NULL REFERENCES "DonUngTuyen" (id) ON DELETE CASCADE,
  trang_thai_cu  VARCHAR(20),
  trang_thai_moi VARCHAR(20) NOT NULL,
  nguoi_doi_id   BIGINT NOT NULL REFERENCES "TaiKhoan" (id),
  ghi_chu        TEXT,
  thoi_diem      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Thông báo, nhật ký ==========
CREATE TABLE "ThongBao" (
  id           BIGSERIAL PRIMARY KEY,
  tai_khoan_id BIGINT NOT NULL REFERENCES "TaiKhoan" (id) ON DELETE CASCADE,
  loai_su_kien VARCHAR(30)  NOT NULL,
  tieu_de      VARCHAR(200) NOT NULL,
  noi_dung     TEXT NOT NULL,
  lien_ket     VARCHAR(255),
  da_doc       BOOLEAN NOT NULL DEFAULT FALSE,
  thoi_diem    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "HangDoiEmail" (
  id           BIGSERIAL PRIMARY KEY,
  thong_bao_id BIGINT REFERENCES "ThongBao" (id) ON DELETE SET NULL,
  den_email    VARCHAR(255) NOT NULL,
  tieu_de      VARCHAR(200) NOT NULL,
  noi_dung     TEXT NOT NULL,
  trang_thai   VARCHAR(10) NOT NULL CHECK (trang_thai IN ('CHO_GUI', 'DA_GUI', 'LOI')),
  so_lan_thu   SMALLINT NOT NULL DEFAULT 0,
  lan_thu_tiep TIMESTAMPTZ
);

CREATE TABLE "NhatKy" (
  id           BIGSERIAL PRIMARY KEY,
  tai_khoan_id BIGINT REFERENCES "TaiKhoan" (id),                   -- rỗng: do hệ thống thực hiện
  hanh_dong    VARCHAR(40) NOT NULL,
  doi_tuong    VARCHAR(30) NOT NULL,
  doi_tuong_id BIGINT,
  chi_tiet     JSONB,
  thoi_diem    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Chatbot ==========
CREATE TABLE "PhienChat" (
  id                  UUID PRIMARY KEY,
  tai_khoan_id        BIGINT REFERENCES "TaiKhoan" (id) ON DELETE CASCADE,  -- rỗng: Khách
  ma_phien_trinh_duyet VARCHAR(64),
  bat_dau             TIMESTAMPTZ NOT NULL DEFAULT now(),
  ket_thuc            TIMESTAMPTZ
);

CREATE TABLE "TinNhan" (
  id                BIGSERIAL PRIMARY KEY,
  phien_id          UUID NOT NULL REFERENCES "PhienChat" (id) ON DELETE CASCADE,
  nguoi_gui         VARCHAR(10) NOT NULL CHECK (nguoi_gui IN ('NGUOI_DUNG', 'CHATBOT')),
  noi_dung          TEXT NOT NULL,
  bo_loc_goi_y      JSONB,
  chua_tra_loi_duoc BOOLEAN NOT NULL DEFAULT FALSE,
  da_xu_ly          BOOLEAN,
  danh_gia          SMALLINT CHECK (danh_gia IN (-1, 0, 1)),
  thoi_diem         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "TriThucChatbot" (
  id                SERIAL PRIMARY KEY,
  chu_de            VARCHAR(100)  NOT NULL,
  cau_hoi_mau       TEXT[]        NOT NULL,
  noi_dung_tra_loi  VARCHAR(3000) NOT NULL,
  tu_khoa           TEXT[],
  trang_thai        VARCHAR(10)   NOT NULL CHECK (trang_thai IN ('DANG_DUNG', 'AN')),
  nguoi_cap_nhat_id BIGINT        NOT NULL REFERENCES "TaiKhoan" (id),
  ngay_cap_nhat     TIMESTAMPTZ   NOT NULL DEFAULT now(),
  tim_kiem          TSVECTOR
);

CREATE TABLE "TinNhan_TriThuc" (
  tin_nhan_id BIGINT REFERENCES "TinNhan" (id) ON DELETE CASCADE,
  tri_thuc_id INT    REFERENCES "TriThucChatbot" (id),
  PRIMARY KEY (tin_nhan_id, tri_thuc_id)
);

-- ========== Cột suy diễn tim_kiem: cập nhật bằng trigger (mục 5.7 c), bỏ dấu tiếng Việt ==========
CREATE FUNCTION cap_nhat_tim_kiem_tin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.tim_kiem := to_tsvector('simple', unaccent(concat_ws(' ', NEW.tieu_de, NEW.mo_ta, NEW.yeu_cau)));
  RETURN NEW;
END $$;
CREATE TRIGGER tg_tim_kiem_tin BEFORE INSERT OR UPDATE ON "TinTuyenDung" FOR EACH ROW EXECUTE FUNCTION cap_nhat_tim_kiem_tin();

CREATE FUNCTION cap_nhat_tim_kiem_tri_thuc() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.tim_kiem := to_tsvector('simple', unaccent(concat_ws(' ', NEW.chu_de, array_to_string(NEW.cau_hoi_mau, ' '), array_to_string(NEW.tu_khoa, ' '), NEW.noi_dung_tra_loi)));
  RETURN NEW;
END $$;
CREATE TRIGGER tg_tim_kiem_tri_thuc BEFORE INSERT OR UPDATE ON "TriThucChatbot" FOR EACH ROW EXECUTE FUNCTION cap_nhat_tim_kiem_tri_thuc();

-- ========== Chỉ mục (mục 5.3, cơ chế Search) ==========
CREATE INDEX ix_tin_tim_kiem      ON "TinTuyenDung" USING GIN (tim_kiem);
CREATE INDEX ix_tri_thuc_tim_kiem ON "TriThucChatbot" USING GIN (tim_kiem);
CREATE INDEX ix_tin_trang_thai    ON "TinTuyenDung" (trang_thai, han_nop);
