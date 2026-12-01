import sieveOfEratosthenes from '../sieveOfEratosthenes';

describe('sieveOfEratosthenes', () => {
  it('should find all primes less than or equal to n', () => {
    expect(sieveOfEratosthenes(5)).toEqual([2, 3, 5]);
    expect(sieveOfEratosthenes(10)).toEqual([2, 3, 5, 7]);
    expect(sieveOfEratosthenes(100)).toEqual([
      2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41,
      43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
    ]);
  });

  it('should handle the smallest supported inputs', () => {
    expect(sieveOfEratosthenes(1)).toEqual([]);
    expect(sieveOfEratosthenes(2)).toEqual([2]);
  });

  it('should treat maxNumber as an inclusive upper bound', () => {
    // 9 = 3 * 3 is the first composite crossed out from a prime's square.
    expect(sieveOfEratosthenes(9)).toEqual([2, 3, 5, 7]);
    // A prime bound is included in the result.
    expect(sieveOfEratosthenes(11)).toEqual([2, 3, 5, 7, 11]);
    // A composite bound is not.
    expect(sieveOfEratosthenes(12)).toEqual([2, 3, 5, 7, 11]);
  });

  it('should return a new ascending array on every call', () => {
    const first = sieveOfEratosthenes(12);
    const second = sieveOfEratosthenes(12);

    expect(first).not.toBe(second);
    expect(Array.isArray(first)).toBe(true);
    expect(first).toEqual([...first].sort((a, b) => a - b));
  });
});
