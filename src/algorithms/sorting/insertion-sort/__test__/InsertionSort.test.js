import InsertionSort from '../InsertionSort';
import {
  equalArr,
  notSortedArr,
  reverseArr,
  sortedArr,
  SortTester,
} from '../../SortTester';

// Complexity constants.
const SORTED_ARRAY_VISITING_COUNT = 19;
const NOT_SORTED_ARRAY_VISITING_COUNT = 100;
const REVERSE_SORTED_ARRAY_VISITING_COUNT = 209;
const EQUAL_ARRAY_VISITING_COUNT = 19;

describe('InsertionSort', () => {
  it('should sort array', () => {
    SortTester.testSort(InsertionSort);
  });

  it('should sort array with custom comparator', () => {
    SortTester.testSortWithCustomComparator(InsertionSort);
  });

  it('should do stable sorting', () => {
    SortTester.testSortStability(InsertionSort);
  });

  it('should sort negative numbers', () => {
    SortTester.testNegativeNumbersSort(InsertionSort);
  });

  it('should visit EQUAL array element specified number of times', () => {
    SortTester.testAlgorithmTimeComplexity(
      InsertionSort,
      equalArr,
      EQUAL_ARRAY_VISITING_COUNT,
    );
  });

  describe('property and invariant tests', () => {
    it('should satisfy fixture: [3, 1, 2], [2, 2, 1], [1, 2, 3], [3, 2, 1], and []', () => {
      const sorter = new InsertionSort();

      // [3, 1, 2] -> [1, 2, 3]
      const arr1 = [3, 1, 2];
      expect(sorter.sort(arr1)).toEqual([1, 2, 3]);
      expect(arr1).toEqual([3, 1, 2]); // immutable contract

      // [2, 2, 1] -> [1, 2, 2]
      const arr2 = [2, 2, 1];
      expect(sorter.sort(arr2)).toEqual([1, 2, 2]);
      expect(arr2).toEqual([2, 2, 1]);

      // already ordered [1, 2, 3] -> [1, 2, 3]
      const arr3 = [1, 2, 3];
      expect(sorter.sort(arr3)).toEqual([1, 2, 3]);

      // reversed [3, 2, 1] -> [1, 2, 3]
      const arr4 = [3, 2, 1];
      expect(sorter.sort(arr4)).toEqual([1, 2, 3]);

      // smallest supported collection [] -> [] and [42] -> [42]
      expect(sorter.sort([])).toEqual([]);
      expect(sorter.sort([42])).toEqual([42]);
    });

    it('should satisfy invariant (ordering and multiplicity preservation) across 100 random cases', () => {
      const sorter = new InsertionSort();

      // Linear congruential generator for deterministic pseudorandom numbers
      let seed = 42;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      for (let testIdx = 0; testIdx < 100; testIdx += 1) {
        const len = Math.floor(rand() * 20); // lengths 0 to 19
        const input = [];
        for (let j = 0; j < len; j += 1) {
          input.push(Math.floor(rand() * 40) - 20); // values in [-20, 20]
        }

        const copyBefore = [...input];
        const output = sorter.sort(input);

        // 1. Non-mutation of input array
        expect(input).toEqual(copyBefore);

        // 2. Length preservation
        expect(output.length).toBe(input.length);

        // 3. Ordering invariant (ascending)
        for (let k = 0; k < output.length - 1; k += 1) {
          expect(output[k] <= output[k + 1]).toBe(true);
        }

        // 4. Multiplicity / permutation preservation
        const countMap = (arr) => {
          const map = {};
          arr.forEach((val) => {
            map[val] = (map[val] || 0) + 1;
          });
          return map;
        };
        expect(countMap(output)).toEqual(countMap(input));
      }
    });
  });

  it('should visit SORTED array element specified number of times', () => {
    SortTester.testAlgorithmTimeComplexity(
      InsertionSort,
      sortedArr,
      SORTED_ARRAY_VISITING_COUNT,
    );
  });

  it('should visit NOT SORTED array element specified number of times', () => {
    SortTester.testAlgorithmTimeComplexity(
      InsertionSort,
      notSortedArr,
      NOT_SORTED_ARRAY_VISITING_COUNT,
    );
  });

  it('should visit REVERSE SORTED array element specified number of times', () => {
    SortTester.testAlgorithmTimeComplexity(
      InsertionSort,
      reverseArr,
      REVERSE_SORTED_ARRAY_VISITING_COUNT,
    );
  });
});
