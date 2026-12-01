import Graph from '../../src/data-structures/graph/Graph';
import GraphVertex from '../../src/data-structures/graph/GraphVertex';
import GraphEdge from '../../src/data-structures/graph/GraphEdge';
import depthFirstSearch from '../../src/algorithms/graph/depth-first-search/depthFirstSearch';

describe('R51-T028 initCallbacks fallback', () => {
  const createFixture = () => {
    const graph = new Graph(true);
    const vertices = ['A', 'B', 'C', 'D'].reduce((result, key) => {
      result[key] = new GraphVertex(key);
      return result;
    }, {});

    graph
      .addEdge(new GraphEdge(vertices.A, vertices.B))
      .addEdge(new GraphEdge(vertices.B, vertices.C))
      .addEdge(new GraphEdge(vertices.C, vertices.A))
      .addVertex(vertices.D);

    return { graph, vertices };
  };

  it('terminates the A-B-C cycle through the missing allowTraversal fallback without visiting isolated D', () => {
    const { graph, vertices } = createFixture();
    const originalVertexKeys = graph.getAllVertices().map((vertex) => vertex.getKey());
    const originalEdgeCount = graph.getAllEdges().length;
    const enterVertex = jest.fn();
    const leaveVertex = jest.fn();
    const callbacks = { enterVertex, leaveVertex };

    depthFirstSearch(graph, vertices.A, callbacks);

    expect(enterVertex.mock.calls.map(([params]) => params.currentVertex.getKey()))
      .toEqual(['A', 'B', 'C', 'A']);
    expect(leaveVertex.mock.calls.map(([params]) => params.currentVertex.getKey()))
      .toEqual(['A', 'C', 'B', 'A']);
    expect(enterVertex.mock.calls.some(([params]) => params.currentVertex === vertices.D))
      .toBe(false);

    // initCallbacks intentionally fills the missing callback on the caller's object.
    expect(callbacks.allowTraversal).toEqual(expect.any(Function));
    expect(callbacks.leaveVertex).toBe(leaveVertex);
    expect(callbacks.enterVertex).toBe(enterVertex);
    expect(callbacks.allowTraversal({
      previousVertex: vertices.C,
      currentVertex: vertices.A,
      nextVertex: vertices.B,
    })).toBe(false);

    // DFS does not alter the caller-owned graph structure.
    expect(graph.getAllVertices().map((vertex) => vertex.getKey())).toEqual(originalVertexKeys);
    expect(graph.getAllEdges()).toHaveLength(originalEdgeCount);
  });

  it('completes a fresh valid traversal after the fallback traversal', () => {
    const { graph, vertices } = createFixture();
    const enterVertex = jest.fn();

    depthFirstSearch(graph, vertices.A, { enterVertex });

    expect(enterVertex.mock.calls.map(([params]) => params.currentVertex.getKey()))
      .toEqual(['A', 'B', 'C', 'A']);
    expect(graph.getAllVertices().map((vertex) => vertex.getKey())).toEqual(['A', 'B', 'C', 'D']);
    expect(graph.getAllEdges()).toHaveLength(3);
  });
});
