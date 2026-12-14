# Data Hub 2.1 · Human validation

[Trang theo dõi](https://kaivo.info.vn/data/review/) · [Phiếu 1](https://kaivo.info.vn/data/review/?role=1) · [Phiếu 2](https://kaivo.info.vn/data/review/?role=2)

## Phạm vi

24 câu từ vi/challenge.jsonl của [bộ 2.0](../v2/). questions.js giữ nguyên mã, thứ tự và nội dung. Trang chấm không tải khóa nhãn. Khóa gốc công khai nên cần chọn người chưa xem lời giải. Chưa có đợt thẩm định nào được công bố. Không suy rộng cho các tập khác.

## Quy trình

1. Mời hai người đọc tiếng Việt, mỗi người mở liên kết của một vai trò. Cả hai chấm riêng trên cùng phiên bản, không trao đổi trước, không tra nhãn. Mỗi câu chọn phản hồi đúng theo bằng chứng và ràng buộc của đề. Chọn cả hai đúng khi hai câu cùng đáp ứng, cả hai sai khi không câu nào đáp ứng. Viết căn cứ ngắn, không ghi thông tin riêng tư. Lưu tệp JSON trước khi rời trang.
2. Nhận hai phiếu qua kênh riêng. Xác nhận người chấm và điều kiện độc lập bên ngoài ứng dụng. Mã phiên phân biệt tệp, không chứng minh danh tính. Dùng đúng hai tệp 2.1, không dùng JSONL của chế độ luyện tập.
3. Mở trang theo dõi, đối chiếu. Tệp vi24-summary.json chỉ chứa thông tin phiên bản và số tổng hợp trước phân xử. Hàng là người 1, cột là người 2, thứ tự A, B, tie, neither. Sau quy đổi X/Y, p là tỷ lệ trùng và e là tổng tích các tỷ lệ biên tương ứng. Cohen κ = (p − e)/(1 − e). Nếu e = 1, ghi null. Mẫu nhỏ, không diễn giải κ như độ chính xác.
4. Nhờ người thứ ba đọc từng câu bất đồng, chọn kết luận và ghi căn cứ. Nếu chưa thể kết luận, giữ trạng thái chờ và đề nghị sửa đề trong phiên bản sau. Lưu vi24-private.json ở nơi hạn chế truy cập. Nhãn cùng chọn được giữ nguyên. Lưu hồ sơ trước khi đổi tệp hay tải lại.
5. Xem lại cả các câu đồng thuận. Đối chiếu decisions theo id với keys/challenge-vi.jsonl. Trước khi công bố, xác nhận nguồn, sự đồng ý, phạm vi và ngày chấm. Chỉ công bố thống kê tổng hợp cùng phương pháp, giới hạn và nhật ký sửa nhãn đã bỏ thông tin cá nhân. Lưu phiên bản mới riêng. Không ghi đè bộ 2.0.

Các kiểm thử tự động dùng phiếu mô phỏng trong trình duyệt riêng. Không đưa kết quả kiểm thử vào thống kê người thật.
