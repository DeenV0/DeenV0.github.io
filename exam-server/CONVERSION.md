# Chuyển Word/PDF thành đề trực tuyến — quy trình vận hành

Công cụ nội bộ dạng dòng lệnh, không gọi AI hoặc API, không tải tệp lên server. Dùng Python 3.10+; PDF cần Poppler (`pdftotext` trong PATH). Dùng cho một đề trắc nghiệm 4 phương án A–D, câu đánh số liên tục từ 1, một khóa đúng cho mỗi câu; khóa riêng cuối văn bản.

```text
Part I. Grammar (Questions 1–2)
1. First question?
A. one
B. two
C. three
D. four
2. Second question?
A. five
B. six
C. seven
D. eight
ANSWER KEY
1.B 2.D
```

Ngữ liệu chung: bắt đầu bằng `Read Passage 1 and answer Questions 1–5.` hoặc `Read the passage...`/ `Đọc đoạn văn...` trên một dòng, tiếp theo là đoạn văn, rồi tới nhóm câu; đặt tiêu đề `Part ...` hoặc `Phần ...` khi nhóm kết thúc (hoặc mở nhóm đọc mới). Mỗi phương án nằm trên dòng riêng. Tệp TXT phải là UTF-8. Không OCR; PDF scan, cột báo phức tạp, hình, bảng, công thức, gạch chân mang ý nghĩa, định dạng không theo mẫu phải được kiểm tra/chuyển thủ công. Công cụ chỉ lưu văn bản, không tái tạo định dạng.

```bash
python exam-server/convert_exam.py input.docx output.csv --expected 50
python exam-server/convert_exam.py input.pdf output-pdf.csv --expected 50
python exam-server/test_convert_exam.py
```

Tệp đầu ra phải chưa tồn tại. Không đưa tệp khách hàng/khóa đáp án lên GitHub công khai. Không mở CSV chưa kiểm tra bằng bảng tính nếu dữ liệu có thể chứa công thức. Đối chiếu từng câu, 4 lựa chọn, khóa và nhóm ngữ liệu với nguồn gốc; kiểm tra ngữ nghĩa và định dạng đặc biệt thủ công. Sau đó mở https://exam.kaivo.info.vn/, chọn **Ngân hàng câu hỏi**, nhập CSV, xem báo cáo câu trùng và khóa, đặt thời gian, làm bài và kiểm tra điểm. Nếu khách có tài khoản, lưu bộ câu hỏi theo cơ chế hiện hành; không đưa dữ liệu vào cơ sở dữ liệu sản xuất trong kiểm thử.

**Giới hạn:** đây là quy trình dịch vụ chuyển đổi, chưa phải nút nhập Word/PDF tự động trong web. ExamLab hiện tại là công cụ tự luyện; khóa có thể được đọc ở trình duyệt. Không quảng cáo là hệ thống thi bảo mật/chống gian lận hoặc có link chia sẻ công khai. Việc giao đề vào nhiều tài khoản và kiểm thử đăng nhập thật cần có quyền của các tài khoản kiểm thử.

Kiểm thử trực tiếp với đề 50 câu đã chuyển đổi từ thư viện (không lưu đề ở repo): 50 câu, 200 phương án, 50 khóa và 3 nhóm ngữ liệu; CSV của DOCX và PDF tạo từ DOCX giống nhau. Website thật chế độ khách: 10 câu/trang, 5 trang, 40 đúng + 5 sai + 5 trống = 8/10. Chưa thử OAuth thực/đồng bộ giữa hai tài khoản hoặc trình duyệt mobile. Dùng `python exam-server/check_conversion_ui.py output.csv` (từ thư mục gốc repo; cần Playwright/Chromium và đề đúng 50 câu, có ngữ liệu ở câu 36, 41, 46) để chạy lại kịch bản desktop/mobile với đề mẫu.
