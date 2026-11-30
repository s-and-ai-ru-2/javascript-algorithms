# Shortest Common Supersequence

The shortest common supersequence (SCS) of two sequences `X` and `Y` 
is the shortest sequence which has `X` and `Y` as subsequences.

In other words assume we're given two strings str1 and str2, find 
the shortest string that has both str1 and str2 as subsequences.

This is a problem closely related to the longest common 
subsequence problem.

## Example

```
Input:   str1 = "geek",  str2 = "eke"
Output: "geeke"

Input:   str1 = "AGGTAB",  str2 = "GXTXAYB"
Output:  "AGXGTXAYB"
```

## References

- [GeeksForGeeks](https://www.geeksforgeeks.org/shortest-common-supersequence/)

## Supported Boundaries

Source contract: `shortestCommonSupersequence(set1, set2)` in `shortestCommonSupersequence.js`:

| Case | Input | Expected Output | Source Line |
| :--- | :--- | :--- | :--- |
| Smallest valid (both empty) | `([], [])` | `[]` | `shortestCommonSupersequence.js#L4-L17` |
| One empty sequence | `(['A'], [])` / `([], ['B'])` | `['A']` / `['B']` | `shortestCommonSupersequence.js#L15-L17` |
| Identical singletons | `(['A'], ['A'])` | `['A']` | `shortestCommonSupersequence.js#L28-L58` |
| Disjoint singletons | `(['A'], ['B'])` | `['A', 'B']` | `shortestCommonSupersequence.js#L15-L17` |
| Ordinary overlapping | `(['A', 'B', 'C'], ['A', 'C'])` | `['A', 'B', 'C']` | `shortestCommonSupersequence.js#L28-L68` |

Preconditions (`shortestCommonSupersequence.js#L4-L6`): `set1` and `set2` are arrays (`string[]`). Inputs are not mutated (`concat` / `slice` return new arrays).
