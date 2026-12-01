#!/usr/bin/env python3
"""Focused checks for R51-T050: a regression test that kills a one-line mutant
of euclideanDistance.

Run from anywhere:  python3 work/R51-T050/check.py
Set SKIP_INSTALL=1 to reuse an existing node_modules.
Exit status is non-zero if any step or assertion fails.

The mutant lives only in a generated temporary copy (work/R51-T050/mutant/,
git-ignored). Jest is pointed at it with moduleNameMapper, so the real source
file is never edited.
"""
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

WORK = Path(__file__).resolve().parent
REPO = WORK.parents[1]
SRC_REL = "src/algorithms/math/euclidean-distance/euclideanDistance.js"
MATRIX_REL = "src/algorithms/math/matrix/Matrix.js"
TEST_DIR = "src/algorithms/math/euclidean-distance/__tests__/"
NEW_TEST = TEST_DIR + "euclideanDistanceRegression.test.js"
NEW_TEST_COUNT = 3
KILLER = "should square each coordinate difference before summing"
PINNED = "85293e3e2b88f4d2ce330d956b139cf628aa1e82"

ORIGINAL_LINE = "squaresTotal += (aCellValue - bCellValue) ** 2;"
MUTANT_LINE = "squaresTotal += Math.abs(aCellValue - bCellValue);"  # Manhattan slip
MUTANT_DIR = WORK / "mutant"

# Preconditions and the source lines establishing them (file, line, code).
PRECONDITIONS = [
    ("both inputs are validated before any arithmetic", SRC_REL, 16,
     "mtrx.validateSameShape(a, b);"),
    ("each input is an array whose first element is an array (so [[]] is valid)",
     MATRIX_REL, 34, "|| !Array.isArray(m[0])"),
    ("inputs have the same number of dimensions", MATRIX_REL, 68,
     "if (aShape.length !== bShape.length) {"),
    ("inputs have the same size in every dimension", MATRIX_REL, 73,
     "if (aShape.pop() !== bShape.pop()) {"),
    ("every cell of a is paired with the cell of b at the same indices", SRC_REL, 21,
     "const bCellValue = mtrx.getCellAtIndex(b, indices);"),
    ("PROTECTED: each difference is squared before summing", SRC_REL, 22, ORIGINAL_LINE),
    ("output is a number rounded to 2 decimals", SRC_REL, 25,
     "return Number(Math.sqrt(squaresTotal).toFixed(2));"),
]


def euclid(a, b):
    """Independent reference: flatten, sum of squares, sqrt, round to 2 dp."""
    def flat(m):
        return [x for row in m for x in (flat(row) if isinstance(row, list) else [row])] \
            if isinstance(m, list) else [m]
    total = sum((x - y) ** 2 for x, y in zip(flat(a), flat(b)))
    return round(math.sqrt(total) + 0.0, 2)


def manhattan_root(a, b):
    def flat(m):
        return [x for row in m for x in (flat(row) if isinstance(row, list) else [row])]
    return round(math.sqrt(sum(abs(x - y) for x, y in zip(flat(a), flat(b)))), 2)


# Fixture: literal inputs and expected outputs (also written in the test file).
FIXTURE = [
    ("smallest valid", [[]], [[]], 0),
    ("one cell, reduced distinguishing input", [[0]], [[2]], 2),
    ("ordinary 3-4-5", [[0, 0]], [[3, 4]], 5),
]

failures = []
report = {"commands": [], "preconditions": [], "versions": {}}


def run(cmd):
    print("$ " + " ".join(cmd), flush=True)
    proc = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    report["commands"].append({"cmd": " ".join(cmd), "exit": proc.returncode})
    return proc


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def versions():
    for tool, cmd in {
        "python": [sys.executable, "--version"], "node": ["node", "--version"],
        "npm": ["npm", "--version"], "jest": ["npx", "jest", "--version"],
        "eslint": ["npx", "eslint", "--version"], "git_head": ["git", "rev-parse", "HEAD"],
    }.items():
        p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
        report["versions"][tool] = (p.stdout or p.stderr).strip()


def jest_euclid(label, mapper=None):
    """Run only the euclidean-distance tests; optionally redirect the import."""
    out = WORK / f"jest-{label}.json"
    cmd = ["npx", "jest", "--ci", "--watchAll=false", TEST_DIR, "--json", f"--outputFile={out}"]
    if mapper:
        config = {"rootDir": str(REPO), "testRegex": "(/__tests__/.*|(\\.|/)(test|spec))\\.jsx?$",
                  "moduleNameMapper": mapper}
        cmd = ["npx", "jest", "--ci", "--watchAll=false", "--config", json.dumps(config),
               TEST_DIR, "--json", f"--outputFile={out}"]
    p = run(cmd)
    res = json.loads(out.read_text())
    out.unlink()
    tests = {}
    for suite in res["testResults"]:
        for a in suite["assertionResults"]:
            tests[a["title"]] = {"status": a["status"],
                                 "message": "\n".join(a.get("failureMessages") or [])[:600]}
    return p.returncode, tests


def build_mutant():
    source = (REPO / SRC_REL).read_text()
    if source.count(ORIGINAL_LINE) != 1:
        raise RuntimeError("original accumulation line not found exactly once")
    mutant = source.replace(ORIGINAL_LINE, MUTANT_LINE).replace(
        "from '../matrix/Matrix'", f"from '{(REPO / MATRIX_REL).with_suffix('')}'")
    shutil.rmtree(MUTANT_DIR, ignore_errors=True)
    MUTANT_DIR.mkdir()
    (MUTANT_DIR / "euclideanDistance.js").write_text(mutant)
    diff = [(i + 1, o, m) for i, (o, m) in
            enumerate(zip(source.split("\n"), mutant.split("\n"))) if o != m]
    return diff


