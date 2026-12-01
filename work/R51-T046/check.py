#!/usr/bin/env python3
"""Focused checks for R51-T046: refactor of sieveOfEratosthenes.

Run from anywhere:  python3 work/R51-T046/check.py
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
TARGET_REL = "src/algorithms/math/sieve-of-eratosthenes/sieveOfEratosthenes.js"
TEST_REL = "src/algorithms/math/sieve-of-eratosthenes/__test__/sieveOfEratosthenes.test.js"
TARGET = REPO / TARGET_REL
BEFORE = WORK / "before" / "sieveOfEratosthenes.js"

# Fixture: maxNumber -> expected result. maxNumber is an INCLUSIVE bound
# (the existing public contract); 11 and 12 show the boundary behaviour.
FIXTURE = {
    1: [],
    2: [2],
    9: [2, 3, 5, 7],
    11: [2, 3, 5, 7, 11],
    12: [2, 3, 5, 7, 11],
}
EQUIVALENCE_RANGE = range(0, 1001)  # before vs after compared on every n here

failures = []
report = {"commands": [], "fixture": [], "equivalence": {}, "versions": {}}


def run(cmd, **kw):
    print("$ " + " ".join(cmd), flush=True)
    proc = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, **kw)
    report["commands"].append({"cmd": " ".join(cmd), "exit": proc.returncode})
    return proc


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def versions():
    for tool, cmd in {
        "python": [sys.executable, "--version"],
        "node": ["node", "--version"],
        "npm": ["npm", "--version"],
        "jest": ["npx", "jest", "--version"],
        "eslint": ["npx", "eslint", "--version"],
        "git_head": ["git", "rev-parse", "HEAD"],
    }.items():
        p = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
        report["versions"][tool] = (p.stdout or p.stderr).strip()


def node_eval(module_path, inputs):
    """Import an ESM copy of `module_path` in Node and return {n: result}."""
    tmp = Path(tempfile.mkdtemp(prefix="sieve-"))
    try:
        mod = tmp / "sieve.mjs"
        shutil.copy(module_path, mod)
        runner = tmp / "run.mjs"
        runner.write_text(
            "import sieve from './sieve.mjs';\n"
            f"const inputs = {json.dumps(list(inputs))};\n"
            "const out = {};\n"
            "for (const n of inputs) out[n] = sieve(n);\n"
            "process.stdout.write(JSON.stringify(out));\n"
        )
        p = subprocess.run(["node", str(runner)], capture_output=True, text=True)
        if p.returncode != 0:
            raise RuntimeError(p.stderr)
        return {int(k): v for k, v in json.loads(p.stdout).items()}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    versions()

    # 1. Install from the lockfile.
    if os.environ.get("SKIP_INSTALL") != "1":
        p = run(["npm", "ci", "--no-audit", "--no-fund"])
        check("npm ci from package-lock.json", p.returncode == 0, p.stderr[-500:])
    else:
        report["commands"].append({"cmd": "npm ci (skipped: SKIP_INSTALL=1)", "exit": None})

    # 2. Repository test script, non-watch, whole suite.
    jest_json = WORK / "jest-results.json"
    p = run(["npm", "test", "--", "--ci", "--watchAll=false",
             "--json", f"--outputFile={jest_json}"])
    check("npm test (full suite, --ci)", p.returncode == 0, p.stderr[-500:])
    if jest_json.exists():
        res = json.loads(jest_json.read_text())
        report["jest_totals"] = {k: res[k] for k in (
            "numTotalTestSuites", "numTotalTests", "numPassedTests", "numFailedTests")}
        check("suite ran a nonzero number of tests", res["numTotalTests"] > 0,
              f"{res['numTotalTests']} tests")
        sieve = [t for t in res["testResults"] if t["name"].endswith(TEST_REL)]
        sieve_tests = [a for t in sieve for a in t["assertionResults"]]
        report["sieve_tests"] = [
            {"title": a["title"], "status": a["status"]} for a in sieve_tests]
        check("sieve test file executed", len(sieve_tests) == 4,
              f"{len(sieve_tests)} tests (expected 4)")
        check("all sieve tests passed",
              bool(sieve_tests) and all(a["status"] == "passed" for a in sieve_tests))
    else:
        check("jest JSON results written", False)

    # 3. Lint the touched files with the repo's ESLint config.
    p = run(["npx", "eslint", TARGET_REL, TEST_REL])
    check("eslint on changed files", p.returncode == 0, p.stdout[-500:])

    # 4. Fixture: explicit expected values against the refactored module.
    after_fx = node_eval(TARGET, FIXTURE)
    for n, expected in FIXTURE.items():
        actual = after_fx[n]
        report["fixture"].append({"input": n, "expected": expected, "actual": actual,
                                  "pass": actual == expected})
        check(f"sieveOfEratosthenes({n}) == {expected}", actual == expected,
              f"got {actual}")

    # 5. Before/after agreement over a range of inputs.
    before = node_eval(BEFORE, EQUIVALENCE_RANGE)
    after = node_eval(TARGET, EQUIVALENCE_RANGE)
    mismatches = [n for n in EQUIVALENCE_RANGE if before[n] != after[n]]
    report["equivalence"] = {
        "range": [EQUIVALENCE_RANGE.start, EQUIVALENCE_RANGE.stop - 1],
        "inputs_compared": len(EQUIVALENCE_RANGE),
        "mismatches": mismatches[:20],
    }
    check(f"before == after for n in 0..{EQUIVALENCE_RANGE.stop - 1}",
          not mismatches, f"mismatches at {mismatches[:5]}")

    report["result"] = "FAIL" if failures else "PASS"
    report["failures"] = failures
    (WORK / "results.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"\n{report['result']}: {len(failures)} failure(s). Details in {WORK / 'results.json'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
