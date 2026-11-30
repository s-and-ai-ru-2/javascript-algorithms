import longestCommonSubsequence from '../longestCommonSubsequence';

describe('longestCommonSubsequence', () => {
  it('should find longest common subsequence for two strings', () => {
    expect(longestCommonSubsequence([''], [''])).toEqual(['']);

    expect(longestCommonSubsequence([''], ['A', 'B', 'C'])).toEqual(['']);

    expect(longestCommonSubsequence(['A', 'B', 'C'], [''])).toEqual(['']);

    expect(longestCommonSubsequence(
      ['A', 'B', 'C'],
      ['D', 'E', 'F', 'G'],
    )).toEqual(['']);

    expect(longestCommonSubsequence(
      ['A', 'B', 'C', 'D', 'G', 'H'],
      ['A', 'E', 'D', 'F', 'H', 'R'],
    )).toEqual(['A', 'D', 'H']);

    expect(longestCommonSubsequence(
      ['A', 'G', 'G', 'T', 'A', 'B'],
      ['G', 'X', 'T', 'X', 'A', 'Y', 'B'],
    )).toEqual(['G', 'T', 'A', 'B']);

    expect(longestCommonSubsequence(
      ['A', 'B', 'C', 'D', 'A', 'F'],
      ['A', 'C', 'B', 'C', 'F'],
    )).toEqual(['A', 'B', 'C', 'F']);
  });

  // R51-T039: Complexity experiment regression (source line ~L6, longestCommonSubsequence)
  // Precondition (source line ~L6): function takes two arrays set1 and set2.
  // Input size n = set1.length = set2.length (square matrix case).
  // Expected complexity: O(n^2) cell fills in the DP matrix.
  //
  // Smallest valid input: both arrays empty → LCS = [''] (the miss sentinel).
  it('R51-T039: smallest valid input - both empty arrays return miss sentinel', () => {
    // Precondition (source line ~L6): set1=[], set2=[] are valid inputs.
    // Independently calculated: no common elements → LCS length = 0 → ['']
    expect(longestCommonSubsequence([], [])).toEqual(['']);
  });

  it('R51-T039: ordinary input - LCS of [A,B,C] and [A,C] is [A,C]', () => {
    // Precondition (source line ~L6): set1=['A','B','C'], set2=['A','C'].
    // Independently calculated by hand:
    //   DP matrix (cols=set1, rows=set2):
    //      ''  A  B  C
    //   ''  0  0  0  0
    //    A  0  1  1  1
    //    C  0  1  1  2
    //   Traceback: C matched at (2,3), A matched at (1,1) -> ['A','C']
    expect(longestCommonSubsequence(
      ['A', 'B', 'C'],
      ['A', 'C'],
    )).toEqual(['A', 'C']); // explicit independently calculated expected value
  });
});
