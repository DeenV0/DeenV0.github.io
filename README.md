# Kai Vo · Personal website

[Live portfolio](https://deenv0.github.io/) · [Tiếng Việt](https://deenv0.github.io/?lang=vi)

A bilingual portfolio for IT support, Python and Vietnamese AI evaluation. It includes an original pixel landscape drawn on Canvas and a short interactive example about counting distinct support tickets.

| Try it | What to explore | Source |
| --- | --- | --- |
| [EvalLab](https://deenv0.github.io/lab/) | Compare Vietnamese responses using a weighted rubric | [DeenV0/evallab](https://github.com/DeenV0/evallab) |
| [DataCheck](https://deenv0.github.io/datacheck/) | Inspect missing values and duplicates before cleaning a file | [DeenV0/datacheck](https://github.com/DeenV0/datacheck) |
| [TicketLens](https://deenv0.github.io/ticketlens/) | Inspect service-level targets and try a simulated triage model | [DeenV0/ticketlens](https://github.com/DeenV0/ticketlens) |

The sample data is synthetic. Files are processed in the browser. The portfolio stores only theme and language preferences in local storage. EvalLab separately saves drafts and reviews on this device. Contact links open email or LinkedIn.

## Preview

Run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build step is required. The root of main is served by GitHub Pages. The three demo directories mirror the corresponding project repositories.

## Checks

    node test.cjs
    python -m pip install playwright
    python -m playwright install chromium
    python integration.py
    python integration.py https://deenv0.github.io/

The browser checks cover language and theme persistence, navigation, the sample review, contact controls, mobile widths and all three demos. Production checks also cover the sitemap, robots file, favicon and custom 404. The DM Sans files are distributed with OFL.txt.
