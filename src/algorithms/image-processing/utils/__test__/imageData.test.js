import { getPixel, setPixel } from '../imageData';

describe('imageData utils (R51-T043)', () => {
  // Preconditions established by source:
  // - Line ~26: img has numeric width and coordinate has integer x, y
  //   satisfying 0 <= x < img.width and 0 <= y < img.height.
  // - Line ~27: cellsPerColor = 4 (RGBA channels), requiring
  //   img.data.length >= img.width * img.height * 4.

  describe('smallest valid input fixture', () => {
    it('should correctly read pixel from a 1x1 image at coordinate { x: 0, y: 0 }', () => {
      // Smallest valid input: 1x1 image (1 pixel, 4 bytes)
      // Precondition citations: line ~26 (width=1, x=0, y=0), line ~27 (cellsPerColor=4)
      const img = {
        width: 1,
        height: 1,
        data: new Uint8ClampedArray([255, 128, 64, 255]),
      };
      const coordinate = { x: 0, y: 0 };

      // Independently calculated expected output:
      // i = 0 * 1 + 0 = 0 -> range [0, 4) -> [255, 128, 64, 255]
      const expectedPixel = new Uint8ClampedArray([255, 128, 64, 255]);
      const pixel = getPixel(img, coordinate);

      expect(pixel).toEqual(expectedPixel);
      expect(pixel.length).toBe(4);
      expect(pixel instanceof Uint8ClampedArray).toBe(true);
    });
  });

  describe('ordinary input fixture', () => {
    it('should correctly read pixel from a 3x2 image at coordinate { x: 1, y: 1 }', () => {
      // Ordinary input: 3x2 image (6 pixels, 24 bytes)
      // Precondition citations: line ~26 (width=3, x=1, y=1), line ~27 (cellsPerColor=4)
      const data = new Uint8ClampedArray(24);
      // Pixel at (1, 1): linear index i = 1 * 3 + 1 = 4.
      // Byte offset = 4 * 4 = 16.
      data[16] = 10;
      data[17] = 20;
      data[18] = 30;
      data[19] = 40;

      const img = { width: 3, height: 2, data };
      const coordinate = { x: 1, y: 1 };

      // Independently calculated expected output:
      const expectedPixel = new Uint8ClampedArray([10, 20, 30, 40]);
      const pixel = getPixel(img, coordinate);

      expect(pixel).toEqual(expectedPixel);
      expect(pixel.length).toBe(4);
      expect(pixel instanceof Uint8ClampedArray).toBe(true);
    });
  });

  describe('independent oracle comparison (25 valid inputs on 5x5 image)', () => {
    it('should match 2D matrix oracle across all 25 valid pixel coordinates', () => {
      const width = 5;
      const height = 5;
      const cellsPerColor = 4;
      const data = new Uint8ClampedArray(width * height * cellsPerColor);

      // Independent Oracle: 2D grid representation (row-major matrix)
      // Completely independent method: does not use flat index formula y * width + x.
      const matrixOracle = [];

      for (let y = 0; y < height; y += 1) {
        matrixOracle[y] = [];
        for (let x = 0; x < width; x += 1) {
          const r = (x * 10 + y) % 256;
          const g = (50 + x * 5) % 256;
          const b = (100 + y * 5) % 256;
          const a = 255;

          matrixOracle[y][x] = new Uint8ClampedArray([r, g, b, a]);

          const offset = (y * width + x) * cellsPerColor;
          data[offset] = r;
          data[offset + 1] = g;
          data[offset + 2] = b;
          data[offset + 3] = a;
        }
      }

      const img = { width, height, data };

      // Enumerate at least 20 small valid inputs (25 total coordinates)
      let testedInputCount = 0;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const actual = getPixel(img, { x, y });
          const expected = matrixOracle[y][x];

          expect(actual).toEqual(expected);
          expect(actual.length).toBe(4);
          testedInputCount += 1;
        }
      }

      expect(testedInputCount).toBe(25);
    });
  });

  describe('output contract and mutation behavior', () => {
    it('should preserve input-mutation behavior: getPixel does not mutate inputs', () => {
      const originalBytes = [1, 2, 3, 4];
      const data = new Uint8ClampedArray(originalBytes);
      const img = { width: 1, height: 1, data };
      const coordinate = { x: 0, y: 0 };

      const pixel = getPixel(img, coordinate);

      // Verify coordinate object was not mutated
      expect(coordinate).toEqual({ x: 0, y: 0 });
      // Verify img dimensions were not mutated
      expect(img.width).toBe(1);
      expect(img.height).toBe(1);
      // Verify img data was not mutated by reading
      expect(Array.from(img.data)).toEqual(originalBytes);
      // Verify returned value shape and contents
      expect(Array.from(pixel)).toEqual(originalBytes);
    });

    it('should return a subarray view reflecting efficiency contract', () => {
      const data = new Uint8ClampedArray([10, 20, 30, 40]);
      const img = { width: 1, height: 1, data };

      const pixel = getPixel(img, { x: 0, y: 0 });
      expect(pixel.buffer).toBe(img.data.buffer);
    });

    it('should verify setPixel sets pixel correctly', () => {
      const data = new Uint8ClampedArray(8);
      const img = { width: 2, height: 1, data };

      setPixel(img, { x: 1, y: 0 }, [100, 150, 200, 255]);
      const pixel = getPixel(img, { x: 1, y: 0 });

      expect(Array.from(pixel)).toEqual([100, 150, 200, 255]);
    });
  });
});
