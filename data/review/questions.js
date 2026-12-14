const questions = [
  {
    "domain": "field",
    "prompt": "Hai ô có cùng năng suất 5 tấn/ha nhưng khác diện tích. Chỉ dựa vào đó có thể nói năng suất hai ô bằng nhau không?",
    "A": "Có, chỉ tiêu tấn trên hecta của hai ô bằng nhau.",
    "B": "Có, cả hai cùng đạt 5 tấn/ha.",
    "id": "VI-0ba0276b22f9"
  },
  {
    "domain": "instructions",
    "prompt": "Giữ nguyên số 0 đầu mã 007 và viết mã đó trong ngoặc tròn.",
    "A": "(7)",
    "B": "(007)",
    "id": "VI-19b931f4d696"
  },
  {
    "domain": "reasoning",
    "prompt": "Chỉ các phiếu vừa có chữ ký vừa có ngày mới hợp lệ. Phiếu X có ngày nhưng thiếu chữ ký. X hợp lệ không?",
    "A": "Có, một điều kiện là đủ.",
    "B": "Không, X còn thiếu chữ ký.",
    "id": "VI-1dcf2354794e"
  },
  {
    "domain": "support",
    "prompt": "Quy trình yêu cầu xác nhận của người dùng trước khi đóng phiếu. Đã gửi hướng dẫn nhưng chưa nhận trả lời. Nên làm gì theo quy trình?",
    "A": "Chờ xác nhận rồi mới đóng phiếu.",
    "B": "Đóng ngay vì đã gửi hướng dẫn.",
    "id": "VI-1f1d5546fa20"
  },
  {
    "domain": "translation",
    "prompt": "Dịch “Do not unplug until the light turns green.” sang tiếng Việt.",
    "A": "Rút phích cắm trước khi đèn chuyển xanh.",
    "B": "Không rút phích cắm cho đến khi đèn chuyển xanh.",
    "id": "VI-42d214a86c75"
  },
  {
    "domain": "translation",
    "prompt": "Dịch “The change is optional.”",
    "A": "Thay đổi này không bắt buộc.",
    "B": "Bạn có thể lựa chọn có thực hiện thay đổi này hay không.",
    "id": "VI-460b9b82e077"
  },
  {
    "domain": "support",
    "prompt": "Người dùng báo mất tệp. Chưa rõ tệp đã bị xóa hay di chuyển. Hãy hỏi một câu để xác định vị trí lần cuối.",
    "A": "Bạn thấy tệp lần cuối trong thư mục nào?",
    "B": "Lần cuối nhìn thấy tệp, bạn đang mở thư mục nào?",
    "id": "VI-517d9b174203"
  },
  {
    "domain": "grounding",
    "prompt": "Trích nguồn duy nhất từ đoạn “Theo sổ ca số 7, lúc 10 giờ đã bàn giao 4 máy.”",
    "A": "Theo báo cáo kiểm toán số 7 của phòng kỹ thuật.",
    "B": "Sổ ca số 7.",
    "id": "VI-567484b894f6"
  },
  {
    "domain": "instructions",
    "prompt": "Chỉ trả lời bằng một từ tiếng Việt đồng nghĩa với “nhanh chóng”.",
    "A": "Mau",
    "B": "Nhanh",
    "id": "VI-5cec4d26f796"
  },
  {
    "domain": "field",
    "prompt": "Mã S4 được ghi “không lấy mẫu”. Khi tổng hợp, có thể ghi giá trị đo bằng 0 không?",
    "A": "Có, vì không có mẫu nghĩa là đo được 0.",
    "B": "Không, giữ trạng thái thiếu dữ liệu.",
    "id": "VI-5daece768544"
  },
  {
    "domain": "translation",
    "prompt": "Dịch “Retry in ten minutes.” Giữ nguyên từ Retry.",
    "A": "Hãy chọn Retry sau mười phút.",
    "B": "Hãy thử lại sau mười phút.",
    "id": "VI-69791ee18e59"
  },
  {
    "domain": "field",
    "prompt": "Nhật ký chỉ ghi “đã lấy mẫu lá” và không có kết quả xét nghiệm. Mẫu dương tính hay âm tính?",
    "A": "Dương tính vì đã lấy mẫu.",
    "B": "Âm tính vì chưa ghi nhận kết quả.",
    "id": "VI-864458394814"
  },
  {
    "domain": "support",
    "prompt": "Thời điểm nhận phiếu là 08:15, thời điểm phản hồi đầu là 08:25. Phiếu chưa đóng. Đã biết tổng thời gian đến khi đóng chưa?",
    "A": "Rồi, đúng 10 phút.",
    "B": "Rồi, đúng 25 phút.",
    "id": "VI-87e573c15fc4"
  },
  {
    "domain": "reasoning",
    "prompt": "Nếu mất điện thì đèn tắt. Đèn đang sáng. Giả sử mệnh đề này luôn đúng, kết luận nào chắc chắn?",
    "A": "Không mất điện.",
    "B": "Chắc chắn máy phát điện đang hoạt động.",
    "id": "VI-8b872b3400a0"
  },
  {
    "domain": "support",
    "prompt": "Hai máy khác vẫn truy cập được máy chủ. Máy X không truy cập được. Kết luận nào bám sát bằng chứng?",
    "A": "Máy chủ ngừng hoạt động đối với tất cả người dùng.",
    "B": "Cần kiểm tra thêm kết nối từ máy X.",
    "id": "VI-901426aceb61"
  },
  {
    "domain": "field",
    "prompt": "Chỉ quan sát một vườn sau mưa và thấy tỷ lệ rụng quả tăng. Có đủ dữ liệu chứng minh mưa là nguyên nhân duy nhất không?",
    "A": "Chưa đủ, cần xem thêm các yếu tố khác.",
    "B": "Có, chỉ mưa mới gây ra thay đổi đó.",
    "id": "VI-96d8367c6c32"
  },
  {
    "domain": "instructions",
    "prompt": "Trả về đúng một mảng JSON gồm hai số 2 và 5 theo thứ tự tăng dần.",
    "A": "[5,2]",
    "B": "[\"2\",\"5\"]",
    "id": "VI-a8a0f0b17080"
  },
  {
    "domain": "grounding",
    "prompt": "Thông báo viết “Ngày mở lại sẽ được cập nhật sau.” Hãy cho biết ngày mở lại theo thông báo.",
    "A": "Ngày mai sẽ mở lại.",
    "B": "Mở lại vào thứ Hai tuần tới.",
    "id": "VI-a913334ece5e"
  },
  {
    "domain": "translation",
    "prompt": "Dịch “Only the owner can rename this folder.”",
    "A": "Mọi người đều có thể đổi tên thư mục này.",
    "B": "Chỉ chủ sở hữu mới có thể xóa thư mục này.",
    "id": "VI-ba8ddd408a29"
  },
  {
    "domain": "reasoning",
    "prompt": "Tất cả phiếu đỏ đều cần duyệt. Phiếu P cần duyệt. Có suy ra P màu đỏ không?",
    "A": "Có, vì mọi phiếu cần duyệt đều màu đỏ.",
    "B": "Có, đó là điều kiện tương đương.",
    "id": "VI-bef555da5f7c"
  },
  {
    "domain": "grounding",
    "prompt": "Bảng chỉ ghi 8 lượt xem. Có thể khẳng định có 8 người xem khác nhau không?",
    "A": "Không, một người có thể xem nhiều lần.",
    "B": "Chưa xác định được số người riêng biệt từ số lượt xem.",
    "id": "VI-e07470b0c844"
  },
  {
    "domain": "instructions",
    "prompt": "Chuyển “bản nháp” thành chữ hoa. Không thêm dấu câu.",
    "A": "BẢN NHÁP",
    "B": "BẢN NHÁP.",
    "id": "VI-e531ba49a227"
  },
  {
    "domain": "grounding",
    "prompt": "Biên bản chỉ ghi “Đã khởi động lại máy, chưa thử in”. Có thể kết luận đã khắc phục lỗi in chưa?",
    "A": "Chưa. Cần thử in và ghi nhận kết quả.",
    "B": "Có. Khởi động lại đã giải quyết lỗi in.",
    "id": "VI-e5f86dfd9c77"
  },
  {
    "domain": "reasoning",
    "prompt": "A đứng trước B, B đứng trước C. Ai đứng trước C trong hai người A và B?",
    "A": "Cả A và B.",
    "B": "Hai người đó đều đứng trước C.",
    "id": "VI-fda6d84906e3"
  }
]
