import bfMaximumSubarray from '../bfMaximumSubarray';

describe('bfMaximumSubarray', () => {
  it('should find maximum subarray using the brute force algorithm', () => {
    expect(bfMaximumSubarray([])).toEqual([]);
    expect(bfMaximumSubarray([0, 0])).toEqual([0]);
    expect(bfMaximumSubarray([0, 0, 1])).toEqual([0, 0, 1]);
    expect(bfMaximumSubarray([0, 0, 1, 2])).toEqual([0, 0, 1, 2]);
    expect(bfMaximumSubarray([0, 0, -1, 2])).toEqual([2]);
    expect(bfMaximumSubarray([-1, -2, -3, -4, -5])).toEqual([-1]);
    expect(bfMaximumSubarray([1, 2, 3, 2, 3, 4, 5])).toEqual([1, 2, 3, 2, 3, 4, 5]);
    expect(bfMaximumSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])).toEqual([4, -1, 2, 1]);
    expect(bfMaximumSubarray([-2, -3, 4, -1, -2, 1, 5, -3])).toEqual([4, -1, -2, 1, 5]);
    expect(bfMaximumSubarray([1, -3, 2, -5, 7, 6, -1, 4, 11, -23])).toEqual([7, 6, -1, 4, 11]);
  });

  // R51-T044: Invariant and property tests with deterministic PRNG
  describe('bfMaximumSubarray invariant tests (R51-T044)', () => {
    // Helper to calculate sum of array
    const sum = (arr) => arr.reduce((acc, val) => acc + val, 0);

    // Linear Congruential Generator for reproducible deterministic random numbers
    function createPrng(seed = 42) {
      let state = seed;
      return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
      };
    }

    it('should satisfy smallest valid input fixture and name precondition lines', () => {
      // Precondition line ~32: inputArray is an Array with length >= 0.
      // Smallest valid input: empty array []
      const emptyInput = [];
      const emptyResult = bfMaximumSubarray(emptyInput);
      expect(emptyResult).toEqual([]);
      expect(emptyInput).toEqual([]);

      // Smallest non-empty valid input (singleton): [42]
      const singletonInput = [42];
      const singletonResult = bfMaximumSubarray(singletonInput);
      expect(singletonResult).toEqual([42]);
      expect(singletonInput).toEqual([42]);
    });

    it('should satisfy ordinary input fixture and verify maximality', () => {
      // Ordinary input fixture:
      // Preconditions: line ~32 (length 9 array), line ~38 (finite numeric elements)
      const input = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
      const result = bfMaximumSubarray(input);
      // Expected subarray: [4, -1, 2, 1] with maximum sum 6
      expect(result).toEqual([4, -1, 2, 1]);
      expect(sum(result)).toBe(6);

      // Verify no other contiguous slice has a greater sum
      for (let i = 0; i < input.length; i += 1) {
        for (let j = i + 1; j <= input.length; j += 1) {
          const slice = input.slice(i, j);
          expect(sum(result)).toBeGreaterThanOrEqual(sum(slice));
        }
      }
    });

    it('should catch smallest failing example under deliberate mutation', () => {
      // On [1, 2], maximum subarray is [1, 2] (sum 3).
      // A mutant reversing comparison (subarraySum < maxSubarraySum) returns [1] (sum 1).
      const input = [1, 2];
      const result = bfMaximumSubarray(input);
      expect(result).toEqual([1, 2]);
      expect(sum(result)).toBe(3);
    });

    it('should satisfy contiguity and maximality invariants across 100+ PRNG cases', () => {
      const prng = createPrng(42);
      const totalCases = 100;

      for (let testIdx = 0; testIdx < totalCases; testIdx += 1) {
        // Generate bounded valid case: length 1..20, values -50..50
        const length = Math.floor(prng() * 20) + 1;
        const input = [];
        for (let i = 0; i < length; i += 1) {
          input.push(Math.floor(prng() * 101) - 50);
        }

        const inputCopy = [...input];
        const result = bfMaximumSubarray(input);

        // Invariant 1: Non-mutation
        expect(input).toEqual(inputCopy);

        // Invariant 2: Contiguity (result must be a contiguous slice of input)
        expect(result.length).toBeGreaterThanOrEqual(1);
        expect(result.length).toBeLessThanOrEqual(input.length);
        let isContiguousSlice = false;
        for (let start = 0; start <= input.length - result.length; start += 1) {
          const slice = input.slice(start, start + result.length);
          if (slice.every((val, idx) => val === result[idx])) {
            isContiguousSlice = true;
            break;
          }
        }
        expect(isContiguousSlice).toBe(true);

        // Invariant 3: Maximality (sum of result >= sum of any contiguous slice)
        const maxSum = sum(result);
        for (let i = 0; i < input.length; i += 1) {
          for (let j = i + 1; j <= input.length; j += 1) {
            const subSlice = input.slice(i, j);
            expect(maxSum).toBeGreaterThanOrEqual(sum(subSlice));
          }
        }
      }
    });
  });
});
