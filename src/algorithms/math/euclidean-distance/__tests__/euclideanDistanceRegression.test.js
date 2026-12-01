import euclideanDistance from '../euclideanDistance';

describe('euclideanDistance regression', () => {
  it('should return 0 for the smallest valid input (one empty row each)', () => {
    // [[]] passes the matrix type check (its first element is an array),
    // has shape [1, 0] and no cells, so the sum of squares stays 0.
    expect(euclideanDistance([[]], [[]])).toBe(0);
  });

  // Protected condition: each coordinate difference is SQUARED before it is
  // summed (squaresTotal += (a - b) ** 2). Summing absolute differences
  // instead (Manhattan distance) agrees with it only when every |a - b| is
  // 0 or 1, so these inputs use differences of 2, 3 and 4.
  it('should square each coordinate difference before summing', () => {
    // One cell: sqrt(2 ** 2) = 2. Summing |a - b| would give sqrt(2) = 1.41.
    expect(euclideanDistance([[0]], [[2]])).toBe(2);
    // 3-4-5 triangle: sqrt(3 ** 2 + 4 ** 2) = 5. Summing |a - b| would give 2.65.
    expect(euclideanDistance([[0, 0]], [[3, 4]])).toBe(5);
  });

  it('should return a number and leave fresh equivalent inputs unchanged', () => {
    const a = [[0, 0]];
    const b = [[3, 4]];

    const first = euclideanDistance(a, b);
    const second = euclideanDistance([[0, 0]], [[3, 4]]);

    expect(typeof first).toBe('number');
    expect(first).toBe(5);
    expect(second).toBe(5);
    expect(a).toEqual([[0, 0]]);
    expect(b).toEqual([[3, 4]]);
  });
});
