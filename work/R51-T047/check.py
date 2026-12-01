#!/usr/bin/env python3
"""Focused checks for R51-T047: executable worked example for BloomFilter.

Run from anywhere:  python3 work/R51-T047/check.py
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
SRC_REL = "src/data-structures/bloom-filter/BloomFilter.js"
TEST_DIR = "src/data-structures/bloom-filter/__test__/"
NEW_TESTS = {
    TEST_DIR + "BloomFilterWorkedExample.test.js": 2,
    TEST_DIR + "BloomFilterDocExample.test.js": 3,
}
SRC = REPO / SRC_REL

# Each precondition, the line in the CURRENT file that establishes it, the
# code that must be on that line, and the same line in the pinned original.
PRECONDITIONS = [
    ("size is a number (constructor parameter)", 32, 3,
     "@param {number} size"),
    ("storage has exactly `size` cells, indices 0..size-1", 82, 53,
     "storageCellIndex < size"),
    ("every cell starts false", 83, 54, "storage.push(false);"),
    ("hash indices are reduced into [0, size), so size >= 1", 112, 83,
     "return hash % this.size;"),
    ("item is a string (insert parameter)", 42, 13, "@param {string} item"),
    ("item must support charCodeAt, i.e. a string", 106, 77,
     "item.charCodeAt(charIndex)"),
    ("insert only ever sets a cell to true (one-way transition)", 91, 62,
     "storage[index] = true;"),
    ("mayContain returns false at the first false cell", 59, 30,
     "if (!this.storage.getValue(hashValues[hashIndex]))"),
]

# Hand-calculated trace (see hand-calculation.md).
HAND = {
    "ordinary": {
        "size": 100, "item": "abc", "hashes": [66, 63, 54],
        "true_cells_before": [], "may_before": False,
        "true_cells_after": [54, 63, 66], "may_after": True,
        "probe": "abd", "probe_hashes": [67, 64, 55], "probe_may": False,
    },
    "smallest": {
        "size": 1, "item": "", "hashes": [0, 0, 0],
        "true_cells_before": [], "may_before": False,
        "true_cells_after": [0], "may_after": True,
        "probe": "Tony Stark", "probe_hashes": [0, 0, 0], "probe_may": True,
    },
}

failures = []
report = {"commands": [], "preconditions": [], "trace": {}, "versions": {}}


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


def traced_execution():
    """Run the real class in Node and record the state at each step."""
    tmp = Path(tempfile.mkdtemp(prefix="bloom-"))
    try:
        shutil.copy(SRC, tmp / "BloomFilter.mjs")
        cases = {k: {"size": v["size"], "item": v["item"], "probe": v["probe"]}
                 for k, v in HAND.items()}
        (tmp / "trace.mjs").write_text(
            "import BloomFilter from './BloomFilter.mjs';\n"
            f"const cases = {json.dumps(cases)};\n"
            "const trueCells = (f) => [...Array(f.size).keys()].filter((i) => f.storage.getValue(i) === true);\n"
            "const out = {};\n"
            "for (const [name, c] of Object.entries(cases)) {\n"
            "  const f = new BloomFilter(c.size);\n"
            "  const t = { size: f.size, item: c.item, hashes: f.getHashValues(c.item),\n"
            "    true_cells_before: trueCells(f), may_before: f.mayContain(c.item) };\n"
            "  f.insert(c.item);\n"
            "  Object.assign(t, { true_cells_after: trueCells(f), may_after: f.mayContain(c.item),\n"
            "    probe: c.probe, probe_hashes: f.getHashValues(c.probe), probe_may: f.mayContain(c.probe) });\n"
            "  out[name] = t;\n"
            "}\n"
            "process.stdout.write(JSON.stringify(out));\n")
        p = subprocess.run(["node", str(tmp / "trace.mjs")], capture_output=True, text=True)
        if p.returncode != 0:
            raise RuntimeError(p.stderr)
        return json.loads(p.stdout)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    versions()

    # 1. Preconditions: each named line must still hold the stated code.
    lines = SRC.read_text().split("\n")
    for desc, line_no, pinned_no, needle in PRECONDITIONS:
        actual = lines[line_no - 1].strip() if line_no <= len(lines) else ""
        ok = needle in actual
        report["preconditions"].append({"precondition": desc, "line": f"{SRC_REL}:{line_no}",
                                        "pinned_line": pinned_no, "expected_code": needle,
                                        "actual_code": actual, "pass": ok})
        check(f"precondition '{desc}' at {SRC_REL}:{line_no}", ok, f"line is: {actual!r}")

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
        for rel, expected_count in NEW_TESTS.items():
            asserts = [a for t in res["testResults"] if t["name"].endswith(rel)
                       for a in t["assertionResults"]]
            report.setdefault("new_tests", {})[rel] = [
                {"title": a["title"], "status": a["status"]} for a in asserts]
            check(f"{rel}: {expected_count} tests ran and passed",
                  len(asserts) == expected_count and all(a["status"] == "passed" for a in asserts),
                  f"{[(a['title'], a['status']) for a in asserts]}")

    # 4. Lint changed files.
    p = run(["npx", "eslint", SRC_REL, *NEW_TESTS])
    check("eslint on changed files", p.returncode == 0, p.stdout[-500:])

    # 5. Hand calculation vs one traced execution.
    traced = traced_execution()
    for case, expected in HAND.items():
        report["trace"][case] = {"expected": expected, "actual": traced[case]}
        for key, value in expected.items():
            got = traced[case][key]
            check(f"{case}: {key} == {value!r}", got == value, f"got {got!r}")

    report["result"] = "FAIL" if failures else "PASS"
    report["failures"] = failures
    (WORK / "results.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"\n{report['result']}: {len(failures)} failure(s). Details in {WORK / 'results.json'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
