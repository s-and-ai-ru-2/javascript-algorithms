import linearSearch from '../linearSearch';

describe('linearSearch', () => {
  it('should search all numbers in array', () => {
    const array = [1, 2, 4, 6, 2];

    expect(linearSearch(array, 10)).toEqual([]);
    expect(linearSearch(array, 1)).toEqual([0]);
    expect(linearSearch(array, 2)).toEqual([1, 4]);
  });

  it('should search all strings in array', () => {
    const array = ['a', 'b', 'a'];

    expect(linearSearch(array, 'c')).toEqual([]);
    expect(linearSearch(array, 'b')).toEqual([1]);
    expect(linearSearch(array, 'a')).toEqual([0, 2]);
  });

  it('should search through objects as well', () => {
    const comparatorCallback = (a, b) => {
      if (a.key === b.key) {
        return 0;
      }

      return a.key <= b.key ? -1 : 1;
    };

    const array = [
      { key: 5 },
      { key: 6 },
      { key: 7 },
      { key: 6 },
    ];

    expect(linearSearch(array, { key: 10 }, comparatorCallback)).toEqual([]);
    expect(linearSearch(array, { key: 5 }, comparatorCallback)).toEqual([0]);
    expect(linearSearch(array, { key: 6 }, comparatorCallback)).toEqual([1, 3]);
  });

  // R51-T036: Fixture — miss sentinel and duplicate-index contract
  it('should return empty array (miss sentinel) when element not found in [2,4,6,8]', () => {
    const array = [2, 4, 6, 8];
    // Miss sentinel: searching for 5 returns [] (not -1, not null)
    expect(linearSearch(array, 5)).toEqual([]);
  });

  it('should find first element in [2,4,6,8] at index 0', () => {
    const array = [2, 4, 6, 8];
    expect(linearSearch(array, 2)).toEqual([0]);
  });

  it('should find last element in [2,4,6,8] at index 3', () => {
    const array = [2, 4, 6, 8];
    expect(linearSearch(array, 8)).toEqual([3]);
  });

  it('should return single-element array for singleton collection', () => {
    // Smallest supported collection: one element
    expect(linearSearch([42], 42)).toEqual([0]);
    // Miss in singleton
    expect(linearSearch([42], 99)).toEqual([]);
  });

  it('should return empty array for empty collection (miss sentinel)', () => {
    // Empty collection always returns the miss sentinel []
    expect(linearSearch([], 1)).toEqual([]);
  });

  it('should return all indices for duplicate elements (duplicate-index contract)', () => {
    // [2, 4, 2]: 2 appears at index 0 and 2 — both must be returned
    expect(linearSearch([2, 4, 2], 2)).toEqual([0, 2]);
  });
});
