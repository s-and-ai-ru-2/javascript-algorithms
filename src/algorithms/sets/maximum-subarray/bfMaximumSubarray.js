/**
 * Brute Force solution for Maximum Subarray problem.
 * Complexity: O(n^2)
 *
 * Preconditions:
 * - Line ~32: inputArray is an Array of finite numbers.
 * - Line ~38: Elements support addition and numerical comparison.
 *
 * Invariant & Properties:
 * 1. Contiguity Invariant: The returned array S is a contiguous subsegment
 *    of inputArray: there exist indices 0 <= i <= j <= inputArray.length
 *    such that S == inputArray.slice(i, j).
 * 2. Maximality Invariant: For every valid contiguous slice T of inputArray,
 *    sum(S) >= sum(T). No contiguous subsegment has a sum strictly greater than S.
 * 3. Non-mutation Invariant: inputArray is treated as read-only and is never mutated.
 * 4. Smallest valid input: [] -> returns [].
 *    Ordinary input: [-2, 1, -3, 4, -1, 2, 1, -5, 4] -> returns [4, -1, 2, 1] (sum 6).
 * 5. Smallest failing mutant example: changing `subarraySum > maxSubarraySum` (line ~41)
 *    to `subarraySum < maxSubarraySum` violates maximality on [1, 2], returning [1] (sum 1)
 *    instead of [1, 2] (sum 3).
 *
 * @param {Number[]} inputArray
 * @return {Number[]}
 */
export default function bfMaximumSubarray(inputArray) {
  let maxSubarrayStartIndex = 0;
  let maxSubarrayLength = 0;
  let maxSubarraySum = null;

  for (let startIndex = 0; startIndex < inputArray.length; startIndex += 1) {
    let subarraySum = 0;
    for (let arrLength = 1; arrLength <= (inputArray.length - startIndex); arrLength += 1) {
      subarraySum += inputArray[startIndex + (arrLength - 1)];
      if (maxSubarraySum === null || subarraySum > maxSubarraySum) {
        maxSubarraySum = subarraySum;
        maxSubarrayStartIndex = startIndex;
        maxSubarrayLength = arrLength;
      }
    }
  }

  return inputArray.slice(maxSubarrayStartIndex, maxSubarrayStartIndex + maxSubarrayLength);
}
