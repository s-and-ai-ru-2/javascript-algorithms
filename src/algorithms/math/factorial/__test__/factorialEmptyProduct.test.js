import factorial from '../factorial';

describe('factorial empty-product path', () => {
  // For number < 2 the loop `for (let i = 2; i <= number; ...)` never runs,
  // so factorial returns its initial `result = 1` (the empty product).
  // The contract is total: this is a valid result, not an error.

  it('should return 1 for 0 and 1 without running the loop', () => {
    expect(() => factorial(0)).not.toThrow();
    expect(factorial(0)).toBe(1);
    expect(factorial(1)).toBe(1);
  });

  it('should multiply once for 2 and normally for 5', () => {
    expect(factorial(2)).toBe(2);
    expect(factorial(5)).toBe(120);
  });

  it('should still compute normally after the empty-product case', () => {
    const input = 5;

    expect(factorial(0)).toBe(1);
    expect(factorial(input)).toBe(120);
    // The caller's value is untouched and a repeat call is unaffected.
    expect(input).toBe(5);
    expect(factorial(0)).toBe(1);
    expect(factorial(2)).toBe(2);
  });
});
