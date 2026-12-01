# R51-T026 verification evidence

Target: `src/algorithms/math/pascal-triangle/pascalTriangle.js`

## Existing public contract recorded before the refactor

- Input: one `lineNumber` argument, documented as a zero-based row index in the function JSDoc.
- Result: a JavaScript `number[]` containing that row's binomial coefficients.
- Mutation: the function creates a fresh local array initialized to `[1]` and fills its later indices; it does not mutate caller-owned data.
- External dependencies: none.

## Fixture and preconditions

- The public argument is `lineNumber`, documented as zero-based in the target's JSDoc, lines 2-4.
- The Pascal Triangle README defines row index `n` as non-negative (lines 34-35), so the smallest valid input is `0`.
- Input `0` independently yields the single top entry `[1]`.
- Input `4` independently yields `[1, 4, 6, 4, 1]`, from the binomial coefficients `C(4, 0..4)`.

These literal inputs and expected values were added to the Jest tests before the implementation refactor.

## Readability change

The recurrence that derives the next binomial coefficient from the previous coefficient is named `calculateNextCoefficient`. It retains the original multiplication/division expression and call order. The public function, returned array, iteration order, mutation pattern, and dependencies are unchanged.

## Run

From the repository root:

```sh
python3 work/R51-T026/check.py
```

The runner installs exactly from `package-lock.json` with `npm ci`, executes the two fixtures against the compiled implementation, then runs the native non-watch suite with `npm test -- --runInBand`. It writes actual fixture values, tool versions, command output/exit codes, and the parsed nonzero Jest test count to `work/R51-T026/results.json`. Any failed assertion or command exits non-zero.
