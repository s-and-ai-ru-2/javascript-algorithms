#!/usr/bin/env python3
"""
R51-T038 check: Cover failure behavior of DoublyLinkedList.

Runs the Jest test suite for DoublyLinkedList in non-watch mode and asserts
a non-zero test count.  Exits non-zero on any failure.

Failure / empty-result paths covered (source: DoublyLinkedList.js#L1):
  delete()     on empty list              → null   (line ~L57)
  deleteHead() on empty list              → null   (line ~L107)
  deleteTail() on single-node list → node; head/tail become null (line ~L93)

Fixture:
  - Three distinct nodes A→B→C: values and node links checked separately
  - Smallest supported list (empty DoublyLinkedList): used for all failure calls
  - A valid call always follows each failure call to verify state is intact
"""
import subprocess
import sys
import re
import os

repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def run_tests():
    print(f"[check] Running Jest for DoublyLinkedList in {repo_root}")
    result = subprocess.run(
        [
            'npm', 'test', '--',
            '--testPathPatterns=doubly-linked-list/.*DoublyLinkedList\\.test',
            '--no-coverage',
        ],
        cwd=repo_root,
        capture_output=True,
        text=True,
    )
    combined = result.stdout + result.stderr
    print(combined)

    if result.returncode != 0:
        print("[FAIL] Jest exited with non-zero code.")
        sys.exit(1)

    match = re.search(r'(\d+) passed', combined)
    if not match:
        print("[FAIL] Could not parse test count from Jest output.")
        sys.exit(1)

    count = int(match.group(1))
    print(f"[check] Tests passed: {count}")
    if count == 0:
        print("[FAIL] Zero tests ran — expected at least 1.")
        sys.exit(1)

    print("[PASS] All DoublyLinkedList failure-path checks passed.")


if __name__ == '__main__':
    run_tests()
