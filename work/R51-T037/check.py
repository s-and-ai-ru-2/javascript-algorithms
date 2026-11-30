#!/usr/bin/env python3
"""
R51-T037 check: Publish a runnable example for charCodes in PolynomialHash.

Runs the Jest test suite for PolynomialHash (which includes the executable
charCodes worked example) in non-watch mode and asserts a non-zero test count.
Exits non-zero on any failure.

Tool versions recorded:
  - Node: run `node --version` from repo root
  - npm / Jest: run `npm test -- --version`

Inputs and expected outputs for the charCodes example:
  Input (smallest valid): 'a'  → charToNumber → 97
  Input (ordinary):       'ab' → hash         → 51
    Derivation: charCodes(['a','b']) = [97, 98]
    Step 0: (0 * 37 + 97) % 101 = 97
    Step 1: (97 * 37 + 98) % 101 = 3687 % 101 = 51
"""
import subprocess
import sys
import re
import os

repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def run_tests():
    print(f"[check] Running Jest for PolynomialHash in {repo_root}")
    result = subprocess.run(
        ['npm', 'test', '--', '--testPathPatterns=polynomial-hash/.*PolynomialHash', '--no-coverage'],
        cwd=repo_root,
        capture_output=True,
        text=True,
    )
    combined = result.stdout + result.stderr
    print(combined)

    if result.returncode != 0:
        print("[FAIL] Jest exited with non-zero code.")
        sys.exit(1)

    match = re.search(r'(\d+) passed', combined)
    if not match:
        print("[FAIL] Could not parse test count from Jest output.")
        sys.exit(1)

    count = int(match.group(1))
    print(f"[check] Tests passed: {count}")
    if count == 0:
        print("[FAIL] Zero tests ran — expected at least 1.")
        sys.exit(1)

    print("[PASS] All PolynomialHash / charCodes checks passed.")


if __name__ == '__main__':
    run_tests()
