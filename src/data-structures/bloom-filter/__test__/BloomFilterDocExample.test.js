import fs from 'fs';
import path from 'path';
import BloomFilter from '../BloomFilter';

/*
 * Executes the @example blocks from the BloomFilter class JSDoc.
 * A line of the form `expression; // => <JSON>` is an assertion: the
 * expression's value must equal the JSON literal. Text in parentheses after
 * the literal is explanation only. Every other line is run as written.
 */
const source = fs.readFileSync(path.join(__dirname, '..', 'BloomFilter.js'), 'utf8');
const classDoc = source.slice(source.indexOf('/**'), source.indexOf('*/') + 2);
const ASSERTION = /^(.*);\s*\/\/ => (.+?)(?: \(.*\))?$/;

const examples = classDoc
  .split('@example')
  .slice(1)
  .map((block) => block
    .split('\n')
    .map((line) => line.replace(/^\s*\*\/?\s?/, ''))
    .filter((line) => line.trim() !== '' && line.trim() !== '/'));

function runExample(lines) {
  const results = [];
  const body = lines.map((line) => {
    const match = line.match(ASSERTION);
    if (!match) return line;
    const [, expression, expected] = match;
    return `results.push({ code: ${JSON.stringify(expression)}, actual: ${expression}, expected: ${expected} });`;
  }).join('\n');

  // eslint-disable-next-line no-new-func
  new Function('BloomFilter', 'results', body)(BloomFilter, results);
  return results;
}

describe('BloomFilter JSDoc @example', () => {
  it('should contain the two documented examples', () => {
    expect(examples.length).toBe(2);
  });

  it('ordinary example: every displayed output matches', () => {
    const results = runExample(examples[0]);
    expect(results.map((r) => r.code)).toEqual([
      "filter.getHashValues('abc')",
      "filter.mayContain('abc')",
      "filter.mayContain('abc')",
      "filter.getHashValues('abd')",
      "filter.mayContain('abd')",
    ]);
    results.forEach(({ actual, expected }) => expect(actual).toEqual(expected));
    expect(results.map((r) => r.actual)).toEqual([[66, 63, 54], false, true, [67, 64, 55], false]);
  });

  it('smallest example: every displayed output matches', () => {
    const results = runExample(examples[1]);
    expect(results.map((r) => r.code)).toEqual([
      "tiny.getHashValues('')",
      "tiny.mayContain('')",
      "tiny.mayContain('')",
      "tiny.mayContain('Tony Stark')",
    ]);
    results.forEach(({ actual, expected }) => expect(actual).toEqual(expected));
    expect(results.map((r) => r.actual)).toEqual([[0, 0, 0], false, true, true]);
  });
});
