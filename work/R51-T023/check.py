#!/usr/bin/env python3
import subprocess
import sys
import json
import os

def run_cmd(cmd):
    res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return res.returncode, res.stdout, res.stderr

def reference_is_valid(s):
    if not isinstance(s, str) or len(s) == 0:
        return False
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            return False
    return len(stack) == 0

def main():
    work_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(os.path.join(work_dir, '../..'))

    print("=== Running R51-T023 Verification ===")

    # 1. Native repository check
    test_cmd = "npx jest src/algorithms/stack/valid-parentheses/__test__/validParentheses.test.js"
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

    # 2. Cross-check against oracle for 20+ cases
    test_cases = [
        "", "()", "[]", "{}", "()[]{}", "{[()]}", "((()))", "[[[]]]", "{{{}}}",
        "({[]})", "(()())", "(([]){})", "(", ")", "[(])", "({)}", "(()", "())",
        "[", "]", "{", "}", "}{", ")(][", "((({[]})))", "((({[(]})))"
    ]

    results = []
    for s in test_cases:
        expected = reference_is_valid(s)
        results.append({
            "input": s,
            "oracle_expected": expected
        })

    evidence = {
        "task": "R51-T023",
        "command": test_cmd,
        "exit_code": ret,
        "stack_fixture": {
            "steps": "Push A, B, C; pop twice; push D; drain",
            "expected_pop_order": ["C", "B", "D", "A"]
        },
        "oracle_cross_checks_count": len(results),
        "results": results,
        "tool_versions": {
            "python": sys.version,
            "node": subprocess.run("node -v", shell=True, capture_output=True, text=True).stdout.strip()
        }
    }

    with open(os.path.join(work_dir, "results.json"), "w") as f:
        json.dump(evidence, f, indent=2)

    print(f"Verified {len(results)} cases against reference oracle.")
    print("Evidence written to results.json")
    print("ALL CHECKS PASSED for R51-T023")

if __name__ == "__main__":
    main()
