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

Kiểm thử trực tiếp với đề 50 câu đã chuyển đổi từ thư viện (không lưu đề ở repo): 50 câu, 200 phương án, 50 khóa và 3 nhóm ngữ liệu; CSV của DOCX và PDF tạo từ DOCX giống nhau. Website thật chế độ khách: 10 câu/trang, 5 trang, 40 đúng + 5 sai + 5 trống = 8/10. Ở lượt kiểm thử ban đầu chưa thử OAuth thực/đồng bộ giữa hai tài khoản hoặc trình duyệt mobile; xem phần cập nhật bên dưới. Dùng `python exam-server/check_conversion_ui.py output.csv` (từ thư mục gốc repo; cần Playwright/Chromium và đề đúng 50 câu, có ngữ liệu ở câu 36, 41, 46) để chạy lại kịch bản desktop/mobile với đề mẫu.

### Kiểm tra tài khoản và phân quyền (18/12/2026)

- Website thật: đăng nhập Google thành công bằng tài khoản chủ dự án đã được cấp phép; nhập CSV, lưu ngân hàng 50 câu, tải lại trang, mở lại ngân hàng. Tạo lượt trộn 2 câu, chọn 1 đáp án rồi đồng bộ nháp, rời bài, mở lại và kiểm tra lựa chọn còn nguyên. Nộp cả 2 câu, nhận 10/10, tải lại và mở được kết quả đã lưu.
- Supabase thật: kiểm thử hai chủ sở hữu tổng hợp trong một subtransaction tự hoàn tác, không dùng dữ liệu đề của người dùng khác. Xác minh tạo/đọc/sửa bản ghi của chính mình, chặn đọc/sửa/xóa chéo, chặn ghi giả mạo và đổi chủ sở hữu, chặn khách. Sau phép thử, xác minh số tài khoản và bản ghi tổng hợp còn lại là 0.
- CI: sửa locator cũ để phù hợp màn hình desktop nhiều câu mỗi trang, fixture giả lập API tách theo chủ sở hữu, thêm kịch bản browser chuyển đổi 50 câu tại 1280px và 390px. Không trộn vào main cho tới khi CI đạt.
- Đây chưa phải kiểm thử hai danh tính Google thật. Chỉ một phiên Google hợp lệ đã được kiểm tra. Còn cảnh báo linter Supabase cần rà soát riêng; không tự thay đổi chính sách hoặc cấu hình Auth trên production trong đợt này.
