/**
 * Mark every multiple of `prime` up to `maxNumber` as composite (not prime).
 *
 * @param {boolean[]} isPrime - Sieve table, mutated in place.
 * @param {number} prime
 * @param {number} maxNumber
 */
function markMultiplesAsComposite(isPrime, prime, maxNumber) {
  /*
   * Optimisation.
   * Start marking multiples of `p` from `p * p`, and not from `2 * p`.
   * The reason why this works is because, at that point, smaller multiples
   * of `p` will have already been marked `false`.
   *
   * Warning: When working with really big numbers, the following line may cause overflow
   * In that case, it can be changed to:
   * let multiple = 2 * prime;
   */
  for (let multiple = prime * prime; multiple <= maxNumber; multiple += prime) {
    isPrime[multiple] = false; // eslint-disable-line no-param-reassign
  }
}

/**
 * @param {number} maxNumber
 * @return {number[]}
 */
export default function sieveOfEratosthenes(maxNumber) {
  const isPrime = new Array(maxNumber + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;

  const primes = [];

  for (let number = 2; number <= maxNumber; number += 1) {
    if (isPrime[number] === true) {
      primes.push(number);
      markMultiplesAsComposite(isPrime, number, maxNumber);
    }
  }

  return primes;
}
