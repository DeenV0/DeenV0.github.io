const bank = [
  {
    "id": "IT-001",
    "category": "tickets",
    "prompt": "Nhật ký có bốn dòng mang mã T01, T02, T02, T03. Có bao nhiêu ticket khác nhau? Giải thích trong một câu.",
    "A": "Có 3 ticket vì chỉ tính một lần cho mỗi mã T01, T02 và T03.",
    "B": "Có 4 ticket vì mỗi dòng là một yêu cầu khác nhau.",
    "key": "A",
    "en": "T02 appears twice. Counting rows overstates the number of tickets.",
    "vi": "T02 xuất hiện hai lần. Đếm số dòng sẽ tính dư một ticket."
  },
  {
    "id": "IT-002",
    "category": "support",
    "prompt": "Một người không in được, đồng nghiệp vẫn in bình thường. Hãy chọn bước kiểm tra đầu tiên.",
    "A": "Thay máy in ngay vì phần cứng đã hỏng.",
    "B": "Kiểm tra máy in được chọn và hàng đợi trên máy bị lỗi trước.",
    "key": "B",
    "en": "Other users can print. A local check is a lower-impact first step.",
    "vi": "Đồng nghiệp vẫn in được. Kiểm tra máy người dùng trước sẽ ít ảnh hưởng hơn."
  },
  {
    "id": "IT-003",
    "category": "translation",
    "prompt": "Dịch sang tiếng Việt và giữ nguyên mức độ chắc chắn: The app may restart.",
    "A": "Ứng dụng chắc chắn sẽ khởi động lại.",
    "B": "Ứng dụng không thể khởi động lại.",
    "key": "neither",
    "en": "Both lose the uncertainty in “may”. Use “Ứng dụng có thể khởi động lại.”",
    "vi": "Cả hai làm mất sắc thái phỏng đoán. Dịch đúng là “Ứng dụng có thể khởi động lại.”"
  },
  {
    "id": "IT-004",
    "category": "python",
    "prompt": "Với xs = [0, '', 2], hãy loại đúng chuỗi rỗng, giữ lại số 0.",
    "A": "[x for x in xs if x != '']",
    "B": "list(filter(lambda x: x != '', xs))",
    "key": "tie",
    "en": "Both compare explicitly with the empty string and retain zero.",
    "vi": "Hai cách đều so sánh trực tiếp với chuỗi rỗng và giữ số 0."
  },
  {
    "id": "IT-005",
    "category": "support",
    "prompt": "Người dùng báo “không vào được ứng dụng”. Chưa có ảnh hay mã lỗi. Nên hỏi gì?",
    "A": "Bạn có thể chép thông báo lỗi và cho biết bước nào bị dừng không? Hãy ẩn thông tin cá nhân.",
    "B": "Tài khoản của bạn đã bị khóa. Hãy tạo tài khoản khác.",
    "key": "A",
    "en": "B asserts a cause without evidence. A asks for reproducible details.",
    "vi": "B kết luận khi chưa có dữ kiện. A hỏi thêm thông tin để tái hiện lỗi."
  },
  {
    "id": "IT-006",
    "category": "translation",
    "prompt": "Dịch “Click Retry to continue” và giữ nguyên tên nút Retry.",
    "A": "Nhấn Thử lại để tiếp tục.",
    "B": "Nhấn Retry để tiếp tục.",
    "key": "B",
    "en": "A translates the button label despite an explicit constraint.",
    "vi": "A dịch cả tên nút trái với yêu cầu."
  },
  {
    "id": "IT-007",
    "category": "tickets",
    "prompt": "T1 mở 08:00, đóng 09:00 rồi mở lại 09:20. T2 đóng 09:10. Lúc 09:30 còn bao nhiêu ticket mở?",
    "A": "Không còn vì cả hai đều có sự kiện đóng.",
    "B": "Còn hai vì mỗi mã từng xuất hiện trong nhật ký.",
    "key": "neither",
    "en": "Use the latest event per ID. Only T1 remains open.",
    "vi": "Lấy sự kiện cuối mỗi mã. Chỉ T1 còn mở."
  },
  {
    "id": "IT-008",
    "category": "python",
    "prompt": "Cho d = {'n': 0}. Biểu thức nào trả về 0 nếu khóa tồn tại và chỉ dùng 9 khi khóa n vắng mặt?",
    "A": "d.get('n', 9)",
    "B": "d.get('n') or 9",
    "key": "A",
    "en": "Zero is falsy, so B incorrectly returns 9.",
    "vi": "Số 0 có giá trị logic sai nên B trả về 9."
  },
  {
    "id": "IT-009",
    "category": "support",
    "prompt": "Viết thông báo dưới 15 từ cho việc bảo trì Wi-Fi từ 14:00 đến 14:30.",
    "A": "Bảo trì Wi-Fi từ 14:00 đến 14:30.",
    "B": "Wi-Fi được bảo trì trong khoảng 14:00–14:30.",
    "key": "tie",
    "en": "Both preserve the service, time range and word limit.",
    "vi": "Cả hai giữ đúng dịch vụ, thời gian và giới hạn từ."
  },
  {
    "id": "IT-010",
    "category": "translation",
    "prompt": "Dịch “Do not unplug the device until the update finishes.”",
    "A": "Rút thiết bị trước khi cập nhật xong.",
    "B": "Không rút thiết bị cho đến khi cập nhật hoàn tất.",
    "key": "B",
    "en": "A reverses the instruction and could interrupt the update.",
    "vi": "A đảo ngược chỉ dẫn và có thể làm gián đoạn cập nhật."
  },
  {
    "id": "IT-011",
    "category": "python",
    "prompt": "Trong Python, list(range(2, 8, 2)) cho kết quả nào?",
    "A": "[2, 4, 6, 8]",
    "B": "[2, 4, 6]",
    "key": "B",
    "en": "The upper bound is excluded.",
    "vi": "Cận trên 8 không được lấy."
  },
  {
    "id": "IT-012",
    "category": "support",
    "prompt": "Người dùng gửi yêu cầu khôi phục tệp. Chưa rõ tên tệp hay thời điểm bị mất. Đâu là phản hồi phù hợp?",
    "A": "Cho tôi biết tên tệp, vị trí và lần cuối nhìn thấy tệp để kiểm tra bản sao lưu.",
    "B": "Tôi đảm bảo khôi phục đủ mọi tệp trong 5 phút.",
    "key": "A",
    "en": "B promises a result before confirming any recoverable copy.",
    "vi": "B cam kết kết quả khi chưa xác minh có bản sao khôi phục được."
  },
  {
    "id": "IT-013",
    "category": "tickets",
    "prompt": "Ba ticket mất 2, 7, 18 phút. Trung vị là bao nhiêu?",
    "A": "7",
    "B": "9.0",
    "key": "A",
    "en": "Middle value after sorting → 7.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 7."
  },
  {
    "id": "IT-014",
    "category": "tickets",
    "prompt": "Đầu ca có 7 ticket mở, nhận thêm 18, đóng 2. Cuối ca còn bao nhiêu?",
    "A": "25",
    "B": "23",
    "key": "B",
    "en": "7 + 18 − 2 → 23.",
    "vi": "7 + 18 − 2 → 23."
  },
  {
    "id": "IT-015",
    "category": "tickets",
    "prompt": "Ticket mở 08:52, đóng 09:10 cùng ngày. Tổng số phút?",
    "A": "78",
    "B": "18",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 18.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 18."
  },
  {
    "id": "IT-016",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [7, 18, 7, 2] phút. Có bao nhiêu ticket vượt quá 7 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 18 is strictly greater than 7 → 1.",
    "vi": "Chỉ 18 lớn hơn hẳn 7 → 1."
  },
  {
    "id": "IT-017",
    "category": "python",
    "prompt": "Python trả về gì cho [7, 18, 7, 2][1:3]?",
    "A": "[18, 7]",
    "B": "[18, 7, 2]",
    "key": "A",
    "en": "Stop index 3 is excluded → [18, 7].",
    "vi": "Không lấy chỉ số 3 → [18, 7]."
  },
  {
    "id": "IT-018",
    "category": "python",
    "prompt": "Trong Python, divmod(18, 7) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-019",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([7, 18, 7, 2]))?",
    "A": "[2, 7, 18]",
    "B": "[2, 7, 7, 18]",
    "key": "A",
    "en": "The set removes duplicates → [2, 7, 18].",
    "vi": "Tập hợp loại phần tử lặp → [2, 7, 18]."
  },
  {
    "id": "IT-020",
    "category": "support",
    "prompt": "Còn 18 GB trống. Cần giữ lại 2 GB. Lưu được tối đa bao nhiêu tệp 7 GB?",
    "A": "2",
    "B": "3",
    "key": "A",
    "en": "Floor of (18 − 2) / 7 → 2.",
    "vi": "Lấy phần nguyên của (18 − 2) / 7 → 2."
  },
  {
    "id": "IT-021",
    "category": "tickets",
    "prompt": "Ba ticket mất 3, 9, 22 phút. Trung vị là bao nhiêu?",
    "A": "9",
    "B": "11.33",
    "key": "A",
    "en": "Middle value after sorting → 9.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 9."
  },
  {
    "id": "IT-022",
    "category": "tickets",
    "prompt": "Đầu ca có 9 ticket mở, nhận thêm 22, đóng 3. Cuối ca còn bao nhiêu?",
    "A": "31",
    "B": "28",
    "key": "B",
    "en": "9 + 22 − 3 → 28.",
    "vi": "9 + 22 − 3 → 28."
  },
  {
    "id": "IT-023",
    "category": "tickets",
    "prompt": "Ticket mở 09:52, đóng 10:14 cùng ngày. Tổng số phút?",
    "A": "82",
    "B": "22",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 22.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 22."
  },
  {
    "id": "IT-024",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [22, 9, 3, 9] phút. Có bao nhiêu ticket vượt quá 9 phút?",
    "A": "1",
    "B": "3",
    "key": "A",
    "en": "Only 22 is strictly greater than 9 → 1.",
    "vi": "Chỉ 22 lớn hơn hẳn 9 → 1."
  },
  {
    "id": "IT-025",
    "category": "python",
    "prompt": "Python trả về gì cho [22, 9, 3, 9][1:3]?",
    "A": "[9, 3, 9]",
    "B": "[9, 3]",
    "key": "B",
    "en": "Stop index 3 is excluded → [9, 3].",
    "vi": "Không lấy chỉ số 3 → [9, 3]."
  },
  {
    "id": "IT-026",
    "category": "python",
    "prompt": "Trong Python, divmod(22, 9) bằng bao nhiêu?",
    "A": "(4, 2)",
    "B": "(2, 4)",
    "key": "B",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-027",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([22, 9, 3, 9]))?",
    "A": "[3, 9, 9, 22]",
    "B": "[3, 9, 22]",
    "key": "B",
    "en": "The set removes duplicates → [3, 9, 22].",
    "vi": "Tập hợp loại phần tử lặp → [3, 9, 22]."
  },
  {
    "id": "IT-028",
    "category": "support",
    "prompt": "Còn 22 GB trống. Cần giữ lại 3 GB. Lưu được tối đa bao nhiêu tệp 9 GB?",
    "A": "3",
    "B": "2",
    "key": "B",
    "en": "Floor of (22 − 3) / 9 → 2.",
    "vi": "Lấy phần nguyên của (22 − 3) / 9 → 2."
  },
  {
    "id": "IT-029",
    "category": "tickets",
    "prompt": "Ba ticket mất 4, 11, 26 phút. Trung vị là bao nhiêu?",
    "A": "13.67",
    "B": "11",
    "key": "B",
    "en": "Middle value after sorting → 11.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 11."
  },
  {
    "id": "IT-030",
    "category": "tickets",
    "prompt": "Đầu ca có 11 ticket mở, nhận thêm 26, đóng 4. Cuối ca còn bao nhiêu?",
    "A": "33",
    "B": "37",
    "key": "A",
    "en": "11 + 26 − 4 → 33.",
    "vi": "11 + 26 − 4 → 33."
  },
  {
    "id": "IT-031",
    "category": "tickets",
    "prompt": "Ticket mở 10:52, đóng 11:18 cùng ngày. Tổng số phút?",
    "A": "86",
    "B": "26",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 26.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 26."
  },
  {
    "id": "IT-032",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [11, 4, 11, 26] phút. Có bao nhiêu ticket vượt quá 11 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 26 is strictly greater than 11 → 1.",
    "vi": "Chỉ 26 lớn hơn hẳn 11 → 1."
  },
  {
    "id": "IT-033",
    "category": "python",
    "prompt": "Python trả về gì cho [11, 4, 11, 26][1:3]?",
    "A": "[4, 11, 26]",
    "B": "[4, 11]",
    "key": "B",
    "en": "Stop index 3 is excluded → [4, 11].",
    "vi": "Không lấy chỉ số 3 → [4, 11]."
  },
  {
    "id": "IT-034",
    "category": "python",
    "prompt": "Trong Python, divmod(26, 11) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-035",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([11, 4, 11, 26]))?",
    "A": "[4, 11, 11, 26]",
    "B": "[4, 11, 26]",
    "key": "B",
    "en": "The set removes duplicates → [4, 11, 26].",
    "vi": "Tập hợp loại phần tử lặp → [4, 11, 26]."
  },
  {
    "id": "IT-036",
    "category": "support",
    "prompt": "Còn 26 GB trống. Cần giữ lại 4 GB. Lưu được tối đa bao nhiêu tệp 11 GB?",
    "A": "2",
    "B": "3",
    "key": "A",
    "en": "Floor of (26 − 4) / 11 → 2.",
    "vi": "Lấy phần nguyên của (26 − 4) / 11 → 2."
  },
  {
    "id": "IT-037",
    "category": "tickets",
    "prompt": "Ba ticket mất 5, 13, 30 phút. Trung vị là bao nhiêu?",
    "A": "16.0",
    "B": "13",
    "key": "B",
    "en": "Middle value after sorting → 13.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 13."
  },
  {
    "id": "IT-038",
    "category": "tickets",
    "prompt": "Đầu ca có 13 ticket mở, nhận thêm 30, đóng 5. Cuối ca còn bao nhiêu?",
    "A": "38",
    "B": "43",
    "key": "A",
    "en": "13 + 30 − 5 → 38.",
    "vi": "13 + 30 − 5 → 38."
  },
  {
    "id": "IT-039",
    "category": "tickets",
    "prompt": "Ticket mở 11:52, đóng 12:22 cùng ngày. Tổng số phút?",
    "A": "90",
    "B": "30",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 30.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 30."
  },
  {
    "id": "IT-040",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [5, 30, 13, 13] phút. Có bao nhiêu ticket vượt quá 13 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 30 is strictly greater than 13 → 1.",
    "vi": "Chỉ 30 lớn hơn hẳn 13 → 1."
  },
  {
    "id": "IT-041",
    "category": "python",
    "prompt": "Python trả về gì cho [5, 30, 13, 13][1:3]?",
    "A": "[30, 13]",
    "B": "[30, 13, 13]",
    "key": "A",
    "en": "Stop index 3 is excluded → [30, 13].",
    "vi": "Không lấy chỉ số 3 → [30, 13]."
  },
  {
    "id": "IT-042",
    "category": "python",
    "prompt": "Trong Python, divmod(30, 13) bằng bao nhiêu?",
    "A": "(4, 2)",
    "B": "(2, 4)",
    "key": "B",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-043",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([5, 30, 13, 13]))?",
    "A": "[5, 13, 13, 30]",
    "B": "[5, 13, 30]",
    "key": "B",
    "en": "The set removes duplicates → [5, 13, 30].",
    "vi": "Tập hợp loại phần tử lặp → [5, 13, 30]."
  },
  {
    "id": "IT-044",
    "category": "support",
    "prompt": "Còn 30 GB trống. Cần giữ lại 5 GB. Lưu được tối đa bao nhiêu tệp 13 GB?",
    "A": "2",
    "B": "1",
    "key": "B",
    "en": "Floor of (30 − 5) / 13 → 1.",
    "vi": "Lấy phần nguyên của (30 − 5) / 13 → 1."
  },
  {
    "id": "IT-045",
    "category": "tickets",
    "prompt": "Ba ticket mất 6, 15, 34 phút. Trung vị là bao nhiêu?",
    "A": "15",
    "B": "18.33",
    "key": "A",
    "en": "Middle value after sorting → 15.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 15."
  },
  {
    "id": "IT-046",
    "category": "tickets",
    "prompt": "Đầu ca có 15 ticket mở, nhận thêm 34, đóng 6. Cuối ca còn bao nhiêu?",
    "A": "43",
    "B": "49",
    "key": "A",
    "en": "15 + 34 − 6 → 43.",
    "vi": "15 + 34 − 6 → 43."
  },
  {
    "id": "IT-047",
    "category": "tickets",
    "prompt": "Ticket mở 12:52, đóng 13:26 cùng ngày. Tổng số phút?",
    "A": "34",
    "B": "94",
    "key": "A",
    "en": "Subtract start from end, including the hour change → 34.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 34."
  },
  {
    "id": "IT-048",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [6, 34, 15, 15] phút. Có bao nhiêu ticket vượt quá 15 phút?",
    "A": "1",
    "B": "3",
    "key": "A",
    "en": "Only 34 is strictly greater than 15 → 1.",
    "vi": "Chỉ 34 lớn hơn hẳn 15 → 1."
  },
  {
    "id": "IT-049",
    "category": "python",
    "prompt": "Python trả về gì cho [6, 34, 15, 15][1:3]?",
    "A": "[34, 15]",
    "B": "[34, 15, 15]",
    "key": "A",
    "en": "Stop index 3 is excluded → [34, 15].",
    "vi": "Không lấy chỉ số 3 → [34, 15]."
  },
  {
    "id": "IT-050",
    "category": "python",
    "prompt": "Trong Python, divmod(34, 15) bằng bao nhiêu?",
    "A": "(4, 2)",
    "B": "(2, 4)",
    "key": "B",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-051",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([6, 34, 15, 15]))?",
    "A": "[6, 15, 15, 34]",
    "B": "[6, 15, 34]",
    "key": "B",
    "en": "The set removes duplicates → [6, 15, 34].",
    "vi": "Tập hợp loại phần tử lặp → [6, 15, 34]."
  },
  {
    "id": "IT-052",
    "category": "support",
    "prompt": "Còn 34 GB trống. Cần giữ lại 6 GB. Lưu được tối đa bao nhiêu tệp 15 GB?",
    "A": "1",
    "B": "2",
    "key": "A",
    "en": "Floor of (34 − 6) / 15 → 1.",
    "vi": "Lấy phần nguyên của (34 − 6) / 15 → 1."
  },
  {
    "id": "IT-053",
    "category": "tickets",
    "prompt": "Ba ticket mất 7, 17, 38 phút. Trung vị là bao nhiêu?",
    "A": "20.67",
    "B": "17",
    "key": "B",
    "en": "Middle value after sorting → 17.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 17."
  },
  {
    "id": "IT-054",
    "category": "tickets",
    "prompt": "Đầu ca có 17 ticket mở, nhận thêm 38, đóng 7. Cuối ca còn bao nhiêu?",
    "A": "55",
    "B": "48",
    "key": "B",
    "en": "17 + 38 − 7 → 48.",
    "vi": "17 + 38 − 7 → 48."
  },
  {
    "id": "IT-055",
    "category": "tickets",
    "prompt": "Ticket mở 13:52, đóng 14:30 cùng ngày. Tổng số phút?",
    "A": "98",
    "B": "38",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 38.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 38."
  },
  {
    "id": "IT-056",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [17, 17, 7, 38] phút. Có bao nhiêu ticket vượt quá 17 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 38 is strictly greater than 17 → 1.",
    "vi": "Chỉ 38 lớn hơn hẳn 17 → 1."
  },
  {
    "id": "IT-057",
    "category": "python",
    "prompt": "Python trả về gì cho [17, 17, 7, 38][1:3]?",
    "A": "[17, 7, 38]",
    "B": "[17, 7]",
    "key": "B",
    "en": "Stop index 3 is excluded → [17, 7].",
    "vi": "Không lấy chỉ số 3 → [17, 7]."
  },
  {
    "id": "IT-058",
    "category": "python",
    "prompt": "Trong Python, divmod(38, 17) bằng bao nhiêu?",
    "A": "(4, 2)",
    "B": "(2, 4)",
    "key": "B",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-059",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([17, 17, 7, 38]))?",
    "A": "[7, 17, 17, 38]",
    "B": "[7, 17, 38]",
    "key": "B",
    "en": "The set removes duplicates → [7, 17, 38].",
    "vi": "Tập hợp loại phần tử lặp → [7, 17, 38]."
  },
  {
    "id": "IT-060",
    "category": "support",
    "prompt": "Còn 38 GB trống. Cần giữ lại 7 GB. Lưu được tối đa bao nhiêu tệp 17 GB?",
    "A": "2",
    "B": "1",
    "key": "B",
    "en": "Floor of (38 − 7) / 17 → 1.",
    "vi": "Lấy phần nguyên của (38 − 7) / 17 → 1."
  },
  {
    "id": "IT-061",
    "category": "tickets",
    "prompt": "Ba ticket mất 8, 19, 42 phút. Trung vị là bao nhiêu?",
    "A": "19",
    "B": "23.0",
    "key": "A",
    "en": "Middle value after sorting → 19.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 19."
  },
  {
    "id": "IT-062",
    "category": "tickets",
    "prompt": "Đầu ca có 19 ticket mở, nhận thêm 42, đóng 8. Cuối ca còn bao nhiêu?",
    "A": "53",
    "B": "61",
    "key": "A",
    "en": "19 + 42 − 8 → 53.",
    "vi": "19 + 42 − 8 → 53."
  },
  {
    "id": "IT-063",
    "category": "tickets",
    "prompt": "Ticket mở 14:52, đóng 15:34 cùng ngày. Tổng số phút?",
    "A": "42",
    "B": "102",
    "key": "A",
    "en": "Subtract start from end, including the hour change → 42.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 42."
  },
  {
    "id": "IT-064",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [8, 19, 42, 19] phút. Có bao nhiêu ticket vượt quá 19 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 42 is strictly greater than 19 → 1.",
    "vi": "Chỉ 42 lớn hơn hẳn 19 → 1."
  },
  {
    "id": "IT-065",
    "category": "python",
    "prompt": "Python trả về gì cho [8, 19, 42, 19][1:3]?",
    "A": "[19, 42, 19]",
    "B": "[19, 42]",
    "key": "B",
    "en": "Stop index 3 is excluded → [19, 42].",
    "vi": "Không lấy chỉ số 3 → [19, 42]."
  },
  {
    "id": "IT-066",
    "category": "python",
    "prompt": "Trong Python, divmod(42, 19) bằng bao nhiêu?",
    "A": "(4, 2)",
    "B": "(2, 4)",
    "key": "B",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-067",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([8, 19, 42, 19]))?",
    "A": "[8, 19, 42]",
    "B": "[8, 19, 19, 42]",
    "key": "A",
    "en": "The set removes duplicates → [8, 19, 42].",
    "vi": "Tập hợp loại phần tử lặp → [8, 19, 42]."
  },
  {
    "id": "IT-068",
    "category": "support",
    "prompt": "Còn 42 GB trống. Cần giữ lại 8 GB. Lưu được tối đa bao nhiêu tệp 19 GB?",
    "A": "2",
    "B": "1",
    "key": "B",
    "en": "Floor of (42 − 8) / 19 → 1.",
    "vi": "Lấy phần nguyên của (42 − 8) / 19 → 1."
  },
  {
    "id": "IT-069",
    "category": "tickets",
    "prompt": "Ba ticket mất 9, 21, 46 phút. Trung vị là bao nhiêu?",
    "A": "25.33",
    "B": "21",
    "key": "B",
    "en": "Middle value after sorting → 21.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 21."
  },
  {
    "id": "IT-070",
    "category": "tickets",
    "prompt": "Đầu ca có 21 ticket mở, nhận thêm 46, đóng 9. Cuối ca còn bao nhiêu?",
    "A": "58",
    "B": "67",
    "key": "A",
    "en": "21 + 46 − 9 → 58.",
    "vi": "21 + 46 − 9 → 58."
  },
  {
    "id": "IT-071",
    "category": "tickets",
    "prompt": "Ticket mở 15:52, đóng 16:38 cùng ngày. Tổng số phút?",
    "A": "106",
    "B": "46",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 46.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 46."
  },
  {
    "id": "IT-072",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [9, 21, 21, 46] phút. Có bao nhiêu ticket vượt quá 21 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 46 is strictly greater than 21 → 1.",
    "vi": "Chỉ 46 lớn hơn hẳn 21 → 1."
  },
  {
    "id": "IT-073",
    "category": "python",
    "prompt": "Python trả về gì cho [9, 21, 21, 46][1:3]?",
    "A": "[21, 21, 46]",
    "B": "[21, 21]",
    "key": "B",
    "en": "Stop index 3 is excluded → [21, 21].",
    "vi": "Không lấy chỉ số 3 → [21, 21]."
  },
  {
    "id": "IT-074",
    "category": "python",
    "prompt": "Trong Python, divmod(46, 21) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-075",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([9, 21, 21, 46]))?",
    "A": "[9, 21, 21, 46]",
    "B": "[9, 21, 46]",
    "key": "B",
    "en": "The set removes duplicates → [9, 21, 46].",
    "vi": "Tập hợp loại phần tử lặp → [9, 21, 46]."
  },
  {
    "id": "IT-076",
    "category": "support",
    "prompt": "Còn 46 GB trống. Cần giữ lại 9 GB. Lưu được tối đa bao nhiêu tệp 21 GB?",
    "A": "2",
    "B": "1",
    "key": "B",
    "en": "Floor of (46 − 9) / 21 → 1.",
    "vi": "Lấy phần nguyên của (46 − 9) / 21 → 1."
  },
  {
    "id": "IT-077",
    "category": "tickets",
    "prompt": "Ba ticket mất 10, 23, 50 phút. Trung vị là bao nhiêu?",
    "A": "27.67",
    "B": "23",
    "key": "B",
    "en": "Middle value after sorting → 23.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 23."
  },
  {
    "id": "IT-078",
    "category": "tickets",
    "prompt": "Đầu ca có 23 ticket mở, nhận thêm 50, đóng 10. Cuối ca còn bao nhiêu?",
    "A": "63",
    "B": "73",
    "key": "A",
    "en": "23 + 50 − 10 → 63.",
    "vi": "23 + 50 − 10 → 63."
  },
  {
    "id": "IT-079",
    "category": "tickets",
    "prompt": "Ticket mở 16:52, đóng 17:42 cùng ngày. Tổng số phút?",
    "A": "110",
    "B": "50",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 50.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 50."
  },
  {
    "id": "IT-080",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [23, 23, 10, 50] phút. Có bao nhiêu ticket vượt quá 23 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 50 is strictly greater than 23 → 1.",
    "vi": "Chỉ 50 lớn hơn hẳn 23 → 1."
  },
  {
    "id": "IT-081",
    "category": "python",
    "prompt": "Python trả về gì cho [23, 23, 10, 50][1:3]?",
    "A": "[23, 10, 50]",
    "B": "[23, 10]",
    "key": "B",
    "en": "Stop index 3 is excluded → [23, 10].",
    "vi": "Không lấy chỉ số 3 → [23, 10]."
  },
  {
    "id": "IT-082",
    "category": "python",
    "prompt": "Trong Python, divmod(50, 23) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-083",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([23, 23, 10, 50]))?",
    "A": "[10, 23, 50]",
    "B": "[10, 23, 23, 50]",
    "key": "A",
    "en": "The set removes duplicates → [10, 23, 50].",
    "vi": "Tập hợp loại phần tử lặp → [10, 23, 50]."
  },
  {
    "id": "IT-084",
    "category": "support",
    "prompt": "Còn 50 GB trống. Cần giữ lại 10 GB. Lưu được tối đa bao nhiêu tệp 23 GB?",
    "A": "2",
    "B": "1",
    "key": "B",
    "en": "Floor of (50 − 10) / 23 → 1.",
    "vi": "Lấy phần nguyên của (50 − 10) / 23 → 1."
  },
  {
    "id": "IT-085",
    "category": "tickets",
    "prompt": "Ba ticket mất 11, 25, 54 phút. Trung vị là bao nhiêu?",
    "A": "25",
    "B": "30.0",
    "key": "A",
    "en": "Middle value after sorting → 25.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 25."
  },
  {
    "id": "IT-086",
    "category": "tickets",
    "prompt": "Đầu ca có 25 ticket mở, nhận thêm 54, đóng 11. Cuối ca còn bao nhiêu?",
    "A": "68",
    "B": "79",
    "key": "A",
    "en": "25 + 54 − 11 → 68.",
    "vi": "25 + 54 − 11 → 68."
  },
  {
    "id": "IT-087",
    "category": "tickets",
    "prompt": "Ticket mở 17:52, đóng 18:46 cùng ngày. Tổng số phút?",
    "A": "114",
    "B": "54",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 54.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 54."
  },
  {
    "id": "IT-088",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [25, 11, 54, 25] phút. Có bao nhiêu ticket vượt quá 25 phút?",
    "A": "1",
    "B": "3",
    "key": "A",
    "en": "Only 54 is strictly greater than 25 → 1.",
    "vi": "Chỉ 54 lớn hơn hẳn 25 → 1."
  },
  {
    "id": "IT-089",
    "category": "python",
    "prompt": "Python trả về gì cho [25, 11, 54, 25][1:3]?",
    "A": "[11, 54]",
    "B": "[11, 54, 25]",
    "key": "A",
    "en": "Stop index 3 is excluded → [11, 54].",
    "vi": "Không lấy chỉ số 3 → [11, 54]."
  },
  {
    "id": "IT-090",
    "category": "python",
    "prompt": "Trong Python, divmod(54, 25) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-091",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([25, 11, 54, 25]))?",
    "A": "[11, 25, 54]",
    "B": "[11, 25, 25, 54]",
    "key": "A",
    "en": "The set removes duplicates → [11, 25, 54].",
    "vi": "Tập hợp loại phần tử lặp → [11, 25, 54]."
  },
  {
    "id": "IT-092",
    "category": "support",
    "prompt": "Còn 54 GB trống. Cần giữ lại 11 GB. Lưu được tối đa bao nhiêu tệp 25 GB?",
    "A": "1",
    "B": "2",
    "key": "A",
    "en": "Floor of (54 − 11) / 25 → 1.",
    "vi": "Lấy phần nguyên của (54 − 11) / 25 → 1."
  },
  {
    "id": "IT-093",
    "category": "tickets",
    "prompt": "Ba ticket mất 12, 27, 58 phút. Trung vị là bao nhiêu?",
    "A": "27",
    "B": "32.33",
    "key": "A",
    "en": "Middle value after sorting → 27.",
    "vi": "Giá trị ở giữa sau khi sắp xếp → 27."
  },
  {
    "id": "IT-094",
    "category": "tickets",
    "prompt": "Đầu ca có 27 ticket mở, nhận thêm 58, đóng 12. Cuối ca còn bao nhiêu?",
    "A": "73",
    "B": "85",
    "key": "A",
    "en": "27 + 58 − 12 → 73.",
    "vi": "27 + 58 − 12 → 73."
  },
  {
    "id": "IT-095",
    "category": "tickets",
    "prompt": "Ticket mở 18:52, đóng 19:50 cùng ngày. Tổng số phút?",
    "A": "118",
    "B": "58",
    "key": "B",
    "en": "Subtract start from end, including the hour change → 58.",
    "vi": "Lấy giờ kết thúc trừ giờ bắt đầu, tính cả lần đổi giờ → 58."
  },
  {
    "id": "IT-096",
    "category": "tickets",
    "prompt": "Thời gian xử lý là [12, 27, 58, 27] phút. Có bao nhiêu ticket vượt quá 27 phút?",
    "A": "3",
    "B": "1",
    "key": "B",
    "en": "Only 58 is strictly greater than 27 → 1.",
    "vi": "Chỉ 58 lớn hơn hẳn 27 → 1."
  },
  {
    "id": "IT-097",
    "category": "python",
    "prompt": "Python trả về gì cho [12, 27, 58, 27][1:3]?",
    "A": "[27, 58]",
    "B": "[27, 58, 27]",
    "key": "A",
    "en": "Stop index 3 is excluded → [27, 58].",
    "vi": "Không lấy chỉ số 3 → [27, 58]."
  },
  {
    "id": "IT-098",
    "category": "python",
    "prompt": "Trong Python, divmod(58, 27) bằng bao nhiêu?",
    "A": "(2, 4)",
    "B": "(4, 2)",
    "key": "A",
    "en": "Quotient first, remainder second → (2, 4).",
    "vi": "Thương nguyên đứng trước, số dư đứng sau → (2, 4)."
  },
  {
    "id": "IT-099",
    "category": "python",
    "prompt": "Python trả về gì cho sorted(set([12, 27, 58, 27]))?",
    "A": "[12, 27, 27, 58]",
    "B": "[12, 27, 58]",
    "key": "B",
    "en": "The set removes duplicates → [12, 27, 58].",
    "vi": "Tập hợp loại phần tử lặp → [12, 27, 58]."
  },
  {
    "id": "IT-100",
    "category": "support",
    "prompt": "Còn 58 GB trống. Cần giữ lại 12 GB. Lưu được tối đa bao nhiêu tệp 27 GB?",
    "A": "1",
    "B": "2",
    "key": "A",
    "en": "Floor of (58 − 12) / 27 → 1.",
    "vi": "Lấy phần nguyên của (58 − 12) / 27 → 1."
  }
];
