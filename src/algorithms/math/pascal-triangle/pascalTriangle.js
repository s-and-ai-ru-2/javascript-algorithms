/**
 * @param {number} lineNumber - zero based.
 * @return {number[]}
 */
function calculateNextCoefficient(previousCoefficient, lineNumber, coefficientIndex) {
  return (previousCoefficient * (lineNumber - coefficientIndex + 1)) / coefficientIndex;
}

export default function pascalTriangle(lineNumber) {
  const currentLine = [1];

  const currentLineSize = lineNumber + 1;

  for (let numIndex = 1; numIndex < currentLineSize; numIndex += 1) {
    // See explanation of this formula in README.
    currentLine[numIndex] = calculateNextCoefficient(
      currentLine[numIndex - 1],
      lineNumber,
      numIndex,
    );
  }

  return currentLine;
}
