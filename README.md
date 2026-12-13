# Kai Vo · Personal website

[Live portfolio](https://kaivo.info.vn/) · [Tiếng Việt](https://kaivo.info.vn/?lang=vi)

A bilingual portfolio for IT support, Python and Vietnamese AI evaluation. It includes an original pixel landscape drawn on Canvas and a short interactive example about counting distinct support tickets.

| Try it | What to explore | Source |
| --- | --- | --- |
| [EvalLab](https://kaivo.info.vn/lab/) | Compare Vietnamese responses using a weighted rubric | [DeenV0/evallab](https://github.com/DeenV0/evallab) |
| [DataCheck](https://kaivo.info.vn/datacheck/) | Inspect missing values and duplicates before cleaning a file | [DeenV0/datacheck](https://github.com/DeenV0/datacheck) |
| [TicketLens](https://kaivo.info.vn/ticketlens/) | Inspect service-level targets and try a simulated triage model | [DeenV0/ticketlens](https://github.com/DeenV0/ticketlens) |
| [ShiftPay](https://kaivo.info.vn/shiftpay/?lang=en) | Check hours, overtime and pay against a monthly statement | [Source](shiftpay/) |
| [SheetDiff](https://kaivo.info.vn/sheetdiff/) | Compare two stock lists by SKU and export a filtered change log | [Source](sheetdiff/index.html) |

## Privacy and backups

[Manage local data](https://kaivo.info.vn/privacy/?lang=en) for ShiftPay and EvalLab. Back up each application separately. A backup includes all saved months or all saved reviews and drafts for the selected tool. No password recovery is available. Use a password manager. Before replacing existing records, close other tabs, back up current data, then confirm the preview. Restoring a file replaces the selected dataset. It does not merge records.

The KVB1 container uses a fresh 16-byte salt, 12-byte IV and AES-256-GCM with the app ID as authenticated data. PBKDF2-SHA256 derives the key in the browser with 600,000 iterations. Only .kvb downloads are encrypted. Normal exports and local storage are readable. All apps share one origin. Do not enter confidential work, passwords or identifying information.

The site applies CSP using HTML metadata. Scripts must come from this origin. Inline styling remains for charts. Run the portfolio from its root so the shared validators and scripts are available. GitHub Actions exercises the backup flow with disposable browser profiles and synthetic data.

## Try ShiftPay

Open [ShiftPay](https://kaivo.info.vn/shiftpay/?lang=en) and select **Try sample**. Three shifts total 16 hours across two start dates, including 2 hours above the daily threshold. At 25,000 VND/hour and a 1× multiplier, the sample is 4 credited hours and 100,000 VND below the estimate. Change the multiplier to 1.5× to see the estimate rise to 425,000 VND. Return to My shifts to discard sample edits.

- Pick a date or Add shift to enter local times and unpaid break minutes. An earlier end means next day. Shifts must be shorter than 24 hours. Overlapping shifts are rejected even across month boundaries.
- Hours are grouped by start date. The daily threshold applies to combined net minutes, including split shifts. Day equivalents equal all net hours divided by standard hours. Overtime pay uses the selected multiplier. Estimates round per shift to the nearest VND.
- Rules and payment values are monthly. Each unconfigured month starts at 25,000 VND, 8 hours and 1×. Set them to your agreement. Blank pay or credited hours mean unknown. Positive shortfalls are differences against your inputs. The calculator excludes tax, deductions and allowances.
- Export Excel for numeric summary and shift data or Print / PDF for a printable report. Your browser stores timesheets locally without account sync. Clearing site data erases them. Excel and PDF exports are for reporting only.

## Try SheetDiff

Start with the inventory sample. One item was added, one removed and two edited. The three edited cells belong to two different items. Filter to Edited and export CSV to inspect just those cells.

For your own files, select two CSV, TSV or XLSX files with the same column names. Choose a unique key such as an order ID. A missing or repeated key stops comparison. Column order may differ. The optional trimming rule applies to both IDs and values. Changes to a key appear as removal and addition. The log lists the key only for added and removed records. Treat IDs with leading zeros as text in Excel.

The app shares the [parser](datacheck/engine.js) and [Excel reader](datacheck/excel.js) with DataCheck. Limits per file are 5 MB, 20,000 records, 100 columns and 300,000 cells. Only the first worksheet and stored values are read. No formulas are recalculated. Reloading clears both files.

The sample data is synthetic. Files are processed in the browser. The homepage stores theme and language preferences. ShiftPay stores personal work and pay data locally. EvalLab separately saves drafts and reviews on this device. Contact links open email or LinkedIn.

## Preview

Run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build step is required. The root of main is served by GitHub Pages. ShiftPay and SheetDiff live in this repository. The other three apps use the corresponding project repositories with website-specific privacy controls.

## Checks

    node test.cjs
    node shiftpay/test.cjs
    python -m pip install playwright
    python -m playwright install chromium
    python integration.py
    python integration.py https://kaivo.info.vn/

The browser checks cover language and theme persistence, navigation, the sample review, contact controls, mobile widths and all five tools locally. Production checks also cover the sitemap, robots file, favicon and custom 404. The DM Sans files are distributed with OFL.txt.
