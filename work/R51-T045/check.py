#!/usr/bin/env python3
"""
Focused check runner for task R51-T045.
Kavya Garg (2601010183)

Runs the deterministic-execution and input-isolation tests for
degreeToRadian (src/algorithms/math/radian/degreeToRadian.js).

Usage:
    python3 work/R51-T045/check.py

Prerequisites:
    - Node.js matching project CI
    - Dependencies installed via `npm ci` (from lockfile)
    - Python 3

Command executed:
    npx jest --no-cache --verbose src/algorithms/math/radian/__test__/degreeToRadian.deterministic.test.js

Expected nonzero test count: 8 assertions across 8 test cases.
"""

import subprocess
import sys
import os
import json
from datetime import datetime, timezone

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
WORK_DIR = os.path.dirname(os.path.abspath(__file__))

TEST_CMD = [
    'npx', 'jest',
    '--no-cache',
    '--verbose',
    'src/algorithms/math/radian/__test__/degreeToRadian.deterministic.test.js',
]

REPO_TEST_CMD = [
    'npx', 'jest',
    '--no-cache',
    '--verbose',
    'src/algorithms/math/radian/__test__/degreeToRadian.test.js',
]


def get_tool_versions():
    """Collect tool versions for evidence."""
    versions = {}
    for cmd, label in [('node --version', 'node'), ('npm --version', 'npm'), ('python3 --version', 'python3')]:
        try:
            result = subprocess.run(cmd.split(), capture_output=True, text=True, cwd=REPO_ROOT)
            versions[label] = result.stdout.strip()
        except Exception as e:
            versions[label] = f'error: {e}'
    return versions


def run_tests(cmd, label):
    """Run a test command and return (return_code, stdout, stderr)."""
    print(f'\n{"=" * 60}')
    print(f'Running: {label}')
    print(f'Command: {" ".join(cmd)}')
    print(f'{"=" * 60}\n')

    result = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        cwd=REPO_ROOT,
        env={**os.environ, 'CI': 'true'},
    )

    # Print output
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print(result.stderr, file=sys.stderr)

    return result.returncode, result.stdout, result.stderr


def save_evidence(versions, deterministic_rc, deterministic_out, deterministic_err,
                  repo_rc, repo_out, repo_err):
    """Save inputs, expected vs actual results and tool versions."""
    evidence = {
        'task': 'R51-T045',
        'student': 'Kavya Garg (2601010183)',
        'timestamp': datetime.now(timezone.utc).isoformat(),
        'tool_versions': versions,
        'source_file': 'src/algorithms/math/radian/degreeToRadian.js',
        'function': 'degreeToRadian (line 5)',
        'dependency_analysis': (
            'degreeToRadian is a pure function. It uses only its `degree` parameter '
            'and the built-in constant Math.PI. No external state, no time/randomness/'
            'network/UI dependencies, no side effects.'
        ),
        'test_inputs': {
            'smallest_valid': {'input': 0, 'expected': 0, 'unit': 'radians'},
            'ordinary': {'input': 45, 'expected': 0.7853981633974483, 'unit': 'radians (π/4)'},
        },
        'deterministic_tests': {
            'command': ' '.join(TEST_CMD),
            'exit_code': deterministic_rc,
            'passed': deterministic_rc == 0,
        },
        'repository_tests': {
            'command': ' '.join(REPO_TEST_CMD),
            'exit_code': repo_rc,
            'passed': repo_rc == 0,
        },
    }

    evidence_path = os.path.join(WORK_DIR, 'evidence.json')
    with open(evidence_path, 'w') as f:
        json.dump(evidence, f, indent=2)
    print(f'\nEvidence saved to {evidence_path}')

    # Also save raw test output
    for name, out, err in [
        ('deterministic_tests', deterministic_out, deterministic_err),
        ('repo_tests', repo_out, repo_err),
    ]:
        with open(os.path.join(WORK_DIR, f'{name}_output.txt'), 'w') as f:
            f.write(f'STDOUT:\n{out}\n\nSTDERR:\n{err}\n')


def main():
    print('R51-T045 Check Runner — degreeToRadian deterministic execution')
    print('=' * 60)

    # Collect tool versions
    versions = get_tool_versions()
    print(f'Tool versions: {versions}')

    # 1. Run deterministic / input-isolation tests
    det_rc, det_out, det_err = run_tests(
        TEST_CMD, 'Deterministic & input-isolation tests'
    )

    # 2. Run the existing repository tests to ensure nothing is broken
    repo_rc, repo_out, repo_err = run_tests(
        REPO_TEST_CMD, 'Existing repository tests (regression check)'
    )

    # Save evidence
    save_evidence(versions, det_rc, det_out, det_err, repo_rc, repo_out, repo_err)

    # Report
    print('\n' + '=' * 60)
    print('RESULTS SUMMARY')
    print('=' * 60)
    print(f'  Deterministic tests: {"PASS" if det_rc == 0 else "FAIL"} (exit {det_rc})')
    print(f'  Repository tests:    {"PASS" if repo_rc == 0 else "FAIL"} (exit {repo_rc})')

    # Propagate failure
    if det_rc != 0 or repo_rc != 0:
        print('\n❌ CHECKS FAILED')
        sys.exit(1)
    else:
        print('\n✅ ALL CHECKS PASSED')
        sys.exit(0)


if __name__ == '__main__':
    main()
