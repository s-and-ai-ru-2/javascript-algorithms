# R51-T046 evidence — `sieveOfEratosthenes` refactor

Coursework evidence only. **Drop this `work/` directory from any upstream branch.**

## Target

`src/algorithms/math/sieve-of-eratosthenes/sieveOfEratosthenes.js`, default export
`sieveOfEratosthenes` (line 5 at pinned commit `85293e3e`).

Recorded before the change:

| Aspect | Behaviour |
|---|---|
| Input | `maxNumber: number` — **inclusive** upper bound (loop is `number <= maxNumber`; existing test is named "less than or equal to n") |
| Result | new `number[]` of primes in ascending order |
| Mutation | none visible to callers; only a local `isPrime` table is written |
| Dependencies | none (no imports, no globals) |
| Supported domain | integers `>= 0`; `0` and `1` return `[]`. Negative values are outside the documented domain (`-2` and below throw `RangeError` from `new Array`) and are untouched by this change. |

## Refactor

The inner `while` loop that crosses out multiples of a prime, starting from `p * p`, became
a named module-private helper `markMultiplesAsComposite(isPrime, prime, maxNumber)`.
The outer loop now reads: "if `number` is still prime → record it → mark its multiples
composite." The algorithm, start point (`p * p`), step, bound, return value and the
original optimisation/overflow comment are unchanged. One line-scoped
`eslint-disable-line no-param-reassign` is needed, because the helper writes into the
table it is given (the repo already disables this rule in `LRUCache.js` and
`longestCommonSubsequenceRecursive.js`).

## Note on the brief's "exclusive upper bound"

The brief asks to "respect an exclusive upper-bound interface", but the existing public
contract is **inclusive**: `sieveOfEratosthenes(11)` returns `[…, 11]`. The fixture value
for 12 (`[2, 3, 5, 7, 11]`) is the same under either reading, because 12 is composite.
Switching to an exclusive bound would break existing callers and the upstream test,
and no failing regression shows the inclusive behaviour is a defect. So the interface is
kept as is, and the inclusive bound is now locked in by tests at 9, 11 and 12.

## Checks — `python3 work/R51-T046/check.py`

1. `npm ci --no-audit --no-fund` (lockfile install; skip with `SKIP_INSTALL=1`)
2. `npm test -- --ci --watchAll=false --json --outputFile=work/R51-T046/jest-results.json`
   — the repo test script, non-watch, full suite: **178 suites / 590 tests, 0 failed**;
   the sieve file runs 4 tests and all pass
3. `npx eslint` on the two changed files
4. Fixture with explicit expected values (refactored module, run in Node):

   | input | expected | actual |
   |---|---|---|
   | 1 | `[]` | `[]` |
   | 2 | `[2]` | `[2]` |
   | 9 | `[2, 3, 5, 7]` | `[2, 3, 5, 7]` |
   | 11 | `[2, 3, 5, 7, 11]` | `[2, 3, 5, 7, 11]` |
   | 12 | `[2, 3, 5, 7, 11]` | `[2, 3, 5, 7, 11]` |

5. Before vs after: the original file (`before/sieveOfEratosthenes.js`) and the refactored
   file return identical output for every `n` in `0..1000` (1001 inputs, 0 mismatches).

The new Jest tests were run against the **original** code first (4/4 pass) and then
against the refactored code (4/4 pass, 100% statements/branches/functions/lines).

**Negative control:** changing `multiple <= maxNumber` to `multiple < maxNumber` makes the
runner report 5 failures and exit `1` (`negative-control-results.json`).

## Tool versions

Python 3.13.18 · Node v22.23.5 (CI uses 22.x) · npm 10.9.9 · Jest 30.1.3 · ESLint 8.57.1 ·
base commit `85293e3e2b88f4d2ce330d956b139cf628aa1e82`

## Files

- `check.py` — runner
- `before/sieveOfEratosthenes.js` — unmodified original, used for the equivalence check
- `results.json` — inputs, expected vs actual, totals, versions from the last run
- `check-output.txt` — console output of the last run
- `negative-control-results.json` — results with the injected bug
- `jest-results.json` — raw Jest output (regenerated on each run, git-ignored)
