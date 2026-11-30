import hanoiTower from '../hanoiTower';
import Stack from '../../../../data-structures/stack/Stack';

describe('hanoiTower', () => {
  it('should solve tower of hanoi puzzle with 2 discs', () => {
    const moveCallback = jest.fn();
    const numberOfDiscs = 2;

    const fromPole = new Stack();
    const withPole = new Stack();
    const toPole = new Stack();

    hanoiTower({
      numberOfDiscs,
      moveCallback,
      fromPole,
      withPole,
      toPole,
    });

    expect(moveCallback).toHaveBeenCalledTimes((2 ** numberOfDiscs) - 1);

    expect(fromPole.toArray()).toEqual([]);
    expect(toPole.toArray()).toEqual([1, 2]);

    expect(moveCallback.mock.calls[0][0]).toBe(1);
    expect(moveCallback.mock.calls[0][1]).toEqual([1, 2]);
    expect(moveCallback.mock.calls[0][2]).toEqual([]);

    expect(moveCallback.mock.calls[1][0]).toBe(2);
    expect(moveCallback.mock.calls[1][1]).toEqual([2]);
    expect(moveCallback.mock.calls[1][2]).toEqual([]);

    expect(moveCallback.mock.calls[2][0]).toBe(1);
    expect(moveCallback.mock.calls[2][1]).toEqual([1]);
    expect(moveCallback.mock.calls[2][2]).toEqual([2]);
  });

  it('should solve tower of hanoi puzzle with 3 discs', () => {
    const moveCallback = jest.fn();
    const numberOfDiscs = 3;

    hanoiTower({
      numberOfDiscs,
      moveCallback,
    });

    expect(moveCallback).toHaveBeenCalledTimes((2 ** numberOfDiscs) - 1);
  });

  it('should solve tower of hanoi puzzle with 6 discs', () => {
    const moveCallback = jest.fn();
    const numberOfDiscs = 6;

    hanoiTower({
      numberOfDiscs,
      moveCallback,
    });

    expect(moveCallback).toHaveBeenCalledTimes((2 ** numberOfDiscs) - 1);
  });

  it('should satisfy Hanoi invariants on smallest, ordinary, and 100 seeded cases', () => {
    // Source preconditions: hanoiTower.js lines 17-21 (numberOfDiscs >= 1),
    // lines 73-75 (discs 1..numberOfDiscs pushed onto fromPole).
    const smallestMoves = [];
    const smallestTo = new Stack();
    hanoiTower({
      numberOfDiscs: 1,
      moveCallback: (disc, fromArr, toArr) => smallestMoves.push({ disc, fromArr, toArr }),
      toPole: smallestTo,
    });
    expect(smallestMoves).toEqual([{ disc: 1, fromArr: [1], toArr: [] }]);
    expect(smallestTo.toArray()).toEqual([1]);

    // Seeded LCG generator for 100 bounded valid cases (1 <= numberOfDiscs <= 6).
    let seed = 2601010260;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed;
    };

    for (let i = 0; i < 100; i += 1) {
      const numberOfDiscs = (nextRand() % 6) + 1;
      const fromPole = new Stack();
      const withPole = new Stack();
      const toPole = new Stack();
      const moves = [];

      hanoiTower({
        numberOfDiscs,
        fromPole,
        withPole,
        toPole,
        moveCallback: (disc, fromArr, toArr) => {
          if (toArr.length > 0) {
            expect(disc).toBeLessThan(toArr[0]);
          }
          expect(fromArr[0]).toBe(disc);
          moves.push(disc);
        },
      });

      expect(moves.length).toBe((2 ** numberOfDiscs) - 1);
      expect(fromPole.toArray()).toEqual([]);
      expect(withPole.toArray()).toEqual([]);
      expect(toPole.toArray()).toEqual(
        Array.from({ length: numberOfDiscs }, (_, idx) => idx + 1),
      );
    }
  });
});
