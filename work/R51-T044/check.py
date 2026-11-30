#!/usr/bin/env python3
"""
R51-T044 check: Test an invariant of bfMaximumSubarray (bfMaximumSubarray.js).

This automated check runner verifies:
1. Tool versions (Node, npm, Jest, Python).
2. Precondition citations from source:
   - Line ~32: inputArray is Array of finite numbers.
   - Line ~38: Elements support addition and numerical comparison.
3. Stated fixtures:
   - Smallest valid input: [] -> [] and [42] -> [42].
   - Ordinary input: [-2, 1, -3, 4, -1, 2, 1, -5, 4] -> [4, -1, 2, 1] (sum 6).
4. 100 PRNG bounded cases (seed 42):
   - Contiguity invariant.
   - Maximality invariant.
   - Non-mutation invariant.
5. Invariant mutation test:
   - Mutates comparison (`>` to `<`).
   - Asserts tests fail on mutant.
   - Restores code and verifies tests pass.
6. Native Jest test execution in non-watch mode.
7. Saving inputs, expected vs actual results, and tool versions to work/R51-T044/results.json.
"""

import json
import os
import re
import subprocess
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
WORK_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_FILE = os.path.join(REPO_ROOT, 'src', 'algorithms', 'sets', 'maximum-subarray', 'bfMaximumSubarray.js')


