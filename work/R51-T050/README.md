# R51-T050 evidence: a regression that kills a one-line mutant of `euclideanDistance`

Coursework evidence only. **Drop this `work/` directory from any upstream branch.**

## Target, recorded before the change

`src/algorithms/math/euclidean-distance/euclideanDistance.js`, default export `euclideanDistance` (line 15 at pinned commit `85293e3e`).

| Aspect | Behaviour |
|---|---|
| Inputs | `a`, `b`: matrices (nested arrays of numbers) of the same shape |
| Result | `number`: √(Σ (aᵢ − bᵢ)²) rounded to 2 decimals (`Number(x.toFixed(2))`) |
| Errors | `'Invalid matrix format'`, `'Matrices have different dimensions'`, `'Matrices have different shapes'` (from `Matrix.js`) |
| Mutation | none: inputs are only read |
| Dependencies | `../matrix/Matrix` (`validateSameShape`, `walk`, `getCellAtIndex`) and `Math`. No other external state. |

## Preconditions and the lines establishing them

`check.py` asserts each line still contains this code.

| Precondition | Line | Code |
|---|---|---|
| inputs validated before any arithmetic | `euclideanDistance.js:16` | `mtrx.validateSameShape(a, b);` |
| each input is an array whose first element is an array, so `[[]]` is valid | `Matrix.js:34` | `\|\| !Array.isArray(m[0])` |
| same number of dimensions | `Matrix.js:68` | `if (aShape.length !== bShape.length) {` |
| same size in every dimension | `Matrix.js:73` | `if (aShape.pop() !== bShape.pop()) {` |
| cells paired by identical indices | `euclideanDistance.js:21` | `const bCellValue = mtrx.getCellAtIndex(b, indices);` |
| **protected:** each difference squared before summing | `euclideanDistance.js:22` | `squaresTotal += (aCellValue - bCellValue) ** 2;` |
| output is a number rounded to 2 decimals | `euclideanDistance.js:25` | `return Number(Math.sqrt(squaresTotal).toFixed(2));` |

## Fixture (written into the tests and committed before anything else)

| Case | a | b | expected | worked out by hand |
|---|---|---|---|---|
| smallest valid input | `[[]]` | `[[]]` | `0` | shape [1, 0], no cells, √0 |
| reduced distinguishing input | `[[0]]` | `[[2]]` | `2` | √(2²) |
| ordinary input | `[[0, 0]]` | `[[3, 4]]` | `5` | √(9 + 16) |

A separate Python reference (`euclid()` in `check.py`) recomputes each expected value.

## Mutant (temporary copy only)

`check.py` writes `work/R51-T050/mutant/euclideanDistance.js` (git-ignored and deleted after the run). Jest is pointed at it with `moduleNameMapper`. One algorithm line changes:

```diff
- squaresTotal += (aCellValue - bCellValue) ** 2;
+ squaresTotal += Math.abs(aCellValue - bCellValue);
```

It's a plausible accumulation slip that mixes up Euclidean and Manhattan distance. The only other change is the import path, rewritten to absolute so the copy can find `Matrix.js`.

**Reduction:** for one cell, the original gives √(d²) = |d| and the mutant gives √|d|. They agree only when |d| is 0 or 1:

| d | original | mutant |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 1 | 1 |
| **2** | **2** | **1.41** |
| 3 | 3 | 1.73 |

So `[[0]]` vs `[[2]]` is the smallest distinguishing input. The existing upstream test `[[1]]` vs `[[2]]` uses d = 1 and would not catch this on a single cell.

## Result

| Test | original | mutant |
|---|---|---|
| **should square each coordinate difference before summing** | passed | **failed: `Expected: 2`, `Received: 1.41`** (test line 16) |
| should return 0 for the smallest valid input | passed | passed (no cells, so the mutant can't differ) |
| should return a number and leave fresh equivalent inputs unchanged | passed | failed (5 vs 2.65) |
| existing: should calculate euclidean distance between vectors | passed | failed |
| existing: should throw an error in case if two matrices are of different shapes | passed | passed |

The named assertion fails for the semantic reason: the mutant returns √2 where √(2²) is correct.

## What changed in the PR

`__tests__/euclideanDistanceRegression.test.js` adds 3 tests, with comments documenting the protected condition at line 22. **`euclideanDistance.js` is unchanged**, and `check.py` asserts it's byte-identical to the pinned original before and after the mutant run. So there's no mutation and no test-only branch in the final source.

## Checks: `python3 work/R51-T050/check.py`, exit 0

- 7 precondition lines verified, and the source is identical to the pinned commit
- Python reference values for the fixture, plus the reduction table
- `npm ci --no-audit --no-fund`
- `npm test -- --ci --watchAll=false --json --outputFile=work/R51-T050/jest-results.json`: **179 suites / 590 tests, 0 failed**. All 3 new tests pass.
- `npx eslint` on the source and the new test
- `npx jest --ci --watchAll=false src/algorithms/math/euclidean-distance/__tests__/` run twice: once on the original, and once with `--config '{"moduleNameMapper": {"^\\.\\./euclideanDistance$": "<mutant>"}, ...}'`

**Negative control:** weakening the protecting test to differences of 1 (`[[0]]` vs `[[1]]`, and `[[0, 0]]` vs `[[1, 0]]`) lets the mutant survive. The runner reports 2 failures and exits 1 (`negative-control-results.json`).

## Tool versions

Python 3.13.18 · Node v22.23.5 (CI 22.x) · npm 10.9.9 · Jest 30.1.3 · ESLint 8.57.1 · base `85293e3e`
