# Kai Vo Data Hub 2.0.0

[Trang dữ liệu](https://kaivo.info.vn/data/v2/) · [Thử chấm tiếng Việt](https://kaivo.info.vn/vi/lab/?dataset=challenge) · [Dữ liệu kiểm thử 1.0](https://kaivo.info.vn/data/)

## Bắt đầu

Giải nén kai-data-v2.zip vào một thư mục mới. Chạy các lệnh trong thư mục vừa giải nén với Python 3.10 trở lên. Không cần cài thư viện ngoài.

    python verify.py
    python release.py --check
    python score.py vi challenge
    python score.py incidents test

Hai lệnh cuối chạy mô hình đối chứng đơn giản. Trên Windows có thể thay python bằng py. Trong bản GitHub chưa giải nén, dùng python data/v2/release.py --check --site để kiểm tra gói phát hành.

| Mục đích | Đường dẫn trong ZIP | Cách dùng |
| --- | --- | --- |
| Phân tích sự cố | apps/through-april.csv, apps/from-may.csv | Nhập từng tệp vào TicketLens. Chúng có 17.105 và 7.760 hồ sơ đóng. |
| Chất lượng dữ liệu | Hai bảng trên và apps/rules.json | Mở một bảng trong DataCheck, vào Quy tắc, nạp JSON. Kỳ vọng 0 vi phạm theo 5 quy tắc. |
| Đối chiếu tháng | apps/2016-03.csv và apps/2016-04.csv | So theo category trong SheetDiff. Có 42 trong 57 nhóm thay đổi số lượng, 15 nhóm giữ nguyên. |
| Đánh giá tiếng Việt | vi/*.jsonl và keys/*-vi.jsonl | Chỉ đưa câu hỏi và A/B cho mô hình. Ghép nhãn sau bằng id. |
| Bài toán thời gian đóng | incidents/train.csv, validation.csv, test.csv và keys/*-incidents.csv | Ghép theo id. Dùng category, priority làm đầu vào. |
| Chấm công | Gói 1.0, thư mục shiftpay | Dữ liệu công lương vẫn là mô phỏng, không suy ra ca làm từ giờ đóng sự cố. |

## Nguồn, quyền sử dụng và biến đổi

**Nguồn sự cố.** Amaral, C., Fantinato, M., & Peres, S. (2018). *Incident management process enriched event log* [Dataset]. UCI Machine Learning Repository. [DOI 10.24432/C57S4H](https://doi.org/10.24432/C57S4H) · [Trang nguồn](https://archive.ics.uci.edu/dataset/498/incident+management+process+enriched+event+log) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Khi chia sẻ các bảng dẫn xuất, giữ ghi công, liên kết giấy phép và mô tả thay đổi. UCI và các tác giả không bảo trợ dự án.

UCI công bố nhật ký ServiceNow đã ẩn danh. Bản chuyển đổi nhóm 141.712 sự kiện theo 24.918 mã, lấy sự kiện sớm nhất có thời điểm cập nhật đọc được, ưu tiên số lần cập nhật nhỏ hơn khi cùng thời điểm, rồi thứ tự trong tệp. Yêu cầu mỗi sự cố có một mốc mở và một mốc đóng xác định, thời điểm cập nhật đầu nằm từ lúc mở đến trước khi đóng. Loại 14 trường hợp theo thời gian và 39 trường hợp thiếu hoặc không hỗ trợ danh mục hay ưu tiên. Còn 24.865 sự cố. Không phát hành mã sự cố gốc, người gọi, người xử lý, vị trí hay nội dung tự do. Mã U được đánh lại theo thứ tự thời gian, mã C là danh mục đã rút gọn. Không thử định danh lại. Tần suất nhóm hiếm và mốc ngày vẫn có thể mang thông tin đặc thù của tổ chức.

**Định nghĩa thời gian.** Trong bản dẫn xuất, opened là ngày của lần cập nhật đầu quan sát được. minutes là số phút lịch từ cập nhật đó đến closed_at, làm tròn xuống. closed_day chỉ dành cho kiểm tra sau sự kiện. Không có múi giờ được suy đoán. Đây là thời gian đến lúc đóng hành chính, có thể bao gồm thời gian chờ. Không dùng để suy ra thời gian làm việc thực, thời điểm sửa xong hay tỷ lệ đạt SLA của tổ chức gốc. P1–P4 lấy từ mức ưu tiên đầu quan sát được. Ngưỡng mặc định của TicketLens là giả định demo. Muốn đo cùng tiêu chí với bài toán ML, đặt cả bốn ngưỡng thành 10.080 phút. Tất cả hồ sơ đã đóng, do đó hàng đợi đang mở sẽ trống. Dùng bộ 1.0 để thử hàng đợi.

**Phần tiếng Việt.** Các câu được tạo riêng cho dự án bằng AI và bộ sinh quy tắc, không phải trích xuất từ nền tảng tuyển dụng. Lý do và nhãn là tham chiếu tạm thời, chưa được chuyên gia độc lập duyệt. CC BY 4.0 của UCI chỉ áp dụng cho phần sự cố có nguồn UCI. Gói không đặt giấy phép mới cho mã nguồn hoặc nội dung khác của chủ kho.

## Bài toán 1 · Đóng sau bảy ngày

Dự đoán tại lần cập nhật đầu. Nhãn over_7d bằng 1 nếu minutes > 10.080. Một hồ sơ đóng đúng hạn bảy ngày thuộc lớp 0. Tệp incidents/public.csv là bản kiểm toán đã biến đổi, gồm cả kết quả. Các tệp apps/ cũng có kết quả. Không đưa hai nguồn này, nhãn, thứ tự dòng, id hoặc ngày đóng vào mô hình. Đọc id như chuỗi để ghép. Fit bộ mã hóa và quy tắc xử lý giá trị lạ trên train. Chọn ngưỡng bằng validation. Đánh giá cuối trên test.

| Tập | Ngày quan sát đầu, tính cả hai mốc | Số hàng | Quá 7 ngày | Tỷ lệ |
| --- | --- | ---: | ---: | ---: |
| Train | 29/02 – 12/04/2016 | 12.524 | 7.523 | 60,07% |
| Validation | 20/04 – 03/05/2016 | 3.527 | 985 | 27,93% |
| Test | 11/05/2016 – 16/02/2017 | 4.963 | 1.481 | 29,84% |

Có 3.851 sự cố thuộc 13–19/04 và 04–10/05/2016. Chúng chỉ có trong bản kiểm toán và bảng ứng dụng. Khoảng đệm giữ cho nhãn nhị phân đã xác định trước khi tập sau bắt đầu, dù thời điểm đóng cuối cùng có thể muộn hơn. Không áp dụng cách chia này cho hồi quy tổng thời gian đóng nếu chưa xử lý các ca chưa kết thúc.

**Giới hạn.** Mỗi sự cố chỉ thuộc một tập. Một người hoặc một nhóm dịch vụ vẫn có thể xuất hiện ở nhiều thời điểm. Chỉ có một tổ chức, phần lớn là P3 (23.643/24.865), dữ liệu sau tháng 5 thưa và có 13 danh mục test chưa xuất hiện khi huấn luyện. Tỷ lệ dương thay đổi mạnh theo thời gian. Điểm Brier của đối chứng cố định bằng tỷ lệ train là 0,300733 trên test, càng thấp càng tốt. metrics.json ghi phân bố, trung vị và các mã mới. Không dùng kết quả này để khẳng định hiệu quả vận hành hiện tại.

Dự đoán riêng bằng CSV hai cột id,probability, xác suất hữu hạn từ 0 đến 1. Cần đúng một dòng mỗi ID của tập.

    python score.py incidents validation predictions.csv

## Bài toán 2 · Chọn câu trả lời tiếng Việt

Mỗi dòng UTF-8 trong vi/ có id, domain, prompt, A và B. Chỉ đưa prompt, A, B cho mô hình. Chọn A hoặc B khi chỉ một câu đúng. tie khi cả hai đúng tương đương. neither khi cả hai đều sai. Ở phần sinh theo khuôn, bỏ qua lời dẫn đơn giản như “Đáp án” khi xét giá trị. Ở challenge, tuân thủ đầy đủ yêu cầu định dạng và bằng chứng trong đề. Bộ chấm tính độ chính xác, macro-F1 trên 4 lớp, Cohen κ và ma trận nhầm lẫn.

- 320 cặp tổng hợp, 8 chủ đề, 40 nhóm tác vụ, mỗi nhóm 8 ví dụ. Chia theo cả nhóm thành 192/64/64, không trộn biến thể cùng nhóm. Mỗi lớp chiếm 25% trong từng tập. Đã kiểm tra trùng câu sau chuẩn hóa và trùng mẫu đã che mã/số giữa các tập. Các khái niệm gần nhau vẫn có thể xuất hiện ở nhiều nhóm.
- 24 câu thử thách độc lập với bộ sinh, 6 chủ đề, có cả tình huống không đủ bằng chứng. Đánh giá riêng, không cộng gộp với 64 câu test. Chế độ EvalLab trộn vị trí và mở nhãn sau khi lưu. Phiên này dùng lựa chọn trực tiếp 4 nhãn, độc lập với thang 7 tiêu chí của chế độ luyện tập. Để đánh giá độc lập, xuất tệp trước khi mở đáp án.
- Nhãn cân bằng không phản ánh phân bố tự nhiên. Câu trả lời tạo theo khuôn có thể bị đoán qua dấu hiệu bề mặt, nhất là khi hai câu diễn đạt cùng một giá trị. Các đáp án và bộ sinh công khai, không dùng như kỳ thi kín hoặc bằng chứng về năng lực AI tổng quát.
- Ghi dự đoán JSONL có id và preference. Bản xuất EvalLab JSONL sau khi hoàn thành đủ 24 câu có thể dùng trực tiếp. Bỏ qua mọi trường ngoài id và preference. Không gửi đáp án tham chiếu cho người chấm độc lập.

    python score.py vi challenge evallab.jsonl

**Quy trình nâng nhãn.** Mỗi người đánh giá dùng riêng tệp vi/challenge.jsonl, không xem keys/ hoặc lời giải, ghi lựa chọn và lý do. Đối chiếu hai tệp bằng chế độ so sánh của EvalLab hoặc bảng chéo. Xem lại từng bất đồng, lưu quyết định của người thứ ba và lý do, công bố số trường hợp, κ, phân bố nhãn và nhật ký sửa. Chỉ đổi trạng thái nhãn sau khi có hồ sơ thật. Phân biệt điểm khớp với khóa tham chiếu và độ đồng thuận giữa người thật.

## Tái lập và kiểm tra

- verify.py kiểm tra từng tệp theo manifest.json, cấu trúc, tổng số, khóa, ngày, nhãn và khoảng đệm. SHA-256 giúp phát hiện thay đổi ngoài ý muốn, không thay thế chữ ký số.
- release.py --check so sánh kết quả tái tạo với nội dung gói, không yêu cầu mạng. Khác phiên bản nén có thể tạo ZIP khác byte. Dùng SHA256SUMS trên trang phát hành để xác minh ZIP gốc.
- Khi cần tải lại từ UCI, chạy các lệnh dưới đây trong bản sao mới. uci498.py kiểm tra SHA-256 của CSV nguồn rồi chỉ ghi các cột đã duyệt. release.py tạo lại ZIP trong cùng thư mục. Tệp mới thay thế tệp cùng tên.

    python uci498.py --fetch --out derived
    python release.py --snapshot derived/public.csv

- Giữ bộ 1.0 riêng cho kiểm thử hồi quy và đầu vào sai. Muốn mở rộng v2, kiểm tra quyền tái sử dụng, định nghĩa đơn vị quan sát, chốt mốc dự đoán, nhóm trước khi chia tập, tăng phiên bản và lập lại báo cáo sai lệch.
