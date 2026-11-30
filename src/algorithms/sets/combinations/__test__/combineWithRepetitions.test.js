import combineWithRepetitions from '../combineWithRepetitions';
import factorial from '../../../math/factorial/factorial';

describe('combineWithRepetitions', () => {
  it('should combine string with repetitions', () => {
    expect(combineWithRepetitions(['A', 'B'], 0)).toEqual([
      [],
    ]);

    expect(combineWithRepetitions(['A'], 1)).toEqual([
      ['A'],
    ]);

    expect(combineWithRepetitions(['A', 'B'], 1)).toEqual([
      ['A'],
      ['B'],
    ]);

    expect(combineWithRepetitions(['A', 'B'], 2)).toEqual([
      ['A', 'A'],
      ['A', 'B'],
      ['B', 'B'],
    ]);

    expect(combineWithRepetitions(['A', 'B'], 3)).toEqual([
      ['A', 'A', 'A'],
      ['A', 'A', 'B'],
      ['A', 'B', 'B'],
      ['B', 'B', 'B'],
    ]);

    expect(combineWithRepetitions(['A', 'B'], -1)).toEqual([]);

    expect(combineWithRepetitions(['A', 'B', 'C'], 2)).toEqual([
      ['A', 'A'],
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'B'],
      ['B', 'C'],
      ['C', 'C'],
    ]);

    expect(combineWithRepetitions(['A', 'B', 'C'], 3)).toEqual([
      ['A', 'A', 'A'],
      ['A', 'A', 'B'],
      ['A', 'A', 'C'],
      ['A', 'B', 'B'],
      ['A', 'B', 'C'],
      ['A', 'C', 'C'],
      ['B', 'B', 'B'],
      ['B', 'B', 'C'],
      ['B', 'C', 'C'],
      ['C', 'C', 'C'],
    ]);

    const combinationOptions = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const combinationSlotsNumber = 4;
    const combinations = combineWithRepetitions(combinationOptions, combinationSlotsNumber);
    const n = combinationOptions.length;
    const r = combinationSlotsNumber;
    const expectedNumberOfCombinations = factorial((r + n) - 1) / (factorial(r) * factorial(n - 1));

    expect(combinations.length).toBe(expectedNumberOfCombinations);
  });

  // R51-T040: Mutation-resistant regression for combineWithRepetitions
  // Source: src/algorithms/sets/combinations/combineWithRepetitions.js, line ~L6
  //
  // Plausible one-line mutation tested against:
  //   MUTANT: change `comboOptions.slice(optionIndex)` to
  //           `comboOptions.slice(optionIndex + 1)`  (line ~L29)
  //   This mutation incorrectly skips the current element from repeating,
  //   turning "with repetitions" into "without repetitions" for each step.
  //
  // The mutation changes combineWithRepetitions(['A','B'], 2) from
  //   [['A','A'],['A','B'],['B','B']]  (3 combos, correct)
  //   to [['A','B'],['B',...]]         (fewer combos, wrong)
  //
  // The test below detects this because it asserts the EXACT output including
  // repeated elements, so the mutant fails on the first assertion.

  it('R51-T040: smallest valid input - comboLength=0 returns [[]] regardless of options', () => {
    // Precondition (source line ~L6): comboLength=0 is the base case returning [[]]
    // Independently calculated: C(1+0-1, 0) = C(0,0) = 1 combo → [[]]
    expect(combineWithRepetitions(['A'], 0)).toEqual([[]]); // explicit expected
  });

  it('R51-T040: ordinary input - combineWithRepetitions([A,B], 2) detects slice mutation', () => {
    // Precondition (source line ~L29): slice(optionIndex) keeps current element available
    // Independently calculated by hand:
    //   Start with A: smallerCombos of ([A,B], 1) = [['A'],['B']]
    //     -> [A,A], [A,B]
    //   Start with B: smallerCombos of ([B], 1) = [['B']]
    //     -> [B,B]
    //   Total: [['A','A'],['A','B'],['B','B']] — 3 combinations
    const result = combineWithRepetitions(['A', 'B'], 2);
    // All three must be present — mutation removes ['A','A'] and/or ['B','B']
    expect(result).toEqual([
      ['A', 'A'], // repetition of A: mutant FAILS here (slice(optionIndex+1) skips A)
      ['A', 'B'],
      ['B', 'B'], // repetition of B
    ]);
    // Count assertion: mutant would produce only 1 combo (the cross-combo ['A','B'])
    expect(result.length).toBe(3); // explicitly calculated: C(2+2-1,2) = C(3,2) = 3
  });
});
