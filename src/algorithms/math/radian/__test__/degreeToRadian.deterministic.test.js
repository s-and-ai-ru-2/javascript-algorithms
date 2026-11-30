/**
 * Deterministic-execution and input-isolation tests for degreeToRadian.
 *
 * Task R51-T045 — Kavya Garg (2601010183)
 *
 * Source under test:
 *   src/algorithms/math/radian/degreeToRadian.js, line 5
 *     export default function degreeToRadian(degree) {
 *       return degree * (Math.PI / 180);
 *     }
 *
 * Dependency analysis:
 *   degreeToRadian is a **pure function**: it uses only its `degree` parameter
 *   and the built-in constant `Math.PI`. It has:
 *     - No mutable external state
 *     - No time, randomness, network, or UI dependencies
 *     - No side effects or mutation
 *   Therefore no dependency injection or mocking is needed.
 *
 * Fixture inputs (chosen per task spec):
 *   1. Smallest valid input: 0 (degrees)
 *      Expected output: 0 (radians) — 0 * (π / 180) = 0
 *   2. Ordinary input: 45 (degrees)
 *      Expected output: π / 4 ≈ 0.7853981633974483 (radians) — 45 * (π / 180) = π / 4
 *
 * Preconditions (source lines):
 *   - degreeToRadian.js:5 — function signature accepts a single `degree` parameter
 *   - degreeToRadian.js:6 — computation uses `degree * (Math.PI / 180)`
 */

import degreeToRadian from '../degreeToRadian';

describe('degreeToRadian – deterministic execution (R51-T045)', () => {
  // -----------------------------------------------------------------------
  // 1. Explicit expected-value assertions with literal inputs
  //    Precondition: degreeToRadian.js line 6 — `degree * (Math.PI / 180)`
  // -----------------------------------------------------------------------

  describe('smallest valid input (0 degrees)', () => {
    it('should return exactly 0 radians for 0 degrees', () => {
      // Independently calculated: 0 * (π / 180) = 0
      const expected = 0;
      expect(degreeToRadian(0)).toBe(expected);
    });
  });

  describe('ordinary input (45 degrees)', () => {
    it('should return π/4 radians for 45 degrees', () => {
      // Independently calculated: 45 * (π / 180) = π / 4
      // Using the literal constant so the test does not depend on the implementation
      const expected = 0.7853981633974483; // π / 4 to full float64 precision
      expect(degreeToRadian(45)).toBe(expected);
    });
  });

  // -----------------------------------------------------------------------
  // 2. Repeatability — same fixture twice in fresh isolated state
  //    Precondition: degreeToRadian.js line 5 — pure function, no shared state
  // -----------------------------------------------------------------------

  describe('repeatability – two consecutive calls with 0 degrees', () => {
    it('first call returns 0', () => {
      expect(degreeToRadian(0)).toBe(0);
    });

    it('second call returns 0 (identical to first)', () => {
      expect(degreeToRadian(0)).toBe(0);
    });
  });

  describe('repeatability – two consecutive calls with 45 degrees', () => {
    it('first call returns π/4', () => {
      expect(degreeToRadian(45)).toBe(0.7853981633974483);
    });

    it('second call returns π/4 (identical to first)', () => {
      expect(degreeToRadian(45)).toBe(0.7853981633974483);
    });
  });

  // -----------------------------------------------------------------------
  // 3. Input isolation — an earlier call with a different valid input must
  //    not alter the result of a later call.
  //    Precondition: degreeToRadian.js line 5 — no mutation, no shared state
  // -----------------------------------------------------------------------

  describe('input isolation – intervening call does not alter result', () => {
    it('should return 0 for 0° even after calling with 180°', () => {
      // Call with a different valid input first
      degreeToRadian(180);
      // The result for 0° must be unaffected
      expect(degreeToRadian(0)).toBe(0);
    });

    it('should return π/4 for 45° even after calling with 360°', () => {
      // Call with a different valid input first
      degreeToRadian(360);
      // The result for 45° must be unaffected
      expect(degreeToRadian(45)).toBe(0.7853981633974483);
    });

    it('should return π for 180° even after calling with 0° and 45°', () => {
      // Multiple preceding calls
      degreeToRadian(0);
      degreeToRadian(45);
      // The result for 180° must be unaffected
      // Independently calculated: 180 * (π / 180) = π
      expect(degreeToRadian(180)).toBe(Math.PI);
    });
  });
});
