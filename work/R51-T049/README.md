# R51-T049 evidence: scaling of `getVerticesSortedByDfsFinishTime`

Coursework evidence only. **Drop this `work/` directory from any upstream branch.**

## Target, recorded before the change

`getVerticesSortedByDfsFinishTime` in `src/algorithms/graph/strongly-connected-components/stronglyConnectedComponents.js` (line 8 at pinned commit `85293e3e`). It is the first pass of Kosaraju's algorithm.

| Aspect | Behaviour |
|---|---|
| Visibility | **module-private**. It isn't exported and is called only by the default export `stronglyConnectedComponents`. |
| Input | `graph: Graph`, a set of uniquely keyed vertices. `Graph.addVertex` throws on a duplicate key. |
| Result | a `Stack` of vertices in **decreasing** finish time: the last-finished vertex is on top. `Stack.toArray()` lists the top first. |
| Mutation | doesn't change the graph. It builds its own visited/unvisited sets and stack. |
| Dependencies | `Stack` (linked list), `depthFirstSearch` (recursive), and `Graph`/`GraphVertex` via the argument |

## Fixture (edgeless graphs, so the order depends only on root choice)

The brief's "ascending output" is the **finish order**, which is the stack read bottom to top. The source's own interface is descending (top first), and I honored it.

| vertex keys | stack, top first (descending) | finish order (ascending) |
|---|---|---|
| `[3, 1, 2]` | `[3, 2, 1]` | `[1, 2, 3]` |
| `[1, 2, 3]` already ordered | `[3, 2, 1]` | `[1, 2, 3]` |
| `[3, 2, 1]` reversed | `[3, 2, 1]` | `[1, 2, 3]` |
| `[1]` | `[1]` | `[1]` |
| `[]`, the smallest supported graph | `[]` | `[]` |
| `[2, 2, 1]` | not a valid graph: `Graph.addVertex` throws "Vertex has already been added before" | n/a |

Insertion order doesn't matter because the root pick at line 60 (pinned 47), `Object.keys(notVisitedVerticesSet)[0]`, sees integer-like keys in ascending order. The brief's expected `[1, 2, 2]` doesn't apply, because a graph can't hold duplicate vertices. I documented that instead of changing behaviour.

## Input size and cost model

**Input size:** V = number of vertices, E = number of edges. R = number of DFS restarts in the first pass, where 1 ≤ R ≤ V.

| Source (current line, pinned) | Cost |
|---|---|
| 33 (20) `graph.getAllVertices().forEach` | O(V), once |
| 58 (45) `while (Object.values(notVisitedVerticesSet).length)` | O(remaining) per restart |
| 60 (47) `Object.keys(notVisitedVerticesSet)[0]` | O(remaining) per restart |
| DFS (`depthFirstSearch`) | O(V + E) in total |

**Worst-case claim (analysis):** O(R·V + E). With R = V, for example a graph with no edges, that's **O(V² + E)**. With R = 1, where one vertex reaches all others, it's O(V + E). Space is O(V). The analysis gives exact operation counts:

- edgeless: key scans = V + Σ_{r=1..V} 2r + 0 = **V² + 2V**, with R = V
- star (vertex 0 → every other vertex): key scans = V + 2V = **3V**, with R = 1

## Experiment design

- **Families:** edgeless (worst case) and star (best case). Keys are 0..V−1 inserted in a seeded random order (mulberry32, seeds 1–5). Each repetition builds a **fresh graph**.
- **Sizes:** V = 500, 1000, 2000, with 5 repetitions each. I report the median and the range.
- **Timing:** only the call `getVerticesSortedByDfsFinishTime(graph)` is inside the `process.hrtime` interval. Graph building, the correctness check and operation counting are outside it.
- **Correctness:** every timed output is compared with an independently derived order (`expected()` in `bench.js`):
  - edgeless: keys descending
  - star: root on top, then leaves in reverse edge-insertion order. `GraphVertex.addEdge` appends, so neighbours come out in insertion order.
- **Operation counts:** a separate untimed call wraps `Object.values`/`Object.keys` and `getNeighbors` to count the elements they produce.
- **Startup and compilation:** reported separately. The private function is reached by compiling the real source with Babel in memory and appending a named export to that in-memory copy only. The source file isn't changed for this.
- **Pass/fail** depends only on correctness and exact operation counts. **No assertion uses wall-clock time.**

## Results (from `timings.md`; Intel Xeon @ 2.30 GHz, Node v22.23.5)

| family | V | E | median ms | range ms | key scans | roots | correct (5/5) |
|---|---|---|---|---|---|---|---|
| edgeless | 500 | 0 | 1.601 | 1.537–3.843 | 251 000 | 500 | yes |
| edgeless | 1000 | 0 | 6.81 | 6.021–8.577 | 1 002 000 | 1000 | yes |
| edgeless | 2000 | 0 | 22.515 | 21.908–25.806 | 4 004 000 | 2000 | yes |
| star | 500 | 499 | 0.239 | 0.192–0.309 | 1 500 | 1 | yes |
| star | 1000 | 999 | 0.243 | 0.206–0.251 | 3 000 | 1 | yes |
| star | 2000 | 1999 | 0.459 | 0.427–0.531 | 6 000 | 1 | yes |

| phase | ms |
|---|---|
| whole `node bench.js` process (measured from Python) | 549.7 |
| Node startup until the harness starts loading modules | 54.3 |
| Babel compile + require of the source modules | 228.3 |
| all 30 timed algorithm calls together | 169.3 |

**Observations, not proofs:**
- Edgeless key scans match V² + 2V exactly. The median time rises about 4.3× from V=500 to 1000 and about 3.3× from 1000 to 2000, which fits a quadratic term.
- Star key scans match 3V exactly. Its times are under 1 ms, so overhead dominates them, and they're too noisy to judge on their own; the operation count is the reliable signal there.
- Startup and compilation take longer than all the algorithm calls together, which is why they're kept out of the timed interval.

## What changed in the PR

1. `__test__/stronglyConnectedComponents.test.js`: one regression through the public export. An edgeless graph with vertices added as 3, 1, 2 gives components `[[3], [2], [1]]`, which is the pop order of this function's stack. It was committed and passing **before** the comment was added.
2. `stronglyConnectedComponents.js`: a JSDoc complexity comment on `getVerticesSortedByDfsFinishTime`. It names V, E and R, separates the worst-case claim from the observed numbers, and points to the restart scans. No code change.

## Checks: `python3 work/R51-T049/check.py`, exit 0

- 5 source lines verified by content
- `npm ci --no-audit --no-fund`
- `npm test -- --ci --watchAll=false --json --outputFile=work/R51-T049/jest-results.json`: **178 suites / 588 tests, 0 failed**. The new SCC regression passes.
- `npx eslint` on the 2 changed files
- `node work/R51-T049/bench.js`: 6 fixture checks, plus correctness on all 30 timed runs and exact operation counts for all 6 size/family cases

**Negative control:** changing the root pick to `Object.keys(...).pop()` produces 16 failures and exit 1 (`negative-control-results.json`). It also shows the cost model: the star graph becomes quadratic (2000 roots, 4 004 000 key scans).

## Files

`check.py` runner · `bench.js` harness · `results.json` (all inputs, expected vs actual, raw timings, versions) · `timings.md` · `check-output.txt` · `negative-control-results.json` · `jest-results.json` (git-ignored)

## Tool versions

Python 3.13.18 · Node v22.23.5 (CI 22.x) · npm 10.9.9 · Jest 30.1.3 · ESLint 8.57.1 · @babel/core from the lockfile · base `85293e3e`
