# R51-T028 — DFS cycle and missing-callback fallback

## Source contract

Target: `src/algorithms/graph/depth-first-search/depthFirstSearch.js`.

- Public input: a `Graph`, a starting `GraphVertex`, and optional callbacks.
- Public result: `undefined`; traversal is reported through callbacks.
- Mutation: `initCallbacks` mutates a supplied callbacks object by filling missing `allowTraversal`, `enterVertex`, and `leaveVertex` properties. The graph itself is not modified by traversal.
- Dependencies: no external runtime dependencies in the DFS module; it consumes the repository's Graph and GraphVertex interfaces.

## Branch exercised

There is no documented exception, rejection, or absent-result branch in `initCallbacks`. Its contract is total for omitted callbacks. The test therefore exercises the real fallback at source line 36:

```js
initiatedCallback.allowTraversal = callbacks.allowTraversal || allowTraversalCallback;
```

With `allowTraversal` omitted, the fallback remembers visited neighbor keys and returns `false` for an already-seen key. No artificial exception is introduced.

## Fixture and expected trace

Directed edges: A→B, B→C, C→A. Vertex D is added without edges. Start at A.

The default callback does not pre-mark the starting vertex. Therefore the exact entry trace is `A, B, C, A`: the cycle returns to A once, then the second attempt to traverse A→B is rejected because B has already been seen. D is never entered. Expected leave trace: `A, C, B, A`.

A second independent traversal with a fresh callbacks object must also complete successfully. The graph's four vertices and three edges remain unchanged.

## Run

```bash
python3 work/R51-T028/check.py
```

The runner installs from `package-lock.json`, runs this focused Jest test, then runs the complete repository Jest suite in non-watch mode. It writes actual command output, test counts, and tool versions to `work/R51-T028/results.json`.
