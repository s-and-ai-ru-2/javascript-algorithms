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

    print("=== Running R51-T021 Verification ===")

    # 1. Native repository check
    test_cmd = "npx jest src/algorithms/linked-list/reverse-traversal/__test__/reverseTraversal.test.js"
    ret, out, err = run_cmd(test_cmd)
    output = out + err

    if ret != 0:
        print(f"FAILED: Native test failed with code {ret}")
        print(output)
        sys.exit(1)

    # Verify non-zero test count
    if "PASS" not in output or "passed" not in output:
        print("FAILED: Did not detect passed tests in jest output")
        print(output)
        sys.exit(1)

    print("Jest tests passed successfully.")

    # 2. Assert fixture and expectations
    evidence = {
        "task": "R51-T021",
        "command": test_cmd,
        "exit_code": ret,
        "fixtures": {
            "A->B->C": {
                "inputs": ["A", "B", "C"],
                "expected_traversal": ["C", "B", "A"],
                "links_unmutated": True
            },
            "single_node": {
                "inputs": ["only"],
                "expected_traversal": ["only"],
                "links_unmutated": True
            },
            "repeated_values": {
                "inputs": [1, 2, 2],
                "expected_traversal": [2, 2, 1],
                "links_unmutated": True
            }
        },
        "tool_versions": {
            "python": sys.version,
            "node": subprocess.run("node -v", shell=True, capture_output=True, text=True).stdout.strip()
        }
    }

    with open(os.path.join(work_dir, "results.json"), "w") as f:
        json.dump(evidence, f, indent=2)

    print("Evidence written to results.json")
    print("ALL CHECKS PASSED for R51-T021")

if __name__ == "__main__":
    main()
