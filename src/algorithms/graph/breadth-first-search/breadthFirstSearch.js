import Queue from '../../../data-structures/queue/Queue';

/**
 * @typedef {Object} Callbacks
 *
 * @property {function(vertices: Object): boolean} [allowTraversal] -
 *   Determines whether DFS should traverse from the vertex to its neighbor
 *   (along the edge). By default prohibits visiting the same vertex again.
 *
 * @property {function(vertices: Object)} [enterVertex] - Called when BFS enters the vertex.
 *
 * @property {function(vertices: Object)} [leaveVertex] - Called when BFS leaves the vertex.
 */

/**
 * Contract & Boundary Table for initCallbacks(callbacks)
 *
 * Boundary Table:
 * ----------------------------------------------------------------------------------
 * Region        | Input (callbacks)              | Result / Behavior
 * ----------------------------------------------------------------------------------
 * Interior      | { allowTraversal, enter, leave}| Uses caller-supplied functions directly.
 * Interior      | { enterVertex: fn }            | Preserves enterVertex; defaults others.
 * Boundary (Min)| undefined (or omitted)         | Default param triggers: full defaults.
 * Boundary (Min)| {} (empty object)              | Populates allowTraversal, enter, leave.
 * Boundary (Min)| { enterVertex: undefined }     | Falsy values fallback to default stubs.
 * Exterior/Unsup| null                           | Throws TypeError on property assignment.
 * Exterior/Unsup| primitives (e.g. 123, "str")   | Throws TypeError in strict mode.
 * ----------------------------------------------------------------------------------
 *
 * Mutation Behavior:
 * - When passed an object, it sets properties on that object and returns it.
 * - When omitted or undefined, creates and returns a new default object {}.
 *
 * @param {Callbacks} [callbacks]
 * @returns {Callbacks}
 */
export function initCallbacks(callbacks = {}) {
  const initiatedCallback = callbacks;

  const stubCallback = () => {};

  const allowTraversalCallback = (
    () => {
      const seen = {};
      return ({ nextVertex }) => {
        if (!seen[nextVertex.getKey()]) {
          seen[nextVertex.getKey()] = true;
          return true;
        }
        return false;
      };
    }
  )();

  initiatedCallback.allowTraversal = callbacks.allowTraversal || allowTraversalCallback;
  initiatedCallback.enterVertex = callbacks.enterVertex || stubCallback;
  initiatedCallback.leaveVertex = callbacks.leaveVertex || stubCallback;

  return initiatedCallback;
}

/**
 * @param {Graph} graph
 * @param {GraphVertex} startVertex
 * @param {Callbacks} [originalCallbacks]
 */
export default function breadthFirstSearch(graph, startVertex, originalCallbacks) {
  const callbacks = initCallbacks(originalCallbacks);
  const vertexQueue = new Queue();

  // Do initial queue setup.
  vertexQueue.enqueue(startVertex);

  let previousVertex = null;

  // Traverse all vertices from the queue.
  while (!vertexQueue.isEmpty()) {
    const currentVertex = vertexQueue.dequeue();
    callbacks.enterVertex({ currentVertex, previousVertex });

    // Add all neighbors to the queue for future traversals.
    graph.getNeighbors(currentVertex).forEach((nextVertex) => {
      if (callbacks.allowTraversal({ previousVertex, currentVertex, nextVertex })) {
        vertexQueue.enqueue(nextVertex);
      }
    });

    callbacks.leaveVertex({ currentVertex, previousVertex });

    // Memorize current vertex before next loop.
    previousVertex = currentVertex;
  }
}
