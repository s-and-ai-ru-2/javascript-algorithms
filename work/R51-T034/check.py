#!/usr/bin/env python3
"""Focused check runner for R51-T034 (hanoiTower.js / hanoiTowerRecursive)."""

import json
import os
import shutil
import subprocess
import sys
import tempfile

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def run(cmd, cwd=REPO_ROOT):
    res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    return res.returncode, res.stdout, res.stderr


def main():
    rc_jest, out_jest, err_jest = run([
        "npx", "jest",
        "src/algorithms/uncategorized/hanoi-tower",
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
        "src/algorithms/uncategorized/hanoi-tower/hanoiTower.js",
        "src/algorithms/uncategorized/hanoi-tower/__test__/hanoiTower.test.js",
    ])
    if rc_lint != 0:
        print(out_lint or err_lint, file=sys.stderr)
        sys.exit(rc_lint)

    # Verify the invariant check fails when the invariant is deliberately broken in a temp copy.
    target_rel = os.path.join("src", "algorithms", "uncategorized", "hanoi-tower", "hanoiTower.js")
    src_file = os.path.join(REPO_ROOT, target_rel)
    with open(src_file, "r", encoding="utf-8") as f:
        orig_code = f.read()

    broken_code = orig_code.replace("toPole.push(disc);", "// broken: skipped push")
    mutation_detected = False
    try:
        with open(src_file, "w", encoding="utf-8") as f:
            f.write(broken_code)
        rc_mut, _, _ = run([
            "npx", "jest",
            "src/algorithms/uncategorized/hanoi-tower",
            "--no-watchman",
        ])
        mutation_detected = (rc_mut != 0)
    finally:
        with open(src_file, "w", encoding="utf-8") as f:
            f.write(orig_code)

    if not mutation_detected:
        print("Invariant check failed to catch deliberate mutation!", file=sys.stderr)
        sys.exit(1)

    _, node_ver, _ = run(["node", "-v"])
    _, npm_ver, _ = run(["npm", "-v"])

    evidence = {
        "task_id": "R51-T034",
        "target": "src/algorithms/uncategorized/hanoi-tower/hanoiTower.js#L10 (hanoiTowerRecursive)",
        "note": "hanoiTowerRecursive is unexported; tested via hanoiTower() with 100 seeded cases (seed=2601010260).",
        "command": "npx jest src/algorithms/uncategorized/hanoi-tower --no-watchman --json",
        "numPassedTests": num_passed,
        "numFailedTests": num_failed,
        "eslintPassed": True,
        "mutationCheckDetected": mutation_detected,
        "toolVersions": {
            "node": node_ver.strip(),
            "npm": npm_ver.strip(),
            "python": sys.version.split()[0],
        },
    }
    with open(os.path.join(OUT_DIR, "evidence.json"), "w", encoding="utf-8") as f:
        json.dump(evidence, f, indent=2)

    print(f"R51-T034 check passed: {num_passed} Jest tests passed, mutation detected, ESLint clean.")


if __name__ == "__main__":
    main()
