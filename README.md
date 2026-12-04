# Đồ án Phân tích thiết kế hệ thống – Đề 28

**Phân tích và thiết kế hệ thống Tìm việc làm, đăng ký hồ sơ ứng tuyển có tích hợp chatbot AI**

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `docs/chuong-1-gioi-thieu/` | 1.1 Mục đích, 1.2 Phạm vi, 1.3 Từ điển thuật ngữ |
| `docs/chuong-2-tong-quan/` | 2.1 Khảo sát, 2.2 Mục tiêu, 2.3 Phạm vi hệ thống |
| `docs/chuong-3-xac-dinh-yeu-cau/` | 3.1 Quy trình nghiệp vụ, 3.2 Mô hình ca sử dụng, 3.3 Đặc tả bổ sung |
| `docs/chuong-4-phan-tich/` | 4.1 Phân tích kiến trúc, 4.2 Phân tích ca sử dụng |
| `docs/chuong-5-thiet-ke/` | 5.1–5.8 Thiết kế |
| `docs/phu-luc/` | Ma trận truy vết, phạm vi chatbot, checklist |
| `diagrams/src/` | Mã nguồn PlantUML (`.puml`), chia theo chương |
| `diagrams/png/` | Ảnh xuất từ PlantUML, dùng để chèn vào tài liệu |
| `src/` | Mã nguồn demo (làm sau khi xong Chương 4) |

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
