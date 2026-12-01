# R51-T047 evidence: executable worked example for `BloomFilter`

Coursework evidence only. **Drop this `work/` directory from any upstream branch.**

## Target, recorded before the change

`src/data-structures/bloom-filter/BloomFilter.js`, default export `class BloomFilter` (line 1 at pinned commit `85293e3e`).

| Aspect | Behaviour |
|---|---|
| Inputs | `new BloomFilter(size = 100)`; `insert(item: string)`; `mayContain(item: string)` |
| Result | `mayContain` returns a `boolean`: `false` means definitely not inserted, `true` means maybe |
| Mutation | `insert` sets cells in a private array, held inside the object and reachable only through `storage.getValue/setValue`. Nothing passed in by the caller is changed. |
| Dependencies | none (no imports) |

## Preconditions and the source lines that establish them

Current file line, with the pinned original line in brackets. `check.py` asserts that each line still contains this code.

| Precondition | Line | Code |
|---|---|---|
| `size` is a number | 32 (3) | `@param {number} size` |
| storage has exactly `size` cells | 82 (53) | `storageCellIndex < size` |
| every cell starts `false` | 83 (54) | `storage.push(false);` |
| indices are reduced into `[0, size)`, so `size >= 1` | 112 (83) | `return hash % this.size;` |
| `item` is a string | 42 (13) | `@param {string} item` |
| `item` must support `charCodeAt` | 106 (77) | `item.charCodeAt(charIndex)` |
| **`insert` only sets cells to `true`** | 91 (62) | `storage[index] = true;` |
| **`mayContain` returns `false` at the first `false` cell** | 59 (30) | `if (!this.storage.getValue(...))` |

The two rows in bold are the decisive state transition that the JSDoc explains. Cells only ever go from false to true, so a single cell that is still false proves the item is absent.

## Fixtures

**Smallest valid input:** `size = 1` (smallest size that gives a valid index, per line 112) and `''` (shortest string).

**Ordinary input:** default `size = 100`, item `'abc'`, plus the probe `'abd'`.

## Hand calculation (written into the tests before the JSDoc edit)

Character codes: `a`=97, `b`=98, `c`=99, `d`=100.

| Step | hash1: `h = 33h + c` | hash2: `h = 5381`, then `33h + c` | hash3: `h = 31h + c` |
|---|---|---|---|
| `a` | 97 | 177 670 | 97 |
| `b` | 3 299 | 5 863 208 | 3 105 |
| `c` | 108 966 | 193 485 963 | 96 354 |
| `% 100` for `'abc'` | **66** | **63** | **54** |
| last char `d` instead | 108 967 → **67** | 193 485 964 → **64** | 96 355 → **55** |

All intermediate values stay below 2³¹, so the 32-bit operations in the source don't change them.

**State trace, ordinary input:**
1. All 100 cells start false, so `mayContain('abc')` returns false.
2. `insert('abc')` flips cells 54, 63 and 66 to true. Exactly 3 cells are now true.
3. `mayContain('abc')` returns true.
4. `mayContain('abd')` needs cell 67 first, which is still false, so it returns false.

**State trace, smallest input:** with size 1, every hash `% 1` is 0.
1. Cell 0 starts false, so `mayContain('')` returns false.
2. `insert('')` flips cell 0 to true.
3. `mayContain('')` returns true, and so does `mayContain('Tony Stark')`. That is a false positive, because 'Tony Stark' was never inserted.

`check.py` runs the real class once in Node, records these states, and compares them field by field with the hand values (`results.json` → `trace`).

## What changed in the PR

1. `__test__/BloomFilterWorkedExample.test.js`: literal inputs and hand-calculated outputs. It was committed and passing **before** the source was edited.
2. `BloomFilter.js`: class-level JSDoc with two `@example` blocks (ordinary and smallest). It names the one-way transition instead of paraphrasing each line. No code changed.
3. `__test__/BloomFilterDocExample.test.js`: reads the JSDoc out of `BloomFilter.js`, runs each `@example`, and asserts every `// => value` shown. It also checks that the expected assertion lines are present, so a dropped line can't pass silently.

## Checks: `python3 work/R51-T047/check.py`, exit 0

- 8 precondition lines verified
- `npm ci --no-audit --no-fund`
- `npm test -- --ci --watchAll=false --json --outputFile=work/R51-T047/jest-results.json`: **180 suites / 592 tests, 0 failed**. The 2 worked-example tests and 3 doc-example tests all pass.
- `npx eslint` on the 3 changed files
- 20 hand-versus-traced comparisons

**Negative control:** changing the documented `[67, 64, 55]` to `[67, 64, 56]` makes the doc-example test fail, and the runner exits 1 (`negative-control-results.json`).

## Tool versions

Python 3.13.18 · Node v22.23.5 (CI 22.x) · npm 10.9.9 · Jest 30.1.3 · ESLint 8.57.1 · base `85293e3e`
