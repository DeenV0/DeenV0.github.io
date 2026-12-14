# ExamLab 1.2 · Vietnamese self-study

[Interactive demo (EN)](https://exam.kaivo.info.vn/demo/?lang=en) · [Product research and evaluation](RESEARCH.md) · [Try as a guest](https://exam.kaivo.info.vn/) · [CSV template](https://kaivo.info.vn/exam/sample.csv) · [Deployment](../exam-server/README.md)

Practice from a structured question bank or use the original page next to a numbered answer sheet. A numeric score is shown only when there is an answer key. This is a practice tool, not a proctored exam. Browser code has access to the answer key.

## Trạng thái phát hành

Bản đang hoạt động là [1.2](https://github.com/DeenV0/DeenV0.github.io/commit/f94b8fd30c8527f22cdf532a7a1c1ad8ff6b5747). [Case study trên portfolio](https://kaivo.info.vn/case-studies/#examlab) trình bày ví dụ 24 mã đề. [Kế hoạch 1.3](KE-HOACH.md) mô tả bước tiếp theo về nhập bảng có tên cột khác mẫu. Tính năng này đang ở giai đoạn đề xuất.

## Sửa khóa và trộn đề trong 1.2

[Thử sửa 24 mã đề](https://exam.kaivo.info.vn/?example=shuffle) · [Tệp gốc để đối chiếu](demo/24-ma-de.csv)

1. Nhập ngân hàng Excel, CSV hoặc dán văn bản. Bấm **Kiểm tra và sửa đáp án**. Với bộ mẫu, chọn **6** cho câu trung vị. Xem 18 dòng đổi khóa trước khi xác nhận. Nếu chỉ muốn sửa mã đề hiện tại, bỏ chọn ghép theo nội dung.
2. Có thể sửa từng câu, tìm theo ID, chọn câu thiếu khóa hoặc dán toàn bộ khóa theo thứ tự trong một đề trắc nghiệm. Khi dán, chỉ những câu còn trống mới được điền. Nếu một đáp án đã biết không khớp, hãy kiểm tra mã đề trước.
3. **Hoàn tác** và **Làm lại** hoạt động theo lượt trong phiên. **Tải Excel** xuất bản mới có đáp án và bảng thay đổi so với bản nhập. Tệp gốc giữ nguyên. Tệp mới chỉ gồm các trường đã đọc, không sao chép bố cục, ảnh hay trang tính tùy chỉnh. Giữ bản mới riêng tư.
4. Khi trộn đề, bật **Chỉ lấy câu có khóa, không trùng và không mâu thuẫn**. Nếu một câu trong cùng ngữ liệu không đủ điều kiện, cả nhóm được bỏ qua. Bạn vẫn có thể dùng đề gốc.

Việc sửa yêu cầu ngân hàng đã đọc được. Hình và PDF vẫn dùng phiếu trả lời riêng. Hãy đối chiếu kiến thức và lời giải trước khi chấp nhận. Việc đối chiếu tự động chỉ kiểm tra tính nhất quán của khóa.

## Điểm mới trong 1.1

[Quyết định sản phẩm và kế hoạch thử nghiệm](KE-HOACH.md)

- [So sánh hai bài cùng đúng 8/12 câu](https://exam.kaivo.info.vn/demo/) và [xem ví dụ ngân hàng có khóa khác nhau](https://exam.kaivo.info.vn/?example=bank). Dữ liệu đều là giả lập.
- Sau khi nhập bảng hoặc văn bản, mở báo cáo để đối chiếu nhóm trùng, mã đề, đáp án và câu thiếu khóa. Hãy kiểm tra tệp gốc trước khi tiếp tục nếu có mâu thuẫn.
- Sau khi trả lời, bạn có thể chọn Đoán, Phân vân hoặc Chắc chắn. Đổi câu trả lời sẽ xóa mức đã chọn. Điểm vẫn tính theo khóa.
- Nộp bài, chọn nhóm và giới hạn số câu muốn ôn. Khi hoàn thành vòng mới, so sánh trên cùng tập câu đã chấm. Muốn giữ cả hai lượt trên tài khoản, hãy lưu từng lượt riêng.

## Hướng dẫn nhanh

1. Chọn **Làm thử 12 câu** hoặc nhập tài liệu. Chế độ khách không ghi lịch sử. Không tải lại giữa bài.
2. Với CSV UTF-8 hoặc Excel, dùng các cột Câu hỏi, A, B, C, D, Khóa. Thêm Đề, Câu, Chủ đề, Ngữ liệu và Giải thích nếu cần. Tối đa 6 phương án, một đáp án đúng. Để trống các lựa chọn cho câu ngắn. Chỉ dùng ô tĩnh. Excel tối đa 20 trang tính, 2.000 câu mỗi ngân hàng, tệp 5 MB. Tiêu đề trong 20 dòng đầu. CSV dùng tiêu đề ở dòng 1.
3. Với đề PDF hoặc ảnh, dùng một PDF tối đa 50 trang hoặc tối đa 10 ảnh JPG/PNG, tổng 20 MB. Nhập số câu, các phương án và khóa như 1A 2C 3D. Dùng một mã đề có số liên tục. Không tự trích chữ, không tự suy ra đáp án từ hình. Kiểm tra lại nét chữ, hình và trang trước khi bắt đầu.
4. Với văn bản, mỗi câu bắt đầu bằng “Câu 1.”, sau đó mỗi lựa chọn là một dòng “A. …”, cuối câu là “Đáp án: A”. Chưa hỗ trợ câu nhiều lựa chọn đúng.
5. Đặt 0 phút để không giới hạn thời gian. Khi đồng hồ đếm ngược kết thúc bài sẽ tự nộp. Sau khi nộp có thể tự xác nhận cách viết tương đương, xem điểm từng chủ đề và tải kết quả JSON gồm cả nội dung và khóa. Giữ tệp này riêng tư.

## Design and evidence

- Native ES modules and CSS, no bundler. Guest mode runs in memory. No upload endpoint is used for file parsing. Mozilla PDF.js 5.6.205 is self-hosted in vendor under Apache-2.0 with its license. The XML reader is adapted from our DataCheck reader. No formulas or macro execution.
- Sampling preserves context groups. The generic mixer finds an exact question count by subset sum. CA4 mode takes complete groups from strata matching the selected paper's ordered topic, level and response format. A unique group may recur across generated tests. Source IDs are preserved.
- CA4 uses the practice scale 70 × correct / 60 plus up to 30 self-assessed writing points. The key and quick-reference table must agree. Missing keys and unresolved free-text answers are not silently failed. The original workbook remains private.
- Run python -m http.server 8000 from the repo root, then open /exam/. Run node exam-server/test.mjs on Node 22. Browser fixtures in check.py use synthetic data only. The CI checks the deployed guest path separately from simulated auth and a disposable PostgreSQL instance.
