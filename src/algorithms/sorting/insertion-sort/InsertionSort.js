import Sort from '../Sort';

/**
 * Insertion sort implementation.
 *
 * Sorting Invariant:
 * - Output is weakly monotonic (ordered ascending according to comparator:
 *   for all 0 <= i < j < n, array[i] <= array[j]).
 * - Output preserves input element multiplicities (permutation invariant).
 * - Contract: Does not mutate the input array (returns a new sorted copy).
 */
export default class InsertionSort extends Sort {
  sort(originalArray) {
    const array = [...originalArray];

    // Go through all array elements...
    for (let i = 1; i < array.length; i += 1) {
      let currentIndex = i;

      // Call visiting callback.
      this.callbacks.visitingCallback(array[i]);

      // Check if previous element is greater than current element.
      // If so, swap the two elements.
      while (
        array[currentIndex - 1] !== undefined
        && this.comparator.lessThan(array[currentIndex], array[currentIndex - 1])
      ) {
        // Call visiting callback.
        this.callbacks.visitingCallback(array[currentIndex - 1]);

        // Swap the elements.
        [
          array[currentIndex - 1],
          array[currentIndex],
        ] = [
          array[currentIndex],
          array[currentIndex - 1],
        ];

        // Shift current index left.
        currentIndex -= 1;
      }
    }

    return array;
  }
}
