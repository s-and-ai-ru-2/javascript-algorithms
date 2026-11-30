import Graph from '../../../../data-structures/graph/Graph';
import GraphVertex from '../../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../../data-structures/graph/GraphEdge';
import breadthFirstSearch, { initCallbacks } from '../breadthFirstSearch';

describe('breadthFirstSearch', () => {
  it('should perform BFS operation on graph', () => {
    const graph = new Graph(true);

    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');
    const vertexG = new GraphVertex('G');
    const vertexH = new GraphVertex('H');

    const edgeAB = new GraphEdge(vertexA, vertexB);
    const edgeBC = new GraphEdge(vertexB, vertexC);
    const edgeCG = new GraphEdge(vertexC, vertexG);
    const edgeAD = new GraphEdge(vertexA, vertexD);
    const edgeAE = new GraphEdge(vertexA, vertexE);
    const edgeEF = new GraphEdge(vertexE, vertexF);
    const edgeFD = new GraphEdge(vertexF, vertexD);
    const edgeDH = new GraphEdge(vertexD, vertexH);
    const edgeGH = new GraphEdge(vertexG, vertexH);

    graph
      .addEdge(edgeAB)
      .addEdge(edgeBC)
      .addEdge(edgeCG)
      .addEdge(edgeAD)
      .addEdge(edgeAE)
      .addEdge(edgeEF)
      .addEdge(edgeFD)
      .addEdge(edgeDH)
      .addEdge(edgeGH);

    expect(graph.toString()).toBe('A,B,C,G,D,E,F,H');

    const enterVertexCallback = jest.fn();
    const leaveVertexCallback = jest.fn();

    // Traverse graphs without callbacks first.
    breadthFirstSearch(graph, vertexA);

    // Traverse graph with enterVertex and leaveVertex callbacks.
    breadthFirstSearch(graph, vertexA, {
      enterVertex: enterVertexCallback,
      leaveVertex: leaveVertexCallback,
    });

    expect(enterVertexCallback).toHaveBeenCalledTimes(8);
    expect(leaveVertexCallback).toHaveBeenCalledTimes(8);

    const enterVertexParamsMap = [
      { currentVertex: vertexA, previousVertex: null },
      { currentVertex: vertexB, previousVertex: vertexA },
      { currentVertex: vertexD, previousVertex: vertexB },
      { currentVertex: vertexE, previousVertex: vertexD },
      { currentVertex: vertexC, previousVertex: vertexE },
      { currentVertex: vertexH, previousVertex: vertexC },
      { currentVertex: vertexF, previousVertex: vertexH },
      { currentVertex: vertexG, previousVertex: vertexF },
    ];

    for (let callIndex = 0; callIndex < graph.getAllVertices().length; callIndex += 1) {
      const params = enterVertexCallback.mock.calls[callIndex][0];
      expect(params.currentVertex).toEqual(enterVertexParamsMap[callIndex].currentVertex);
      expect(params.previousVertex).toEqual(enterVertexParamsMap[callIndex].previousVertex);
    }

    const leaveVertexParamsMap = [
      { currentVertex: vertexA, previousVertex: null },
      { currentVertex: vertexB, previousVertex: vertexA },
      { currentVertex: vertexD, previousVertex: vertexB },
      { currentVertex: vertexE, previousVertex: vertexD },
      { currentVertex: vertexC, previousVertex: vertexE },
      { currentVertex: vertexH, previousVertex: vertexC },
      { currentVertex: vertexF, previousVertex: vertexH },
      { currentVertex: vertexG, previousVertex: vertexF },
    ];

    for (let callIndex = 0; callIndex < graph.getAllVertices().length; callIndex += 1) {
      const params = leaveVertexCallback.mock.calls[callIndex][0];
      expect(params.currentVertex).toEqual(leaveVertexParamsMap[callIndex].currentVertex);
      expect(params.previousVertex).toEqual(leaveVertexParamsMap[callIndex].previousVertex);
    }
  });

  it('should allow to create custom vertex visiting logic', () => {
    const graph = new Graph(true);

    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');
    const vertexG = new GraphVertex('G');
    const vertexH = new GraphVertex('H');

    const edgeAB = new GraphEdge(vertexA, vertexB);
    const edgeBC = new GraphEdge(vertexB, vertexC);
    const edgeCG = new GraphEdge(vertexC, vertexG);
    const edgeAD = new GraphEdge(vertexA, vertexD);
    const edgeAE = new GraphEdge(vertexA, vertexE);
    const edgeEF = new GraphEdge(vertexE, vertexF);
    const edgeFD = new GraphEdge(vertexF, vertexD);
    const edgeDH = new GraphEdge(vertexD, vertexH);
    const edgeGH = new GraphEdge(vertexG, vertexH);

    graph
      .addEdge(edgeAB)
      .addEdge(edgeBC)
      .addEdge(edgeCG)
      .addEdge(edgeAD)
      .addEdge(edgeAE)
      .addEdge(edgeEF)
      .addEdge(edgeFD)
      .addEdge(edgeDH)
      .addEdge(edgeGH);

    expect(graph.toString()).toBe('A,B,C,G,D,E,F,H');

    const enterVertexCallback = jest.fn();
    const leaveVertexCallback = jest.fn();

    // Traverse graph with enterVertex and leaveVertex callbacks.
    breadthFirstSearch(graph, vertexA, {
      enterVertex: enterVertexCallback,
      leaveVertex: leaveVertexCallback,
      allowTraversal: ({ currentVertex, nextVertex }) => {
        return !(currentVertex === vertexA && nextVertex === vertexB);
      },
    });

    expect(enterVertexCallback).toHaveBeenCalledTimes(7);
    expect(leaveVertexCallback).toHaveBeenCalledTimes(7);

    const enterVertexParamsMap = [
      { currentVertex: vertexA, previousVertex: null },
      { currentVertex: vertexD, previousVertex: vertexA },
      { currentVertex: vertexE, previousVertex: vertexD },
      { currentVertex: vertexH, previousVertex: vertexE },
      { currentVertex: vertexF, previousVertex: vertexH },
      { currentVertex: vertexD, previousVertex: vertexF },
      { currentVertex: vertexH, previousVertex: vertexD },
    ];

    for (let callIndex = 0; callIndex < 7; callIndex += 1) {
      const params = enterVertexCallback.mock.calls[callIndex][0];
      expect(params.currentVertex).toEqual(enterVertexParamsMap[callIndex].currentVertex);
      expect(params.previousVertex).toEqual(enterVertexParamsMap[callIndex].previousVertex);
    }

    const leaveVertexParamsMap = [
      { currentVertex: vertexA, previousVertex: null },
      { currentVertex: vertexD, previousVertex: vertexA },
      { currentVertex: vertexE, previousVertex: vertexD },
      { currentVertex: vertexH, previousVertex: vertexE },
      { currentVertex: vertexF, previousVertex: vertexH },
      { currentVertex: vertexD, previousVertex: vertexF },
      { currentVertex: vertexH, previousVertex: vertexD },
    ];

    for (let callIndex = 0; callIndex < 7; callIndex += 1) {
      const params = leaveVertexCallback.mock.calls[callIndex][0];
      expect(params.currentVertex).toEqual(leaveVertexParamsMap[callIndex].currentVertex);
      expect(params.previousVertex).toEqual(leaveVertexParamsMap[callIndex].previousVertex);
    }
  });

  // R51-T042: Boundary cases for initCallbacks and BFS fixture
  describe('initCallbacks boundary tests (R51-T042)', () => {
    it('should handle boundary: undefined / omitted input (default parameter)', () => {
      const callbacks = initCallbacks();
      expect(typeof callbacks.allowTraversal).toBe('function');
      expect(typeof callbacks.enterVertex).toBe('function');
      expect(typeof callbacks.leaveVertex).toBe('function');

      const vertexX = new GraphVertex('X');
      // Default allowTraversal allows first visit
      expect(callbacks.allowTraversal({ nextVertex: vertexX })).toBe(true);
      // Denies second visit
      expect(callbacks.allowTraversal({ nextVertex: vertexX })).toBe(false);
    });

    it('should handle boundary: empty object {}', () => {
      const callbacks = initCallbacks({});
      expect(typeof callbacks.allowTraversal).toBe('function');
      expect(typeof callbacks.enterVertex).toBe('function');
      expect(typeof callbacks.leaveVertex).toBe('function');
    });

    it('should handle interior: partial callbacks object', () => {
      const enterVertex = jest.fn();
      const callbacks = initCallbacks({ enterVertex });
      expect(callbacks.enterVertex).toBe(enterVertex);
      expect(typeof callbacks.leaveVertex).toBe('function');
      expect(typeof callbacks.allowTraversal).toBe('function');
    });

    it('should handle boundary: falsy callback properties fallback to defaults', () => {
      const callbacks = initCallbacks({
        enterVertex: undefined,
        leaveVertex: null,
        allowTraversal: undefined,
      });
      expect(typeof callbacks.enterVertex).toBe('function');
      expect(typeof callbacks.leaveVertex).toBe('function');
      expect(typeof callbacks.allowTraversal).toBe('function');
    });

    it('should handle exterior: null throws TypeError', () => {
      expect(() => initCallbacks(null)).toThrow(TypeError);
    });

    it('should handle exterior: primitive input throws TypeError in strict mode', () => {
      expect(() => initCallbacks(123)).toThrow(TypeError);
      expect(() => initCallbacks('callbacks')).toThrow(TypeError);
    });

    it('should verify fixture: edges A-B, A-C, B-D and isolated E with BFS distances', () => {
      // Fixture: Use edges A–B, A–C, B–D and an isolated E.
      // From A, distances are 0 to A, 1 to B/C and 2 to D; E is unreachable.
      const fixtureGraph = new Graph(true);

      const vertexA = new GraphVertex('A');
      const vertexB = new GraphVertex('B');
      const vertexC = new GraphVertex('C');
      const vertexD = new GraphVertex('D');
      const vertexE = new GraphVertex('E');

      const edgeAB = new GraphEdge(vertexA, vertexB);
      const edgeAC = new GraphEdge(vertexA, vertexC);
      const edgeBD = new GraphEdge(vertexB, vertexD);

      fixtureGraph
        .addEdge(edgeAB)
        .addEdge(edgeAC)
        .addEdge(edgeBD)
        .addVertex(vertexE);

      const visitedOrder = [];
      const distances = { A: 0 };

      // Traverse graph with custom distance-tracking callbacks (interior)
      breadthFirstSearch(fixtureGraph, vertexA, {
        enterVertex: ({ currentVertex }) => {
          visitedOrder.push(currentVertex.getKey());
        },
        allowTraversal: ({ currentVertex, nextVertex }) => {
          if (distances[nextVertex.getKey()] === undefined) {
            distances[nextVertex.getKey()] = distances[currentVertex.getKey()] + 1;
            return true;
          }
          return false;
        },
      });

      // Explicit expected assertions
      expect(visitedOrder).toEqual(['A', 'B', 'C', 'D']);
      expect(visitedOrder.includes('E')).toBe(false);

      // Verify exact distances as specified in the contract:
      expect(distances.A).toBe(0);
      expect(distances.B).toBe(1);
      expect(distances.C).toBe(1);
      expect(distances.D).toBe(2);
      expect(distances.E).toBeUndefined();
    });

    it('should traverse fixture with boundary: omitted callbacks (undefined)', () => {
      const fixtureGraph = new Graph(true);

      const vertexA = new GraphVertex('A');
      const vertexB = new GraphVertex('B');
      const vertexC = new GraphVertex('C');
      const vertexD = new GraphVertex('D');
      const vertexE = new GraphVertex('E');

      fixtureGraph
        .addEdge(new GraphEdge(vertexA, vertexB))
        .addEdge(new GraphEdge(vertexA, vertexC))
        .addEdge(new GraphEdge(vertexB, vertexD))
        .addVertex(vertexE);

      // Omitted callbacks boundary
      expect(() => breadthFirstSearch(fixtureGraph, vertexA)).not.toThrow();
    });

    it('should traverse fixture with boundary: empty callbacks object {}', () => {
      const fixtureGraph = new Graph(true);

      const vertexA = new GraphVertex('A');
      const vertexB = new GraphVertex('B');
      const vertexC = new GraphVertex('C');
      const vertexD = new GraphVertex('D');
      const vertexE = new GraphVertex('E');

      fixtureGraph
        .addEdge(new GraphEdge(vertexA, vertexB))
        .addEdge(new GraphEdge(vertexA, vertexC))
        .addEdge(new GraphEdge(vertexB, vertexD))
        .addVertex(vertexE);

      // Empty callbacks object boundary
      expect(() => breadthFirstSearch(fixtureGraph, vertexA, {})).not.toThrow();
    });

    it('should traverse fixture using default allowTraversal from initCallbacks', () => {
      const fixtureGraph = new Graph(true);

      const vertexA = new GraphVertex('A');
      const vertexB = new GraphVertex('B');
      const vertexC = new GraphVertex('C');
      const vertexD = new GraphVertex('D');
      const vertexE = new GraphVertex('E');

      fixtureGraph
        .addEdge(new GraphEdge(vertexA, vertexB))
        .addEdge(new GraphEdge(vertexA, vertexC))
        .addEdge(new GraphEdge(vertexB, vertexD))
        .addVertex(vertexE);

      const visited = [];
      breadthFirstSearch(fixtureGraph, vertexA, {
        enterVertex: ({ currentVertex }) => {
          visited.push(currentVertex.getKey());
        },
      });

      expect(visited).toEqual(['A', 'B', 'C', 'D']);
      expect(visited.includes('E')).toBe(false);
    });

    it('should propagate TypeError when BFS is called with null callbacks', () => {
      const fixtureGraph = new Graph(false);
      const vertexA = new GraphVertex('A');
      fixtureGraph.addVertex(vertexA);

      expect(() => breadthFirstSearch(fixtureGraph, vertexA, null)).toThrow(TypeError);
    });
  });
});
