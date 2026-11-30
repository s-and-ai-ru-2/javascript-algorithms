import greedyJumpGame from '../greedyJumpGame';

describe('greedyJumpGame', () => {
  it('should solve Jump Game problem in greedy manner', () => {
    expect(greedyJumpGame([1, 0])).toBe(true);
    expect(greedyJumpGame([100, 0])).toBe(true);
    expect(greedyJumpGame([2, 3, 1, 1, 4])).toBe(true);
    expect(greedyJumpGame([1, 1, 1, 1, 1])).toBe(true);
    expect(greedyJumpGame([1, 1, 1, 10, 1])).toBe(true);
    expect(greedyJumpGame([1, 5, 2, 1, 0, 2, 0])).toBe(true);

    expect(greedyJumpGame([1, 0, 1])).toBe(false);
    expect(greedyJumpGame([3, 2, 1, 0, 4])).toBe(false);
    expect(greedyJumpGame([0, 0, 0, 0, 0])).toBe(false);
    expect(greedyJumpGame([5, 4, 3, 2, 1, 0, 0])).toBe(false);
  });

  describe('repeatability and input isolation tests', () => {
    it('should be deterministic and repeatable across multiple invocations', () => {
      // Smallest valid input: single element array [0] or [1] (already at end)
      const smallestInput = [0];
      const ordinaryInput = [2, 3, 1, 1, 4];

      // Independently calculated expected outputs:
      // smallestInput [0]: length 1, leftGoodPosition starts at 0, returns true
      // ordinaryInput [2, 3, 1, 1, 4]: reachable, returns true
      // another input [3, 2, 1, 0, 4]: unreachable, returns false
      const anotherInput = [3, 2, 1, 0, 4];

      // Run 1: isolated state
      expect(greedyJumpGame(smallestInput)).toBe(true);
      expect(greedyJumpGame(ordinaryInput)).toBe(true);

      // Run 2: repeat in fresh isolated check
      expect(greedyJumpGame(smallestInput)).toBe(true);
      expect(greedyJumpGame(ordinaryInput)).toBe(true);

      // Run interleaved after another valid input
      expect(greedyJumpGame(anotherInput)).toBe(false);

      // Run 3: assert previous run did not alter subsequent result
      expect(greedyJumpGame(smallestInput)).toBe(true);
      expect(greedyJumpGame(ordinaryInput)).toBe(true);

      // Check input arrays were not mutated
      expect(smallestInput).toEqual([0]);
      expect(ordinaryInput).toEqual([2, 3, 1, 1, 4]);
      expect(anotherInput).toEqual([3, 2, 1, 0, 4]);
    });
  });
});
