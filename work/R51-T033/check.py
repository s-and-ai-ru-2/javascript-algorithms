#!/usr/bin/env python3
"""Focused check runner for R51-T033 (regularExpressionMatching.js)."""

import json
import os
import subprocess
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def run(cmd):
    res = subprocess.run(cmd, cwd=REPO_ROOT, capture_output=True, text=True)
    return res.returncode, res.stdout, res.stderr


def main():
    rc_jest, out_jest, err_jest = run([
        "npx", "jest",
        "src/algorithms/string/regular-expression-matching",
        "--no-watchman", "--json",
    ])
    if rc_jest != 0:
        print(err_jest or out_jest, file=sys.stderr)
        sys.exit(rc_jest)

    jest_data = json.loads(out_jest)
    num_passed = jest_data.get("numPassedTests", 0)
    num_failed = jest_data.get("numFailedTests", 0)
    if num_passed <= 0 or num_failed != 0:
        print(f"Unexpected Jest counts: passed={num_passed}, failed={num_failed}", file=sys.stderr)
        sys.exit(1)

    rc_lint, out_lint, err_lint = run([
        "npx", "eslint",
        "src/algorithms/string/regular-expression-matching/regularExpressionMatching.js",
        "src/algorithms/string/regular-expression-matching/__test__/regularExpressionMatching.test.js",
    ])
    if rc_lint != 0:
        print(out_lint or err_lint, file=sys.stderr)
        sys.exit(rc_lint)

    _, node_ver, _ = run(["node", "-v"])
    _, npm_ver, _ = run(["npm", "-v"])

    evidence = {
        "task_id": "R51-T033",
        "target": "src/algorithms/string/regular-expression-matching/regularExpressionMatching.js#L11",
        "oracle": "Native JS RegExp('^' + pattern + '$').test(str) over 49 (7x7) string/pattern pairs",
        "command": "npx jest src/algorithms/string/regular-expression-matching --no-watchman --json",
        "numPassedTests": num_passed,
        "numFailedTests": num_failed,
        "eslintPassed": True,
        "toolVersions": {
            "node": node_ver.strip(),
            "npm": npm_ver.strip(),
            "python": sys.version.split()[0],
        },
        "representative_cases": [
            {"string": "", "pattern": "", "expected": True, "source_line": "regularExpressionMatching.js#L33"},
            {"string": "aab", "pattern": "c*a*b", "expected": True, "source_line": "regularExpressionMatching.js#L87-L96"},
            {"string": "ab", "pattern": "a*", "expected": False, "source_line": "regularExpressionMatching.js#L98"},
        ],
    }
    with open(os.path.join(OUT_DIR, "evidence.json"), "w", encoding="utf-8") as f:
        json.dump(evidence, f, indent=2)

    print(f"R51-T033 check passed: {num_passed} Jest tests passed, ESLint clean.")


if __name__ == "__main__":
    main()
