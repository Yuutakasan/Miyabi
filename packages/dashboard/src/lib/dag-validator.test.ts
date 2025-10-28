/**
 * DAG Validator Tests
 *
 * Test suite for DAG validation logic:
 * - Cycle detection
 * - Topological sort
 * - Workflow validation
 * - Edge validation
 */

import { describe, it, expect } from 'vitest';
import {
  detectCycle,
  topologicalSort,
  validateWorkflowDAG,
  wouldCreateCycle,
  type Edge,
} from './dag-validator';

describe('DAG Validator', () => {
  describe('detectCycle', () => {
    it('should detect no cycle in a simple DAG', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
      ];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(false);
      expect(result.cycle).toBeUndefined();
    });

    it('should detect a simple cycle', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        { source: 'C', target: 'A' }, // Cycle: A → B → C → A
      ];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(true);
      expect(result.cycle).toBeDefined();
      expect(result.cycle).toEqual(['A', 'B', 'C', 'A']);
    });

    it('should detect a self-loop', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'A' }, // Self-loop
      ];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(true);
      expect(result.cycle).toBeDefined();
      expect(result.cycle).toEqual(['A', 'A']);
    });

    it('should detect cycle in a complex graph', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        { source: 'C', target: 'D' },
        { source: 'D', target: 'E' },
        { source: 'E', target: 'B' }, // Cycle: B → C → D → E → B
        { source: 'A', target: 'F' }, // Independent branch
      ];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(true);
      expect(result.cycle).toBeDefined();
      expect(result.cycle).toContain('B');
      expect(result.cycle).toContain('C');
      expect(result.cycle).toContain('D');
      expect(result.cycle).toContain('E');
    });

    it('should handle empty graph', () => {
      const edges: Edge[] = [];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(false);
    });

    it('should handle disconnected DAG components', () => {
      const edges: Edge[] = [
        // Component 1
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        // Component 2
        { source: 'D', target: 'E' },
        { source: 'E', target: 'F' },
      ];

      const result = detectCycle(edges);
      expect(result.hasCycle).toBe(false);
    });
  });

  describe('topologicalSort', () => {
    it('should sort a simple DAG', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
      ];

      const result = topologicalSort(edges);
      expect(result).toBeDefined();
      expect(result).toEqual(['A', 'B', 'C']);
    });

    it('should return null for cyclic graph', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        { source: 'C', target: 'A' }, // Cycle
      ];

      const result = topologicalSort(edges);
      expect(result).toBeNull();
    });

    it('should handle multiple valid topological orders', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'C' },
        { source: 'B', target: 'C' },
      ];

      const result = topologicalSort(edges);
      expect(result).toBeDefined();
      expect(result).toHaveLength(3);

      // Both A,B,C and B,A,C are valid
      // A and B must come before C
      const indexC = result!.indexOf('C');
      const indexA = result!.indexOf('A');
      const indexB = result!.indexOf('B');

      expect(indexA).toBeLessThan(indexC);
      expect(indexB).toBeLessThan(indexC);
    });

    it('should handle complex DAG', () => {
      const edges: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'A', target: 'C' },
        { source: 'B', target: 'D' },
        { source: 'C', target: 'D' },
        { source: 'D', target: 'E' },
      ];

      const result = topologicalSort(edges);
      expect(result).toBeDefined();
      expect(result).toHaveLength(5);

      // Validate order constraints
      const order = result!;
      expect(order.indexOf('A')).toBeLessThan(order.indexOf('B'));
      expect(order.indexOf('A')).toBeLessThan(order.indexOf('C'));
      expect(order.indexOf('B')).toBeLessThan(order.indexOf('D'));
      expect(order.indexOf('C')).toBeLessThan(order.indexOf('D'));
      expect(order.indexOf('D')).toBeLessThan(order.indexOf('E'));
    });

    it('should handle empty graph', () => {
      const edges: Edge[] = [];

      const result = topologicalSort(edges);
      expect(result).toEqual([]);
    });
  });

  describe('validateWorkflowDAG', () => {
    it('should validate a correct workflow', () => {
      const edges: Edge[] = [
        { source: 'issue-1', target: 'agent-1' },
        { source: 'agent-1', target: 'agent-2' },
      ];
      const nodeIds = ['issue-1', 'agent-1', 'agent-2'];

      const result = validateWorkflowDAG(edges, nodeIds);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.topologicalOrder).toEqual(['issue-1', 'agent-1', 'agent-2']);
    });

    it('should detect invalid edge connections', () => {
      const edges: Edge[] = [
        { source: 'issue-1', target: 'agent-99' }, // agent-99 doesn't exist
      ];
      const nodeIds = ['issue-1', 'agent-1'];

      const result = validateWorkflowDAG(edges, nodeIds);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('agent-99');
      expect(result.errors[0]).toContain('does not exist');
    });

    it('should detect cycles in workflow', () => {
      const edges: Edge[] = [
        { source: 'agent-1', target: 'agent-2' },
        { source: 'agent-2', target: 'agent-3' },
        { source: 'agent-3', target: 'agent-1' }, // Cycle
      ];
      const nodeIds = ['agent-1', 'agent-2', 'agent-3'];

      const result = validateWorkflowDAG(edges, nodeIds);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('Cycle detected');
      expect(result.cycle).toBeDefined();
      expect(result.cycle).toContain('agent-1');
      expect(result.cycle).toContain('agent-2');
      expect(result.cycle).toContain('agent-3');
    });

    it('should handle empty workflow', () => {
      const edges: Edge[] = [];
      const nodeIds: string[] = [];

      const result = validateWorkflowDAG(edges, nodeIds);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.topologicalOrder).toEqual([]);
    });
  });

  describe('wouldCreateCycle', () => {
    it('should return false if new edge is safe', () => {
      const existing: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
      ];
      const newEdge: Edge = { source: 'C', target: 'D' };

      const result = wouldCreateCycle(existing, newEdge);
      expect(result).toBe(false);
    });

    it('should return true if new edge creates cycle', () => {
      const existing: Edge[] = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
      ];
      const newEdge: Edge = { source: 'C', target: 'A' }; // Would create: A → B → C → A

      const result = wouldCreateCycle(existing, newEdge);
      expect(result).toBe(true);
    });

    it('should return true for self-loop', () => {
      const existing: Edge[] = [];
      const newEdge: Edge = { source: 'A', target: 'A' };

      const result = wouldCreateCycle(existing, newEdge);
      expect(result).toBe(true);
    });

    it('should handle empty existing edges', () => {
      const existing: Edge[] = [];
      const newEdge: Edge = { source: 'A', target: 'B' };

      const result = wouldCreateCycle(existing, newEdge);
      expect(result).toBe(false);
    });
  });
});
