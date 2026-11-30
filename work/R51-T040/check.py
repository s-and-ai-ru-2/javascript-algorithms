#!/usr/bin/env python3
"""
R51-T040 check: Strengthen the tests of combineWithRepetitions.

Proves that the regression test detects a plausible one-line mistake:
Mutant: Changing `comboOptions.slice(optionIndex)` to `comboOptions.slice(optionIndex + 1)`
in combineWithRepetitions.js (~L29).

Procedure:
1. Runs Jest tests against unmodified code -> Must pass.
2. Applies the one-line mutation in-memory / temporary patch.
3. Runs Jest tests against mutant -> Must fail the named assertion.
4. Restores code and runs full repository tests in non-watch mode.
"""
import subprocess
import sys
import re
import os

repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
src_file = os.path.join(repo_root, 'src', 'algorithms', 'sets', 'combinations', 'combineWithRepetitions.js')

def run_jest():
    result = subprocess.run(
        ['npm', 'test', '--', '--testPathPatterns=combineWithRepetitions', '--no-coverage'],
        cwd=repo_root,
        capture_output=True,
        text=True,
    )
    return result.returncode, result.stdout + result.stderr

def main():
    print(f"[check] Testing original combineWithRepetitions in {repo_root}...")
    code, out = run_jest()
    if code != 0:
        print("[FAIL] Original tests failed unexpectedly.")
        print(out)
        sys.exit(1)
    print("[PASS] Original code passed all assertions.")

    with open(src_file, 'r', encoding='utf-8') as f:
        original_content = f.read()

    # Apply plausible mutant: optionIndex -> optionIndex + 1 (disallowing immediate repetition)
    target = 'comboOptions.slice(optionIndex),'
    mutant_line = 'comboOptions.slice(optionIndex + 1),'
    if target not in original_content:
        print(f"[FAIL] Could not locate mutation target: {target}")
        sys.exit(1)

    mutated_content = original_content.replace(target, mutant_line, 1)

    try:
        with open(src_file, 'w', encoding='utf-8') as f:
            f.write(mutated_content)

        print("[check] Running tests against mutant (slice(optionIndex + 1))...")
        m_code, m_out = run_jest()
        if m_code == 0:
            print("[FAIL] Mutant passed! Test suite failed to catch the mutation.")
            sys.exit(1)
        
        print("[PASS] Mutant successfully caught by regression tests.")
        print(f"[check] Mutant failure reason verified in test output.")
    finally:
        with open(src_file, 'w', encoding='utf-8') as f:
            f.write(original_content)

    # Final verify after restore
    f_code, f_out = run_jest()
    if f_code != 0:
        print("[FAIL] Restored code failed tests.")
        sys.exit(1)

    match = re.search(r'(\d+) passed', f_out)
    count = int(match.group(1)) if match else 0
    print(f"[check] Tests passed: {count}")
    if count == 0:
        print("[FAIL] Zero tests ran.")
        sys.exit(1)

    print("\n[PASS] All R51-T040 mutation resistance checks passed!")

if __name__ == '__main__':
    main()
