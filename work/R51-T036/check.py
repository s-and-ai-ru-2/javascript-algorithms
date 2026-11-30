#!/usr/bin/env python3
"""
R51-T036 check: Simplify one responsibility in linearSearch.

Runs the repository Jest test suite (covering linearSearch) in non-watch mode
and asserts the test count is non-zero.  Exits non-zero on any failure.
"""
import subprocess
import sys
import re

REPO = __file__
# Navigate to repo root (two levels up from work/R51-T036/)
import os
repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def run_tests():
    """Run Jest for the linearSearch test file and capture output."""
    print(f"[check] Running Jest for linearSearch in {repo_root}")
    result = subprocess.run(
        ['npm', 'test', '--', '--testPathPatterns=linear-search', '--no-coverage'],
        cwd=repo_root,
        capture_output=True,
        text=True,
    )
    combined = result.stdout + result.stderr
    print(combined)

    if result.returncode != 0:
        print("[FAIL] Jest exited with non-zero code.")
        sys.exit(1)

    # Assert non-zero test count
    match = re.search(r'(\d+) passed', combined)
    if not match:
        print("[FAIL] Could not parse test count from Jest output.")
        sys.exit(1)

    count = int(match.group(1))
    print(f"[check] Tests passed: {count}")
    if count == 0:
        print("[FAIL] Zero tests ran — expected at least 1.")
        sys.exit(1)

    print("[PASS] All linearSearch checks passed.")

if __name__ == '__main__':
    run_tests()
