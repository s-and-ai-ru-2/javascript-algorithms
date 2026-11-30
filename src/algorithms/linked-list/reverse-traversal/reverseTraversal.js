/**
 * Traversal callback function.
 * @callback traversalCallback
 * @param {*} nodeValue
 */

/**
 * Traverses a linked list in reverse order recursively
 * and invokes the callback for each node value.
 *
 * Contract:
 * - Inputs:
 *   - node {LinkedListNode|null|undefined}: Starting node of the linked list.
 *   - callback {traversalCallback}: Function called with each node's value in reverse order.
 * - Output:
 *   - Returns undefined.
 * - Mutation:
 *   - Does not modify any node's value or link (.next pointer).
 * - Dependencies:
 *   - None (pure traversal via recursion).
 *
 * @param {LinkedListNode} node
 * @param {traversalCallback} callback
 */
export function reverseTraversalRecursive(node, callback) {
  if (node) {
    reverseTraversalRecursive(node.next, callback);
    callback(node.value);
  }
}

/**
 * @param {LinkedList} linkedList
 * @param {traversalCallback} callback
 */
export default function reverseTraversal(linkedList, callback) {
  reverseTraversalRecursive(linkedList.head, callback);
}
