# Đồ án Phân tích thiết kế hệ thống – Đề 28

**Phân tích và thiết kế hệ thống Tìm việc làm, đăng ký hồ sơ ứng tuyển có tích hợp chatbot AI**

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `docs/` | Tài liệu, mỗi chương một thư mục, mỗi mục một tệp, theo đúng khung yêu cầu (xem [docs/README.md](docs/README.md)) |
| `diagrams/src/` | Bản PlantUML (`.puml`) dùng để dựng bản đầu, nay chỉ để tham khảo; bản chính là file draw.io |
| `diagrams/drawio/` | Toàn bộ sơ đồ chương 3–5 dạng draw.io (`.drawio`), vẽ bằng hình khối gốc của draw.io nên bản lưu trong repo. Bản dùng chung để cả nhóm cùng sửa nằm trên [Google Drive](https://drive.google.com/drive/folders/1ubVB58ThtlWWYAFQPeNSHMiZBIMDdLvD); link dưới mỗi hình trong tài liệu mở thẳng bản Drive. File trong repo và ảnh PNG không tự cập nhật theo bản Drive |
| `diagrams/figma/` | Ảnh xuất từ Figma: các màn hình nghiệp vụ và giao diện chatbot (link file Figma ở mục 5.8) |
| `diagrams/png/` | Ảnh xuất từ các file draw.io, dùng để chèn vào tài liệu |
| `src/demo-web/` | Bản demo web (chạy với PostgreSQL trên máy bằng `chay-demo.bat`, hoặc bấm đúp `index.html` để xem nhanh), đủ 5 vai trò và chatbot; xem [README bản demo](src/demo-web/README.md) |

## Phân công

| Phần | Phụ trách |
|---|---|
| Chương 3–5, biểu đồ UML (PlantUML), CSDL, code chính, duyệt cuối | Claude |
| Chương 1–2 (trừ từ điển thuật ngữ) | ChatGPT web (Claude duyệt) |
| Khảo sát hiện trạng | Gemini web |
| Code phụ (giao diện lặp lại, dữ liệu mẫu, test) | Codex |

## Xuất ảnh biểu đồ

```bash
cd diagrams
plantuml -charset UTF-8 -tpng -o ../../png/chuong-3 src/chuong-3/*.puml
```

Hoặc dùng tiện ích PlantUML trong VS Code. Tên actor, use case, lớp, bảng phải khớp [Từ điển thuật ngữ](docs/chuong-1-gioi-thieu/1.3-tu-dien-thuat-ngu.md).
