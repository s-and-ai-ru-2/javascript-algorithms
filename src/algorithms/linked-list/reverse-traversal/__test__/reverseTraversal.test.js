import LinkedList from '../../../../data-structures/linked-list/LinkedList';
import LinkedListNode from '../../../../data-structures/linked-list/LinkedListNode';
import reverseTraversal, { reverseTraversalRecursive } from '../reverseTraversal';

describe('reverseTraversal', () => {
  it('should traverse linked list in reverse order', () => {
    const linkedList = new LinkedList();

    linkedList
      .append(1)
      .append(2)
      .append(3);

    const traversedNodeValues = [];
    const traversalCallback = (nodeValue) => {
      traversedNodeValues.push(nodeValue);
    };

    reverseTraversal(linkedList, traversalCallback);

    expect(traversedNodeValues).toEqual([3, 2, 1]);
  });

  describe('reverseTraversalRecursive contract regression tests', () => {
    it('should traverse three distinct nodes A -> B -> C without mutating values or links', () => {
      const nodeC = new LinkedListNode('C', null);
      const nodeB = new LinkedListNode('B', nodeC);
      const nodeA = new LinkedListNode('A', nodeB);

      const visitedValues = [];
      const callback = (val) => {
        visitedValues.push(val);
      };

      const result = reverseTraversalRecursive(nodeA, callback);

      // Verify return value
      expect(result).toBeUndefined();

      // Verify traversal order
      expect(visitedValues).toEqual(['C', 'B', 'A']);

      // Verify node links and values are not mutated
      expect(nodeA.value).toBe('A');
      expect(nodeA.next).toBe(nodeB);
      expect(nodeB.value).toBe('B');
      expect(nodeB.next).toBe(nodeC);
      expect(nodeC.value).toBe('C');
      expect(nodeC.next).toBeNull();
    });

    it('should handle smallest supported list (single node) without mutating links', () => {
      const singleNode = new LinkedListNode('only', null);
      const visitedValues = [];
      const callback = (val) => {
        visitedValues.push(val);
      };

      const result = reverseTraversalRecursive(singleNode, callback);

      expect(result).toBeUndefined();
      expect(visitedValues).toEqual(['only']);
      expect(singleNode.value).toBe('only');
      expect(singleNode.next).toBeNull();
    });

    it('should handle empty list (null/undefined node)', () => {
      const visitedValues = [];
      const callback = (val) => {
        visitedValues.push(val);
      };

      expect(reverseTraversalRecursive(null, callback)).toBeUndefined();
      expect(reverseTraversalRecursive(undefined, callback)).toBeUndefined();
      expect(visitedValues).toEqual([]);
    });

    it('should handle repeated values correctly', () => {
      const node3 = new LinkedListNode(2, null);
      const node2 = new LinkedListNode(2, node3);
      const node1 = new LinkedListNode(1, node2);

      const visitedValues = [];
      const callback = (val) => {
        visitedValues.push(val);
      };

      reverseTraversalRecursive(node1, callback);
      expect(visitedValues).toEqual([2, 2, 1]);

      expect(node1.next).toBe(node2);
      expect(node2.next).toBe(node3);
      expect(node3.next).toBeNull();
    });
  });
});

// it('should reverse traversal the linked list with callback', () => {
//   const linkedList = new LinkedList();
//
//   linkedList
//     .append(1)
//     .append(2)
//     .append(3);
//
//   expect(linkedList.toString()).toBe('1,2,3');
//   expect(linkedList.reverseTraversal(linkedList.head, value => value * 2)).toEqual([6, 4, 2]);
//   expect(() => linkedList.reverseTraversal(linkedList.head)).toThrow();
// });
