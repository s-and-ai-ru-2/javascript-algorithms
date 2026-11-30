import Stack from '../../../../data-structures/stack/Stack';
import isValid from '../validParentheses';

// Independent reference oracle using standard array stack
function referenceIsValid(str) {
  if (typeof str !== 'string' || str.length === 0) {
    return false;
  }
  const matchingPairs = {
    ')': '(',
    ']': '[',
    '}': '{',
  };
  const stack = [];
  for (let i = 0; i < str.length; i += 1) {
    const char = str[i];
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else if (char === ')' || char === ']' || char === '}') {
      if (stack.length === 0 || stack.pop() !== matchingPairs[char]) {
        return false;
      }
    } else {
      return false;
    }
  }
  return stack.length === 0;
}

describe('validParentheses', () => {
  it('should return false when string is empty', () => {
    expect(isValid('')).toBe(false);
  });

  it('should return true when string contains valid parentheses in correct order', () => {
    expect(isValid('()')).toBe(true);
    expect(isValid('()[]{}')).toBe(true);
    expect(isValid('((({[]})))')).toBe(true);
  });

  it('should return false when string contains invalid parentheses', () => {
    expect(isValid('(]')).toBe(false);
    expect(isValid('()[]{} }')).toBe(false);
    expect(isValid('((({[(]})))')).toBe(false);
  });

  it('should return false when string contains valid parentheses in wrong order', () => {
    expect(isValid('({)}')).toBe(false);
  });

  describe('stack fixture and cross-check tests', () => {
    it('should verify stack fixture: Push A, B, C; pop twice; push D; drain -> C, B, D, A', () => {
      const stack = new Stack();
      expect(stack.isEmpty()).toBe(true);

      stack.push('A');
      stack.push('B');
      stack.push('C');

      const pop1 = stack.pop(); // C
      const pop2 = stack.pop(); // B
      expect(pop1).toBe('C');
      expect(pop2).toBe('B');

      stack.push('D');

      const pop3 = stack.pop(); // D
      const pop4 = stack.pop(); // A
      expect(pop3).toBe('D');
      expect(pop4).toBe('A');

      expect(stack.isEmpty()).toBe(true);
      expect(stack.pop()).toBeNull();
    });

    it('should cross-check isValid against independent reference oracle across 20+ cases', () => {
      const testCases = [
        '',
        '()',
        '[]',
        '{}',
        '()[]{}',
        '{[()]}',
        '((()))',
        '[[[]]]',
        '{{{}}}',
        '({[]})',
        '(()())',
        '(([]){})',
        '(',
        ')',
        '[(])',
        '({)}',
        '(()',
        '())',
        '[',
        ']',
        '{',
        '}',
        '}{',
        ')(][',
        '((({[]})))',
        '((({[(]})))',
      ];

      testCases.forEach((input) => {
        const expected = referenceIsValid(input);
        const actual = isValid(input);
        expect(actual).toBe(expected);
      });
    });
  });
});
