import Comparator from '../../../utils/comparator/Comparator';

/**
 * Linear search implementation.
 *
 * Traverses the array once (O(n)) collecting every index where the element
 * equals seekElement according to the comparator.  Returns an empty array when
 * the element is not found (miss sentinel = []) and all matching indices when
 * duplicates exist (duplicate-index contract).
 *
 * @param {*[]} array
 * @param {*} seekElement
 * @param {function(a, b)} [comparatorCallback]
 * @return {number[]}
 */
export default function linearSearch(array, seekElement, comparatorCallback) {
  const comparator = new Comparator(comparatorCallback);

  // Collect every index at which the element matches seekElement.
  // Using reduce makes the single responsibility explicit: "accumulate
  // matching indices" is the only thing this closure does.
  return array.reduce((foundIndices, element, index) => {
    if (comparator.equal(element, seekElement)) {
      foundIndices.push(index);
    }
    return foundIndices;
  }, []);
}
