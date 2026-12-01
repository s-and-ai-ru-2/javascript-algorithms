# R51-T027 — isPalindrome worked example

This task documents the string interface of `isPalindrome(string)`.

- Public result: boolean.
- Mutation: the input string is not modified.
- Dependencies: none outside the function's module.
- Normalization: none. The original characters are compared exactly; there is no
  lowercasing, trimming, or removal of whitespace before comparison.
- Algorithm: two pointers compare the leftmost and rightmost remaining characters
  and move inward. The function does not construct a reversed string.

Run from the repository root:

```sh
python3 work/R51-T027/check.py
```

The runner installs locked dependencies with `npm ci`, executes the worked
trace against the real public export, and runs Jest with
`npm test -- --runInBand`. It writes the actual commands, outputs, exit
codes, and tool versions to `results.json`. The Jest test count is extracted
from the real test output and must be nonzero.
