"""Check ExamLab's JavaScript against labelled synthetic fixtures. Python 3 + Node 22."""
from itertools import permutations
import json
from pathlib import Path
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parents[1]

# Only this adapter executes product code. Expected labels are assigned in Python.
NODE = """
import {readFileSync} from 'node:fs'
import {analyze} from './exam/focus.mjs'
import {plan,editor} from './exam/repair.mjs'
import {audit} from './exam/audit.mjs'
const cases = JSON.parse(readFileSync(0, 'utf8'))
console.log(JSON.stringify(cases.map(([task, input]) => {
  if (task === 'repair') {
    const edit = editor(input.rows)
    const patch = plan(edit.items, 0, input.key, true)
    edit.apply(patch)
    const keys = edit.items.map(q=>q.key)
    edit.undo()
    return {keys, restored: JSON.stringify(edit.items)===JSON.stringify(input.rows)}
  }
  if (task === 'audit') {
    const {conflicts, duplicates, missing} = audit(input)
    return {conflicts, duplicates, missing}
  }
  const {groups: {trap, wrong, fragile, blank}, rated} = analyze(input)
  return {trap, wrong, fragile, blank, rated}
})))
"""


def item(i, title, options, key, context=""):
    return dict(id=f"Q{i}", no=str(i+1), paper="1", title=title, ctx=context,
                opts=options, key=key, topic="Mẫu", level="", why="")


# Each row is a labelled observation, not a second implementation of grade().
# The outcome is independent of the respondent's confidence.
OBSERVATIONS = [
    # options, key, response, manual override, known outcome
    (["Hai", "Ba"], "A", "A", None, "right"),
    (["Hai", "Ba"], "A", "B", None, "wrong"),
    (["Hai", "Ba"], "A", "", None, "blank"),
    (["Hai", "Ba"], "", "B", None, "unknown"),
    (["Hai", "Ba"], "", "", None, "unknown"),
    ([], "Hà Nội", "  HÀ   NỘI ", None, "right"),
    ([], "Hà Nội", "Hà Nội", False, "right"),
    ([], "Hà Nội", "HN", True, "right"),
    ([], "Hà Nội", "Huế", False, "wrong"),
    ([], "Hà Nội", "HN", None, "check"),
    ([], "Hà Nội", "", True, "blank"),
    ([], "", "Hà Nội", True, "unknown"),
]
LEVELS = ("sure", "guess", "unsure", None)
PRIORITY = {
    "right": (None, "fragile", "fragile", None),
    "wrong": ("trap", "wrong", "wrong", "wrong"),
    "blank": ("blank",) * 4,
    "unknown": (None,) * 4,
    "check": (None,) * 4,
}


def focus_case(label, observations, confidence):
    session = dict(items=[], answers=[], manual={}, flags=[])
    if confidence is not None:
        session["confidence"] = confidence
    expected = dict(trap=[], wrong=[], fragile=[], blank=[], rated=0)
    for i, (options, key, answer, override, outcome) in enumerate(observations):
        session["items"].append(item(i, f"Câu {i+1}", options, key))
        session["answers"].append(answer)
        if override is not None:
            session["manual"][str(i)] = override
        level = None if confidence is None else confidence[i]
        bucket = PRIORITY[outcome][LEVELS.index(level)]
        if bucket:
            expected[bucket].append(i)
        if level is not None and outcome in ("right", "wrong"):
            expected["rated"] += 1
    return "focus", label, session, expected


