#!/usr/bin/env python3
"""Focused checks for R51-T049: scaling of getVerticesSortedByDfsFinishTime.

Run from anywhere:  python3 work/R51-T049/check.py
Set SKIP_INSTALL=1 to reuse an existing node_modules.
Exit status is non-zero if any correctness or operation-count assertion fails.
No assertion depends on wall-clock speed; timings are recorded only.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

WORK = Path(__file__).resolve().parent
REPO = WORK.parents[1]
SRC_REL = "src/algorithms/graph/strongly-connected-components/stronglyConnectedComponents.js"
TEST_REL = "src/algorithms/graph/strongly-connected-components/__test__/stronglyConnectedComponents.test.js"
NEW_TEST_TITLE = "should order isolated vertices by DFS finish time regardless of insertion order"
SRC = REPO / SRC_REL

# Source lines the complexity claim rests on (current file, pinned original).
SOURCE_LINES = [
    ("function under test", 21, 8, "function getVerticesSortedByDfsFinishTime(graph)"),
    ("one O(V) scan of all vertices", 33, 20, "graph.getAllVertices().forEach"),
    ("per-restart O(remaining) scan: loop guard", 58, 45,
     "while (Object.values(notVisitedVerticesSet).length)"),
    ("per-restart O(remaining) scan: root pick", 60, 47,
     "const startVertexKey = Object.keys(notVisitedVerticesSet)[0];"),
    ("result order: push on leave (decreasing finish time from top)", 49, 36,
     "verticesByDfsFinishTime.push(currentVertex);"),
]

# Fixture: vertex keys of an edgeless graph -> expected stack, top first.
# The source defines a DESCENDING interface (stack top = last finished), so
# the ascending sequence is the finish order, i.e. the stack read bottom-up.
FIXTURE = {
    "[3, 1, 2]": {"stack_top_first": [3, 2, 1], "finish_order": [1, 2, 3]},
    "[1, 2, 3]": {"stack_top_first": [3, 2, 1], "finish_order": [1, 2, 3]},
    "[3, 2, 1]": {"stack_top_first": [3, 2, 1], "finish_order": [1, 2, 3]},
    "[1]": {"stack_top_first": [1], "finish_order": [1]},
    "[]": {"stack_top_first": [], "finish_order": []},  # smallest supported graph
    # Duplicate keys are not a valid graph: Graph.addVertex throws.
    "[2, 2, 1]": {"error": "Vertex has already been added before"},
}
SIZES = [500, 1000, 2000]


def expected_ops(family, n):
    """Exact operation counts derived from the source (see README)."""
    if family == "edgeless":
        # getAllVertices: n; restart r (r = n..1): values(r) + keys(r); final values(0).
        return {"key_scan_elements": n * n + 2 * n, "dfs_roots": n, "neighbor_visits": 0}
    # star: getAllVertices n; one restart values(n) + keys(n); final values(0).
    return {"key_scan_elements": 3 * n, "dfs_roots": 1, "neighbor_visits": n - 1}


failures = []
report = {"commands": [], "source_lines": [], "versions": {}}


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
    report["versions"]["cpu"] = next((l.split(":", 1)[1].strip() for l in
                                      Path("/proc/cpuinfo").read_text().splitlines()
                                      if l.startswith("model name")), "unknown") \
        if Path("/proc/cpuinfo").exists() else "unknown"


def main():
    versions()

    lines = SRC.read_text().split("\n")
    for desc, line_no, pinned_no, needle in SOURCE_LINES:
        actual = lines[line_no - 1].strip() if line_no <= len(lines) else ""
        ok = needle in actual
        report["source_lines"].append({"role": desc, "line": f"{SRC_REL}:{line_no}",
                                       "pinned_line": pinned_no, "expected_code": needle,
                                       "actual_code": actual, "pass": ok})
        check(f"{desc} at {SRC_REL}:{line_no}", ok, f"line is: {actual!r}")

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
        asserts = [a for t in res["testResults"] if t["name"].endswith(TEST_REL)
                   for a in t["assertionResults"]]
        report["scc_tests"] = [{"title": a["title"], "status": a["status"]} for a in asserts]
        new = [a for a in asserts if a["title"] == NEW_TEST_TITLE]
        check("new SCC regression ran and passed", len(new) == 1 and new[0]["status"] == "passed")
        check("all SCC tests passed", bool(asserts) and all(a["status"] == "passed" for a in asserts))

    p = run(["npx", "eslint", SRC_REL, TEST_REL])
    check("eslint on changed files", p.returncode == 0, p.stdout[-500:])

    # Experiment: one Node process. Wall time of the whole process is measured
    # here so startup + compilation can be compared with algorithm time.
    t = time.perf_counter()
    p = run(["node", "work/R51-T049/bench.js"])
    wall_ms = (time.perf_counter() - t) * 1000
    check("bench.js ran", p.returncode == 0, p.stderr[-800:])
    if p.returncode != 0:
        return finish()
    bench = json.loads(p.stdout)
    algo_ms = sum(sum(e["times_ms"]) for e in bench["experiment"])
    report["phases_ms"] = {
        "process_wall_total": round(wall_ms, 1),
        "node_startup_to_ready": round(bench["process_to_ready_ms"], 1),
        "babel_compile_and_require": round(bench["compile_ms"], 1),
        "algorithm_calls_total": round(algo_ms, 1),
    }

    report["fixture"] = []
    for name, want in FIXTURE.items():
        got = bench["fixture"][name]
        report["fixture"].append({"input": name, "expected": want, "actual": got})
        check(f"fixture {name} -> {want}", got == want, f"got {got}")

    report["experiment"] = []
    for e in bench["experiment"]:
        want = expected_ops(e["family"], e["n"])
        got = {k: e["ops"][k] for k in want}
        report["experiment"].append({
            "family": e["family"], "n": e["n"], "edges": e["edges"], "seeds": e["seeds"],
            "times_ms": [round(x, 3) for x in e["times_ms"]],
            "median_ms": round(e["median_ms"], 3),
            "range_ms": [round(e["min_ms"], 3), round(e["max_ms"], 3)],
            "correct_all_5": e["correct"], "ops_expected": want, "ops_actual": got})
        check(f"{e['family']} n={e['n']}: output correct for all 5 seeds", e["correct"] is True)
        check(f"{e['family']} n={e['n']}: ops == {want}", got == want, f"got {got}")
    check("three sizes per family measured",
          sorted({(e["family"], e["n"]) for e in bench["experiment"]}) ==
          sorted((f, n) for f in ("edgeless", "star") for n in SIZES))
    return finish()


def finish():
    report["result"] = "FAIL" if failures else "PASS"
    report["failures"] = failures
    (WORK / "results.json").write_text(json.dumps(report, indent=2) + "\n")
    if "experiment" in report:
        rows = ["| family | n (= V) | E | median ms | range ms | key scans | roots | correct |",
                "|---|---|---|---|---|---|---|---|"]
        for e in report["experiment"]:
            rows.append(f"| {e['family']} | {e['n']} | {e['edges']} | {e['median_ms']} | "
                        f"{e['range_ms'][0]}–{e['range_ms'][1]} | {e['ops_actual']['key_scan_elements']} | "
                        f"{e['ops_actual']['dfs_roots']} | {e['correct_all_5']} |")
        ph = report.get("phases_ms", {})
        rows += ["", "| phase | ms |", "|---|---|"] + [f"| {k} | {v} |" for k, v in ph.items()]
        (WORK / "timings.md").write_text("\n".join(rows) + "\n")
    print(f"\n{report['result']}: {len(failures)} failure(s). Details in {WORK / 'results.json'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
