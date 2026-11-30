import PolynomialHash from '../PolynomialHash';

describe('PolynomialHash', () => {
  it('should calculate new hash based on previous one', () => {
    const bases = [3, 79, 101, 3251, 13229, 122743, 3583213];
    const mods = [79, 101];
    const frameSizes = [5, 20];

    // @TODO: Provide Unicode support.
    const text = 'Lorem Ipsum is simply dummy text of the printing and '
      + 'typesetting industry. Lorem Ipsum has been the industry\'s standard '
      + 'galley of type and \u{ffff} scrambled it to make a type specimen book. It '
      + 'electronic 耀 typesetting, remaining essentially unchanged. It was '
      // + 'popularised in the \u{20005} \u{20000}1960s with the release of Letraset sheets '
      + 'publishing software like Aldus PageMaker 耀 including versions of Lorem.';

    // Check hashing for different prime base.
    bases.forEach((base) => {
      mods.forEach((modulus) => {
        const polynomialHash = new PolynomialHash({ base, modulus });

        // Check hashing for different word lengths.
        frameSizes.forEach((frameSize) => {
          let previousWord = text.substring(0, frameSize);
          let previousHash = polynomialHash.hash(previousWord);

          // Shift frame through the whole text.
          for (let frameShift = 1; frameShift < (text.length - frameSize); frameShift += 1) {
            const currentWord = text.substring(frameShift, frameShift + frameSize);
            const currentHash = polynomialHash.hash(currentWord);
            const currentRollingHash = polynomialHash.roll(previousHash, previousWord, currentWord);

            // Check that rolling hash is the same as directly calculated hash.
            expect(currentRollingHash).toBe(currentHash);

            previousWord = currentWord;
            previousHash = currentHash;
          }
        });
      });
    });
  });

  it('should generate numeric hashed less than 100', () => {
    const polynomialHash = new PolynomialHash({ modulus: 100 });

    expect(polynomialHash.hash('Some long text that is used as a key')).toBe(41);
    expect(polynomialHash.hash('Test')).toBe(92);
    expect(polynomialHash.hash('a')).toBe(97);
    expect(polynomialHash.hash('b')).toBe(98);
    expect(polynomialHash.hash('c')).toBe(99);
    expect(polynomialHash.hash('d')).toBe(0);
    expect(polynomialHash.hash('e')).toBe(1);
    expect(polynomialHash.hash('ab')).toBe(87);

    // @TODO: Provide Unicode support.
    expect(polynomialHash.hash('\u{20000}')).toBe(92);
  });

  // R51-T037: Executable worked example for charCodes (source line: charToNumber, ~L23)
  // Precondition (source line ~L23):
  //   charCodes = Array.from(word).map(char => this.charToNumber(char))
  // The decisive state transition: charToNumber converts a char to its numeric
  // code-point so the polynomial hash can treat the string as integers.
  describe('charCodes worked example', () => {
    it('should convert single ASCII char "a" to its code-point 97 (smallest valid input)', () => {
      const hasher = new PolynomialHash();
      // "a".codePointAt(0) = 97; no surrogate pair.
      // Expected charToNumber output: 97
      const result = hasher.charToNumber('a');
      expect(result).toBe(97); // explicitly calculated: 'a'.charCodeAt(0) === 97
    });

    it('should hash single-char word "a" producing (0 * 37 + 97) % 101 = 97 (smallest valid hash)', () => {
      const hasher = new PolynomialHash({ base: 37, modulus: 101 });
      // charCodes for "a" = [97]
      // hash step: 0 * 37 + 97 = 97; 97 % 101 = 97
      expect(hasher.hash('a')).toBe(97); // independently calculated above
    });

    it('should hash ordinary two-char word "ab" step by step', () => {
      const hasher = new PolynomialHash({ base: 37, modulus: 101 });
      // charCodes for "ab": charToNumber('a')=97, charToNumber('b')=98
      // Step 0 ('a'): (0*37+97)%101 = 97
      // Step 1 ('b'): (97*37+98)%101 = 3687%101 = 51
      expect(hasher.charToNumber('a')).toBe(97);
      expect(hasher.charToNumber('b')).toBe(98);
      // independently calculated: (97*37+98)%101 = 51
      expect(hasher.hash('ab')).toBe(51);
    });
  });
});