def main():
    versions()

    # 1. Preconditions named by source line.
    for desc, rel, line_no, needle in PRECONDITIONS:
        lines = (REPO / rel).read_text().split("\n")
        actual = lines[line_no - 1].strip() if line_no <= len(lines) else ""
        ok = needle in actual
        report["preconditions"].append({"precondition": desc, "line": f"{rel}:{line_no}",
                                        "expected_code": needle, "actual_code": actual, "pass": ok})
        check(f"precondition '{desc}' at {rel}:{line_no}", ok, f"line is: {actual!r}")

    # 2. Final implementation is untouched: no mutation, no test-only branch.
    p = run(["git", "diff", "--quiet", PINNED, "--", SRC_REL])
    check(f"{SRC_REL} is byte-identical to the pinned original", p.returncode == 0)

    # 3. Independent expected values (Python reference) agree with the fixture.
    report["fixture"] = []
    for name, a, b, expected in FIXTURE:
        ref = euclid(a, b)
        report["fixture"].append({"case": name, "a": a, "b": b, "expected": expected,
                                  "python_reference": ref, "manhattan_mutant_math": manhattan_root(a, b)})
        check(f"reference euclid({a}, {b}) == {expected}", ref == expected, f"got {ref}")

    # 4. Input reduction: for one cell, sqrt(d^2) = |d| and sqrt(|d|) agree only
    #    for |d| in {0, 1}; |d| = 2 is the smallest distinguishing difference.
    reduction = [{"d": d, "original": euclid([[0]], [[d]]), "mutant": manhattan_root([[0]], [[d]])}
                 for d in range(4)]
    report["reduction"] = reduction
    smallest = next(r["d"] for r in reduction if r["original"] != r["mutant"])
    check("smallest distinguishing single-cell difference is 2", smallest == 2, f"got {smallest}")

    # 5. Install, full suite, lint.
    if os.environ.get("SKIP_INSTALL") != "1":
        p = run(["npm", "ci", "--no-audit", "--no-fund"])
        check("npm ci from package-lock.json", p.returncode == 0, p.stderr[-500:])

    jest_json = WORK / "jest-results.json"
    p = run(["npm", "test", "--", "--ci", "--watchAll=false", "--json", f"--outputFile={jest_json}"])
    check("npm test (full suite, --ci)", p.returncode == 0, p.stderr[-800:])
    if jest_json.exists():
        res = json.loads(jest_json.read_text())
        report["jest_totals"] = {k: res[k] for k in (
            "numTotalTestSuites", "numTotalTests", "numPassedTests", "numFailedTests")}
        check("suite ran a nonzero number of tests", res["numTotalTests"] > 0)
        asserts = [a for t in res["testResults"] if t["name"].endswith(NEW_TEST)
                   for a in t["assertionResults"]]
        report["new_tests"] = [{"title": a["title"], "status": a["status"]} for a in asserts]
        check(f"{NEW_TEST}: {NEW_TEST_COUNT} tests ran and passed",
              len(asserts) == NEW_TEST_COUNT and all(a["status"] == "passed" for a in asserts))

    p = run(["npx", "eslint", SRC_REL, NEW_TEST])
    check("eslint on changed files", p.returncode == 0, p.stdout[-500:])

    # 6. Original vs mutant on the same named assertion.
    code_o, original = jest_euclid("original")
    diff = build_mutant()
    report["mutant"] = {"file": str(MUTANT_DIR.relative_to(REPO) / "euclideanDistance.js"),
                        "changed_lines": [{"line": n, "original": o.strip(), "mutant": m.strip()}
                                          for n, o, m in diff]}
    accumulation_changes = [d for d in diff if d[0] == 22]
    check("mutant differs from the original in exactly one algorithm line (22)",
          len(accumulation_changes) == 1 and all(d[0] in (5, 22) for d in diff),
          f"changed lines {[d[0] for d in diff]}")
    mapper = {"^\\.\\./euclideanDistance$": str(MUTANT_DIR / "euclideanDistance.js")}
    code_m, mutant = jest_euclid("mutant", mapper)
    report["original_run"] = {"exit": code_o, "tests": original}
    report["mutant_run"] = {"exit": code_m, "tests": mutant}

    check(f"original passes '{KILLER}'", original.get(KILLER, {}).get("status") == "passed")
    killed = mutant.get(KILLER, {})
    check(f"mutant fails '{KILLER}'", killed.get("status") == "failed")
    msg = killed.get("message", "")
    check("mutant failure is semantic: expected 2, received 1.41",
          "Expected: 2" in msg and "Received: 1.41" in msg, msg[:300])
    report["other_tests_vs_mutant"] = {t: r["status"] for t, r in mutant.items() if t != KILLER}

    shutil.rmtree(MUTANT_DIR, ignore_errors=True)
    p = run(["git", "diff", "--quiet", PINNED, "--", SRC_REL])
    check("source still identical to pinned original after the mutant run", p.returncode == 0)

    report["result"] = "FAIL" if failures else "PASS"
    report["failures"] = failures
    (WORK / "results.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"\n{report['result']}: {len(failures)} failure(s). Details in {WORK / 'results.json'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
