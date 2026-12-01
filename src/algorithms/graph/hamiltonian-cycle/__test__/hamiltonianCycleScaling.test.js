import Graph from '../../../../data-structures/graph/Graph';
import GraphVertex from '../../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../../data-structures/graph/GraphEdge';
import hamiltonianCycle from '../hamiltonianCycle';

function createCompleteGraph(keys) {
  const graph = new Graph();
  const vertices = keys.map((key) => new GraphVertex(key));

  vertices.forEach((vertex) => graph.addVertex(vertex));

  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      graph.addEdge(new GraphEdge(vertices[i], vertices[j], 1));
    }
  }

  return graph;
}

function cycleKeys(cycles) {
  return cycles.map((cycle) => cycle.map((vertex) => vertex.getKey()));
}

describe('hamiltonianCycle scaling fixtures', () => {
  it('returns the independently expected cycle for the smallest valid graph', () => {
    const graph = createCompleteGraph(['A', 'B']);

    const actual = cycleKeys(hamiltonianCycle(graph));

    expect(actual).toEqual([
      ['A', 'B'],
    ]);
  });

  it('returns all independently expected cycles for an ordinary graph', () => {
    const graph = createCompleteGraph(['A', 'B', 'C', 'D']);

    const actual = cycleKeys(hamiltonianCycle(graph));

    expect(actual).toEqual([
      ['A', 'B', 'C', 'D'],
      ['A', 'B', 'D', 'C'],
      ['A', 'C', 'B', 'D'],
      ['A', 'C', 'D', 'B'],
      ['A', 'D', 'B', 'C'],
      ['A', 'D', 'C', 'B'],
    ]);
  });

  it('does not mutate the caller-owned graph', () => {
    const graph = createCompleteGraph(['A', 'B', 'C', 'D']);
    const verticesBefore = graph.getAllVertices().map((vertex) => vertex.getKey());
    const edgesBefore = graph.getAllEdges().map((edge) => edge.getKey()).sort();

    hamiltonianCycle(graph);

    expect(graph.getAllVertices().map((vertex) => vertex.getKey())).toEqual(verticesBefore);
    expect(graph.getAllEdges().map((edge) => edge.getKey()).sort()).toEqual(edgesBefore);
  });
});

function shuffleKeys(keys, seed) {
  const values = [...keys];
  let state = seed >>> 0;

  for (let i = values.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }

  return values;
}

function expectedFindPredicateCalls(vertexCount) {
  let total = 0;

  for (let pathLength = 1; pathLength < vertexCount; pathLength += 1) {
    let prefixCount = 1;

    for (let i = 1; i < pathLength; i += 1) {
      prefixCount *= vertexCount - i;
    }

    const visitedVertexScans = (pathLength * (pathLength - 1)) / 2;
    const unvisitedVertexScans = pathLength * (vertexCount - pathLength);

    total += prefixCount * (visitedVertexScans + unvisitedVertexScans);
  }

  return total;
}

function factorial(value) {
  let result = 1;

  for (let i = 2; i <= value; i += 1) {
    result *= i;
  }

  return result;
}

function countDuplicateScanOperations(graph) {
  const originalFind = Array.prototype.find;
  let count = 0;
  let actual;

  // eslint-disable-next-line no-extend-native
  Array.prototype.find = function countedFind(callback, thisArg) {
    const isSafetyCheck = callback.toString().includes(
      'vertex.getKey() === vertexCandidate.getKey()',
    );

    return originalFind.call(this, (value, index, array) => {
      if (isSafetyCheck) {
        count += 1;
      }

      return callback.call(thisArg, value, index, array);
    });
  };

  try {
    actual = hamiltonianCycle(graph);
  } finally {
    // eslint-disable-next-line no-extend-native
    Array.prototype.find = originalFind;
  }

  return { count, actual };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
}

describe('hamiltonianCycle duplicate-check scaling', () => {
  it('measures predicate evaluations at three increasing input sizes', () => {
    const sizes = [2, 4, 6];
    const seeds = [11, 29, 47, 83, 101];
    const report = [];

    sizes.forEach((size) => {
      const operationCounts = [];

      seeds.forEach((seed) => {
        const keys = shuffleKeys(
          Array.from({ length: size }, (_, index) => `V${index}`),
          seed,
        );
        const graph = createCompleteGraph(keys);
        const { count, actual } = countDuplicateScanOperations(graph);
        const actualKeys = cycleKeys(actual);

        // Correctness checks are deliberately outside the counted operation interval.
        expect(actual.length).toBe(factorial(size - 1));
        actualKeys.forEach((cycle) => {
          expect(cycle).toHaveLength(size);
          expect(new Set(cycle).size).toBe(size);
          expect(cycle[0]).toBe(keys[0]);
        });

        expect(count).toBe(expectedFindPredicateCalls(size));
        operationCounts.push(count);
      });

      report.push({
        vertex_count: size,
        seeds,
        repetitions: operationCounts.length,
        operation_counts: operationCounts,
        median: median(operationCounts),
        min: Math.min(...operationCounts),
        max: Math.max(...operationCounts),
      });
    });

    expect(report[1].median).toBeGreaterThan(report[0].median);
    expect(report[2].median).toBeGreaterThan(report[1].median);

    // eslint-disable-next-line no-console
    console.log(`R51_T029_BENCHMARK=${JSON.stringify(report)}`);
  });
});
