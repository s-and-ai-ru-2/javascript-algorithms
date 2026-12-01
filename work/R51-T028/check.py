#!/usr/bin/env python3
"""Install locked dependencies and run R51-T028 plus the full Jest suite."""

import json
import platform
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(__file__).resolve().parent
RESULTS_PATH = WORK / "results.json"
results = {
    "task": "R51-T028",
    "tools": {
        "python": platform.python_version(),
        "platform": platform.platform(),
    },
    "commands": [],
}


def run(command, label):
    completed = subprocess.run(
        command,
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        check=False,
    )
    record = {
        "label": label,
        "command": " ".join(command),
        "exit_code": completed.returncode,
        "output": completed.stdout,
    }
    results["commands"].append(record)
    print(f"\n== {label}: {record['command']} ==")
    print(completed.stdout)
    if completed.returncode != 0:
        RESULTS_PATH.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
        raise SystemExit(completed.returncode)
    return completed.stdout


results["tools"]["node"] = run(["node", "--version"], "Node version").strip()
results["tools"]["npm"] = run(["npm", "--version"], "npm version").strip()

run(["npm", "ci"], "Install locked dependencies")

focused_output = run(
    ["npm", "test", "--", "--runInBand", "work/R51-T028/depthFirstSearch.test.js"],
    "Focused R51-T028 Jest check",
)
focused_match = re.search(r"Tests:\s+(\d+) passed", focused_output)
if not focused_match or int(focused_match.group(1)) < 1:
    RESULTS_PATH.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    raise SystemExit("Focused Jest run did not report a nonzero passed-test count.")
results["focused_test_count"] = int(focused_match.group(1))

full_output = run(
    ["npm", "test", "--", "--runInBand"],
    "Full repository Jest suite",
)
full_match = re.search(r"Tests:\s+(\d+) passed", full_output)
if not full_match or int(full_match.group(1)) < 1:
    RESULTS_PATH.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    raise SystemExit("Full Jest run did not report a nonzero passed-test count.")
results["full_test_count"] = int(full_match.group(1))

RESULTS_PATH.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
print(f"\nAll R51-T028 checks passed. Results saved to {RESULTS_PATH.relative_to(ROOT)}.")