def cases():
    for i, obs in enumerate(OBSERVATIONS):
        for level in LEVELS:
            yield focus_case(f"row {i} / {level}", [obs], [level])
    yield focus_case("legacy session", OBSERVATIONS, None)
    for offset in range(4):
        levels = [LEVELS[(i + offset) % 4] for i in range(len(OBSERVATIONS))]
        yield focus_case(f"mixed {offset}", OBSERVATIONS, levels)
    yield focus_case("full bank", (OBSERVATIONS * 167)[:2000], list(LEVELS)*500)

    # The correct option is an identity (e.g., "Đỏ"), independent of its letter.
    colors = ["Đỏ", "Vàng", "Xanh", "Trắng"]
    letters = "ABCD"
    for i, perm in enumerate(permutations(colors)):
        for j, choice in enumerate(colors):
            # Same semantic key for the first pair, different for the second.
            # Two negative controls change the passage or the option set.
            bank = [
                item(0, "Màu nào?", colors, "A", "Đoạn 1"),
                item(1, "Màu nào?", colors, "A", "Đoạn 2"),
                item(2, "Màu nào?", perm, letters[perm.index("Đỏ")], "Đoạn 1"),
                item(3, "Màu nào?", perm, letters[perm.index(choice)], "Đoạn 2"),
                item(4, "Màu nào?", colors, "A", "Đoạn 3"),
                item(5, "Màu nào?", colors[:3] + ["Đen"], "B", "Đoạn 1"),
                item(6, "Thiếu khóa", colors, ""),
            ]
            expected = dict(duplicates=[[0, 2]], conflicts=[], missing=[6])
            expected["duplicates" if j == 0 else "conflicts"].append([1, 3])
            yield "audit", f"permutation {i} / {choice}", bank, expected
            # Two papers need the same content, a different passage must stay untouched.
            rows = [item(0, "Màu nào?", colors, "", "I"),
                    item(1, "Màu nào?", perm, "B", "I"),
                    item(2, "Màu nào?", perm, "B", "II")]
            yield "repair", f"remap {i} / {choice}", dict(rows=rows, key=letters[j]), dict(
                keys=[letters[j], letters[perm.index(choice)], "B"], restored=True)
    yield "audit", "unique", [item(0, "Số?", ["1", "2"], "A")], dict(
        duplicates=[], conflicts=[], missing=[])
    # Canonically equivalent Vietnamese text is still the same question.
    title = "Thủ đô Việt Nam?"
    yield "audit", "Unicode", [
        item(0, title, [], "Hà Nội"),
        item(1, unicodedata.normalize("NFD", title), [], unicodedata.normalize("NFD", "Hà Nội")),
    ], dict(duplicates=[[0, 1]], conflicts=[], missing=[])
    yield "audit", "missing and conflicting across papers", [
        item(0, title, [], "Hà Nội"),
        dict(item(1, title, [], ""), paper="2"),
        dict(item(2, title, [], "Huế"), paper="3"),
    ], dict(duplicates=[], conflicts=[[0, 1, 2]], missing=[1])
    # Case changes can change the meaning of code. Do not merge those items.
    yield "audit", "case-sensitive code", [
        item(0, "print(x)", [], "1", "x = 1\nX = 2"),
        item(1, "print(X)", [], "2", "x = 1\nX = 2"),
    ], dict(duplicates=[], conflicts=[], missing=[])


def main():
    fixtures = list(cases())
    payload = [[kind, data] for kind, _, data, _ in fixtures]
    output = subprocess.run(
        ["node", "--input-type=module", "-e", NODE], cwd=ROOT, timeout=30,
        input=json.dumps(payload), text=True, stdout=subprocess.PIPE, check=True,
    )
    results = json.loads(output.stdout)
    if len(results) != len(fixtures):
        raise SystemExit("Unexpected number of results")
    failed = 0
    for kind in ("focus", "audit", "repair"):
        total = passed = 0
        for (task, label, _, expected), actual in zip(fixtures, results):
            if task != kind:
                continue
            total += 1
            if kind == "audit":
                # A group is a set. Ordering within/across groups has no meaning.
                for field in ("duplicates", "conflicts"):
                    actual[field] = sorted(sorted(g) for g in actual[field])
            if json.dumps(actual, sort_keys=True) == json.dumps(expected, sort_keys=True):
                passed += 1
            else:
                failed += 1
                if failed <= 4:
                    print(f"Mismatch {task} {label}: expected {str(expected)[:350]}, got {str(actual)[:350]}")
        print(f"{kind}: {passed}/{total} synthetic cases matched ({passed / total:.1%})")
    print("This checks specified rules on fixtures only. No learner improvement is measured.")
    if failed:
        raise SystemExit(f"{failed} case(s) failed")


if __name__ == "__main__":
    main()