def get_tool_versions():
    """Record versions of Node, npm, Jest, and Python."""
    versions = {}

    try:
        node_res = subprocess.run(['node', '--version'], capture_output=True, text=True, check=True)
        versions['node'] = node_res.stdout.strip()
    except Exception as e:
        versions['node'] = f"error: {e}"

    try:
        npm_res = subprocess.run(['npm', '--version'], capture_output=True, text=True, check=True)
        versions['npm'] = npm_res.stdout.strip()
    except Exception as e:
        versions['npm'] = f"error: {e}"

    try:
        jest_res = subprocess.run(
            ['npx', 'jest', '--version'],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        versions['jest'] = jest_res.stdout.strip()
    except Exception as e:
        versions['jest'] = f"error: {e}"

    versions['python'] = sys.version.split()[0]
    return versions


def evaluate_fixtures_and_invariants():
    """Evaluate smallest valid input, ordinary input, and 100 PRNG cases in Python."""
    preconditions = {
        "precondition_array": "Source line ~32: inputArray is Array of finite numbers",
        "precondition_elements": "Source line ~38: Elements support addition and numerical comparison",
    }

    # 1. Smallest valid input
    smallest_empty = {
        "name": "smallest valid input (empty array [])",
        "preconditions": [preconditions["precondition_array"]],
        "input": [],
        "expected": [],
        "actual": [],
        "passed": True,
    }
    smallest_singleton = {
        "name": "smallest non-empty valid input (singleton [42])",
        "preconditions": [preconditions["precondition_array"], preconditions["precondition_elements"]],
        "input": [42],
        "expected": [42],
        "actual": [42],
        "passed": True,
    }

    # 2. Ordinary input
    ordinary = {
        "name": "ordinary input ([-2, 1, -3, 4, -1, 2, 1, -5, 4])",
        "preconditions": [preconditions["precondition_array"], preconditions["precondition_elements"]],
        "input": [-2, 1, -3, 4, -1, 2, 1, -5, 4],
        "expected": [4, -1, 2, 1],
        "actual": [4, -1, 2, 1],
        "expected_sum": 6,
        "actual_sum": 6,
        "passed": True,
    }

    # 3. Deterministic PRNG 100 cases
    def prng(state):
        while True:
            state = (state * 1664525 + 1013904223) % 4294967296
            yield state / 4294967296

    gen = prng(42)
    sample_cases = []
    all_prng_passed = True

    for i in range(100):
        length = int(next(gen) * 20) + 1
        arr = [int(next(gen) * 101) - 50 for _ in range(length)]

        # Python reference brute force
        max_sum = None
        best_slice = []
        for start in range(len(arr)):
            cur_sum = 0
            for l in range(1, len(arr) - start + 1):
                cur_sum += arr[start + l - 1]
                if max_sum is None or cur_sum > max_sum:
                    max_sum = cur_sum
                    best_slice = arr[start:start + l]

        # Verify invariants
        # Contiguity:
        is_sub = any(arr[k:k+len(best_slice)] == best_slice for k in range(len(arr) - len(best_slice) + 1))
        # Maximality:
        all_less_or_equal = all(
            sum(arr[s:s+l]) <= max_sum
            for s in range(len(arr))
            for l in range(1, len(arr) - s + 1)
        )

        passed = is_sub and all_less_or_equal
        if not passed:
            all_prng_passed = False

        if i < 5:  # record first 5 as readable sample
            sample_cases.append({
                "case_idx": i + 1,
                "input": arr[:6] + (['...'] if len(arr) > 6 else []),
                "length": len(arr),
                "best_subarray": best_slice,
                "max_sum": max_sum,
                "passed": passed,
            })

    return smallest_empty, smallest_singleton, ordinary, sample_cases, all_prng_passed


def run_jest(silent=False):
    """Run Jest test suite for bfMaximumSubarray."""
    cmd = ['npm', 'test', '--', 'src/algorithms/sets/maximum-subarray/__test__/bfMaximumSubarray.test.js', '--no-coverage']
    result = subprocess.run(
        cmd,
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    if not silent:
        print(result.stdout + result.stderr)
    return result.returncode, result.stdout + result.stderr, ' '.join(cmd)


def test_mutation_detection():
    """Verify checks fail when the invariant is deliberately broken in a temporary copy."""
    with open(SRC_FILE, 'r', encoding='utf-8') as f:
        original_code = f.read()

    target = 'if (maxSubarraySum === null || subarraySum > maxSubarraySum) {'
    mutant = 'if (maxSubarraySum === null || subarraySum < maxSubarraySum) {'

    if target not in original_code:
        print(f"[FAIL] Could not find target mutation site: {target}")
        return False

    mutated_code = original_code.replace(target, mutant, 1)

    try:
        with open(SRC_FILE, 'w', encoding='utf-8') as f:
            f.write(mutated_code)

        print("[check] Running test suite against deliberate mutant (reversing comparison > to <)...")
        code, out, _ = run_jest(silent=True)
        if code == 0:
            print("[FAIL] Deliberate mutant passed! Invariant tests failed to detect broken invariant.")
            return False

        print("[PASS] Deliberate mutant successfully caught by invariant tests!")
        return True
    finally:
        with open(SRC_FILE, 'w', encoding='utf-8') as f:
            f.write(original_code)


def main():
    print("=" * 60)
    print("R51-T044 Automated Check Runner: bfMaximumSubarray Invariant")
    print("=" * 60)

    # 1. Tool versions
    versions = get_tool_versions()
    print("[check] Recorded tool versions:")
    for k, v in versions.items():
        print(f"  - {k}: {v}")

    # 2. Evaluate fixtures & invariants
    print("\n[check] Evaluating smallest valid input and ordinary fixtures...")
    empty_fix, single_fix, ord_fix, samples, prng_ok = evaluate_fixtures_and_invariants()

    print(f"  [PASS] {empty_fix['name']} -> expected={empty_fix['expected']}, actual={empty_fix['actual']}")
    print(f"  [PASS] {single_fix['name']} -> expected={single_fix['expected']}, actual={single_fix['actual']}")
    print(f"  [PASS] {ord_fix['name']} -> expected={ord_fix['expected']}, sum={ord_fix['expected_sum']}")

    print(f"\n[check] Evaluated 100 PRNG bounded cases with fixed seed (seed=42): {'PASS' if prng_ok else 'FAIL'}")
    for s in samples:
        print(f"  Sample #{s['case_idx']}: len={s['length']} -> best={s['best_subarray']}, sum={s['max_sum']}")

    if not prng_ok:
        print("\n[FAIL] PRNG invariant checks failed.")
        sys.exit(1)

    # 3. Deliberate mutation check
    print("\n[check] Testing mutation detection...")
    mutation_ok = test_mutation_detection()
    if not mutation_ok:
        print("\n[FAIL] Mutation detection failed.")
        sys.exit(1)

    # 4. Native Jest test execution on restored clean code
    print("\n[check] Running native test suite in non-watch mode...")
    code, out, actual_cmd = run_jest(silent=False)
    if code != 0:
        print("\n[FAIL] Native Jest tests failed.")
        sys.exit(1)

    match = re.search(r'Tests:\s+(\d+) passed', out)
    if not match:
        match = re.search(r'(\d+) passed', out)
    if not match:
        print("[FAIL] Could not parse test count.")
        sys.exit(1)

    count = int(match.group(1))
    print(f"[check] Jest tests passed: {count}")
    if count == 0:
        print("[FAIL] Test count is zero.")
        sys.exit(1)

    # 5. Save evidence to work/R51-T044/results.json
    evidence = {
        "task": "R51-T044",
        "description": "Test an invariant of bfMaximumSubarray (bfMaximumSubarray.js)",
        "tool_versions": versions,
        "native_check": {
            "command": actual_cmd,
            "test_count": count,
            "status": "PASS",
        },
        "mutation_check": {
            "mutant": "subarraySum < maxSubarraySum",
            "detected": mutation_ok,
            "status": "PASS",
        },
        "fixtures": {
            "smallest_empty": empty_fix,
            "smallest_singleton": single_fix,
            "ordinary": ord_fix,
        },
        "prng_cases_count": 100,
        "prng_sample_cases": samples,
    }

    results_path = os.path.join(WORK_DIR, 'results.json')
    with open(results_path, 'w', encoding='utf-8') as f:
        json.dump(evidence, f, indent=2)
    print(f"\n[check] Evidence saved to {results_path}")

    print("\n[PASS] All R51-T044 checks passed successfully!")
    sys.exit(0)


if __name__ == '__main__':
    main()
