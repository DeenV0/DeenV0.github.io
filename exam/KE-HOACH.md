# ExamLab · Quyết định sản phẩm và kế hoạch thử nghiệm

Ngày 15/12/2026 · [Demo](https://exam.kaivo.info.vn/demo/) · [Đối chiếu đối thủ và tài liệu nghiên cứu](RESEARCH.md) · [Bộ kiểm thử Python](../exam-server/evaluate.py)

## Định vị

ExamLab phục vụ người học đã có ngân hàng riêng. Hai câu hỏi quan trọng là “Có thể tin khóa đáp án này đến đâu?” và “Trong vài phút tiếp theo, nên ôn câu nào trước?”. Người xem có thể tự kiểm tra cách phần mềm trả lời cả hai câu hỏi ngay trên dữ liệu mẫu.

## Bốn góc nhìn trong đợt nghiên cứu

| Vai trò | Điều đã đối chiếu | Quyết định |
|---|---|---|
| Thị trường | Azota có nhập đề và ma trận. Wayground có lượt làm lại và thẻ ôn tập. | Tập trung vào tình huống hai mã đề đảo phương án làm lệch khóa. |
| Khoa học học tập | Moodle có chấm theo độ chắc chắn. Anki dùng tự đánh giá khi ôn thẻ. Quizlet cá nhân hóa đường học. | Ghi nhận tự tin trước khi xem đáp án. Giữ nguyên điểm và giải thích thứ tự ôn. |
| Kỹ thuật | Đề thiếu khóa, đề giấy, câu ngắn cần tự chấm, nhóm dùng chung ngữ liệu, tài khoản cũ. | Tách trạng thái chưa biết khỏi sai. Tách kết quả trước và sau. Chỉ lưu khi người học chọn. |
| Đánh giá kỹ thuật và tuyển dụng | Người xem cần hiểu quyết định và tái hiện được lỗi trong thời gian ngắn. | Demo hai hồ sơ, dữ liệu giả lập công khai, kiểm thử Python độc lập, công bố giới hạn. |

Đây là tổng hợp tài liệu công khai và rà soát mã bằng AI. Chưa có khảo sát đại diện người học hoặc nhà tuyển dụng. Các tính năng có thể thay đổi theo gói và thời điểm.

## Thứ tự phát triển sau bản 1.1

| Ưu tiên | Thử nghiệm | Cách quyết định |
|---|---|---|
| 1 · Sửa lỗi nhập | Chọn đáp án đúng từ hai bản mâu thuẫn, xem trước thay đổi, hoàn tác và xuất bản đã sửa riêng. | Cho người học xử lý hai tệp có lỗi tương đương theo hai cách, đảo thứ tự giữa người dùng. So sánh thời gian, số sửa đúng và số vô tình sửa sai. Dừng nếu thay đổi lan sang câu không liên quan. |
| 2 · Ôn sau 7 ngày | Cho người dùng đã đăng nhập chủ động chọn ôn lại trên cùng phiên bản ngân hàng. Tách lần làm đầu, luyện ngay và kiểm tra trễ. | So nhóm chỉ ôn câu sai với nhóm có tự đánh giá, cùng thời lượng và cùng bài kiểm tra trễ. Báo cả số bỏ cuộc và số câu đủ dữ liệu. Chưa gắn nhãn “đã thành thạo”. |
| 3 · OCR có bằng chứng | Đối chiếu ảnh cắt nguồn với văn bản và khóa dự kiến, yêu cầu duyệt khi không chắc. | Chia dữ liệu theo tài liệu gốc, tránh cùng một đề xuất hiện cả lúc tinh chỉnh và đánh giá. Đo riêng lỗi ghép nhầm khóa, giữ nhóm ngữ liệu, chất lượng dấu tiếng Việt và chi phí mỗi trang. |
| 4 · AI gợi ý | So sánh bộ quy tắc hiện tại với một mô hình gợi ý chỉ khi đã có dữ liệu tự nguyện và mục tiêu đo rõ. | Chỉ xem xét thay đổi khi có lợi ích lặp lại trên tập giữ riêng. Báo độ trễ, chi phí, sai lệch theo môn và khả năng quay về quy tắc khi thiếu dữ liệu. |

Không tự động thu thập đề, email hay câu trả lời từ người dùng thật cho các thử nghiệm này. Nếu mở nghiên cứu tự nguyện, cần thông báo rõ mục đích, quyền rút lại, thời hạn giữ dữ liệu và giới hạn truy cập trước khi thu thập.

## Cách trình bày khi phỏng vấn

Mở bản demo, chọn câu 2 và câu 3. Chỉ ra vì sao hai lượt có cùng đáp án vẫn khác thứ tự ôn. Mở tệp 5 dòng, sửa khóa câu 1 của đề 02 từ B thành C, nhập lại và kiểm tra cảnh báo thay đổi. Kết thúc bằng việc chạy bộ đối chiếu độc lập và nêu một tình huống chưa phát hiện được, chẳng hạn cùng một đáp án sai lặp nguyên văn ở mọi mã đề.
