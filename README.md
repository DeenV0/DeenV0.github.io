# Kai Vo · Personal website

[Live portfolio](https://kaivo.info.vn/) · [Tiếng Việt](https://kaivo.info.vn/?lang=vi)

A bilingual portfolio for IT support, Python and Vietnamese AI evaluation. It includes an original pixel landscape drawn on Canvas and a short interactive example about counting distinct support tickets.

| Try it | What to explore | Source |
| --- | --- | --- |
| [EvalLab](https://kaivo.info.vn/lab/) | Compare Vietnamese responses using a weighted rubric | [DeenV0/evallab](https://github.com/DeenV0/evallab) |
| [DataCheck](https://kaivo.info.vn/datacheck/) | Inspect missing values and duplicates before cleaning a file | [DeenV0/datacheck](https://github.com/DeenV0/datacheck) |
| [TicketLens](https://kaivo.info.vn/ticketlens/) | Inspect service-level targets and try a simulated triage model | [DeenV0/ticketlens](https://github.com/DeenV0/ticketlens) |
| [SheetDiff](https://kaivo.info.vn/sheetdiff/) | Compare two stock lists by SKU and export a filtered change log | [Source](sheetdiff/index.html) |

## Try SheetDiff

Start with the inventory sample. One item was added, one removed and two edited. The three edited cells belong to two different items. Filter to Edited and export CSV to inspect just those cells.

For your own files, select two CSV, TSV or XLSX files with the same column names. Choose a unique key such as an order ID. A missing or repeated key stops comparison. Column order may differ. The optional trimming rule applies to both IDs and values. Changes to a key appear as removal and addition. The log lists the key only for added and removed records. Treat IDs with leading zeros as text in Excel.

The app shares the [parser](datacheck/engine.js) and [Excel reader](datacheck/excel.js) with DataCheck. Limits per file are 5 MB, 20,000 records, 100 columns and 300,000 cells. Only the first worksheet and stored values are read. No formulas are recalculated. Reloading clears both files.

The sample data is synthetic. Files are processed in the browser. The portfolio stores only theme and language preferences in local storage. EvalLab separately saves drafts and reviews on this device. Contact links open email or LinkedIn.

## Preview

Run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build step is required. The root of main is served by GitHub Pages. SheetDiff lives in this repository. The other three demo directories mirror the corresponding project repositories.

## Checks

    node test.cjs
    python -m pip install playwright
    python -m playwright install chromium
    python integration.py
    python integration.py https://kaivo.info.vn/

The browser checks cover language and theme persistence, navigation, the sample review, contact controls, mobile widths and all four tools locally. Production checks also cover the sitemap, robots file, favicon and custom 404. The DM Sans files are distributed with OFL.txt.
