import BloomFilter from '../BloomFilter';

// Hash values below were calculated by hand from hash1/hash2/hash3:
//   hash1: h = 33 * h + c, 32-bit, abs      'abc' -> 108966 % 100 = 66
//   hash2: h = 5381, then h = 33 * h + c    'abc' -> 193485963 % 100 = 63
//   hash3: h = 31 * h + c, 32-bit           'abc' -> 96354 % 100 = 54
//   'abd' differs only in the last char (100 instead of 99): 67, 64, 55.
//   With size 1 every hash is taken modulo 1, so every index is 0.

function countTrueCells(filter) {
  let count = 0;
  for (let index = 0; index < filter.size; index += 1) {
    if (filter.storage.getValue(index) === true) count += 1;
  }
  return count;
}

describe('BloomFilter worked example', () => {
  it('ordinary input: size 100, insert "abc"', () => {
    const filter = new BloomFilter();

    expect(filter.size).toBe(100);
    expect(filter.getHashValues('abc')).toEqual([66, 63, 54]);

    // Before insert: every cell is false, so the first lookup fails.
    expect(countTrueCells(filter)).toBe(0);
    expect(filter.mayContain('abc')).toBe(false);

    filter.insert('abc');

    // Decisive transition: exactly cells 54, 63 and 66 flip to true.
    expect(filter.storage.getValue(54)).toBe(true);
    expect(filter.storage.getValue(63)).toBe(true);
    expect(filter.storage.getValue(66)).toBe(true);
    expect(countTrueCells(filter)).toBe(3);

    expect(filter.mayContain('abc')).toBe(true);

    // 'abd' needs cell 67 first, which is still false.
    expect(filter.getHashValues('abd')).toEqual([67, 64, 55]);
    expect(filter.storage.getValue(67)).toBe(false);
    expect(filter.mayContain('abd')).toBe(false);
  });

  it('smallest valid input: size 1, insert the empty string', () => {
    const filter = new BloomFilter(1);

    expect(filter.getHashValues('')).toEqual([0, 0, 0]);
    expect(filter.storage.getValue(0)).toBe(false);
    expect(filter.mayContain('')).toBe(false);

    filter.insert('');

    expect(filter.storage.getValue(0)).toBe(true);
    expect(filter.mayContain('')).toBe(true);

    // Every item maps to cell 0, so a never-inserted item is a false positive.
    expect(filter.getHashValues('Tony Stark')).toEqual([0, 0, 0]);
    expect(filter.mayContain('Tony Stark')).toBe(true);
  });
});
