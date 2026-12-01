/**
 * @param {number} number
 * @return {number}
 */
export default function factorial(number) {
  // Empty product: for 0 and 1 the loop below never runs, so this initial
  // value is returned unchanged (0! = 1! = 1). That is a valid result, not an
  // error; the function has no failure branch for non-negative integers.
  let result = 1;

  for (let i = 2; i <= number; i += 1) {
    result *= i;
  }

  return result;
}
