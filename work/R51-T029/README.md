# R51-T029 — Hamiltonian-cycle safety-check scaling

## Scope

Measure the duplicate-check work performed by the private `isSafe` helper in
`src/algorithms/graph/hamiltonian-cycle/hamiltonianCycle.js`.

No production implementation change or public API change is made.

## Input size and workload

Input size `n` is the number of vertices in a complete undirected graph.
Every distinct pair of vertices is connected by an edge of weight 1.
The benchmark uses n = 2, 4, and 6.

Each size is run five times with fixed seeds 11, 29, 47, 83, and 101.
A fresh graph is constructed for every repetition. The seed deterministically
shuffles vertex labels.

## Correctness

The focused Jest test checks the literal expected output for:
- The smallest valid graph: two vertices A and B.
- An ordinary complete graph with four vertices.

It also verifies that the caller-owned graph is not mutated. Benchmark outputs
are checked for the expected number of cycles, cycle length, unique vertices,
and fixed starting vertex.

## Measured operation

The counter records predicate evaluations in `cycle.find()` originating
inside `isSafe`. The relevant source line is line 23. The adjacency check at
line 18 rejects the current endpoint before the duplicate scan.

For a path of length k:
- The k-1 previously visited vertices other than the endpoint cause scans
  of lengths 1 through k-1.
- The n-k unvisited candidates each scan all k path entries.

Therefore the predicate calls per prefix are:

`k*(k-1)/2 + k*(n-k)`

There are `P(n-1, k-1)` prefixes of length k because the first vertex is fixed.
The total expected count is the sum of those per-prefix counts for
k = 1 through n-1.

## Results

The five-repetition focused run reported:

| Vertices | Counts | Median | Range |
|---:|---|---:|---:|
| 2 | 1, 1, 1, 1, 1 | 1 | 1–1 |
| 4 | 54, 54, 54, 54, 54 | 54 | 54–54 |
| 6 | 2930, 2930, 2930, 2930, 2930 | 2930 | 2930–2930 |

These are operation counts, not elapsed-time measurements. Graph construction,
process startup, Jest startup, and file I/O are outside the counted operation.

## Source preconditions

- Line 11 reads the last path element, so `cycle` must be non-empty.
- Lines 14–15 use the candidate and endpoint keys to index `verticesIndices`;
  both keys must be present in that mapping.
- Line 18 indexes the adjacency matrix using those indices, so the matrix
  dimensions and indices must be valid.
- Line 23 calls `getKey()` on entries in `cycle`, so each path entry must
  provide that method.

## Reproduction

From the repository root, run:

`python3 work/R51-T029/check.py`

The runner installs lockfile dependencies with `npm ci`, runs the focused
test and full repository test suite in-band, and records tool versions,
commands, exit codes, test counts, and benchmark output.

Generated evidence:
- `results.json`
- `npm-ci.log`
- `focused-test.log`
- `full-test.log`
- `node-version.log`
- `npm-version.log`
