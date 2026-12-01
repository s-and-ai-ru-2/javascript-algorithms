# Palindrome Check

A [Palindrome](https://en.wikipedia.org/wiki/Palindrome) is a string that reads the same forwards and backwards.
This means that the second half of the string is the reverse of the
first half.

## Examples

The following are palindromes (thus would return `TRUE`):

```
- "a"
- "pop"     ->  p + o + p
- "deed"    ->  de + ed
- "kayak"   ->  ka + y + ak
- "racecar" ->  rac + e + car
```

The following are NOT palindromes (thus would return `FALSE`):

```
- "rad"
- "dodo"
- "polo"
```

## References

- [GeeksForGeeks - Check if a number is Palindrome](https://www.geeksforgeeks.org/check-if-a-number-is-palindrome/)

## Worked execution example

Run the executable trace from the repository root:

```sh
node work/R51-T027/example.mjs
```

The public interface accepts a string and returns a boolean. It compares the
original characters exactly, starting at the left and right ends and moving
inward. No normalization (such as lowercasing, trimming, or removing spaces)
is performed before comparison. The input string is not mutated, and the
function has no external dependencies.

For each input, the example records the compared indices and characters,
then checks the traced result against the real `isPalindrome` export:

| Input | Comparisons | Result |
| --- | --- | --- |
| `""` | No comparisons; the pointers already meet | `true` |
| `"a"` | No comparisons; the pointers already meet | `true` |
| `"aba"` | `(0, 2): "a" = "a"`; pointers meet | `true` |
| `"ab"` | `(0, 1): "a" != "b"`; stop at mismatch | `false` |
| `"abba"` | `(0, 3): "a" = "a"`, then `(1, 2): "b" = "b"` | `true` |

The trace is deliberately exact and case-sensitive: normalization is not
part of this function.
