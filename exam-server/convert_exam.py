"""Convert single-paper, text-only MCQ documents to ExamLab CSV (operator tool)."""
import argparse
import csv
import re
import subprocess
import sys
import unicodedata
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

QUESTION = re.compile(r"^(?:Câu\s+|Question\s+)?(\d{1,4})[.):]\s+(.+)$", re.I)
OPTION = re.compile(r"^([A-D])[.):]\s+(.+)$", re.I)
KEY = re.compile(r"(\d{1,4})\s*[.):–-]?\s*([A-D])\b", re.I)
KEY_TITLE = re.compile(r"^(?:ANSWER KEY|ĐÁP ÁN|KHÓA ĐÁP ÁN)\s*:?$", re.I)
PART = re.compile(r"^(?:Part|Phần)\s+(?:[IVXLCDM]+|\d+)[.):]\s*(.+)$", re.I)
PASSAGE = re.compile(r"^(?:Read (?:the passage|Passage \d+)|Đọc (?:đoạn văn|ngữ liệu)|Ngữ liệu\s*:).*$", re.I)
COLUMNS = ["Đề", "Câu", "Chủ đề", "Ngữ liệu", "Câu hỏi", "A", "B", "C", "D", "Khóa"]
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

def clean(s):
    return " ".join(unicodedata.normalize("NFC", s).split())

def extract(path):
    if path.stat().st_size > 5 * 1024 * 1024:
        raise ValueError("Tệp vượt 5 MB")
    ext = path.suffix.lower()
    if ext == ".docx":
        with zipfile.ZipFile(path) as z:
            info = z.getinfo("word/document.xml")
            if info.file_size > 10 * 1024 * 1024:
                raise ValueError("XML vượt 10 MB")
            root = ET.fromstring(z.read(info))
            body = root.find(W + "body")
            if body is None or any(el.tag.rsplit("}",1)[-1] in
                {"tbl", "drawing", "pict", "object", "oMath", "oMathPara", "numPr", "fldSimple", "altChunk"}
                for el in body.iter()):
                raise ValueError("Word có hình, bảng, công thức hoặc đánh số tự động: cần xử lý thủ công")
            return ["".join(el.text or "" if el.tag == W+"t" else "\t" if el.tag == W+"tab" else "\n" if el.tag == W+"br" else ""
                            for el in p.iter()).strip() for p in body.findall(W+"p")]
    if ext == ".pdf":
        try:
            # pdftotext is Poppler; no OCR, no external service.
            r = subprocess.run(["pdftotext", "-layout", str(path.resolve()), "-"], capture_output=True, check=True, timeout=30)
        except (OSError, subprocess.SubprocessError) as exc:
            raise ValueError("Không trích xuất được PDF; cần Poppler/pdftotext và PDF có lớp chữ") from exc
        out = []
        for page in r.stdout.decode("utf-8").split("\f"):
            lines = page.splitlines()
            while lines and not lines[-1].strip():
                lines.pop()
            # Common page-number-only footer; don't suppress digits elsewhere.
            if lines and re.fullmatch(r"\s*\d{1,3}\s*", lines[-1]):
                lines.pop()
            out.extend(lines)
        return out
    if ext == ".txt":
        return path.read_text(encoding="utf-8-sig").splitlines()
    raise ValueError("Chỉ hỗ trợ DOCX, PDF có lớp chữ, TXT")

def convert(lines, expected):
    if not 1 <= expected <= 2000:
        raise ValueError("Số câu phải từ 1 đến 2000")
    questions = []
    current = None
    topic = ""
    context = ""
    collecting = False
    answers = {}
    in_key = False
    saw_key = False
    def finish():
        nonlocal current
        if current is not None:
            if list(current["opts"]) != list("ABCD"):
                raise ValueError(f"Câu {current['no']}: cần đủ A, B, C, D theo thứ tự")
            if len({clean(v).casefold() for v in current["opts"].values()}) != 4:
                raise ValueError(f"Câu {current['no']}: phương án trùng")
            questions.append(current)
            current = None
    for raw in lines:
        # DOCX explicit line breaks can produce multiple logical lines.
        for line in raw.splitlines():
            line = clean(line)
            if not line:
                continue
            if KEY_TITLE.fullmatch(line):
                if saw_key:
                    raise ValueError("Trùng phần đáp án")
                finish()
                in_key = saw_key = True
                continue
            if in_key:
                matches = list(KEY.finditer(line))
                if not matches or KEY.sub("", line).strip(" ,;|"):
                    raise ValueError("Dòng đáp án không đúng định dạng: " + line[:80])
                for m in matches:
                    n, k = int(m[1]), m[2].upper()
                    if n in answers:
                        raise ValueError(f"Trùng đáp án câu {n}")
                    answers[n] = k
                continue
            part = PART.fullmatch(line)
            if part:
                finish()
                topic = re.sub(r"\s*\((?:Questions|Câu)\s+\d+\s*[-–]\s*\d+\)\s*$", "", part[1], flags=re.I)
                context, collecting = "", False
                continue
            if PASSAGE.fullmatch(line):
                finish()
                context, collecting = line, True
                continue
            q = QUESTION.fullmatch(line)
            if q:
                finish()
                n = int(q[1])
                if n != len(questions) + 1:
                    raise ValueError(f"Thiếu hoặc sai thứ tự câu: cần {len(questions)+1}, gặp {n}")
                if collecting and not context:
                    raise ValueError("Thiếu ngữ liệu")
                current = {"no": n, "stem": q[2], "topic": topic, "context": context, "opts": {}}
                collecting = False
                continue
            opt = OPTION.fullmatch(line)
            if opt:
                if current is None or opt[1].upper() != "ABCD"[len(current["opts"]):len(current["opts"])+1]:
                    raise ValueError("Phương án thiếu, thừa hoặc sai thứ tự: " + line[:80])
                current["opts"][opt[1].upper()] = opt[2]
                continue
            if collecting:
                context += " " + line
            elif current is not None:
                # Wrapped PDF sentences are preserved. Verify extracted fields against source before delivery.
                if current["opts"]:
                    k = next(reversed(current["opts"]))
                    current["opts"][k] += " " + line
                else:
                    current["stem"] += " " + line
            elif questions:
                raise ValueError("Nội dung ngoài câu hỏi/ngữ liệu: " + line[:80])
            # Title and general instruction before question 1 are not stored.
    finish()
    if len(questions) != expected or set(answers) != set(range(1, expected+1)):
        raise ValueError(f"Cần đủ {expected} câu và khóa. Đọc được {len(questions)} câu, {len(answers)} khóa.")
    return [["1", str(q["no"]), q["topic"], q["context"], q["stem"],
             *q["opts"].values(), answers[q["no"]]] for q in questions]

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument("--expected", type=int, required=True)
    a = p.parse_args()
    try:
        rows = convert(extract(a.source), a.expected)
        # Exclusive create: no source or previous delivery can be overwritten.
        with a.output.open("x", encoding="utf-8-sig", newline="") as fp:
            w = csv.writer(fp)
            w.writerow(COLUMNS)
            w.writerows(rows)
        print(f"OK: {len(rows)} câu, {len(rows)} khóa; {len(set(r[3] for r in rows if r[3]))} nhóm ngữ liệu")
    except (OSError, ValueError, KeyError, zipfile.BadZipFile, ET.ParseError) as exc:
        print(f"STOP: {exc}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
