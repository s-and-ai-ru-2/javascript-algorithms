/* eslint-disable */
// Complexity experiment for getVerticesSortedByDfsFinishTime (R51-T049).
// Usage: node work/R51-T049/bench.js  -> prints one JSON object on stdout.
//
// Phases are timed separately so that process startup and Babel compilation
// are never mixed into the algorithm timings:
//   compile_ms  : Babel transform + require of the source modules (once)
//   per call    : only `getVerticesSortedByDfsFinishTime(graph)` is inside
//                 the hrtime interval; graph building and checks are outside.
const startProcessNs = process.hrtime.bigint();
const fs = require('fs');
const path = require('path');
const Module = require('module');
const babel = require('@babel/core');

const REPO = path.resolve(__dirname, '..', '..');
const SRC = path.join(REPO, 'src');
const SCC = path.join(SRC, 'algorithms/graph/strongly-connected-components/stronglyConnectedComponents.js');
const PRIVATE_EXPORT = '\nexport { getVerticesSortedByDfsFinishTime as __getVerticesSortedByDfsFinishTime };\n';

// Require hook: compile repo ESM to CJS in memory. The private function is
// exposed ONLY in this in-memory copy; the source file is not changed.
const defaultJs = Module._extensions['.js'];
Module._extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(SRC)) return defaultJs(module, filename);
  let code = fs.readFileSync(filename, 'utf8');
  if (filename === SCC) code += PRIVATE_EXPORT;
  const out = babel.transformSync(code, {
    filename, babelrc: false, configFile: false,
    presets: [[require.resolve('@babel/preset-env'), { targets: { node: 'current' } }]],
  });
  module._compile(out.code, filename);
};

const t0 = process.hrtime.bigint();
const sorted = require(SCC).__getVerticesSortedByDfsFinishTime;
const Graph = require(path.join(SRC, 'data-structures/graph/Graph.js')).default;
const GraphVertex = require(path.join(SRC, 'data-structures/graph/GraphVertex.js')).default;
const GraphEdge = require(path.join(SRC, 'data-structures/graph/GraphEdge.js')).default;
const compileMs = Number(process.hrtime.bigint() - t0) / 1e6;

// Deterministic PRNG (mulberry32) for shuffling vertex insertion order.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(keys, seed) {
  const r = rng(seed); const a = keys.slice();
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Graph families. n = |V|. Keys 0..n-1 inserted in a seeded random order.
function build(family, n, seed) {
  const g = new Graph(true);
  const order = shuffled([...Array(n).keys()], seed);
  const v = {};
  order.forEach((k) => { v[k] = new GraphVertex(k); g.addVertex(v[k]); });
  if (family === 'star') order.filter((k) => k !== 0).forEach((k) => g.addEdge(new GraphEdge(v[0], v[k])));
  return g;
}

// Independent expected output (top of stack first), derived by hand:
//  edgeless: n DFS roots, taken in ascending integer-key order; each finishes
//            immediately, so the stack is n-1, ..., 1, 0.
//  star:     one root (key 0). GraphVertex.addEdge appends, so neighbours come
//            in edge insertion order (the seeded shuffle). Leaves finish in
//            that order and the root finishes last, on top.
function expected(family, n, seed) {
  const keys = [...Array(n).keys()];
  if (family === 'edgeless') return keys.reverse();
  const leaves = shuffled(keys, seed).filter((k) => k !== 0);
  return [0, ...leaves.reverse()];
}

// Exact operation counts, measured in a separate untimed call:
//  key_scan_elements: elements materialised by Object.values/Object.keys
//  neighbor_visits:   neighbours returned by getNeighbors (= |E|)
function countOps(graph) {
  const ov = Object.values; const ok = Object.keys;
  const gn = GraphVertex.prototype.getNeighbors;
  const c = { key_scan_elements: 0, object_values_calls: 0, object_keys_calls: 0, dfs_roots: 0, neighbor_visits: 0 };
  Object.values = (o) => { const r = ov(o); c.key_scan_elements += r.length; c.object_values_calls += 1; return r; };
  Object.keys = (o) => { const r = ok(o); c.key_scan_elements += r.length; c.object_keys_calls += 1; return r; };
  GraphVertex.prototype.getNeighbors = function () { const r = gn.call(this); c.neighbor_visits += r.length; return r; };
  try { sorted(graph); } finally { Object.values = ov; Object.keys = ok; GraphVertex.prototype.getNeighbors = gn; }
  c.dfs_roots = c.object_keys_calls; // one Object.keys(...)[0] per DFS restart
  return c;
}

const keysOf = (stack) => stack.toArray().map((vertex) => vertex.getKey());
const median = (xs) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

// ---- Fixture (correctness only) ----
function edgeless(keys) { const g = new Graph(true); keys.forEach((k) => g.addVertex(new GraphVertex(k))); return g; }
const fixture = {};
for (const [name, keys] of [['[3, 1, 2]', [3, 1, 2]], ['[1, 2, 3]', [1, 2, 3]], ['[3, 2, 1]', [3, 2, 1]], ['[1]', [1]], ['[]', []]]) {
  const stack = keysOf(sorted(edgeless(keys)));
  fixture[name] = { stack_top_first: stack, finish_order: stack.slice().reverse() };
}
try { edgeless([2, 2, 1]); fixture['[2, 2, 1]'] = { error: null }; } catch (e) { fixture['[2, 2, 1]'] = { error: e.message }; }

// ---- Scaling experiment ----
const SIZES = [500, 1000, 2000];
const SEEDS = [1, 2, 3, 4, 5];
const experiment = [];
for (const family of ['edgeless', 'star']) {
  for (const n of SIZES) {
    const times = []; let allCorrect = true;
    for (const seed of SEEDS) {
      const want = expected(family, n, seed);
      const graph = build(family, n, seed);              // fresh input, untimed
      const t = process.hrtime.bigint();
      const stack = sorted(graph);                        // timed: algorithm only
      times.push(Number(process.hrtime.bigint() - t) / 1e6);
      const got = keysOf(stack);                          // checked, untimed
      if (got.length !== want.length || got.some((k, i) => k !== want[i])) allCorrect = false;
    }
    const ops = countOps(build(family, n, SEEDS[0]));
    experiment.push({ family, n, edges: family === 'star' ? n - 1 : 0, seeds: SEEDS,
      times_ms: times, median_ms: median(times), min_ms: Math.min(...times), max_ms: Math.max(...times),
      correct: allCorrect, ops });
  }
}

process.stdout.write(JSON.stringify({
  compile_ms: compileMs,
  process_to_ready_ms: Number(t0 - startProcessNs) / 1e6,
  total_in_process_ms: Number(process.hrtime.bigint() - startProcessNs) / 1e6,
  fixture, experiment,
}));
