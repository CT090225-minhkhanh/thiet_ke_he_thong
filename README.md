# Đồ án Phân tích thiết kế hệ thống – Đề 28

**Phân tích và thiết kế hệ thống Tìm việc làm, đăng ký hồ sơ ứng tuyển có tích hợp chatbot AI**

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `docs/` | Tài liệu, mỗi chương một thư mục, mỗi mục một tệp, theo đúng khung yêu cầu (xem [docs/README.md](docs/README.md)) |
| `diagrams/src/` | Mã nguồn PlantUML (`.puml`), chia theo chương |
| `diagrams/drawio/` | Toàn bộ sơ đồ chương 3–5 dạng draw.io (`.drawio`), mở bằng app.diagrams.net; mỗi hình trong tài liệu có link mở trực tiếp. Lược đồ CSDL vẽ bằng hình khối draw.io; các sơ đồ UML khác dùng khối PlantUML của draw.io (bấm đúp vào hình để sửa) |
| `diagrams/figma/` | Ảnh xuất từ Figma: giao diện chatbot (link file Figma ở mục 5.8) |
| `diagrams/png/` | Ảnh xuất từ PlantUML và draw.io, dùng để chèn vào tài liệu |
| `src/` | Mã nguồn demo (làm sau, không bắt buộc) |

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
