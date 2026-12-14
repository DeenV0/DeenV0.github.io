# Kai Vo · Test data 1.0.0

[Kho dữ liệu](https://kaivo.info.vn/data/) · [Tải ZIP](https://kaivo.info.vn/data/kai-test-data.zip)

Five deterministic regression scenarios with hand-specified expectations and rejected inputs. All examples are synthetic, created for this portfolio. No real employee, customer, reviewer, or production data. Use these for software QA, demonstrations and parser development. The examples and labels are public and unsuitable for estimating real-world model accuracy. No third-party datasets are bundled.

## Cách dùng

1. **EvalLab** — Mở [phiên mẫu A](https://kaivo.info.vn/vi/lab/?dataset=v1). Tại Thống kê chọn evallab/reviewer-b.jsonl để đối chiếu. Kỳ vọng 10/12, Cohen κ 0,778. Hai bất đồng MY-7009 và MY-7010 được tạo có chủ đích. Không dùng làm đáp án chuẩn.
2. **DataCheck** — Mở datacheck/audit.csv hoặc audit.json, vào Quy tắc và nạp rules.json. Có 8 lỗi trên 7 dòng. Số thứ tự tính theo bản ghi sau tiêu đề, kể cả khi ô chứa xuống dòng.
3. **TicketLens** — Nhập ticketlens/snapshot.csv, giữ mức P1–P4 lần lượt 60, 240, 480, 1440 phút. Có 128/160 ticket đóng đúng hạn. Trong 8 ticket mở, 2 đã trễ, 4 trong hạn và 2 thiếu dữ liệu. Tại mốc đúng hạn vẫn tính là trong hạn.
4. **SheetDiff** — Dùng before.csv, after.csv. Chọn SKU và site. Mã 001 xuất hiện ở hai kho nên chỉ dùng SKU sẽ báo trùng. So chính xác có 4 dòng sửa. Chọn price, ngưỡng 0.05 còn 2 dòng sửa với 3 ô thay đổi, 1 dòng mới, 1 dòng mất và 3 dòng giữ nguyên.
5. **ShiftPay** — Mở [phiên mẫu năm 2024](https://kaivo.info.vn/shiftpay/?dataset=v1). 31 giờ 30 phút, 2 giờ tăng ca, dự kiến 840.000 đồng. Khoản chênh 215.000 đồng chỉ tính 3 tháng có khai thực nhận. Tháng 3 chưa nhập, tháng 4 nhận 0. Ca giao thừa tính vào 2024. book.json là dữ liệu kiểm thử nội bộ, không phải bản sao lưu mã hóa. Không nạp vào màn hình khôi phục.

## Reproduce

Unzip the bundle. From the extracted folder run:

    python verify.py
    python build.py --check
    python build.py --load 20000 --seed 2026 --output generated

The ZIP excludes itself. For an extracted copy, use verify.py to check hashes. The --check option compares generator output to files and, when present, checks the archive contents. Running build.py with no options replaces generated fixtures in this directory. Work on a copy. Use Python 3.10+ with assertions enabled. No dependency installation or API keys required.

The load command creates a separate 1–20,000 row TicketLens CSV, also readable by DataCheck. Change the seed to get a different sample. It never overwrites an existing load file. The load distribution is intentionally artificial. Do not mix it with regression cases or use these cases as an ML holdout.

## Contract

- UTF-8, LF, comma-separated with double-quote escaping. Import codes as text to keep leading zeroes. Dates use YYYY-MM-DD. Elapsed time is in minutes. The synthetic snapshot has four priority bands with exact boundary cases. No business-hours calendar.
- DataCheck ID is a trimmed string, team is required, minutes is inclusive 0–120 and opened must be a real ISO calendar date. Outlier flags use the application’s IQR rule. Outlier and rule counts describe different questions.
- Inventory identity is the ordered pair (SKU, site). Quantity is an integer. Price is a decimal in arbitrary units. Comparisons use absolute differences, including the boundary.
- ShiftPay uses local civil times, breaks in minutes, rates in VND per hour and daily overtime after 8 hours at 1.5×. These are example settings only. A null payment differs from zero.
- EvalLab has 12 unique pairs in Vietnamese, English and mixed language. One record per ID per reviewer. Classes A, B, tie and neither each occur three times per file. The seven scores are simulated. Agreement uses matching IDs, prompts, answer order and rubric 1.0.
- reject/ contains deliberately invalid fixtures. TicketLens rejects negative minutes, repeated IDs and open records with durations. DataCheck rejects duplicate headers and inconsistent row widths. SheetDiff rejects repeated composite keys. EvalLab rejects repeated reviewer IDs. ShiftPay validation rejects a one-minute overlap.
- expected.json is a manually maintained test oracle. manifest.json lists SHA-256 values for the payload, excluding the manifest and container. Hashes catch accidental changes. They are not digital signatures.

## Extending the collection

Keep one folder per application. Document origin, permission, units, privacy, normal cases, edge cases and intentionally invalid records. Add independent expected values to expected.json and checks to verify.py before regenerating. Update the application tests in data/check.cjs or data/browser.py in the site repository. Increase the version when changing the fixtures. Do not add private support logs or payroll exports.
