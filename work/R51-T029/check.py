import json
import platform
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(__file__).resolve().parent
FOCUSED_TEST = (
    "src/algorithms/graph/hamiltonian-cycle/"
    "__test__/hamiltonianCycleScaling.test.js"
)

commands = []
results = {
    "task": "R51-T029",
    "input_size_definition": "n is the number of vertices in a complete undirected graph.",
    "environment": {
        "python": sys.version,
        "platform": platform.platform(),
    },
    "commands": commands,
    "checks": {},
    "benchmark": None,
    "fixtures": None,
}

def run_command(label, command, log_name):
    print(f"\n=== {label} ===")
    completed = subprocess.run(
        command,
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    output = completed.stdout
    (WORK / log_name).write_text(output)

    print(output)
    commands.append({
        "label": label,
        "command": " ".join(command),
        "exit_code": completed.returncode,
        "log": log_name,
    })
    return completed.returncode, output

def save_results():
    (WORK / "results.json").write_text(
        json.dumps(results, indent=2) + "\n"
    )

try:
    node_code, node_output = run_command(
        "Node version", ["node", "--version"], "node-version.log"
    )
    npm_code, npm_output = run_command(
        "npm version", ["npm", "--version"], "npm-version.log"
    )
    results["environment"]["node"] = node_output.strip()
    results["environment"]["npm"] = npm_output.strip()

    if node_code or npm_code:
        raise RuntimeError("Could not read Node/npm versions.")

    code, output = run_command(
        "Install lockfile dependencies",
        ["npm", "ci"],
        "npm-ci.log",
    )
    results["checks"]["npm_ci"] = {"exit_code": code}
    if code:
        raise RuntimeError("npm ci failed.")

    code, output = run_command(
        "Focused Hamiltonian-cycle tests",
        ["npm", "test", "--", "--runInBand", FOCUSED_TEST],
        "focused-test.log",
    )
    focused_count = re.search(r"Tests:\s+(\d+)\s+passed", output)
    marker = re.search(r"R51_T029_BENCHMARK=(\[[^\r\n]*\])", output)

    results["checks"]["focused_test"] = {
        "exit_code": code,
        "passed_test_count": int(focused_count.group(1)) if focused_count else 0,
    }

    if code or not focused_count or int(focused_count.group(1)) == 0:
        raise RuntimeError("Focused tests failed or reported zero passing tests.")
    if not marker:
        raise RuntimeError("Benchmark report marker was not found.")

    results["benchmark"] = json.loads(marker.group(1))

    fixtures_path = WORK / "fixtures.json"
    results["fixtures"] = json.loads(fixtures_path.read_text())

    code, output = run_command(
        "Full repository test suite",
        ["npm", "test", "--", "--runInBand"],
        "full-test.log",
    )
    full_count = re.search(r"Tests:\s+(\d+)\s+passed", output)

    results["checks"]["full_test"] = {
        "exit_code": code,
        "passed_test_count": int(full_count.group(1)) if full_count else 0,
    }

    if code or not full_count or int(full_count.group(1)) == 0:
        raise RuntimeError("Full test suite failed or reported zero passing tests.")

    results["status"] = "passed"
    save_results()
    print("\nAll checks passed. Evidence saved in work/R51-T029/")
except Exception as error:
    results["status"] = "failed"
    results["error"] = str(error)
    save_results()
    print(f"\nCHECK FAILED: {error}", file=sys.stderr)
    sys.exit(1)
