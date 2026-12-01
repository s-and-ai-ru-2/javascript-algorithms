#!/usr/bin/env python3
"""Focused checks for R51-T048: empty-product path of factorial.

Run from anywhere:  python3 work/R51-T048/check.py
Set SKIP_INSTALL=1 to reuse an existing node_modules.
Exit status is non-zero if any step or assertion fails.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

WORK = Path(__file__).resolve().parent
REPO = WORK.parents[1]
SRC_REL = "src/algorithms/math/factorial/factorial.js"
NEW_TEST = "src/algorithms/math/factorial/__test__/factorialEmptyProduct.test.js"
NEW_TEST_COUNT = 3
SRC = REPO / SRC_REL

# The branch under test, by source line (current file, pinned original).
BRANCH_LINES = [
    ("initial value returned when the loop is skipped", 9, 6, "let result = 1;"),
    ("loop guard: false at once when number < 2", 11, 8, "for (let i = 2; i <= number; i += 1)"),
    ("loop body (must NOT run on the empty-product path)", 12, 9, "result *= i;"),
    ("return of the unchanged initial value", 15, 12, "return result;"),
]
LOOP_BODY = "result *= i;"

# Fixture: input -> (expected result, expected loop iterations).
# iterations == 0 proves the input reaches the empty-product path.
FIXTURE = {0: (1, 0), 1: (1, 0), 2: (2, 1), 5: (120, 4)}
# Order of calls for the "success after the empty case" check.
SEQUENCE = [0, 5, 0, 2]
SEQUENCE_EXPECTED = [1, 120, 1, 2]

failures = []
report = {"commands": [], "branch_lines": [], "fixture": [], "versions": {}}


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


def instrumented_run():
    """Run a copy of factorial whose loop body also counts iterations."""
    source = SRC.read_text()
    if source.count(LOOP_BODY) != 1:
        raise RuntimeError("loop body not found exactly once; cannot instrument")
    tmp = Path(tempfile.mkdtemp(prefix="factorial-"))
    try:
        (tmp / "factorial.mjs").write_text(
            source.replace(LOOP_BODY, LOOP_BODY + " globalThis.iterations += 1;"))
        (tmp / "run.mjs").write_text(
            "import factorial from './factorial.mjs';\n"
            f"const inputs = {json.dumps(list(FIXTURE))};\n"
            f"const sequence = {json.dumps(SEQUENCE)};\n"
            "const fixture = {};\n"
            "for (const n of inputs) {\n"
            "  globalThis.iterations = 0;\n"
            "  let threw = false; let result;\n"
            "  try { result = factorial(n); } catch (e) { threw = true; }\n"
            "  fixture[n] = { result, iterations: globalThis.iterations, threw };\n"
            "}\n"
            "globalThis.iterations = 0;\n"
            "const seq = sequence.map((n) => factorial(n));\n"
            "globalThis.iterations = 0;\n"
            "const outOfDomain = { '-1': factorial(-1), '2.5': factorial(2.5) };\n"
            "process.stdout.write(JSON.stringify({ fixture, seq, outOfDomain }));\n")
        p = subprocess.run(["node", str(tmp / "run.mjs")], capture_output=True, text=True)
        if p.returncode != 0:
            raise RuntimeError(p.stderr)
        return json.loads(p.stdout)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    versions()

    # 1. The tested branch, named by source line.
    lines = SRC.read_text().split("\n")
    for desc, line_no, pinned_no, needle in BRANCH_LINES:
        actual = lines[line_no - 1].strip() if line_no <= len(lines) else ""
        ok = needle in actual
        report["branch_lines"].append({"role": desc, "line": f"{SRC_REL}:{line_no}",
                                       "pinned_line": pinned_no, "expected_code": needle,
                                       "actual_code": actual, "pass": ok})
        check(f"{desc} at {SRC_REL}:{line_no}", ok, f"line is: {actual!r}")

    # 2. Install from lockfile.
    if os.environ.get("SKIP_INSTALL") != "1":
        p = run(["npm", "ci", "--no-audit", "--no-fund"])
        check("npm ci from package-lock.json", p.returncode == 0, p.stderr[-500:])

    # 3. Repository test script, non-watch, full suite.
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
              len(asserts) == NEW_TEST_COUNT and all(a["status"] == "passed" for a in asserts),
              f"{[(a['title'], a['status']) for a in asserts]}")

    # 4. Lint changed files.
    p = run(["npx", "eslint", SRC_REL, NEW_TEST])
    check("eslint on changed files", p.returncode == 0, p.stdout[-500:])

    # 5. Fixture with explicit expected values; iteration count proves the path.
    out = instrumented_run()
    for n, (exp_result, exp_iter) in FIXTURE.items():
        got = out["fixture"][str(n)]
        report["fixture"].append({"input": n, "expected": exp_result, "actual": got["result"],
                                  "expected_iterations": exp_iter,
                                  "actual_iterations": got["iterations"], "threw": got["threw"]})
        check(f"factorial({n}) == {exp_result}", got["result"] == exp_result, f"got {got['result']}")
        check(f"factorial({n}) did not throw", got["threw"] is False)
        path = "empty-product path (loop skipped)" if exp_iter == 0 else f"loop ran {exp_iter}x"
        check(f"factorial({n}) loop iterations == {exp_iter} [{path}]",
              got["iterations"] == exp_iter, f"got {got['iterations']}")

    # 6. Ordinary calls still succeed after the empty-product case.
    report["sequence"] = {"inputs": SEQUENCE, "expected": SEQUENCE_EXPECTED, "actual": out["seq"]}
    check(f"call sequence {SEQUENCE} -> {SEQUENCE_EXPECTED}", out["seq"] == SEQUENCE_EXPECTED,
          f"got {out['seq']}")

    # Informational only: inputs outside the documented domain (non-negative integers).
    report["out_of_domain_observations"] = out["outOfDomain"]

    report["result"] = "FAIL" if failures else "PASS"
    report["failures"] = failures
    (WORK / "results.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"\n{report['result']}: {len(failures)} failure(s). Details in {WORK / 'results.json'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
