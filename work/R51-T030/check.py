from pathlib import Path
import json
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / "work" / "R51-T030"
SOURCE = Path("src/algorithms/cryptography/hill-cipher/hillCipher.js")
TEST = "src/algorithms/cryptography/hill-cipher/_test_/hillCipher.test.js"
FOCUSED = ["npm", "test", "--", "--runInBand", TEST]
FULL = ["npm", "test", "--", "--runInBand"]

EVIDENCE.mkdir(parents=True, exist_ok=True)
logs = {}

def run(label, command, cwd=ROOT):
    print(f"\n=== {label} ===")
    print("$ " + " ".join(map(str, command)))
    result = subprocess.run(
        command, cwd=cwd, text=True,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT
    )
    logs[label] = result.stdout
    print(result.stdout)
    print(f"Exit code: {result.returncode}")
    return result

versions = {
    "node": run("node version", ["node", "--version"]).stdout.strip(),
    "npm": run("npm version", ["npm", "--version"]).stdout.strip(),
}

install = run("npm ci", ["npm", "ci"])
assert install.returncode == 0, "npm ci failed"

focused = run("focused tests", FOCUSED)
assert focused.returncode == 0, "Focused Hill cipher tests failed"

original_source = (ROOT / SOURCE).read_text()
old = "keyStringIndex += 1"
new = "keyStringIndex += 0"
assert original_source.count(old) == 1, (
    f"Expected exactly one occurrence of {old!r} in {SOURCE}"
)

with tempfile.TemporaryDirectory(prefix="R51-T030-mutant-") as temp:
    mutant_root = Path(temp) / "repo"

    def ignore(directory, names):
        ignored = {".git", "node_modules", "work", "coverage", ".cache"}
        return [name for name in names if name in ignored]

    shutil.copytree(ROOT, mutant_root, ignore=ignore)
    (mutant_root / "node_modules").symlink_to(
        ROOT / "node_modules", target_is_directory=True
    )

    mutant_file = mutant_root / SOURCE
    mutant_source = mutant_file.read_text()
    assert mutant_source.count(old) == 1
    mutant_file.write_text(mutant_source.replace(old, new, 1))

    mutant = run("mutant tests", FOCUSED, cwd=mutant_root)
    assert mutant.returncode != 0, (
        "The mutated implementation unexpectedly passed the focused tests"
    )
    assert "should use every character in a zero-containing key matrix" in mutant.stdout, (
        "The intended regression test did not appear in the mutant failure output"
    )
    assert 'Received: "AA"' in mutant.stdout, (
        "The mutant output did not show the expected incorrect ciphertext AA"
    )

full = run("full test suite", FULL)
assert full.returncode == 0, "Full repository test suite failed"

summary = re.search(
    r"Tests:\s+(.+?)\s+total", full.stdout
)
assert summary, "Could not extract the full-suite Jest test count"
test_summary = summary.group(1).strip()

for label, output in logs.items():
    (EVIDENCE / (label.replace(" ", "-") + ".txt")).write_text(output)

results = {
    "task": "R51-T030",
    "source_file": str(SOURCE),
    "test_file": TEST,
    "tool_versions": versions,
    "fixtures": [
        {
            "case": "1x1 key matrix",
            "key": "B",
            "message": "C",
            "expected_ciphertext": "C"
        },
        {
            "case": "zero-containing 2x2 key matrix",
            "key": "ABCD",
            "message": "BC",
            "key_matrix": [[0, 1], [2, 3]],
            "expected_ciphertext": "CI",
            "mutant_ciphertext": "AA"
        },
        {
            "case": "unsupported rectangular-like key length",
            "key": "ABC",
            "message": "ABC",
            "expected": "throws square-root length error"
        }
    ],
    "mutation": {
        "change": "keyStringIndex += 1 -> keyStringIndex += 0",
        "temporary_copy_only": True,
        "mutant_failed_as_expected": True
    },
    "focused_test_command": " ".join(FOCUSED),
    "full_test_command": " ".join(FULL),
    "full_suite_test_summary": test_summary,
    "all_checks_passed": True
}

(EVIDENCE / "results.json").write_text(
    json.dumps(results, indent=2) + "\n"
)

(EVIDENCE / "README.md").write_text(
    "# R51-T030 evidence\n\n"
    "This directory records the Hill cipher key-matrix regression check.\n\n"
    f"- Node: `{versions['node']}`\n"
    f"- npm: `{versions['npm']}`\n"
    f"- Focused command: `{' '.join(FOCUSED)}`\n"
    "- The focused Hill cipher tests passed.\n"
    "- A temporary-copy mutant changed `keyStringIndex += 1` to "
    "`keyStringIndex += 0`; the zero-containing matrix regression test "
    "detected the incorrect ciphertext (`AA` instead of `CI`).\n"
    f"- Full command: `{' '.join(FULL)}`\n"
    f"- Full-suite Jest test summary: `{test_summary}`\n\n"
    "See the adjacent `.txt` files for captured command output and "
    "`results.json` for fixture details.\n"
)

print("\nAll R51-T030 checks passed.")
print(f"Evidence saved in: {EVIDENCE}")
