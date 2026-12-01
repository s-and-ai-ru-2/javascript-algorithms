#!/usr/bin/env python3
"""Focused, failure-propagating checks for R51-T026."""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(__file__).resolve().parent
FIXTURES_PATH = WORK / "fixtures.json"
RESULTS_PATH = WORK / "results.json"
TARGET = "src/algorithms/math/pascal-triangle/pascalTriangle.js"


def run(command, *, cwd=ROOT):
    completed = subprocess.run(
        command,
        cwd=cwd,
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


def main():
    fixtures = json.loads(FIXTURES_PATH.read_text(encoding="utf-8"))
    evidence = {
        "task": "R51-T026",
        "target": TARGET,
        "fixtures": [],
        "tool_versions": {},
        "commands": [],
    }

    for tool, command in (
        ("python", [sys.executable, "--version"]),
        ("node", ["node", "--version"]),
        ("npm", ["npm", "--version"]),
    ):
        result = run(command)
        evidence["tool_versions"][tool] = result["output"].strip()
        if result["exit_code"] != 0:
            evidence["commands"].append(result)
            RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
            return result["exit_code"]

    install = run(["npm", "ci"])
    evidence["commands"].append(install)
    if install["exit_code"] != 0:
        RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
        return install["exit_code"]

    # Compile the ES module using the repository's installed Babel tool so the
    # focused fixture check executes the implementation itself, not a replica.
    with tempfile.TemporaryDirectory(prefix="r51-t026-") as temp_dir:
        compiled = Path(temp_dir) / "pascalTriangle.cjs"
        compile_result = run([
            str(ROOT / "node_modules" / ".bin" / "babel"),
            str(ROOT / TARGET),
            "--out-file",
            str(compiled),
            "--presets",
            "@babel/preset-env",
        ])
        evidence["commands"].append(compile_result)
        if compile_result["exit_code"] != 0:
            RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
            return compile_result["exit_code"]

        node_script = r"""
const implementation = require(process.argv[1]).default;
const fixtures = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
const actual = fixtures.cases.map((fixture) => ({
  name: fixture.name,
  input: fixture.input,
  actual: implementation(fixture.input),
}));
process.stdout.write(JSON.stringify(actual));
"""
        focused = run([
            "node",
            "-e",
            node_script,
            str(compiled),
            str(FIXTURES_PATH),
        ])
        evidence["commands"].append(focused)
        if focused["exit_code"] != 0:
            RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
            return focused["exit_code"]

        actual_cases = json.loads(focused["output"])
        for fixture, actual_case in zip(fixtures["cases"], actual_cases):
            passed = actual_case["actual"] == fixture["expected"]
            evidence["fixtures"].append({
                "name": fixture["name"],
                "input": fixture["input"],
                "expected": fixture["expected"],
                "actual": actual_case["actual"],
                "passed": passed,
                "independent_calculation": fixture.get("independentCalculation"),
            })
            if not passed:
                RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
                return 1

    # Native repository test script, explicitly in non-watch mode.
    full_suite = run(["npm", "test", "--", "--runInBand"])
    evidence["commands"].append(full_suite)
    match = re.search(r"Tests:\s+(.+)", full_suite["output"])
    evidence["native_test_summary"] = match.group(1).strip() if match else "not reported"
    count_match = re.search(r"(\d+) passed,\s*(\d+) total", evidence["native_test_summary"])
    evidence["native_tests_passed"] = int(count_match.group(1)) if count_match else None
    evidence["native_tests_total"] = int(count_match.group(2)) if count_match else None

    RESULTS_PATH.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
    if full_suite["exit_code"] != 0:
        return full_suite["exit_code"]
    if not count_match:
        print("Jest completed but its nonzero test count could not be parsed.", file=sys.stderr)
        return 1
    print(json.dumps(evidence, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
