import ComplexNumber from '../complex-number/ComplexNumber';
import bitLength from '../bits/bitLength';

/**
 * Contract: reverseBits(input, bitsCount)
 *
 * Public Contract:
 * - Purpose: Computes the bit-reversal permutation index of length `bitsCount`.
 *   Specifically, it reverses the sequence of the least-significant `bitsCount` bits
 *   of a non-negative integer `input` (mapping bit at index i to index bitsCount - 1 - i).
 * - Inputs:
 *   @param {number} input - Non-negative integer whose bit sequence is to be reversed.
 *   @param {number} bitsCount - Non-negative integer bit-width of reversal window.
 * - Output:
 *   @return {number} Non-negative integer representing the bit-reversed value.
 * - Preconditions:
 *   - `input` is an integer >= 0.
 *   - `bitsCount` is an integer >= 0 (bitsCount <= 31 for standard 32-bit bitwise safety).
 * - Postconditions:
 *   - If bitsCount == 0: returns 0 (empty bit sequence reversed is 0).
 *   - If bitsCount == 1: returns input & 1 (singleton [0] -> [0] = 0, [1] -> [1] = 1).
 *   - For a 3-bit sequence [A, B, C] (input = 4*A + 2*B + C):
 *     returns [C, B, A] (output = 4*C + 2*B + A).
 *   - Pure function: produces no observable mutation on inputs or external state.
 *   - Strings / representation note: Operates strictly on numerical integer bit sequences.
 *     Unlike character strings where Unicode code points may comprise multiple bytes/units,
 *     each bit unit here is an atomic binary scalar (0 or 1).
 */
export function reverseBits(input, bitsCount) {
  let reversedBits = 0;

  for (let bitIndex = 0; bitIndex < bitsCount; bitIndex += 1) {
    reversedBits *= 2;

    if (Math.floor(input / (1 << bitIndex)) % 2 === 1) {
      reversedBits += 1;
    }
  }

  return reversedBits;
}

/**
 * Returns the radix-2 fast fourier transform of the given array.
 * Optionally computes the radix-2 inverse fast fourier transform.
 *
 * @param {ComplexNumber[]} inputData
 * @param {boolean} [inverse]
 * @return {ComplexNumber[]}
 */
export default function fastFourierTransform(inputData, inverse = false) {
  const bitsCount = bitLength(inputData.length - 1);
  const N = 1 << bitsCount;

  while (inputData.length < N) {
    inputData.push(new ComplexNumber());
  }

  const output = [];
  for (let dataSampleIndex = 0; dataSampleIndex < N; dataSampleIndex += 1) {
    output[dataSampleIndex] = inputData[reverseBits(dataSampleIndex, bitsCount)];
  }

  for (let blockLength = 2; blockLength <= N; blockLength *= 2) {
    const imaginarySign = inverse ? -1 : 1;
    const phaseStep = new ComplexNumber({
      re: Math.cos((2 * Math.PI) / blockLength),
      im: imaginarySign * Math.sin((2 * Math.PI) / blockLength),
    });

    for (let blockStart = 0; blockStart < N; blockStart += blockLength) {
      let phase = new ComplexNumber({ re: 1, im: 0 });

      for (let signalId = blockStart; signalId < (blockStart + blockLength / 2); signalId += 1) {
        const component = output[signalId + blockLength / 2].multiply(phase);

        const upd1 = output[signalId].add(component);
        const upd2 = output[signalId].subtract(component);

        output[signalId] = upd1;
        output[signalId + blockLength / 2] = upd2;

        phase = phase.multiply(phaseStep);
      }
    }
  }

  if (inverse) {
    for (let signalId = 0; signalId < N; signalId += 1) {
      output[signalId] /= N;
    }
  }

  return output;
}
