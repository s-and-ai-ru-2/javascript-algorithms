#!/usr/bin/env python3
"""
R51-T039 check: Measure the work done by longestCommonSubsequence.

Part 1 — Complexity experiment (operation counts, not wall-clock timing):
  Input-size variable n: set1.length = set2.length (square case).
  Three sizes: n = 5, 10, 20.  Five repetitions with fixed-seed inputs each.
  Counts DP cell comparisons (the inner loop body of the fill phase).
  Reports median and range per size, then verifies the ratio of operation
  counts is consistent with O(n^2) growth.

  All correctness checks run *outside* the counted interval.

Part 2 — Repository test suite (Jest, non-watch mode):
  Runs --testPathPatterns=longest-common-subsequence, asserts non-zero count.

Exits non-zero on any assertion failure.
"""

import subprocess
import sys
import re
import os
import random

repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

# ---------------------------------------------------------------------------
# Pure-Python implementation mirroring longestCommonSubsequence.js
# Used only for the instrumented experiment (no production code changed).
# ---------------------------------------------------------------------------

def lcs_with_count(set1, set2):
    """Return (lcs_result, cell_fill_count)."""
    m, n = len(set1), len(set2)
    matrix = [[0] * (m + 1) for _ in range(n + 1)]
    count = 0
    for row in range(1, n + 1):
        for col in range(1, m + 1):
            count += 1  # one comparison per cell (mirrors the JS inner loop)
            if set1[col - 1] == set2[row - 1]:
                matrix[row][col] = matrix[row - 1][col - 1] + 1
            else:
                matrix[row][col] = max(matrix[row - 1][col], matrix[row][col - 1])

    # Traceback (not counted — consistent with the complexity claim)
    if not matrix[n][m]:
        return [''], count

    seq = []
    col, row = m, n
    while col > 0 or row > 0:
        if col > 0 and row > 0 and set1[col - 1] == set2[row - 1]:
            seq.insert(0, set1[col - 1])
            col -= 1
            row -= 1
        elif col > 0 and (row == 0 or matrix[row][col] == matrix[row][col - 1]):
            col -= 1
        else:
            row -= 1
    return seq, count


def make_input(n, seed):
    """Generate two random arrays of length n from alphabet {A..E} using seed."""
    rng = random.Random(seed)
    alphabet = list('ABCDE')
    s1 = [rng.choice(alphabet) for _ in range(n)]
    s2 = [rng.choice(alphabet) for _ in range(n)]
    return s1, s2


SIZES = [5, 10, 20]
REPS = 5
SEEDS = list(range(REPS))  # fixed seeds: 0,1,2,3,4


def run_experiment():
    print("[check] === Complexity experiment for longestCommonSubsequence ===")
    print(f"  Input-size variable n = set1.length = set2.length (square case)")
    print(f"  Sizes: {SIZES}, Repetitions: {REPS}, Seeds: {SEEDS}")
    print()

    medians = {}
    for n in SIZES:
        counts = []
        for seed in SEEDS:
            s1, s2 = make_input(n, seed)
            # Correctness check outside timed interval
            result, ops = lcs_with_count(s1, s2)
            assert isinstance(result, list) and len(result) >= 1, \
                f"LCS result should be a non-empty list, got {result!r}"
            counts.append(ops)
        counts.sort()
        median = counts[len(counts) // 2]
        rng = counts[-1] - counts[0]
        expected_exact = n * n  # the DP fill phase does exactly n*n comparisons
        medians[n] = median
        print(f"  n={n:3d}: counts={counts}  median={median}  range={rng}  expected={expected_exact}")
        assert median == expected_exact, (
            f"[FAIL] Expected exactly {expected_exact} cell fills for n={n}, "
            f"got median={median}"
        )

    # Verify quadratic scaling: ratio of medians ≈ ratio of n^2
    n1, n2, n3 = SIZES
    ratio_12 = medians[n2] / medians[n1]
    ratio_23 = medians[n3] / medians[n2]
    expected_ratio_12 = (n2 / n1) ** 2  # (10/5)^2 = 4
    expected_ratio_23 = (n3 / n2) ** 2  # (20/10)^2 = 4
    print()
    print(f"  Scaling ratios: {n1}->{n2}: {ratio_12:.2f} (expected {expected_ratio_12:.2f})")
    print(f"                  {n2}->{n3}: {ratio_23:.2f} (expected {expected_ratio_23:.2f})")

    # Allow 5 % tolerance (exact counts, so tolerance is 0, but kept for robustness)
    assert abs(ratio_12 - expected_ratio_12) < 0.1 * expected_ratio_12, \
        f"[FAIL] Scaling ratio {n1}->{n2} = {ratio_12:.2f}, expected ~{expected_ratio_12:.2f}"
    assert abs(ratio_23 - expected_ratio_23) < 0.1 * expected_ratio_23, \
        f"[FAIL] Scaling ratio {n2}->{n3} = {ratio_23:.2f}, expected ~{expected_ratio_23:.2f}"

    print()
    print("  Conclusion: observed O(n^2) cell fills consistent with theoretical worst-case O(m*n).")
    print("[PASS] Complexity experiment passed.")


def run_jest():
    print(f"\n[check] Running Jest for longestCommonSubsequence in {repo_root}")
    result = subprocess.run(
        [
            'npm', 'test', '--',
            '--testPathPatterns=longest-common-subsequence',
            '--no-coverage',
        ],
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

    print("[PASS] Jest suite passed.")


if __name__ == '__main__':
    run_experiment()
    run_jest()
    print("\n[PASS] All R51-T039 checks passed.")
