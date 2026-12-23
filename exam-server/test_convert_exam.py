import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from convert_exam import convert, extract

SAMPLE = [
    "Part I. Grammar (Questions 1–2)",
    "Read Passage 1 and answer Questions 1–2.",
    "A short passage with a",
    "wrapped line.",
    "1. First question?", "A. first", "B. second", "C. third", "D. fourth",
    "2. Second question?", "A. five", "B. six", "C. seven", "D. eight",
    "ANSWER KEY", "1.B 2.D",
]
class ConversionTests(unittest.TestCase):
    def test_context_questions_keys(self):
        rows = convert(SAMPLE, 2)
        self.assertEqual([r[-1] for r in rows], ["B", "D"])
        self.assertEqual(rows[0][3], rows[1][3])
        self.assertTrue(rows[0][3].endswith("a wrapped line."))
        self.assertEqual(rows[0][2], "Grammar")
    def test_missing_key(self):
        with self.assertRaises(ValueError): convert(SAMPLE[:-1] + ["1.B"], 2)
    def test_duplicate_key(self):
        with self.assertRaises(ValueError): convert(SAMPLE[:-1] + ["1.B 1.C 2.D"], 2)
    def test_missing_question(self):
        with self.assertRaises(ValueError): convert([x.replace("2. Second", "3. Second") for x in SAMPLE], 2)
    def test_missing_option(self):
        with self.assertRaises(ValueError): convert([x for x in SAMPLE if x != "C. third"], 2)
    def test_wrong_expected(self):
        with self.assertRaises(ValueError): convert(SAMPLE, 3)
    def test_duplicate_option(self):
        with self.assertRaises(ValueError): convert([x.replace("C. third","C. second") for x in SAMPLE], 2)
    def test_docx_no_table(self):
        xml = '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:tbl/></w:body></w:document>'
        with TemporaryDirectory() as d:
            path=Path(d)/"bad.docx"
            with ZipFile(path, "w") as z: z.writestr("word/document.xml",xml)
            with self.assertRaises(ValueError): extract(path)
    def test_docx_text(self):
        import xml.sax.saxutils
        xml = '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+''.join('<w:p><w:r><w:t>'+xml.sax.saxutils.escape(line)+'</w:t></w:r></w:p>' for line in SAMPLE)+'</w:body></w:document>'
        with TemporaryDirectory() as d:
            path=Path(d)/"test.docx"
            with ZipFile(path, "w") as z: z.writestr("word/document.xml",xml)
            self.assertEqual(convert(extract(path),2),convert(SAMPLE,2))

if __name__ == "__main__":
    unittest.main()
