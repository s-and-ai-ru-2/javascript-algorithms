/**
 * A Bloom filter is `size` boolean cells plus three hash functions. Each
 * hash maps a string to a cell index in `[0, size)`.
 *
 * The decisive state change is one-way: `insert` only flips the item's cells
 * from `false` to `true`, and `mayContain` returns `false` at the first of the
 * item's cells that is still `false`. So `false` is certain, while `true`
 * only means "maybe", because other items can set the same cells.
 *
 * @example
 * // Ordinary input: default size 100, one inserted string.
 * const filter = new BloomFilter();
 * filter.getHashValues('abc'); // => [66, 63, 54]
 * filter.mayContain('abc'); // => false
 * filter.insert('abc'); // cells 66, 63 and 54 flip from false to true
 * filter.mayContain('abc'); // => true
 * filter.getHashValues('abd'); // => [67, 64, 55]
 * filter.mayContain('abd'); // => false (cell 67 is still false)
 *
 * @example
 * // Smallest valid input: size 1 and the empty string.
 * // Every index is taken modulo 1, so every item maps to cell 0.
 * const tiny = new BloomFilter(1);
 * tiny.getHashValues(''); // => [0, 0, 0]
 * tiny.mayContain(''); // => false
 * tiny.insert(''); // cell 0 flips from false to true
 * tiny.mayContain(''); // => true
 * tiny.mayContain('Tony Stark'); // => true (false positive: never inserted)
 */
export default class BloomFilter {
  /**
   * @param {number} size - the size of the storage.
   */
  constructor(size = 100) {
    // Bloom filter size directly affects the likelihood of false positives.
    // The bigger the size the lower the likelihood of false positives.
    this.size = size;
    this.storage = this.createStore(size);
  }

  /**
   * @param {string} item
   */
  insert(item) {
    const hashValues = this.getHashValues(item);

    // Set each hashValue index to true.
    hashValues.forEach((val) => this.storage.setValue(val));
  }

  /**
   * @param {string} item
   * @return {boolean}
   */
  mayContain(item) {
    const hashValues = this.getHashValues(item);

    for (let hashIndex = 0; hashIndex < hashValues.length; hashIndex += 1) {
      if (!this.storage.getValue(hashValues[hashIndex])) {
        // We know that the item was definitely not inserted.
        return false;
      }
    }

    // The item may or may not have been inserted.
    return true;
  }

  /**
   * Creates the data store for our filter.
   * We use this method to generate the store in order to
   * encapsulate the data itself and only provide access
   * to the necessary methods.
   *
   * @param {number} size
   * @return {Object}
   */
  createStore(size) {
    const storage = [];

    // Initialize all indexes to false
    for (let storageCellIndex = 0; storageCellIndex < size; storageCellIndex += 1) {
      storage.push(false);
    }

    const storageInterface = {
      getValue(index) {
        return storage[index];
      },
      setValue(index) {
        storage[index] = true;
      },
    };

    return storageInterface;
  }

  /**
   * @param {string} item
   * @return {number}
   */
  hash1(item) {
    let hash = 0;

    for (let charIndex = 0; charIndex < item.length; charIndex += 1) {
      const char = item.charCodeAt(charIndex);
      hash = (hash << 5) + hash + char;
      hash &= hash; // Convert to 32bit integer
      hash = Math.abs(hash);
    }

    return hash % this.size;
  }

  /**
   * @param {string} item
   * @return {number}
   */
  hash2(item) {
    let hash = 5381;

    for (let charIndex = 0; charIndex < item.length; charIndex += 1) {
      const char = item.charCodeAt(charIndex);
      hash = (hash << 5) + hash + char; /* hash * 33 + c */
    }

    return Math.abs(hash % this.size);
  }

  /**
   * @param {string} item
   * @return {number}
   */
  hash3(item) {
    let hash = 0;

    for (let charIndex = 0; charIndex < item.length; charIndex += 1) {
      const char = item.charCodeAt(charIndex);
      hash = (hash << 5) - hash;
      hash += char;
      hash &= hash; // Convert to 32bit integer
    }

    return Math.abs(hash % this.size);
  }

  /**
   * Runs all 3 hash functions on the input and returns an array of results.
   *
   * @param {string} item
   * @return {number[]}
   */
  getHashValues(item) {
    return [
      this.hash1(item),
      this.hash2(item),
      this.hash3(item),
    ];
  }
}
