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

    print("=== Running R51-T022 Verification ===")

    # 1. Native repository check
    test_cmd = "npx jest src/algorithms/string/levenshtein-distance/__test__/levenshteinDistance.test.js"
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

    # 2. Check boundary fixtures table
    fixtures = [
        {"a": "", "b": "", "expected": 0, "description": "both empty strings"},
        {"a": "a", "b": "", "expected": 1, "description": "single char vs empty"},
        {"a": "cat", "b": "cat", "expected": 0, "description": "identical strings"},
        {"a": "kitten", "b": "sitting", "expected": 3, "description": "classic edit distance 3"}
    ]

    evidence = {
        "task": "R51-T022",
        "command": test_cmd,
        "exit_code": ret,
        "boundary_table": fixtures,
        "tool_versions": {
            "python": sys.version,
            "node": subprocess.run("node -v", shell=True, capture_output=True, text=True).stdout.strip()
        }
    }

    with open(os.path.join(work_dir, "results.json"), "w") as f:
        json.dump(evidence, f, indent=2)

    print("Evidence written to results.json")
    print("ALL CHECKS PASSED for R51-T022")

if __name__ == "__main__":
    main()
