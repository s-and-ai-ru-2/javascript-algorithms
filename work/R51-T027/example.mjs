import assert from 'node:assert/strict';
import isPalindrome from '../../src/algorithms/string/palindrome/isPalindrome.js';

const inputs = ['', 'a', 'aba', 'ab', 'abba'];

function tracePalindrome(string) {
  let left = 0;
  let right = string.length - 1;
  const comparisons = [];

  while (left < right) {
    const leftCharacter = string[left];
    const rightCharacter = string[right];
    const matches = leftCharacter === rightCharacter;

    comparisons.push({
      leftIndex: left,
      rightIndex: right,
      leftCharacter,
      rightCharacter,
      matches,
    });

    if (!matches) {
      return { input: string, comparisons, result: false };
    }

    left += 1;
    right -= 1;
  }

  return { input: string, comparisons, result: true };
}

const results = inputs.map((input) => {
  const trace = tracePalindrome(input);
  const actual = isPalindrome(input);

  assert.equal(
    trace.result,
    actual,
    `Trace and public function disagree for ${JSON.stringify(input)}`,
  );

  return { ...trace, actual };
});

assert.deepEqual(
  results.map(({ input, actual }) => [input, actual]),
  [['', true], ['a', true], ['aba', true], ['ab', false], ['abba', true]],
);

console.log(JSON.stringify(results, null, 2));
