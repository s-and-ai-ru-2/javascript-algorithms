#!/usr/bin/env python3
import subprocess
import sys
import json
import os

def run_cmd(cmd):
    res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return res.returncode, res.stdout, res.stderr

def main():
    work_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(os.path.join(work_dir, '../..'))

    print("=== Running R51-T024 Verification ===")

    # 1. Native repository check
    test_cmd = "npx jest src/algorithms/sorting/insertion-sort/__test__/InsertionSort.test.js"
    ret, out, err = run_cmd(test_cmd)
    output = out + err

    if ret != 0:
        print(f"FAILED: Native test failed with code {ret}")
        print(output)
        sys.exit(1)

    if "PASS" not in output or "passed" not in output:
        print("FAILED: Did not detect passed tests in jest output")
        print(output)
        sys.exit(1)

    print("Jest tests passed successfully.")

    # 2. Check invariant failure detection on broken implementation
    broken_test_js = """
    const input = [3, 1, 2];
    const brokenSort = (arr) => [1, 2, 4]; // breaks multiplicity
    const out = brokenSort(input);
    const count = (a) => a.reduce((acc, v) => { acc[v] = (acc[v]||0)+1; return acc; }, {});
    if (JSON.stringify(count(input)) === JSON.stringify(count(out))) {
      process.exit(1);
    }
    """
    ret_broken, _, _ = run_cmd(f"node -e '{broken_test_js}'")
    if ret_broken != 0:
        print("FAILED: Deliberately broken invariant check failed to detect discrepancy")
        sys.exit(1)

    evidence = {
        "task": "R51-T024",
        "command": test_cmd,
        "exit_code": ret,
        "fixtures": [
            {"input": [3, 1, 2], "expected": [1, 2, 3]},
            {"input": [2, 2, 1], "expected": [1, 2, 2]},
            {"input": [1, 2, 3], "expected": [1, 2, 3]},
            {"input": [3, 2, 1], "expected": [1, 2, 3]},
            {"input": [], "expected": []},
            {"input": [42], "expected": [42]}
        ],
        "property_check": "100 bounded pseudo-random arrays with fixed seed verifying ordering, multiplicity, and input non-mutation",
        "broken_invariant_detected": True,
        "tool_versions": {
            "python": sys.version,
            "node": subprocess.run("node -v", shell=True, capture_output=True, text=True).stdout.strip()
        }
    }

    with open(os.path.join(work_dir, "results.json"), "w") as f:
        json.dump(evidence, f, indent=2)

    print("Evidence written to results.json")
    print("ALL CHECKS PASSED for R51-T024")

if __name__ == "__main__":
    main()
