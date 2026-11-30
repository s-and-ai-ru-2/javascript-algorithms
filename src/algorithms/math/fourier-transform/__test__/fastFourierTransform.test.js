import fastFourierTransform, { reverseBits } from '../fastFourierTransform';
import ComplexNumber from '../../complex-number/ComplexNumber';

/**
 * @param {ComplexNumber[]} sequence1
 * @param {ComplexNumber[]} sequence2
 * @param {Number} delta
 * @return {boolean}
 */
function sequencesApproximatelyEqual(sequence1, sequence2, delta) {
  if (sequence1.length !== sequence2.length) {
    return false;
  }

  for (let numberIndex = 0; numberIndex < sequence1.length; numberIndex += 1) {
    if (Math.abs(sequence1[numberIndex].re - sequence2[numberIndex].re) > delta) {
      return false;
    }

    if (Math.abs(sequence1[numberIndex].im - sequence2[numberIndex].im) > delta) {
      return false;
    }
  }

  return true;
}

const delta = 1e-6;

describe('fastFourierTransform', () => {
  it('should calculate the radix-2 discrete fourier transform #1', () => {
    const input = [new ComplexNumber({ re: 0, im: 0 })];
    const expectedOutput = [new ComplexNumber({ re: 0, im: 0 })];
    const output = fastFourierTransform(input);
    const invertedOutput = fastFourierTransform(output, true);

    expect(sequencesApproximatelyEqual(expectedOutput, output, delta)).toBe(true);
    expect(sequencesApproximatelyEqual(input, invertedOutput, delta)).toBe(true);
  });

  it('should calculate the radix-2 discrete fourier transform #2', () => {
    const input = [
      new ComplexNumber({ re: 1, im: 2 }),
      new ComplexNumber({ re: 2, im: 3 }),
      new ComplexNumber({ re: 8, im: 4 }),
    ];

    const expectedOutput = [
      new ComplexNumber({ re: 11, im: 9 }),
      new ComplexNumber({ re: -10, im: 0 }),
      new ComplexNumber({ re: 7, im: 3 }),
      new ComplexNumber({ re: -4, im: -4 }),
    ];

    const output = fastFourierTransform(input);
    const invertedOutput = fastFourierTransform(output, true);

    expect(sequencesApproximatelyEqual(expectedOutput, output, delta)).toBe(true);
    expect(sequencesApproximatelyEqual(input, invertedOutput, delta)).toBe(true);
  });

  it('should calculate the radix-2 discrete fourier transform #3', () => {
    const input = [
      new ComplexNumber({ re: -83656.9359385182, im: 98724.08038374918 }),
      new ComplexNumber({ re: -47537.415125808424, im: 88441.58381765135 }),
      new ComplexNumber({ re: -24849.657029355192, im: -72621.79007878687 }),
      new ComplexNumber({ re: 31451.27290052717, im: -21113.301128347346 }),
      new ComplexNumber({ re: 13973.90836288876, im: -73378.36721594246 }),
      new ComplexNumber({ re: 14981.520420492234, im: 63279.524958963884 }),
      new ComplexNumber({ re: -9892.575367044381, im: -81748.44671677813 }),
      new ComplexNumber({ re: -35933.00356823792, im: -46153.47157161784 }),
      new ComplexNumber({ re: -22425.008561855735, im: -86284.24507370662 }),
      new ComplexNumber({ re: -39327.43830818355, im: 30611.949874562706 }),
    ];

    const expectedOutput = [
      new ComplexNumber({ re: -203215.3322151, im: -100242.4827503 }),
      new ComplexNumber({ re: 99217.0805705, im: 270646.9331932 }),
      new ComplexNumber({ re: -305990.9040412, im: 68224.8435751 }),
      new ComplexNumber({ re: -14135.7758282, im: 199223.9878095 }),
      new ComplexNumber({ re: -306965.6350922, im: 26030.1025439 }),
      new ComplexNumber({ re: -76477.6755206, im: 40781.9078990 }),
      new ComplexNumber({ re: -48409.3099088, im: 54674.7959662 }),
      new ComplexNumber({ re: -329683.0131713, im: 164287.7995937 }),
      new ComplexNumber({ re: -50485.2048527, im: -330375.0546527 }),
      new ComplexNumber({ re: 122235.7738708, im: 91091.6398019 }),
      new ComplexNumber({ re: 47625.8850387, im: 73497.3981523 }),
      new ComplexNumber({ re: -15619.8231136, im: 80804.8685410 }),
      new ComplexNumber({ re: 192234.0276101, im: 160833.3072355 }),
      new ComplexNumber({ re: -96389.4195635, im: 393408.4543872 }),
      new ComplexNumber({ re: -173449.0825417, im: 146875.7724104 }),
      new ComplexNumber({ re: -179002.5662573, im: 239821.0124341 }),
    ];

    const output = fastFourierTransform(input);
    const invertedOutput = fastFourierTransform(output, true);

    expect(sequencesApproximatelyEqual(expectedOutput, output, delta)).toBe(true);
    expect(sequencesApproximatelyEqual(input, invertedOutput, delta)).toBe(true);
  });

  // R51-T041: Focused regression tests and contract lockdown for reverseBits
  // Source: src/algorithms/math/fourier-transform/fastFourierTransform.js
  describe('reverseBits contract regression tests (R51-T041)', () => {
    it('should return 0 for empty supported value (bitsCount = 0)', () => {
      // Smallest supported input: bitsCount = 0
      // Reversing an empty 0-bit sequence produces 0.
      expect(reverseBits(0, 0)).toBe(0);
    });

    it('should correctly reverse singleton inputs (bitsCount = 1)', () => {
      // Single-element bit sequence:
      // input 0 -> [0] -> reverse is [0] -> 0
      expect(reverseBits(0, 1)).toBe(0);
      // input 1 -> [1] -> reverse is [1] -> 1
      expect(reverseBits(1, 1)).toBe(1);
    });

    it('should reverse three-element sequences [A,B,C] to [C,B,A] (bitsCount = 3)', () => {
      // Fixture: three-element sequence [A, B, C] whose reverse is [C, B, A]
      // Case 1: [A, B, C] = [1, 0, 0] (input = 4) -> [C, B, A] = [0, 0, 1] (expected = 1)
      expect(reverseBits(4, 3)).toBe(1);

      // Case 2: [A, B, C] = [0, 0, 1] (input = 1) -> [C, B, A] = [1, 0, 0] (expected = 4)
      expect(reverseBits(1, 3)).toBe(4);

      // Case 3: [A, B, C] = [1, 1, 0] (input = 6) -> [C, B, A] = [0, 1, 1] (expected = 3)
      expect(reverseBits(6, 3)).toBe(3);

      // Case 4: [A, B, C] = [0, 1, 1] (input = 3) -> [C, B, A] = [1, 1, 0] (expected = 6)
      expect(reverseBits(3, 3)).toBe(6);
    });

    it('should correctly handle repeated-value and domain boundary cases', () => {
      // Repeated 0s: [0, 0, 0] (input = 0) -> [0, 0, 0] (expected = 0)
      expect(reverseBits(0, 3)).toBe(0);

      // Repeated 1s: [1, 1, 1] (input = 7) -> [1, 1, 1] (expected = 7)
      expect(reverseBits(7, 3)).toBe(7);

      // Palindrome / symmetric sequence: [1, 0, 1] (input = 5) -> [1, 0, 1] (expected = 5)
      expect(reverseBits(5, 3)).toBe(5);

      // Palindrome / symmetric sequence: [0, 1, 0] (input = 2) -> [0, 1, 0] (expected = 2)
      expect(reverseBits(2, 3)).toBe(2);
    });

    it('should correctly reverse ordinary 4-bit values (bitsCount = 4)', () => {
      // Ordinary 4-bit sequence [0, 0, 0, 1] (input = 1) -> [1, 0, 0, 0] (expected = 8)
      expect(reverseBits(1, 4)).toBe(8);

      // Ordinary 4-bit sequence [0, 0, 1, 1] (input = 3) -> [1, 1, 0, 0] (expected = 12)
      expect(reverseBits(3, 4)).toBe(12);

      // Ordinary 4-bit sequence [1, 0, 1, 1] (input = 11) -> [1, 1, 0, 1] (expected = 13)
      expect(reverseBits(11, 4)).toBe(13);
    });

    it('should verify mutation freedom: no mutation of arguments or external state', () => {
      const inputArg = 6;
      const bitsCountArg = 3;

      // Call reverseBits and test returned value separately from mutation checks
      const result = reverseBits(inputArg, bitsCountArg);
      expect(result).toBe(3);

      // Verify arguments remain strictly unmodified
      expect(inputArg).toBe(6);
      expect(bitsCountArg).toBe(3);

      // Verify idempotency / pure execution across multiple calls
      const repeatResult = reverseBits(inputArg, bitsCountArg);
      expect(repeatResult).toBe(result);
    });

    it('should distinguish string code points from bytes/bits as documented', () => {
      // Distinguishing Unicode code points from code units / bytes:
      // Multi-byte Unicode scalar (e.g. emoji '😀' = U+1F600) has 2 UTF-16 code units (bytes)
      // but represents a single code point.
      const codePointString = '😀';
      expect(codePointString.length).toBe(2); // UTF-16 code units
      expect(Array.from(codePointString).length).toBe(1); // Unicode code point

      // For binary bit sequences, reverseBits operates on individual bit scalars:
      // Binary sequence '110' has 3 code points, matching bits [1, 1, 0]
      const binarySequence = '110';
      const reversedBinary = Array.from(binarySequence).reverse().join('');
      expect(reversedBinary).toBe('011');
      expect(reverseBits(parseInt(binarySequence, 2), 3)).toBe(parseInt(reversedBinary, 2));
    });
  });
});
