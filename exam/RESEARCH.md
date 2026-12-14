# ExamLab 1.2 · When the same answer moves across papers

[Try the interactive case in English](https://exam.kaivo.info.vn/demo/?lang=en) · [Bản tiếng Việt](https://exam.kaivo.info.vn/demo/) · [Kế hoạch thử nghiệm](KE-HOACH.md) · [Open the app](https://exam.kaivo.info.vn/) · [Evaluation code](../exam-server/evaluate.py)

**Product question** — How can a learner tell which answers deserve attention when a score can hide both a misconception and a lucky guess? What if the imported key itself is inconsistent?

This is a self-study app for people bringing their own question banks. A guest can run the entire example without Google login. The scoring and recommendation logic runs in JavaScript in the browser. Python checks the decisions against independently labelled examples. No model, training data, analytics tracker or paid API is required.

[Portfolio case study](https://kaivo.info.vn/case-studies/#examlab) · [Tested release](https://github.com/DeenV0/DeenV0.github.io/commit/f94b8fd30c8527f22cdf532a7a1c1ad8ff6b5747) · [CI results](https://github.com/DeenV0/DeenV0.github.io/actions/runs/49377636074)

## One correction across 24 papers

[Open the exercise](https://exam.kaivo.info.vn/?example=shuffle) · [Inspect the original CSV](demo/24-ma-de.csv) · [Review the implementation](repair.mjs) · [Run the acceptance test](../exam-server/repair.test.mjs)

Suppose a teacher copies the key B to 24 versions of a quiz. Every version displays a different permutation of four options. For the first question, the median of 2, 6 and 7, the correct value is 6. It is in position B on only six papers. The other four questions on each paper have valid keys.

1. Select **Kiểm tra và sửa đáp án** and choose **6**. The preview resolves the answer independently on every paper. The user chooses the value. The software does not infer the answer from a majority vote.
2. Confirm **Áp dụng cho 18 câu**. In the 120-row fixture, 18 keys change and 102 rows stay intact. The test also checks that each first question now resolves to 6. **Hoàn tác** reverses the batch. **Làm lại** reapplies it.
3. Download **Tải Excel**. The first worksheet holds the normalized question bank. The second shows the net changes. The browser reads the workbook back before offering the file. Re-import the copy or choose **Trộn câu từ ngân hàng** and enable the filter to practise five unique questions.

This takes one confirmed correction instead of 18 independent edits to individual keys. This is a count of writes a user would need to confirm in a row-by-row workflow. No competing product was timed.

## Same score, different review

1. [Compare two simulated attempts](https://exam.kaivo.info.vn/demo/?lang=en). An and Minh both answer 8 of 12 correctly, with identical responses. Select question 2. An was certain 12 page views implied 12 different people. Minh made the same error but expressed doubt. The item moves from first to third in the queue.
2. Select question 3. An guessed correctly and gets another chance to practise. Minh was confident and correct. Open An's report, keep only **Chắc nhưng sai** (confident errors) and click **Luyện lại 2 câu**. The report and practice screens are in Vietnamese.
3. Choose B on both original questions 2 and 8, then submit. The paired result changes from 0/2 to 2/2 on those two items. Return to the first attempt to see that its original score is intact. This is a worked example with known keys.
4. [Inspect a five-row bank](https://exam.kaivo.info.vn/?example=bank). Look for one conflicting group, one duplicate group and one missing key. [Download the CSV](demo/audit.csv), change question 1 on paper 02 from B to C, reimport, and observe the conflict become a duplicate.

## Product research · 15 December 2026

A desk review of public product documentation informed the decisions below. Features may differ by plan or release. This comparison does not establish exclusivity or product superiority.

| Product and primary source | Documented behaviour | Decision for ExamLab |
|---|---|---|
| [Azota](https://docs.azota.vn/docs/huong-dan-su-dung/de-thi/) | Import exam documents and build a test matrix | Put a quality report in front of the existing paper and matrix selectors, where people can still fix the file. |
| [Wayground](https://help.wayground.com/support/solutions/articles/158000404930-navigate-session-settings) and [its flashcards](https://help.wayground.com/support/solutions/articles/158000405018-revisit-a-completed-session-with-flashcards) | Configurable retries and post-session flashcard review | Capture optional confidence while the answer is still hidden. Explain the next selection one item at a time. |
| [Moodle](https://docs.moodle.org/502/en/Using_certainty-based_marking) | Certainty can affect the mark and the cost of a mistake | Keep the existing grading rules stable. Use confidence only for review. |
| [Quizlet Learn](https://help.quizlet.com/hc/en-us/articles/360030986971-Studying-with-Learn) | Personalised paths and a retyping option for missed items | Offer a small queue the learner can inspect and change without historical data. |
| [Anki](https://docs.ankiweb.net/manual/studying) | Recall ratings inform future scheduling | Separate an immediate retest from delayed retention. No estimate of mastery appears after one retest. |

[Butler et al. (2008)](https://pubmed.ncbi.nlm.nih.gov/18605878/) report that feedback can benefit initially correct, low-confidence answers. [Butler, Fazio and Marsh (2011)](https://pubmed.ncbi.nlm.nih.gov/21989771/) studied confidence, correction and later recurrence of errors. These findings motivate a hypothesis. They do not validate the priority order below for ExamLab learners.

## What changed after revisiting editing tools

[Azota](https://docs.azota.vn/docs/huong-dan-su-dung/de-thi/sua-noi-dung-de-thi/) describes per-question edits and a change history. Its [shuffling guidance](https://docs.azota.vn/docs/huong-dan-su-dung/thi-online/dao-cau-hoi-va-dap-an/) calls out options that reference other letters. [Moodle](https://docs.moodle.org/501/en/Question_banks) documents version history and review status. [Wayground](https://help.wayground.com/support/solutions/articles/158000405095-wayground-ai-turn-worksheets-question-banks-more-into-interactive-assessments) encourages review of extracted questions.

I focused on a learner who already has several shuffled spreadsheets combined in one bank. A source file may contain mistakes even when it parses correctly. The [editor](repair-ui.mjs) puts the old and proposed keys side by side, allows a single-question override and leaves the source file untouched. Common letter-dependent phrasing and short answers are handled individually. This heuristic cannot detect every reference. A subject expert still has to check the choice and any attached explanation.

## Decisions an engineer can inspect

### 1. Compare the meaning of an answer key across papers

[Audit implementation](audit.mjs) · [Fixtures](../exam-server/audit.test.mjs)

- The parser rejects malformed options first. Group by the tuple of prompt, shared passage and sorted options. Preserve case, symbols and internal spacing. Normalize NFC, line endings and surrounding whitespace.
- Resolve each letter against its **original** options before sorting. Two distinct known answer texts in a group trigger a review. Missing keys are an independent signal. The audit alone never overwrites an answer.
- A group with the same letter can conflict, and a group with different letters can agree. Show paper and question numbers, and allow private text export. Confirm explicitly before practising with a flagged item.
- With n rows and at most k = 6 choices, the grouping step uses a map and O(n k log k) option comparisons, plus string processing. There is no all-pairs question scan.
- This check cannot find paraphrases, judge subject-matter truth or validate a wrong key repeated consistently. Option references such as “both A and B” and equivalent short answers require judgement. Paper scans with no parsed text bypass this check.

### 2. Keep confidence out of the score

[Grading](core.mjs) · [Selection and paired comparison](focus.mjs) · [UI](insights.mjs)

Confidence is optional and resets when an answer changes. A review flag never implies a confidence level. Only answered, graded items enter the confidence bands. An unlabeled correct answer stays outside the queue. Existing saved attempts work without confidence fields.

| Priority | Condition | Default |
|---|---|---|
| 1 | Incorrect and sure | Include |
| 2 | Other incorrect, including unrated | Include |
| 3 | Correct and unsure or guessed | Include |
| 4 | Blank with a known key | Optional, selected when the other groups are empty |
| Deferred | Missing key, unresolved short response or essay | Exclude |

Within a group, preserve source order. The default cap is five. Learners can change the groups or the cap. The next round has a new ID, its own ten-point scale, and the passage on each selected item. A CA4 writing task stays in the original paper. The new test does not represent a full CA4 exam.

Only the preceding per-item state and source positions accompany a retry. No recursive copy of a learner's attempt is stored. A paired comparison uses the same resolved positions on both sides. An unanswered item with a key counts as zero. The report separates corrections, successful answers to blanks and previously correct items lost. The original result is available in memory during practice. Persisting a round is an explicit action. A saved image/PDF receipt cannot reproduce a file the server never received.

### 3. Preserve relevant context during repair and reuse

- The working copy supports 100 undo steps in memory. Each batch checks the row ID and prior key before replacing any rows. A new edit clears redo. Account saves are explicit, with a separate record for a revised copy. The edit history stays in the browser.
- The optional clean practice pool checks conflicts against the full bank before applying the topic filter. It processes entire passage groups in source order, skipping a whole block if any row lacks a key, conflicts or repeats. This conservative rule may exclude additional questions. It does not optimize the number of retained blocks.
- The [Excel writer](export-bank.mjs) builds a new static workbook. It preserves parsed fields and string IDs. It cannot preserve arbitrary extra sheets, images, original cell styles or unknown columns. The new workbook must pass import checks and the 5 MB limit. Supported CA4 banks regenerate the reference table, writing tasks and marking rubric. The exported file includes answers.
- [Browser tests](../exam-server/repair_ui.py) verify the preview, undo, separate saves with a simulated account, export, re-import and grading. A generated CA4 exam exercises the four-sheet conversion.

## Reproducible evaluation

From the repository root with Node 22+ and Python 3.10+ installed, run

```sh
node exam-server/test.mjs
python exam-server/evaluate.py
```

| Synthetic suite | Expected results matched | Coverage |
|---|---:|---|
| Confidence assignment | 54 / 54 | Missing confidence, manual review, mixed states, 2,000 items |
| Question bank audit | 100 / 100 | 24 permutations × 4 keys and four additional bank fixtures |
| Linked repairs | 96 / 96 | 24 permutations × 4 choices, unchanged unrelated passage and exact undo |
| Combined | 250 / 250 | Deterministic contract checks |

The Python harness sends synthetic fixtures to the actual JavaScript functions over standard input. Its expected labels are authored separately. A single mismatch fails the run. The permutation cases are correlated. A perfect fixture score cannot estimate performance on unseen files. [Browser regression tests](../exam-server/learning_ui.py) exercise the guest flow and simulated account storage. [CI](https://github.com/DeenV0/DeenV0.github.io/actions/workflows/examlab.yml) also checks the schema in a disposable PostgreSQL instance. No real student data or production credentials are used.

## What would change the decision?

- **File review.** Ask consenting contributors for de-identified examples from different subjects. Use independent labels from two reviewers, resolve disagreements and split by source bank. Report conflict precision and recall by layout, including time spent on false alerts.
- **Study value.** Compare wrong-only practice with the proposed queue. Randomize at learner level, keep feedback and practice budgets equal, and test a predefined common item set seven days later. Track follow-up completion alongside accuracy and confidence coverage. An immediate score increase alone is insufficient.
- **Next experiment.** For 1.3, measure whether mapping unfamiliar spreadsheet columns lets learners begin practice sooner. Count lost rows and misassigned keys independently. Compare the repair preview with manual spreadsheet editing on matched tasks. Measure corrected questions per minute and key alignment on held-out pages. Uncertain rows should remain ungraded pending confirmation.

No production user study has been conducted. The public comparison contains synthetic attempts only.
