/**
 * @typedef {ArrayLike<number> | Uint8ClampedArray} PixelColor
 */

/**
 * @typedef {Object} PixelCoordinate
 * @property {number} x - horizontal coordinate.
 * @property {number} y - vertical coordinate.
 */

/**
 * Helper function that returns the color of the pixel.
 *
 * Preconditions:
 * - Line ~26: img has numeric width and coordinate has integer x, y
 *   (0 <= x < width, 0 <= y < height).
 * - Line ~27: data has RGBA format (cellsPerColor = 4), requiring
 *   data.length >= width * height * 4.
 *
 * Representative Worked Result:
 * - Input: img with width = 3, height = 2, coordinate = { x: 1, y: 1 }.
 *   Linear index: i = y * width + x = 1 * 3 + 1 = 4.
 *   Byte offset: i * cellsPerColor = 4 * 4 = 16.
 *   Result: returns Uint8ClampedArray view of img.data at range [16, 20).
 *
 * @param {ImageData} img
 * @param {PixelCoordinate} coordinate
 * @returns {PixelColor}
 */
export const getPixel = (img, { x, y }) => {
  // The ImageData data array is a flat 1D array.
  // Thus we need to convert x and y coordinates to the linear index.
  const i = y * img.width + x;
  const cellsPerColor = 4; // RGBA
  // For better efficiency, instead of creating a new sub-array we return
  // a pointer to the part of the ImageData array.
  return img.data.subarray(i * cellsPerColor, i * cellsPerColor + cellsPerColor);
};

/**
 * Helper function that sets the color of the pixel.
 * @param {ImageData} img
 * @param {PixelCoordinate} coordinate
 * @param {PixelColor} color
 */
export const setPixel = (img, { x, y }, color) => {
  // The ImageData data array is a flat 1D array.
  // Thus we need to convert x and y coordinates to the linear index.
  const i = y * img.width + x;
  const cellsPerColor = 4; // RGBA
  img.data.set(color, i * cellsPerColor);
};
