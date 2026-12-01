# R51-T048 evidence: `factorial` empty-product path

Coursework evidence only. **Drop this `work/` directory from any upstream branch.**

## Target, recorded before the change

`src/algorithms/math/factorial/factorial.js`, default export `factorial` (line 5 at pinned commit `85293e3e`).

| Aspect | Behaviour |
|---|---|
| Input | `number: number`. The README documents the domain as non-negative integers and includes `0! = 1`. |
| Result | `number`, the product `2 * 3 * ... * number` |
| Mutation | none: the argument is a primitive and there's no module state |
| Dependencies | none |
| Failure branches | **none**: no `throw`, no `null` or `undefined` result. The contract is total. |

## Chosen path

The function has no failure branch, so per the brief I used the valid **empty-result case** instead of inventing an exception. That case is the empty product.

| Role | Current line (pinned) | Code |
|---|---|---|
| initial value | 9 (6) | `let result = 1;` |
| loop guard, false at once when `number < 2` | 11 (8) | `for (let i = 2; i <= number; i += 1)` |
| loop body, skipped on this path | 12 (9) | `result *= i;` |
| returns the unchanged initial value | 15 (12) | `return result;` |

The smallest input reaching it is `0`, because `2 <= 0` is false. `1` reaches it too. `check.py` proves this by running a copy with an iteration counter added to the loop body: inputs 0 and 1 run **0** iterations, 2 runs 1, and 5 runs 4.

## What changed in the PR

1. `__test__/factorialEmptyProduct.test.js` (3 tests). It was committed and passing **before** the source comment was added. It covers:
   - 0 → 1 and 1 → 1, with `factorial(0)` not throwing
   - 2 → 2 and 5 → 120
   - the sequence `factorial(0)`, `factorial(5)`, `factorial(0)`, `factorial(2)` returning 1, 120, 1, 2, with the caller's input variable unchanged
2. `factorial.js`: a 3-line comment on `let result = 1` explaining the empty product. No code change.

## Checks: `python3 work/R51-T048/check.py`, exit 0

- 4 branch lines verified by content
- `npm ci --no-audit --no-fund`
- `npm test -- --ci --watchAll=false --json --outputFile=work/R51-T048/jest-results.json`: **179 suites / 590 tests, 0 failed**. All 3 new tests pass.
- `npx eslint` on the 2 changed files
- Fixture:

  | input | expected | actual | loop iterations | threw |
  |---|---|---|---|---|
  | 0 | 1 | 1 | 0 | no |
  | 1 | 1 | 1 | 0 | no |
  | 2 | 2 | 2 | 1 | no |
  | 5 | 120 | 120 | 4 | no |

- Success after the empty case: `[0, 5, 0, 2]` → `[1, 120, 1, 2]`

**Negative control:** changing `let result = 1` to `let result = 0` produces 8 failures and exit 1 (`negative-control-results.json`).

## Observation outside the documented domain (not asserted)

`factorial(-1)` returns `1` (same skipped loop) and `factorial(2.5)` returns `2`. These inputs aren't in the documented non-negative-integer domain, so I left the behaviour unchanged and untested in the PR. It's recorded in `results.json` → `out_of_domain_observations`.

## Tool versions

Python 3.13.18 · Node v22.23.5 (CI 22.x) · npm 10.9.9 · Jest 30.1.3 · ESLint 8.57.1 · base `85293e3e`
