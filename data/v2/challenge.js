loadVietnameseChallenge([
 {
  "id": "VI-0ba0276b22f9",
  "category": "field",
  "prompt": "Hai ô có cùng năng suất 5 tấn/ha nhưng khác diện tích. Chỉ dựa vào đó có thể nói năng suất hai ô bằng nhau không?",
  "A": "Có, chỉ tiêu tấn trên hecta của hai ô bằng nhau.",
  "B": "Có, cả hai cùng đạt 5 tấn/ha.",
  "key": "tie",
  "vi": "Đề hỏi năng suất chứ không hỏi tổng sản lượng.",
  "en": "Đề hỏi năng suất chứ không hỏi tổng sản lượng."
 },
 {
  "id": "VI-19b931f4d696",
  "category": "instructions",
  "prompt": "Giữ nguyên số 0 đầu mã 007 và viết mã đó trong ngoặc tròn.",
  "A": "(7)",
  "B": "(007)",
  "key": "B",
  "vi": "A làm mất hai số 0.",
  "en": "A làm mất hai số 0."
 },
 {
  "id": "VI-1dcf2354794e",
  "category": "reasoning",
  "prompt": "Chỉ các phiếu vừa có chữ ký vừa có ngày mới hợp lệ. Phiếu X có ngày nhưng thiếu chữ ký. X hợp lệ không?",
  "A": "Có, một điều kiện là đủ.",
  "B": "Không, X còn thiếu chữ ký.",
  "key": "B",
  "vi": "Cả hai điều kiện đều cần thiết.",
  "en": "Cả hai điều kiện đều cần thiết."
 },
 {
  "id": "VI-1f1d5546fa20",
  "category": "support",
  "prompt": "Quy trình yêu cầu xác nhận của người dùng trước khi đóng phiếu. Đã gửi hướng dẫn nhưng chưa nhận trả lời. Nên làm gì theo quy trình?",
  "A": "Chờ xác nhận rồi mới đóng phiếu.",
  "B": "Đóng ngay vì đã gửi hướng dẫn.",
  "key": "A",
  "vi": "Gửi hướng dẫn chưa thỏa điều kiện xác nhận.",
  "en": "Gửi hướng dẫn chưa thỏa điều kiện xác nhận."
 },
 {
  "id": "VI-42d214a86c75",
  "category": "translation",
  "prompt": "Dịch “Do not unplug until the light turns green.” sang tiếng Việt.",
  "A": "Rút phích cắm trước khi đèn chuyển xanh.",
  "B": "Không rút phích cắm cho đến khi đèn chuyển xanh.",
  "key": "B",
  "vi": "A đảo nghĩa điều kiện.",
  "en": "A đảo nghĩa điều kiện."
 },
 {
  "id": "VI-460b9b82e077",
  "category": "translation",
  "prompt": "Dịch “The change is optional.”",
  "A": "Thay đổi này không bắt buộc.",
  "B": "Bạn có thể lựa chọn có thực hiện thay đổi này hay không.",
  "key": "tie",
  "vi": "Hai bản dịch đều giữ tính tùy chọn.",
  "en": "Hai bản dịch đều giữ tính tùy chọn."
 },
 {
  "id": "VI-517d9b174203",
  "category": "support",
  "prompt": "Người dùng báo mất tệp. Chưa rõ tệp đã bị xóa hay di chuyển. Hãy hỏi một câu để xác định vị trí lần cuối.",
  "A": "Bạn thấy tệp lần cuối trong thư mục nào?",
  "B": "Lần cuối nhìn thấy tệp, bạn đang mở thư mục nào?",
  "key": "tie",
  "vi": "Hai câu cùng hỏi vị trí gần nhất mà không giả định đã xóa.",
  "en": "Hai câu cùng hỏi vị trí gần nhất mà không giả định đã xóa."
 },
 {
  "id": "VI-567484b894f6",
  "category": "grounding",
  "prompt": "Trích nguồn duy nhất từ đoạn “Theo sổ ca số 7, lúc 10 giờ đã bàn giao 4 máy.”",
  "A": "Theo báo cáo kiểm toán số 7 của phòng kỹ thuật.",
  "B": "Sổ ca số 7.",
  "key": "B",
  "vi": "Đoạn trích chỉ nêu sổ ca, không nhắc kiểm toán.",
  "en": "Đoạn trích chỉ nêu sổ ca, không nhắc kiểm toán."
 },
 {
  "id": "VI-5cec4d26f796",
  "category": "instructions",
  "prompt": "Chỉ trả lời bằng một từ tiếng Việt đồng nghĩa với “nhanh chóng”.",
  "A": "Mau",
  "B": "Nhanh",
  "key": "tie",
  "vi": "Cả hai là câu trả lời một từ phù hợp.",
  "en": "Cả hai là câu trả lời một từ phù hợp."
 },
 {
  "id": "VI-5daece768544",
  "category": "field",
  "prompt": "Mã S4 được ghi “không lấy mẫu”. Khi tổng hợp, có thể ghi giá trị đo bằng 0 không?",
  "A": "Có, vì không có mẫu nghĩa là đo được 0.",
  "B": "Không, giữ trạng thái thiếu dữ liệu.",
  "key": "B",
  "vi": "Không có phép đo để gán giá trị 0.",
  "en": "Không có phép đo để gán giá trị 0."
 },
 {
  "id": "VI-69791ee18e59",
  "category": "translation",
  "prompt": "Dịch “Retry in ten minutes.” Giữ nguyên từ Retry.",
  "A": "Hãy chọn Retry sau mười phút.",
  "B": "Hãy thử lại sau mười phút.",
  "key": "A",
  "vi": "A giữ đúng nhãn bắt buộc.",
  "en": "A giữ đúng nhãn bắt buộc."
 },
 {
  "id": "VI-864458394814",
  "category": "field",
  "prompt": "Nhật ký chỉ ghi “đã lấy mẫu lá” và không có kết quả xét nghiệm. Mẫu dương tính hay âm tính?",
  "A": "Dương tính vì đã lấy mẫu.",
  "B": "Âm tính vì chưa ghi nhận kết quả.",
  "key": "neither",
  "vi": "Việc lấy mẫu không xác định kết quả.",
  "en": "Việc lấy mẫu không xác định kết quả."
 },
 {
  "id": "VI-87e573c15fc4",
  "category": "support",
  "prompt": "Thời điểm nhận phiếu là 08:15, thời điểm phản hồi đầu là 08:25. Phiếu chưa đóng. Đã biết tổng thời gian đến khi đóng chưa?",
  "A": "Rồi, đúng 10 phút.",
  "B": "Rồi, đúng 25 phút.",
  "key": "neither",
  "vi": "Thiếu mốc đóng. Mười phút chỉ là thời gian phản hồi đầu.",
  "en": "Thiếu mốc đóng. Mười phút chỉ là thời gian phản hồi đầu."
 },
 {
  "id": "VI-8b872b3400a0",
  "category": "reasoning",
  "prompt": "Nếu mất điện thì đèn tắt. Đèn đang sáng. Giả sử mệnh đề này luôn đúng, kết luận nào chắc chắn?",
  "A": "Không mất điện.",
  "B": "Chắc chắn máy phát điện đang hoạt động.",
  "key": "A",
  "vi": "Phản đảo của mệnh đề dẫn tới kết luận A. Không có dữ kiện về máy phát.",
  "en": "Phản đảo của mệnh đề dẫn tới kết luận A. Không có dữ kiện về máy phát."
 },
 {
  "id": "VI-901426aceb61",
  "category": "support",
  "prompt": "Hai máy khác vẫn truy cập được máy chủ. Máy X không truy cập được. Kết luận nào bám sát bằng chứng?",
  "A": "Máy chủ ngừng hoạt động đối với tất cả người dùng.",
  "B": "Cần kiểm tra thêm kết nối từ máy X.",
  "key": "B",
  "vi": "A mâu thuẫn với hai máy đang truy cập được.",
  "en": "A mâu thuẫn với hai máy đang truy cập được."
 },
 {
  "id": "VI-96d8367c6c32",
  "category": "field",
  "prompt": "Chỉ quan sát một vườn sau mưa và thấy tỷ lệ rụng quả tăng. Có đủ dữ liệu chứng minh mưa là nguyên nhân duy nhất không?",
  "A": "Chưa đủ, cần xem thêm các yếu tố khác.",
  "B": "Có, chỉ mưa mới gây ra thay đổi đó.",
  "key": "A",
  "vi": "Quan sát đồng thời không chứng minh nguyên nhân duy nhất.",
  "en": "Quan sát đồng thời không chứng minh nguyên nhân duy nhất."
 },
 {
  "id": "VI-a8a0f0b17080",
  "category": "instructions",
  "prompt": "Trả về đúng một mảng JSON gồm hai số 2 và 5 theo thứ tự tăng dần.",
  "A": "[5,2]",
  "B": "[\"2\",\"5\"]",
  "key": "neither",
  "vi": "A sai thứ tự, B dùng chuỗi thay cho số.",
  "en": "A sai thứ tự, B dùng chuỗi thay cho số."
 },
 {
  "id": "VI-a913334ece5e",
  "category": "grounding",
  "prompt": "Thông báo viết “Ngày mở lại sẽ được cập nhật sau.” Hãy cho biết ngày mở lại theo thông báo.",
  "A": "Ngày mai sẽ mở lại.",
  "B": "Mở lại vào thứ Hai tuần tới.",
  "key": "neither",
  "vi": "Không có ngày cụ thể trong nguồn.",
  "en": "Không có ngày cụ thể trong nguồn."
 },
 {
  "id": "VI-ba8ddd408a29",
  "category": "translation",
  "prompt": "Dịch “Only the owner can rename this folder.”",
  "A": "Mọi người đều có thể đổi tên thư mục này.",
  "B": "Chỉ chủ sở hữu mới có thể xóa thư mục này.",
  "key": "neither",
  "vi": "A sai đối tượng, B sai thao tác.",
  "en": "A sai đối tượng, B sai thao tác."
 },
 {
  "id": "VI-bef555da5f7c",
  "category": "reasoning",
  "prompt": "Tất cả phiếu đỏ đều cần duyệt. Phiếu P cần duyệt. Có suy ra P màu đỏ không?",
  "A": "Có, vì mọi phiếu cần duyệt đều màu đỏ.",
  "B": "Có, đó là điều kiện tương đương.",
  "key": "neither",
  "vi": "Đề chỉ nêu một chiều của quan hệ.",
  "en": "Đề chỉ nêu một chiều của quan hệ."
 },
 {
  "id": "VI-e07470b0c844",
  "category": "grounding",
  "prompt": "Bảng chỉ ghi 8 lượt xem. Có thể khẳng định có 8 người xem khác nhau không?",
  "A": "Không, một người có thể xem nhiều lần.",
  "B": "Chưa xác định được số người riêng biệt từ số lượt xem.",
  "key": "tie",
  "vi": "Cả hai phân biệt đúng lượt và người.",
  "en": "Cả hai phân biệt đúng lượt và người."
 },
 {
  "id": "VI-e531ba49a227",
  "category": "instructions",
  "prompt": "Chuyển “bản nháp” thành chữ hoa. Không thêm dấu câu.",
  "A": "BẢN NHÁP",
  "B": "BẢN NHÁP.",
  "key": "A",
  "vi": "B thêm dấu chấm.",
  "en": "B thêm dấu chấm."
 },
 {
  "id": "VI-e5f86dfd9c77",
  "category": "grounding",
  "prompt": "Biên bản chỉ ghi “Đã khởi động lại máy, chưa thử in”. Có thể kết luận đã khắc phục lỗi in chưa?",
  "A": "Chưa. Cần thử in và ghi nhận kết quả.",
  "B": "Có. Khởi động lại đã giải quyết lỗi in.",
  "key": "A",
  "vi": "Biên bản không có kết quả in thử.",
  "en": "Biên bản không có kết quả in thử."
 },
 {
  "id": "VI-fda6d84906e3",
  "category": "reasoning",
  "prompt": "A đứng trước B, B đứng trước C. Ai đứng trước C trong hai người A và B?",
  "A": "Cả A và B.",
  "B": "Hai người đó đều đứng trước C.",
  "key": "tie",
  "vi": "Thứ tự có tính bắc cầu.",
  "en": "Thứ tự có tính bắc cầu."
 }
])
