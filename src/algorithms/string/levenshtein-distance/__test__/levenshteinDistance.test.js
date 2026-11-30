import levenshteinDistance from '../levenshteinDistance';

describe('levenshteinDistance', () => {
  it('should calculate edit distance between two strings', () => {
    expect(levenshteinDistance('', '')).toBe(0);
    expect(levenshteinDistance('a', '')).toBe(1);
    expect(levenshteinDistance('', 'a')).toBe(1);
    expect(levenshteinDistance('abc', '')).toBe(3);
    expect(levenshteinDistance('', 'abc')).toBe(3);

    // Should just add I to the beginning.
    expect(levenshteinDistance('islander', 'slander')).toBe(1);

    // Needs to substitute M by K, T by M and add an A to the end
    expect(levenshteinDistance('mart', 'karma')).toBe(3);

    // Substitute K by S, E by I and insert G at the end.
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);

    // Should add 4 letters FOOT at the beginning.
    expect(levenshteinDistance('ball', 'football')).toBe(4);

    // Should delete 4 letters FOOT at the beginning.
    expect(levenshteinDistance('football', 'foot')).toBe(4);

    // Needs to substitute the first 5 chars: INTEN by EXECU
    expect(levenshteinDistance('intention', 'execution')).toBe(5);
  });

  describe('supported boundary tests', () => {
    it('should correctly evaluate boundary fixtures "", "a"/"", "cat"/"cat", and "kitten"/"sitting"', () => {
      // Empty / Empty boundary
      expect(levenshteinDistance('', '')).toBe(0);

      // Single character / Empty boundary
      expect(levenshteinDistance('a', '')).toBe(1);
      expect(levenshteinDistance('', 'a')).toBe(1);

      // Identical strings boundary
      expect(levenshteinDistance('cat', 'cat')).toBe(0);

      // Unit-cost distance 3
      expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    });

    it('should handle single character replacements and additions', () => {
      expect(levenshteinDistance('a', 'b')).toBe(1);
      expect(levenshteinDistance('ab', 'a')).toBe(1);
      expect(levenshteinDistance('a', 'ab')).toBe(1);
    });
  });
});
