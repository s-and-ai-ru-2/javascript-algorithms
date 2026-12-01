#!/usr/bin/env python3
"""Run the palindrome worked example and the repository's native Jest suite."""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(__file__).resolve().parent
RESULTS_PATH = WORK / "results.json"


def run(command):
    completed = subprocess.run(
        command,
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        check=False,
    )
    return {
        "command": " ".join(command),
        "exit_code": completed.returncode,
        "output": completed.stdout,
    }


def save(results):
    RESULTS_PATH.write_text(json.dumps(results, indent=2) + "\n")


def main():
    results = {
        "node_version": subprocess.check_output(
            ["node", "--version"], cwd=ROOT, text=True
        ).strip(),
        "npm_version": subprocess.check_output(
            ["npm", "--version"], cwd=ROOT, text=True
        ).strip(),
        "python_version": sys.version.split()[0],
        "checks": [],
    }

    install = run(["npm", "ci"])
    results["checks"].append(install)
    if install["exit_code"] != 0:
        save(results)
        raise SystemExit(install["exit_code"])

    example = run(["node", "work/R51-T027/example.mjs"])
    results["checks"].append(example)
    if example["exit_code"] != 0:
        save(results)
        raise SystemExit(example["exit_code"])

    test = run(["npm", "test", "--", "--runInBand"])
    match = re.search(r"Tests:\s+(\d+) passed", test["output"])
    results["jest_test_count"] = int(match.group(1)) if match else None
    results["checks"].append(test)
    save(results)

    if test["exit_code"] != 0:
        raise SystemExit(test["exit_code"])
    if not results["jest_test_count"]:
        raise SystemExit("Could not confirm a nonzero Jest test count")


if __name__ == "__main__":
    main()
