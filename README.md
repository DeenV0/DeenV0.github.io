# Kai Vo · Personal website

A bilingual portfolio with an original pixel landscape rendered on Canvas. Three interactive demos run in the browser and export JSON. CSV inputs are processed locally.

| Demo | Python project |
| --- | --- |
| Compare two Vietnamese answers with weighted scoring | [EvalLab](https://github.com/DeenV0/evallab) |
| Find missing cells and duplicate rows | [DataCheck](https://github.com/DeenV0/datacheck) |
| Measure backlog and median resolution time | [TicketLens](https://github.com/DeenV0/ticketlens) |

## Local preview

Open index.html in a browser, or run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000. Use the EN/VI switch and theme control in the header.

## Tests and hosting

Run `node test.cjs` with Node 20 or later. No dependency installation is needed. GitHub Pages can serve the root of main directly. The examples are synthetic. The JavaScript demos do not run Python or upload data.

DM Sans files are distributed with their original OFL.txt.

[EvalLab 2.0](https://deenv0.github.io/lab/) is the full browser workspace. Its source of truth is the lab directory of [DeenV0/evallab](https://github.com/DeenV0/evallab). Copy that directory here after testing each release.

[DataCheck 2.0](https://deenv0.github.io/datacheck/) includes browser-local file profiling and cleaning. The datacheck/ directory mirrors [DeenV0/datacheck](https://github.com/DeenV0/datacheck).

[TicketLens 2.0](https://deenv0.github.io/ticketlens/) provides ticket analytics, service-level tracking and a synthetic ML comparison. The ticketlens/ directory mirrors the web assets of [DeenV0/ticketlens](https://github.com/DeenV0/ticketlens).
