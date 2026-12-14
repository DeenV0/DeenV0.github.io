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

## Bản 1.2 đã triển khai

[Thử với 24 mã đề](https://exam.kaivo.info.vn/?example=shuffle) · [Mã kiểm thử](../exam-server/repair.test.mjs)

Cả 24 phiên bản câu 1 đều ghi B dù các lựa chọn đã đảo. Khi người dùng chọn giá trị 6, ứng dụng lập danh sách 18 khóa cần đổi, giữ nguyên 102 dòng và cho phép hoàn tác cả lượt. Mẫu này bao phủ đủ 24 hoán vị của bốn lựa chọn. Người dùng vẫn phải xác nhận kiến thức. Với đề trộn, sau khi sửa, bộ lọc chọn được 5 câu riêng biệt thay cho 4 câu trước đó.

## Kiểm chứng giá trị với người dùng

Cho mỗi người sửa hai bộ đề có mức độ khó tương đương, một bộ bằng quy trình quen thuộc và một bộ bằng ExamLab. Đổi thứ tự và hoán đổi bộ đề giữa người dùng. Tính thời gian từ khi mở đề đến khi xuất được tệp nhập lại thành công. Đối chiếu số khóa sửa đúng, số dòng sửa nhầm và số lỗi bỏ sót với đáp án kiểm tra độc lập. Đề xuất chỉ coi bản sửa tốt hơn nếu giảm thời gian trung vị, không tăng lỗi bỏ sót và không làm đổi dòng ngoài phạm vi. Hiện chưa có kết quả thử trên người dùng thật.

## Thứ tự phát triển sau bản 1.2

| Ưu tiên | Thử nghiệm | Cách quyết định |
|---|---|---|
| 1 · Hỗ trợ tệp khó nhập | Cho phép ghép tên cột khác mẫu và chỉ ra dòng bị lỗi trước bước sửa khóa. | Đo tỷ lệ tệp có thể nhập mà không cần mở phần mềm khác. Kiểm tra không làm mất câu hoặc ghép sai khóa. |
| 2 · Ôn sau 7 ngày | Cho người dùng đã đăng nhập chủ động chọn ôn lại trên cùng phiên bản ngân hàng. Tách lần làm đầu, luyện ngay và kiểm tra trễ. | So nhóm chỉ ôn câu sai với nhóm có tự đánh giá, cùng thời lượng và cùng bài kiểm tra trễ. Báo cả số bỏ cuộc và số câu đủ dữ liệu. Chưa gắn nhãn “đã thành thạo”. |
| 3 · OCR có bằng chứng | Đối chiếu ảnh cắt nguồn với văn bản và khóa dự kiến, yêu cầu duyệt khi không chắc. | Chia dữ liệu theo tài liệu gốc, tránh cùng một đề xuất hiện cả lúc tinh chỉnh và đánh giá. Đo riêng lỗi ghép nhầm khóa, giữ nhóm ngữ liệu, chất lượng dấu tiếng Việt và chi phí mỗi trang. |
| 4 · AI gợi ý | So sánh bộ quy tắc hiện tại với một mô hình gợi ý chỉ khi đã có dữ liệu tự nguyện và mục tiêu đo rõ. | Chỉ xem xét thay đổi khi có lợi ích lặp lại trên tập giữ riêng. Báo độ trễ, chi phí, sai lệch theo môn và khả năng quay về quy tắc khi thiếu dữ liệu. |

Không tự động thu thập đề, email hay câu trả lời từ người dùng thật cho các thử nghiệm này. Nếu mở nghiên cứu tự nguyện, cần thông báo rõ mục đích, quyền rút lại, thời hạn giữ dữ liệu và giới hạn truy cập trước khi thu thập.

## Cách trình bày khi phỏng vấn

Mở bản demo, chọn câu 2 và câu 3. Chỉ ra vì sao hai lượt có cùng đáp án vẫn khác thứ tự ôn. Mở tệp 5 dòng, sửa khóa câu 1 của đề 02 từ B thành C, nhập lại và kiểm tra cảnh báo thay đổi. Kết thúc bằng việc chạy bộ đối chiếu độc lập và nêu một tình huống chưa phát hiện được, chẳng hạn cùng một đáp án sai lặp nguyên văn ở mọi mã đề.
