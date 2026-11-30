const DEFAULT_BASE = 37;
const DEFAULT_MODULUS = 101;

export default class PolynomialHash {
  /**
   * @param {number} [base] - Base number that is used to create the polynomial.
   * @param {number} [modulus] - Modulus number that keeps the hash from overflowing.
   */
  constructor({ base = DEFAULT_BASE, modulus = DEFAULT_MODULUS } = {}) {
    this.base = base;
    this.modulus = modulus;
  }

  /**
   * Function that creates hash representation of the word.
   *
   * Time complexity: O(word.length).
   *
   * @param {string} word - String that needs to be hashed.
   * @return {number}
   */
  hash(word) {
    const charCodes = Array.from(word).map((char) => this.charToNumber(char));

    let hash = 0;
    for (let charIndex = 0; charIndex < charCodes.length; charIndex += 1) {
      hash *= this.base;
      hash += charCodes[charIndex];
      hash %= this.modulus;
    }

    return hash;
  }

  /**
   * Function that creates hash representation of the word
   * based on previous word (shifted by one character left) hash value.
   *
   * Recalculates the hash representation of a word so that it isn't
   * necessary to traverse the whole word again.
   *
   * Time complexity: O(1).
   *
   * @param {number} prevHash
   * @param {string} prevWord
   * @param {string} newWord
   * @return {number}
   */
  roll(prevHash, prevWord, newWord) {
    let hash = prevHash;

    const prevValue = this.charToNumber(prevWord[0]);
    const newValue = this.charToNumber(newWord[newWord.length - 1]);

    let prevValueMultiplier = 1;
    for (let i = 1; i < prevWord.length; i += 1) {
      prevValueMultiplier *= this.base;
      prevValueMultiplier %= this.modulus;
    }

    hash += this.modulus;
    hash -= (prevValue * prevValueMultiplier) % this.modulus;

    hash *= this.base;
    hash += newValue;
    hash %= this.modulus;

    return hash;
  }

  /**
   * Converts a character to its numeric code-point value used by `hash`.
   *
   * For ASCII characters the value equals `char.codePointAt(0)`.
   * For characters represented as a surrogate pair the high-surrogate's
   * code-point is added to the low-surrogate shifted by 2^16 so that every
   * Unicode scalar value maps to a distinct number.
   *
   * ### charCodes worked example (source line: `this.charToNumber(char)`)
   *
   * Input: single-character string `"a"` (smallest valid input)
   *   charCode = 'a'.codePointAt(0)  → 97
   *   surrogate = 'a'.codePointAt(1) → undefined  (no surrogate pair)
   *   result                         → 97
   *
   * Input: two-character grapheme cluster rendered by a surrogate pair `"\u{20000}"`
   *   The scalar U+20000 is encoded as the surrogate pair U+D840 / U+DC00.
   *   charCode  = codePointAt(0)              → 131072  (the full scalar value)
   *   surrogate = codePointAt(1)              → 56320   (0xDC00, the low surrogate)
   *   surrogateShift = 2 ** 16               → 65536
   *   result    = 131072 + 56320 * 65536     → 3 820 077 056
   *
   * @param {string} char
   * @return {number}
   */
  charToNumber(char) {
    let charCode = char.codePointAt(0);

    // Check if character has surrogate pair.
    const surrogate = char.codePointAt(1);
    if (surrogate !== undefined) {
      const surrogateShift = 2 ** 16;
      charCode += surrogate * surrogateShift;
    }

    return charCode;
  }
}
